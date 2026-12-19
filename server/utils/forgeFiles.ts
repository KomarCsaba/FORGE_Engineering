import { createError, type H3Event } from 'h3'
import type { InquiryDocument } from '../../app/types/inquiries'
import { forgeRequest, forgeStorageBytes, inquiryBucket } from './forgeSupabase'
import { logEvent } from './forgeLog'

/** Bytes read from the start of each upload to check its real content. */
export const sniffBytes = 4096

const ascii = (bytes: Uint8Array, start = 0, end = bytes.length) => String.fromCharCode(...bytes.subarray(start, end))
const startsWith = (bytes: Uint8Array, signature: number[]) => signature.every((value, index) => bytes[index] === value)
/** Text formats may start with a UTF-8 byte-order mark and whitespace. */
const textStart = (bytes: Uint8Array) => ascii(bytes, startsWith(bytes, [0xEF, 0xBB, 0xBF]) ? 3 : 0, Math.min(bytes.length, 512)).replace(/^\s+/, '')
const binaryFree = (bytes: Uint8Array) => !bytes.includes(0)

/** First entry of an Office Open XML (ZIP) package must be one of its own parts. */
function officePackage(bytes: Uint8Array, folder: 'word/' | 'xl/') {
  if (!startsWith(bytes, [0x50, 0x4B, 0x03, 0x04]) || bytes.length < 30) return false
  const nameLength = bytes[26]! | (bytes[27]! << 8)
  const name = ascii(bytes, 30, 30 + Math.min(nameLength, 200))
  return name === '[Content_Types].xml' || name.startsWith('_rels/') || name.startsWith('docProps/') || name.startsWith(folder)
}

const signatures: Record<string, (bytes: Uint8Array) => boolean> = {
  // The PDF header may follow a little leading junk; anything else is rejected.
  '.pdf': (bytes) => {
    const head = ascii(bytes, 0, Math.min(bytes.length, 1024))
    const at = head.indexOf('%PDF-')
    return at >= 0 && !/<\s*(html|script|svg|!doctype)/i.test(head.slice(0, at))
  },
  '.png': bytes => startsWith(bytes, [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]),
  '.jpg': bytes => startsWith(bytes, [0xFF, 0xD8, 0xFF]),
  '.docx': bytes => officePackage(bytes, 'word/'),
  '.xlsx': bytes => officePackage(bytes, 'xl/'),
  // AutoCAD drawings start with a version tag such as AC1032.
  '.dwg': bytes => /^AC(\d{4}|\d\.\d{2})/.test(ascii(bytes, 0, 6)),
  '.dxf': bytes => ascii(bytes, 0, 22) === 'AutoCAD Binary DXF\r\n\x1A\0'
    || (binaryFree(bytes) && /^(0\s*\r?\n\s*SECTION|999\s*\r?\n)/.test(textStart(bytes))),
  // IFC (STEP physical file) header.
  '.ifc': bytes => binaryFree(bytes) && textStart(bytes).startsWith('ISO-10303-21;'),
}

export function documentExtension(document: Pick<InquiryDocument, 'path'>) {
  return /\.[a-z]+$/.exec(document.path.toLowerCase())?.[0] ?? ''
}

/** True when the leading bytes match the declared extension's real file format. */
export function contentMatchesExtension(extension: string, bytes: Uint8Array) {
  const check = signatures[extension]
  return !!check && bytes.length > 0 && check(bytes)
}

/** Stored content types a browser could render or execute. Uploads are stored as opaque binary. */
export function isActiveContentType(type: string | undefined) {
  return /html|svg|xml|javascript|ecmascript|^text\/css|^multipart\//i.test(type ?? '')
}

type StoredObject = { name: string; metadata?: { size?: number | string; mimetype?: string } }

/**
 * Confirms every expected upload exists with the declared size, a safe stored content type
 * and content matching its extension. Rejected objects are deleted, never released to staff.
 */
export async function verifyUploadedDocuments(event: H3Event, recordId: string, documents: InquiryDocument[]) {
  if (!documents.length) return
  const objects = await forgeRequest<StoredObject[]>(event, `/storage/v1/object/list/${inquiryBucket}`,
    { method: 'POST', body: { prefix: recordId, limit: 100, offset: 0 } })
  const stored = documents.map(doc => ({ doc, object: objects.find(obj => obj.name === doc.path.split('/').pop()) }))
  if (stored.some(({ doc, object }) => !object || Number(object.metadata?.size) !== doc.sizeBytes)) {
    throw createError({ statusCode: 409, statusMessage: 'Not all document uploads have completed' })
  }
  const rejected: InquiryDocument[] = []
  for (const { doc, object } of stored) {
    if (isActiveContentType(object!.metadata?.mimetype)
      || !contentMatchesExtension(documentExtension(doc), await forgeStorageBytes(event, doc.path, sniffBytes))) {
      rejected.push(doc)
    }
  }
  if (rejected.length) {
    logEvent(event, 'warn', 'upload_rejected', { files: rejected.length, types: rejected.map(documentExtension).join(',') })
    await forgeRequest(event, `/storage/v1/object/${inquiryBucket}`, { method: 'DELETE', body: { prefixes: rejected.map(doc => doc.path) } })
    throw createError({ statusCode: 422, statusMessage: 'Document content does not match its file type' })
  }
}
