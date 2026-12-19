import { createError } from 'h3'
import type { H3Event } from 'h3'
import nodemailer from 'nodemailer'
import type { EmailSender } from './forgeOutbox'

/**
 * SMTP delivery. Works with any provider or company mail server that offers
 * authenticated SMTP with TLS; the same account can serve Supabase Auth emails.
 */
export function smtpSender(event: H3Event): EmailSender {
  const config = useRuntimeConfig(event)
  const port = Number(config.smtpPort)
  const from = String(config.emailFrom)
  if (!config.smtpHost || !config.smtpUser || !config.smtpPassword || !from.includes('@') || ![465, 587].includes(port)) {
    throw createError({ statusCode: 503, statusMessage: 'Email delivery is not configured' })
  }
  const transport = nodemailer.createTransport({
    host: String(config.smtpHost),
    port,
    secure: port === 465,
    requireTLS: port !== 465,
    auth: { user: String(config.smtpUser), pass: String(config.smtpPassword) },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  })
  const replyTo = String(config.emailReplyTo || '') || undefined
  return async (message) => {
    const info = await transport.sendMail({ from, replyTo, to: message.to, subject: message.subject, text: message.text, html: message.html })
    return String(info.messageId || '')
  }
}
