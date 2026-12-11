---
title: "Welcome"
description: "What the August starter is, who it's for, and how to find your way around this handbook."
---

The **August starter** is our base for agency and marketing websites. Every new client site begins as a copy of it, so we never start from a blank page: the website, the editing tool (the "Studio"), sample content, menus, footers and twenty-four ready-made page sections are already built and working.

This handbook explains how it all works in plain language. Use the search (top of the page, or press <kbd>/</kbd>) to jump to anything.

## The idea in one paragraph

A site is made of **pages**, and every page is a stack of **modules** (sections such as a Hero, a Gallery or a Contact form). Editors build pages in the Studio by adding, reordering and filling modules, then **preview** their changes on the real site before an approver **publishes**. Designers and developers restyle the whole site from one file of **design tokens** (colours, type, spacing) and pick a **menu** and **footer** style per client.

## Where to start

| If you want to… | Read |
|---|---|
| Understand the tools we use and why | [Tech stack](/start/tech-stack/) |
| Start a site for a new client | [Start a client project](/start/new-project/) |
| Know what a normal day of building looks like | [Day to day](/start/day-to-day/) |
| See how editing, preview and publishing fit together | [How it works](/how-it-works/overview/) |
| Look up a section and its settings | [Modules](/modules/overview/) |
| Choose a menu or footer | [Menus](/design/menus/) · [Footers](/design/footers/) |
| Take a site live and hand it over | [Launch checklist](/launch/checklist/) |
| See what changed recently | [Changelog](/reference/changelog/) |

## Two places, one project

Every client project lives in one GitHub repository with two parts:

- **The site** (`site/`): what visitors see. Built with Astro.
- **The Studio** (`studio/`): where content is written and approved. Built with Sanity.

They talk to each other through Sanity's content API. The site asks for content; the Studio stores it.
