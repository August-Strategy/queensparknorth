---
title: "Working with Claude"
description: "How the starter is set up for Claude Code, and the four skills for common jobs."
sidebar:
  order: 1
---

The starter is designed so Claude Code can do most of the routine work safely.

## CLAUDE.md

`CLAUDE.md` at the root of the repository is the rulebook Claude reads in every session: how modules are built, the rules for content and accessibility, where brand marks live, how menus, footers, routes and preview work. When we change how something works, we update `CLAUDE.md` too.

## Skills

Skills are step-by-step instructions for common jobs, in `.claude/skills/`. Claude picks the right one from what you say.

| Say something like… | Skill | What it does |
|---|---|---|
| "Set up a new project for Heads & Tales" | `new-project` | Repository from the template, Sanity project, tokens, env files, sample content, Studio deploy, host setup |
| "Add a module for awards", or paste a Figma frame | `add-module` | Schema, component, query, registry entries, preview; updates the handbook and changelog |
| "Load the content from this deck" | `load-content` | Reads a deck, doc, sheet, PDF or image folder and creates **drafts** in Sanity |
| "Launch", "go live", "handover" | `launch-handover` | Launch checklist, publish webhook, project transfer, client editing guide |

## Good habits

- Ask Claude to run `npm run check` and `npm run build` before pushing.
- Content Claude loads is always saved as **drafts**, so someone reviews it in the preview before publishing.
- When you change the starter itself, ask Claude to **log it in the changelog** and **update the handbook** page it affects.
