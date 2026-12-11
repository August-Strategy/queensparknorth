---
title: "Contact form"
description: "How the contact form sends email, saves submissions and stops spam."
sidebar:
  order: 4
---

Every site includes a contact form. Add it to any page with the [Contact form module](/modules/actions/#contact-form).

## What happens when someone sends a message

1. The form checks the required fields in the browser (name, email, message).
2. The site's `/api/contact` address checks for spam:
   - a hidden **honeypot** field that only bots fill in, and
   - **Cloudflare Turnstile** (an invisible "are you human" check) when its keys are set.
3. The message is **emailed** through Resend to the recipients in Site settings → Contact → *Contact form recipients* (or the address set during setup).
4. The message is **saved** in the Studio under **Submissions**, even if the email fails.
5. The visitor sees the module's success message.

## Submissions inbox

Each submission records the name, email, company, message, the page it was sent from, the time, and whether the email went out. Mark each one **New**, **Handled** or **Spam**.

## Setup

| Variable | What it is |
|---|---|
| `RESEND_API_KEY` | From the Resend dashboard |
| `CONTACT_FROM_EMAIL` | The sender, e.g. `website@client.com`. Its domain must be verified in Resend |
| `CONTACT_TO_EMAIL` | Fallback recipient when Site settings has none |
| `PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Optional spam check (free) |
| `SANITY_API_WRITE_TOKEN` | Lets the site save submissions |

:::caution
Verify the sender domain in Resend before launch, or emails won't arrive. Submissions are still saved in the Studio either way.
:::

## Spam protection

The form has three layers:

1. **Honeypot**: a hidden field only bots fill in. Always on, nothing to set up.
2. **Cloudflare Turnstile**: an invisible "are you human" check. Set up per client, see below.
3. **Rate limit**: caps how often one visitor can send. Set in the host's firewall at launch.

### Turnstile: when and where

**During the build**, leave the Turnstile keys empty. The honeypot covers local work and early previews.

**When the site gets its real addresses** (the client's domain and the [preview domain](/how-it-works/editing-and-preview/#the-preview-domain)), set it up in **August's Cloudflare account**, one widget per client site:

1. In the Cloudflare dashboard (August account), open **Turnstile → Add widget**.
2. Name it after the client, e.g. `Heads & Tales website`.
3. Add the hostnames: the client's domain (e.g. `client.com`). Subdomains such as `www.` and `preview.` are covered automatically. Add the host's own address too if the site is reviewed there before the domain moves.
4. Widget mode: **Managed** (most visitors see nothing; suspicious ones get a one-click check).
5. Copy the two keys into the site's environment on the host:
   - `PUBLIC_TURNSTILE_SITE_KEY`: the site key
   - `TURNSTILE_SECRET_KEY`: the secret key
6. Redeploy, send a test message, and check it arrives and shows under **Submissions**.

Always set **both** keys together. With only the site key, the form refuses every message rather than letting spam through unchecked.

**Why August's account:** Turnstile is free and works on any domain, even one that isn't on Cloudflare. It's two hidden keys the client never sees or pays for, so asking clients to make a Cloudflare account adds friction for nothing.

**If a client takes over their hosting**, they create a widget in their own Cloudflare account and swap the two keys (keys can't be moved between accounts). It takes about five minutes, and nothing else changes.

**Limits on the free plan:** 20 widgets per account (so about 20 client sites; after that, use a second August account or the client's own), and up to 10 hostnames per widget, each covering its subdomains. Hostnames must be listed in advance.

### Rate limit

Add a rate limit on `/api/contact` in the host's firewall at launch (Vercel Firewall or Cloudflare WAF), e.g. 5 requests per minute per visitor.

## For visitors

Required and optional fields are labelled. If something is missing, the form says which fields to check and moves the cursor to the first one. Messages are announced to screen readers. Without JavaScript the form still works and shows a success or error message after sending.
