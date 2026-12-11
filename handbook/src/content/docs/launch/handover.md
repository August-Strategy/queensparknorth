---
title: "Handover to the client"
description: "Moving the Sanity project to the client and giving them an editing guide."
sidebar:
  order: 2
---

Projects start in **August's** Sanity organisation so we can set them up quickly. At launch, they move to the **client's**.

## Steps

1. **Client creates a Sanity organisation** (free) with their own email, and invites `gabriel@auguststrategy.com` as an administrator.
2. **Transfer the project** from August's organisation to theirs (Sanity project settings → Transfer). Content, users and the Studio come along; nothing on the site changes.
3. **Billing**: the client picks their plan. Free works for most sites; Growth if they need draft-only roles.
4. **Users**: invite the client's editors with the right roles. Agree who publishes.
5. **Hosting**: either keep the site on August's host account (we manage it), or move it to the client's account and copy the environment variables across.
6. **Editing guide**: generate the client's guide from `docs/EDITING-GUIDE.template.md`. Claude fills it in with their modules, menu and contact details.

:::caution
Never accept or store client passwords for their domain, host or email. Ask them to invite us as a user instead, and to change any password they've shared.
:::

## The `launch-handover` skill

Say **"handover"** or **"transfer to the client"** in Claude Code. It covers the checklist above, the publish webhook, the project transfer and the editing guide.
