This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Testing feature switches locally

The 16 feature switches come from `GET /v1/site-config?channel=web`. To turn them off without touching the shared staging config, use a local copy (development only; ignored by `next build` / production):

1. `cp site-config.override.example.json site-config.override.json` (git-ignored).
2. Add `SITE_CONFIG_OVERRIDE=site-config.override.json` to `.env.local` and restart `npm run dev`.
3. Set a switch to `"enabled": false` and reload. The file is read on every request.

The file is laid over the live config, so it only needs the parts you change. It can also hold any other part of the config (`navigation`, `home_sections`…) or a full saved response, which is then used even while the API is down.

What a switch does is set in `lib/site-features.ts`: `routeFeatures` maps pages to switches (a link to a closed page is hidden everywhere, and opening it directly gives the 404 "unavailable" page), and `personalRoutes` lists a member's own pages, which stay open.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
