import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'

sharp.cache(false)

/**
 * Helyi JPEG fényképek progresszív tömörítése és maximális szélességre méretezése.
 */
async function optimizeDir(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = join(dir, entry.name)
    if (entry.isDirectory()) {
      await optimizeDir(fullPath)
    } else if (entry.name.endsWith('.jpg')) {
      const inputBuffer = readFileSync(fullPath)
      const beforeBytes = statSync(fullPath).size
      const outputBuffer = await sharp(inputBuffer)
        .resize({ width: 1440, withoutEnlargement: true })
        .jpeg({ quality: 80, progressive: true, mozjpeg: true })
        .toBuffer()

      if (outputBuffer.length < beforeBytes) {
        writeFileSync(fullPath, outputBuffer)
      }
      const afterBytes = statSync(fullPath).size
      console.log(`${entry.name}: ${Math.round(beforeBytes / 1024)} KB -> ${Math.round(afterBytes / 1024)} KB`)
    }
  }
}

await optimizeDir('public/images')
