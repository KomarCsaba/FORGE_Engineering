export type EmailTemplate = 'submitter_confirmation' | 'staff_notification'
export type EmailRecordType = 'inquiry' | 'contact' | 'career'
export interface RenderedEmail { subject: string; text: string; html: string }

const copy = {
  hu: {
    subjects: { inquiry: 'Ajánlatkérését megkaptuk', contact: 'Üzenetét megkaptuk', career: 'Jelentkezését megkaptuk' },
    received: { inquiry: 'Köszönjük ajánlatkérését.', contact: 'Köszönjük üzenetét.', career: 'Köszönjük jelentkezését.' },
    next: {
      inquiry: 'Kollégáink áttekintik a projekt adatait, és a megadott elérhetőségen keresik Önt a következő lépésekkel kapcsolatban. Ez az automatikus visszaigazolás nem minősül ajánlatnak vagy kötelezettségvállalásnak.',
      contact: 'Kollégáink áttekintik üzenetét, és a megadott e-mail-címen válaszolnak.',
      career: 'Felvételi csapatunk áttekinti jelentkezését. Ha profilja megfelel a pozíció követelményeinek, felvesszük Önnel a kapcsolatot. A döntést minden esetben munkatársaink hozzák meg.',
    },
    reference: 'Hivatkozási szám',
    keep: 'Kérjük, a további levelezésben hivatkozzon erre a számra. Erre az automatikus üzenetre ne válaszoljon bizalmas dokumentumokkal.',
    staffSubject: { inquiry: 'Új ajánlatkérés', contact: 'Új kapcsolatfelvételi üzenet', career: 'Új jelentkezés' },
    staffBody: 'Új beküldés érkezett. A részleteket a munkatársi felületen tekintheti meg bejelentkezés után.',
    staffOpen: 'Munkatársi felület',
    signature: 'FORGE Engineering',
  },
  en: {
    subjects: { inquiry: 'We received your quotation request', contact: 'We received your message', career: 'We received your application' },
    received: { inquiry: 'Thank you for your quotation request.', contact: 'Thank you for your message.', career: 'Thank you for your application.' },
    next: {
      inquiry: 'Our team will review your project details and contact you about next steps using the details you provided. This automatic confirmation is not an offer or a binding commitment.',
      contact: 'Our team will review your message and reply to the email address you provided.',
      career: 'Our recruitment team will review your application and contact you if your profile matches the role. Every decision is made by our staff.',
    },
    reference: 'Reference number',
    keep: 'Please quote this reference in any further correspondence. Do not reply to this automatic message with confidential documents.',
    staffSubject: { inquiry: 'New quotation request', contact: 'New contact message', career: 'New job application' },
    staffBody: 'A new submission has arrived. Sign in to the staff dashboard to review the details.',
    staffOpen: 'Staff dashboard',
    signature: 'FORGE Engineering',
  },
} as const

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' })[char]!)
}

function layout(paragraphs: string[], link?: { href: string; label: string }) {
  const body = paragraphs.map(p => `<p style="margin:0 0 16px">${escapeHtml(p)}</p>`).join('')
  const button = link ? `<p style="margin:24px 0"><a href="${escapeHtml(link.href)}" style="background:#ff641e;color:#17191c;padding:12px 20px;text-decoration:none;font-weight:bold">${escapeHtml(link.label)}</a></p>` : ''
  return `<!DOCTYPE html><html><body style="margin:0;padding:24px;background:#f5f5f2;font:16px/1.5 Arial,sans-serif;color:#17191c"><div style="max-width:560px;margin:auto;background:#fff;padding:32px;border-top:4px solid #ff641e"><p style="font-weight:bold;letter-spacing:1px;margin:0 0 24px">FORGE ENGINEERING</p>${body}${button}</div></body></html>`
}

/**
 * Emails carry a reference number only. Staff notifications deliberately contain
 * no submitted personal data or documents: staff open the record after signing in.
 */
export function renderEmail(template: EmailTemplate, locale: 'hu' | 'en', recordType: EmailRecordType, reference: string, dashboardUrl: string): RenderedEmail {
  const t = copy[locale]
  if (template === 'submitter_confirmation') {
    const lines = [t.received[recordType], `${t.reference}: ${reference}`, t.next[recordType], t.keep, t.signature]
    return { subject: `${t.subjects[recordType]} – ${reference}`, text: lines.join('\n\n') + '\n', html: layout(lines) }
  }
  const lines = [`${t.staffSubject[recordType]}: ${reference}`, t.staffBody]
  return {
    subject: `${t.staffSubject[recordType]} – ${reference}`,
    text: `${lines.join('\n\n')}\n\n${t.staffOpen}: ${dashboardUrl}\n`,
    html: layout(lines, { href: dashboardUrl, label: t.staffOpen }),
  }
}
