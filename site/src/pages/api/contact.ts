// Contact form endpoint. Each submission is saved in Sanity (Submissions) and
// emailed through Resend. Either one is enough for the form to work; both is
// the default so nothing is lost if an email bounces.
import type {APIRoute} from 'astro'
import {sanityClient} from 'sanity:client'
import {
  CONTACT_FROM_EMAIL,
  CONTACT_TO_EMAIL,
  RESEND_API_KEY,
  SANITY_API_WRITE_TOKEN,
  TURNSTILE_SECRET_KEY,
} from 'astro:env/server'
import {PUBLIC_TURNSTILE_SITE_KEY} from 'astro:env/client'
import {Resend} from 'resend'

export const prerender = false

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function reply(request: Request, status: number, body: Record<string, unknown>, back: string) {
  const wantsJson = request.headers.get('accept')?.includes('application/json')
  if (wantsJson) return Response.json(body, {status})
  // Without JavaScript the form posts normally; send the visitor back to the
  // page, and only ever to a page on this site.
  const self = new URL(request.url).origin
  let url = new URL(back, self)
  if (url.origin !== self) url = new URL('/', self)
  url.searchParams.set(status === 200 ? 'sent' : 'error', '1')
  return Response.redirect(url, 303)
}

async function passesTurnstile(token: string | null, ip: string | null) {
  // No Turnstile on this site: the honeypot is the only check. If the site key
  // is set but the secret isn't, fail closed rather than let everything through.
  if (!TURNSTILE_SECRET_KEY) return !PUBLIC_TURNSTILE_SITE_KEY
  if (!token) return false
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({secret: TURNSTILE_SECRET_KEY, response: token, ...(ip ? {remoteip: ip} : {})}),
  })
  const result = (await response.json().catch(() => ({}))) as {success?: boolean}
  return Boolean(result.success)
}

export const POST: APIRoute = async ({request, clientAddress}) => {
  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return new Response('Expected a form submission', {status: 400})
  }
  const text = (name: string, max = 5000) => String(form.get(name) ?? '').trim().slice(0, max)
  // Single-line fields: no line breaks (they end up in the email subject)
  const line = (name: string, max: number) => text(name, max).replace(/[\r\n]+/g, ' ')

  const page = line('page', 300) || '/'
  const anchor = line('anchor', 80).replace(/[^a-z0-9-]/gi, '')
  const back = `${/^\/(?![/\\])/.test(page) ? page : '/'}${anchor ? `#${anchor}` : ''}`

  // Honeypot filled in: pretend it worked and drop it.
  if (text('website')) return reply(request, 200, {ok: true}, back)

  const name = line('name', 120)
  const email = line('email', 200)
  const company = line('company', 160)
  const message = text('message')

  if (!name || !EMAIL.test(email) || message.length < 2) {
    return reply(request, 400, {error: 'Please add your name, a valid email and a message.'}, back)
  }

  let ip: string | null = null
  try {
    ip = clientAddress
  } catch {
    ip = request.headers.get('cf-connecting-ip') ?? request.headers.get('x-forwarded-for')
  }
  if (!(await passesTurnstile(form.get('cf-turnstile-response') as string | null, ip))) {
    return reply(request, 400, {error: 'Spam check failed. Please refresh the page and try again.'}, back)
  }

  const writeClient = SANITY_API_WRITE_TOKEN
    ? sanityClient.withConfig({token: SANITY_API_WRITE_TOKEN, useCdn: false})
    : null

  // 1. Save to Sanity
  let submissionId: string | null = null
  if (writeClient) {
    try {
      const doc = await writeClient.create({
        _type: 'formSubmission',
        status: 'new',
        name,
        email,
        company,
        message,
        page,
        submittedAt: new Date().toISOString(),
        emailed: false,
      })
      submissionId = doc._id
    } catch (error) {
      console.error('[contact] Could not save submission to Sanity', error)
    }
  }

  // 2. Email it
  let emailed = false
  if (RESEND_API_KEY && CONTACT_FROM_EMAIL) {
    try {
      const fromSettings: string[] =
        (await sanityClient.fetch(`*[_id == "settings"][0].formRecipients`, {}, {perspective: 'published'})) ?? []
      const to = fromSettings.length ? fromSettings : (CONTACT_TO_EMAIL ?? '').split(',').map((s) => s.trim()).filter(Boolean)
      if (to.length) {
        const resend = new Resend(RESEND_API_KEY)
        const {error} = await resend.emails.send({
          from: CONTACT_FROM_EMAIL,
          to,
          replyTo: email,
          subject: `New enquiry from ${name}${company ? `, ${company}` : ''}`,
          text: [`Name: ${name}`, `Email: ${email}`, company ? `Company: ${company}` : null, `Page: ${page}`, '', message]
            .filter((line) => line !== null)
            .join('\n'),
        })
        if (error) throw error
        emailed = true
      }
    } catch (error) {
      console.error('[contact] Could not send email', error)
    }
  }

  if (submissionId && emailed && writeClient) {
    await writeClient.patch(submissionId).set({emailed: true}).commit().catch(() => {})
  }

  if (!submissionId && !emailed) {
    return reply(request, 500, {error: 'Sorry, the form is not working right now. Please email us directly.'}, back)
  }
  return reply(request, 200, {ok: true}, back)
}
