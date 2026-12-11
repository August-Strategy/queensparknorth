---
name: load-content
description: Load a client's content (copy deck, Google Doc or Sheet, PDF, spreadsheet, folder of images) into an August starter site's Sanity project as drafts — case studies, team members, services, posts and page copy. Use when Gabriel says "load the content", "import the case studies", "put this deck into Sanity" or similar.
---

# Load client content into Sanity

Goal: every item from the source exists in Sanity as a **draft**, mapped to the right fields, ready for review and Publish. Nothing invented.

## 1. Get the source and the target
- Source: a Google Drive file (use the Google Drive connector), a local file, a PDF, or pasted text. Read all of it before writing anything.
- Target: project id and dataset from `august.config.json`. Read the deployed schema with the Sanity MCP `get_schema` so field names are exact.
- Confirm with Gabriel which content types to load and whether existing documents should be updated or left alone.
- Before writing anything, run `npm run backup` so the dataset can be restored if the import goes wrong. Say where the file was saved.

## 2. Map before writing
Make a short table: source item → document type → fields. Flag anything missing (no cover image, no year) instead of filling it. Typical mapping:
- **Case study:** title, client, year, summary (≤280 chars), services (references to `service` docs — create those first), cover image, hero (`media`: image or video link), story `sections` (use `richTextModule`, `stats`, `quote`, `mediaModule`, `gallery`).
- **Team member:** name, role, photo, bio, order.
- **Service:** title, summary, order.
- **Post:** title, publishedAt, author (reference), excerpt, body.
- **Video links** (Vimeo/YouTube) go in a `video` object: `{source: 'link', url, playback: 'player' | 'loop'}`.

## 3. Write drafts
- Use the Sanity MCP `create_documents` (drafts). Give every array item a unique `_key`. Use references (`{_type: 'reference', _ref: <id>}`) from documents you just created or looked up; never guess ids.
- Images: upload with `dataset_assets_upload_from_url` / `dataset_assets_upload_from_file`, then set `{_type: 'image', asset: {_type: 'reference', _ref: <assetId>}, alt}`. Write real alt text from what the image shows; ask if unsure.
- Rich text: Portable Text blocks with `_type: 'block'`, `style`, `children` spans and `markDefs`.
- Keep the client's wording. Fix only obvious typos, and list what you changed.

## 4. Validate and hand over
- Run the Sanity MCP `documents_validate` on what you created.
- Don't publish unless asked. Report: what was created (with Studio links: `https://<studioHost>.sanity.studio/structure/...`), what's missing, and anything you weren't sure about.
