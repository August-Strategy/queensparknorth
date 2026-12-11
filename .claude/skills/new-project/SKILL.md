---
name: new-project
description: Set up a fresh copy of the August Astro + Sanity starter for a new client — GitHub repo from the template, Sanity project in the August Strategy organization, tokens, env files, seed content, Studio deploy and host setup. Use when Gabriel says "new project", "start a site for <client>", "set up the starter" or similar.
---

# New client project

Goal: a client repo where `npm run dev` shows a working site with live Sanity preview, the Studio is deployed, and the host is ready for launch.

## 1. Confirm the basics (ask, don't assume)
- Client name, and the short slug (used for the repo, `<slug>.sanity.studio` and the Worker name).
- Live domain, if known.
- Host: **vercel** or **cloudflare**.
- Features: blog? Mux uploads (needs a client Mux account)? French?
- Who receives contact form emails.
- Is there already a Sanity project for this client? (Check with the Sanity MCP: `list_projects`. The August Strategy org id is `ozu1QawfL`.)

## 2. Create the repo from the template
```bash
gh repo create gabrieldufresne/<slug> --template gabrieldufresne/august-astro-base --private --clone
cd <slug> && npm install
```
Ask before creating the GitHub repo. Never work inside Google Drive folders (node_modules sync badly); use `~/Sites/<slug>`.

## 3. Run the setup script
```bash
npm run new-project                      # creates the Sanity project for you
npm run new-project -- --project-id abc123de   # if the project already exists
```
It writes `august.config.json`, `site/.env`, `studio/.env`, adds CORS origins, creates a Viewer token (preview) and an Editor token (form submissions), seeds starter pages, and offers to deploy the Studio.

If project creation or token creation fails:
- Create the project with the Sanity MCP `create_project` in organization `ozu1QawfL`, then rerun with `--project-id`.
- Tokens: sanity.io/manage → project → API → Tokens. Viewer → `SANITY_API_READ_TOKEN`, Editor → `SANITY_API_WRITE_TOKEN`.

## 4. Verify locally
- `npm run dev`, open http://localhost:4321 (home page shows the placeholder hero).
- Open http://localhost:3333 → Presentation. The site loads in the preview pane; edit the hero heading and see it change; click text on the page and the field opens.
- Submit the contact form once and check it appears under Submissions.

## 5. Host
**Vercel:** `npx vercel link`, then add every key from `site/.env` in Vercel → Settings → Environment Variables (Production + Preview), with `PUBLIC_SITE_URL` = the live URL and `PUBLIC_SANITY_STUDIO_URL` = `https://<slug>.sanity.studio`. Business sites need Vercel Pro.
**Cloudflare:** `npx wrangler login`; connect the GitHub repo in Workers → Builds (root directory `site`, build command `npm run build`, deploy command `npx wrangler deploy`). Add the `PUBLIC_*` values as **build variables** (they're baked in at build time), and every token/key as a secret with `npx wrangler secret put <NAME>` (run from `site/`).

Then in the Studio project's CORS settings add the deployed site URL (with credentials), and set `SANITY_STUDIO_PREVIEW_URL` to it before `npm run deploy:studio`.

## 6. Report back
List what was created (repo, Sanity project id, Studio URL, host project), what still needs Gabriel (Resend key, Turnstile keys, DNS), and point to `docs/LAUNCH-CHECKLIST.md`.
