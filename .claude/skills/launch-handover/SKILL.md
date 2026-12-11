---
name: launch-handover
description: Take an August starter site live and hand it to the client — pre-launch checklist (SEO, redirects, analytics, forms, DNS and email safety), publish webhook, Sanity project transfer to the client's organization, and a client editing guide. Use when Gabriel says "launch", "go live", "handover", "transfer to the client" or asks for the editing guide.
---

# Launch and handover

Work through `docs/LAUNCH-CHECKLIST.md` with Gabriel, item by item. Report each as done, skipped (with reason) or blocked. Never touch DNS without his go-ahead in this conversation.

## Before DNS
1. Content: every page has a title, slug, SEO description and share image (or a good default in Site settings). Run the Sanity MCP `documents_validate` across the dataset.
2. Redirects from the old site: get the old URL list (sitemap or crawl) and map each to a new URL. Show Gabriel the mapping table first, flagging any old URL with no obvious match instead of guessing. Then add them to **Site settings → Redirects** (`settings.redirects[]`: `from` path, `to` path or https URL, `permanent`) as a draft with the Sanity MCP, for him to review and publish. Use `/*` wildcards for whole old sections. Redirects only apply where no page exists.
3. Forms: submit the live contact form; confirm the email arrives (Resend) and the entry appears under Submissions.
4. Preview: open the Studio's Presentation on the production URL; click-to-edit works; Exit preview works.
5. Publish webhook: once the live domain answers, run `npm run webhook` (it uses the Sanity CLI login and `SANITY_REVALIDATE_SECRET` from `site/.env`, which must match the host's). If it fails, add it by hand in sanity.io/manage → API → Webhooks: URL `https://<domain>/api/revalidate`, on create/update/delete, filter `_type != "formSubmission"`, header `Authorization: Bearer <SANITY_REVALIDATE_SECRET>`.
6. Staging password: if `BASIC_AUTH_PASSWORD` is set on the host, confirm with Gabriel, then delete it (and `BASIC_AUTH_USERNAME`) and redeploy.
7. Analytics: ask which (Vercel Web Analytics, Cloudflare Web Analytics, Plausible). Add only what's agreed.

## DNS (with Gabriel)
- First, find out where the company's **email** runs (MX records: Google Workspace, Microsoft 365…). Copy every existing record before changing anything. Only change the records the host asks for (A/CNAME for the site); never remove MX, SPF, DKIM or DMARC records.
- After the switch: check https works on apex and www, robots.txt allows indexing, sitemap.xml lists the real URLs, and submit the sitemap in Google Search Console.

## Handover
1. **Sanity transfer** (projects start in August's organization, `ozu1QawfL`): the client creates their own Sanity organization (or August creates one and invites them), then sanity.io/manage → project → Settings → Transfer project. A billing manager on their side approves. Keep August as an Administrator member if there's a maintenance plan.
2. **Host:** the client owns the Vercel team / Cloudflare account; August stays a member. Transfer the project if August created it.
3. **Repo:** stays in August's GitHub unless the contract says otherwise; transfer on request.
4. **Editing guide:** fill `docs/EDITING-GUIDE.template.md` for this client (their Studio URL, their content types, who approves) and give it to them, as a doc or a page.
5. Record what was handed over and what August still holds.
