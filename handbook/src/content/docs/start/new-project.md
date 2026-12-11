---
title: "Start a client project"
description: "From nothing to a working site and Studio for a new client, step by step."
---

Setting up a new client takes about ten minutes. A script does almost everything.

## What you need first

- Access to the **August Strategy** organisation in Sanity (logged in with `gabriel@auguststrategy.com`).
- The GitHub CLI (`gh`) logged in.
- Node.js 22 or newer.

## Steps

**1. Copy the starter into a new private repository**

```bash
gh repo create gabrieldufresne/<client> --template gabrieldufresne/august-astro-base --private --clone
cd <client>
npm install
```

**2. Run the setup script**

```bash
npm run new-project
```

It asks a few questions (client name, website address, Vercel or Cloudflare, blog on or off, Mux, French), then:

1. Creates a Sanity project for the client in the August organisation.
2. Creates the access tokens the site needs and allows the site to talk to Sanity.
3. Writes the `.env` files for the site and Studio.
4. Fills the project with [sample content](#sample-content).
5. Deploys the Studio to `<client>.sanity.studio`.

You can skip the questions with flags, e.g. `npm run new-project -- --name "Heads & Tales" --host vercel --yes`.

**3. Start working**

```bash
npm run dev
```

- Site: http://localhost:4321
- Studio: http://localhost:3333

:::tip
You can also open the folder in Claude Code and say **"set up a new project for &lt;client&gt;"**. The `new-project` skill runs the same steps and explains each one.
:::

## Sample content

The setup fills the new project with example pages (home, work, about, contact, blog), six case studies with real photography, four team members, four services and three posts. Every sample item is labelled "Sample" so it's easy to find and replace before launch.

To reset it: `npm run seed -- --force`.

## Connect the host

When the site is ready to share, connect the repository to Vercel or Cloudflare, copy the variables from `site/.env` into the host's settings, and deploy. See [Hosting and environment](/how-it-works/hosting/).
