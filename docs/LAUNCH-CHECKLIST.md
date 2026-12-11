# Launch checklist

Copy into the project's Linear issue or work through it with Claude (`launch-handover` skill).

## Content
- [ ] Sample content from the seed is replaced or deleted (search the Studio for "Sample": case studies, team, services, posts, logos and placeholder images)
- [ ] Every page has an SEO description; Site settings has a default description and share image (1200 × 630), and a logo for search engines (SEO → Logo)
- [ ] Every image has alt text (on the image in the Media tab, or on the field)
- [ ] Sample images deleted: Media tab → filter by the **sample** tag → select all → delete (check "used in" first)
- [ ] Case studies have a cover image, summary and year
- [ ] Site settings: site title, home page, menu, header button, footer, contact details, form recipients
- [ ] Sanity validation passes (no red markers in the Studio)
- [ ] Privacy policy page has the client's real policy (not the sample outline) and is set in Site settings → Privacy
- [ ] Cookie notice on if the site uses anything that sets cookies or tracks visitors (analytics, pixels), with that code waiting for consent; off otherwise
- [ ] Announcement bar off, or showing a real, current message
- [ ] `/llms.txt` and (with the blog) `/rss.xml` list real content, no samples

## Site
- [ ] `npm run check` and `npm run build` pass
- [ ] Tested at phone, tablet and desktop widths; Safari, Chrome, Firefox
- [ ] Videos play on iPhone Safari (silent loops autoplay, players show controls)
- [ ] 404 page shows for a made-up URL (and the response status is 404)
- [ ] Rich Results Test (search.google.com/test/rich-results) on the home page and a post shows the business and the article with no errors
- [ ] Favicon and share image replaced (`site/public/favicon.svg`)
- [ ] Fonts licensed for web use and loading from the right place
- [ ] Reduced motion: with the OS setting on, nothing animates and nothing is hidden
- [ ] Keyboard: Tab through every page type; focus is always visible, the menu opens/closes with Enter and Escape, the skip link jumps to the content
- [ ] Every video has a title; silent loops have a poster image

## Forms
- [ ] `RESEND_API_KEY` and `CONTACT_FROM_EMAIL` set; sender domain verified in Resend
- [ ] Turnstile widget created in August's Cloudflare account (one per client, named after them) with the client's domain listed; both keys set on the host (with only the site key, the form rejects everything); test message received
- [ ] A rate limit on `/api/contact` in the host's firewall (Vercel Firewall or Cloudflare WAF), e.g. 5 requests per minute per IP
- [ ] Live submission arrives by email and appears under Submissions

## Preview and publishing
- [ ] Preview domain (e.g. `preview.client.com`) added to the host project; `PREVIEW_HOST` set on the site to that hostname
- [ ] `SANITY_STUDIO_PREVIEW_URL` points to the preview domain; Studio redeployed
- [ ] Live site URL and preview domain added to Sanity CORS origins (with credentials)
- [ ] Presentation tool loads the live site; click-to-edit and "Open in new tab" work
- [ ] Publish webhook added once the live domain answers (`npm run webhook`); a published edit shows within seconds
- [ ] Who approves changes is agreed and written in the editing guide

## Host and domain
- [ ] Production env vars set on the host (copy from `site/.env`, with `PUBLIC_SITE_URL` = live URL)
- [ ] Vercel Pro (business sites) or Cloudflare account owned by the client
- [ ] Old site's URLs mapped in Site settings → Redirects and published; a few old URLs spot-checked
- [ ] Staging password removed: `BASIC_AUTH_PASSWORD` and `BASIC_AUTH_USERNAME` deleted on the host, site redeployed
- [ ] **Email is safe:** existing MX, SPF, DKIM and DMARC records noted before any DNS change; only site records changed
- [ ] HTTPS works on apex and www; one redirects to the other
- [ ] `robots.txt` allows indexing on the live domain; `sitemap.xml` lists real URLs
- [ ] Sitemap submitted in Google Search Console
- [ ] Analytics added (as agreed with the client)

## Handover
- [ ] Sanity project transferred to the client's organization (August stays Administrator if on a care plan)
- [ ] Client invited to the Studio with the right roles
- [ ] Editing guide filled in from `docs/EDITING-GUIDE.template.md` and sent
- [ ] Host account ownership confirmed; repo location agreed
