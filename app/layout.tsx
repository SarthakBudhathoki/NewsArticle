import "./globals.css";
import "./theme.css";
import type { Metadata } from "next";
import Link from "next/link";
import { MainNav } from "@/components/MainNav";
import ThemeToggle from "@/components/ThemeToggle";

const BASE_URL = "https://yourdomain.com"; // TODO: change when deploying

export const metadata: Metadata = {
  title: {
    default: "My News Hub",
    template: "%s | My News Hub",
  },
  description: "Simple, focused articles.",
  metadataBase: new URL(BASE_URL),
  openGraph: {
    type: "website",
    title: "My News Hub",
    description: "Simple, focused articles.",
    url: BASE_URL,
    siteName: "My News Hub",
  },
  twitter: {
    card: "summary_large_image",
    title: "My News Hub",
    description: "Simple, focused articles.",
  },
};

const siteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "My News Hub",
  url: BASE_URL,
  potentialAction: {
    "@type": "SearchAction",
    target: `${BASE_URL}/search?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html  lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          // this is static, no hydration issues
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }}
        />
      </head>
      <body className="transition-colors duration-300">
        <header className="site-header">
          <div className="container header-inner">
            <Link
              href="/"
              className="brand"
              style={{ textDecoration: "none", color: "inherit" }}
            >
              <span className="brand-mark">NH</span>
              <div>
                <h1>My News Hub</h1>
                <p>Simple, focused articles.</p>
              </div>
            </Link>
            <div className="flex items-center gap-4">
              <MainNav />
              <ThemeToggle />
            </div>
          </div>
        </header>

        <main className="container main-content">{children}</main>

        <footer className="site-footer">
          <div className="container footer-inner">
            <span>© {new Date().getFullYear()} My News Hub</span>
            <span>Built for fast reading, not noise.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
