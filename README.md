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

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.


You must replace https://yourdomain.com with your actual domain when you deploy. For localhost, this doesn’t matter.



<Link
  key={a.id}
  href={href}
  title={a.title} // so hovering shows the title
  className={`chip ${isCurrent ? "chip-active" : ""}`}
>
  {globalIndex}
</Link>

✅ PROJECT OVERVIEW — “Modern News Platform (Full-Stack Web App)”

This project is a full-stack, database-driven news publishing platform built with Next.js (App Router), Prisma, TailwindCSS, and SQLite/Postgres.
It provides a clean, fast, and mobile-responsive interface for reading, managing, and distributing articles across multiple categories such as News, Tech, Lifestyle, Opinion, and Sports.

The system includes a full admin dashboard with password-protected access, article creation tools, instant publishing, deletion, uploads, and live pagination.
Readers get a modern UI with:

A featured article hero

A trending section

Category chips

Paginated grids

Related articles

SEO-friendly URL slugs

Dynamic article pages with reading-time calculation

Navigation between previous/next articles

A mini pagination bar inside the article

Auto-scroll-to-top behavior

Sticky navigation on long pages

Clean typography and consistent spacing

Share buttons for social media

Technically, the website is optimized for:

SSR/ISR rendering for performance

SEO and sharing metadata

Secure session-based admin authentication

Scalable schema with Prisma ORM

Custom dynamic routing (/article/[id-slug])

File upload handling for article images

It is lightweight, maintainable, and suitable for deployment on Vercel or any Node.js host.

🚀 PRIMARY FEATURES (CURRENT)
📌 Reader Features

Homepage with featured, trending, and latest articles

Infinite categories (News / Tech / Lifestyle / Opinion / Sports)

Category filtering

Pagination & page-number navigation

Article page with:

Hero image

Summary

Estimated reading time

Share buttons

Related articles

Previous/Next navigation bar

Jump-to-page navigation inside article

Mobile-friendly layout

Clean typography (prose class)

Scroll-to-top button

📌 Admin Features

Secure admin login with session cookies

Brute-force protection

Session-expiration handling

Create article (title, summary, content, category, image upload)

Delete article

Live article list in admin panel

Admin-only analytics (visits, page views — basic placeholder; expand later)

📌 Technical Features

Next.js App Router + server components

Prisma ORM with SQLite or Postgres

TailwindCSS with custom theme

Clean URL slugging (/article/ID-title-slug)

Automatic reading time estimation

Multi-device fast SSR

Strict TypeScript

Middleware-protected admin routes

Dynamic sitemap & robots.txt

Images served from /public/uploads/

Secure cookie-based session auth

Configurable via .env
