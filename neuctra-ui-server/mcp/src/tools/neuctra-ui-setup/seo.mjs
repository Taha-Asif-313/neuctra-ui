// Project-level SEO files for neuctra-ui-setup: returned as { files, steps }, written by the user's assistant. Page-level work (per-page titles,
// Product/Article/FAQ schema, audits) stays with the separate neuctra-ui-seo-setup tool.

export const SEO_LEVELS = {
  none: "No SEO files. Add them later with neuctra-ui-setup or neuctra-ui-seo-setup.",
  basic: "Site config, title template, description, canonical URL, robots.txt and sitemap.",
  pro: "Basic plus Open Graph and Twitter cards, a web app manifest and site-wide JSON-LD (Organization, LocalBusiness or OnlineStore by website type).",
};

const PLACEHOLDER_URL = "https://example.com";

// Site-wide schema.org type by website type. Page types (Product, Article) are added per page.
function organizationType(siteType) {
  if (siteType === "services") return "ProfessionalService";
  if (siteType === "ecommerce" || siteType === "ecommerce-product") return "OnlineStore";
  return "Organization";
}

export function siteJsonLd({ siteName, siteUrl, siteDescription, siteType }) {
  const url = siteUrl.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": organizationType(siteType), "@id": `${url}/#organization`, name: siteName, url, description: siteDescription },
      { "@type": "WebSite", "@id": `${url}/#website`, name: siteName, url, description: siteDescription, publisher: { "@id": `${url}/#organization` } },
    ],
  };
}

const escapeHtml = (text) => String(text).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const jsString = (text) => JSON.stringify(String(text));

function robotsTxt(url) {
  return `User-agent: *\nAllow: /\n\nSitemap: ${url}/sitemap.xml\n`;
}

function sitemapXml(url) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<!-- Add one <url> per public page. -->\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${url}/</loc><changefreq>monthly</changefreq><priority>1.0</priority></url>\n</urlset>\n`;
}

function nextSeo(options, files, steps) {
  const { level, language, siteName, siteDescription, siteType, primaryColor } = options;
  const ts = language !== "js";
  const ext = ts ? "ts" : "js";
  const jsx = ts ? "tsx" : "jsx";
  // New projects use src/app; the imports are relative, so the files also work in app/.
  const app = { appDir: "src/app" };
  const root = "src/";
  const route = ts ? 'import type { MetadataRoute } from "next";\n' : "";

  // Only output: "export" needs this line; Cache Components, on in new Next.js apps, rejects it.
  const dynamic = options.staticExport ? '\nexport const dynamic = "force-static";\n' : "";

  files[`${root}lib/site.${ext}`] = `// Site details used by metadata, robots, sitemap${level === "pro" ? ", the manifest and structured data" : ""}.
// Set NEXT_PUBLIC_SITE_URL to the live domain (no trailing slash) before deploying.
export const siteConfig = {
  name: ${jsString(siteName)},
  description: ${jsString(siteDescription)},
  url: process.env.NEXT_PUBLIC_SITE_URL ?? ${jsString(options.siteUrl ?? PLACEHOLDER_URL)},
  siteType: ${jsString(siteType ?? "custom")},
};
`;

  files[`${app.appDir}/robots.${ext}`] = `${route}import { siteConfig } from "../lib/site";
${dynamic}
export default function robots()${ts ? ": MetadataRoute.Robots" : ""} {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: \`\${siteConfig.url}/sitemap.xml\`,
  };
}
`;

  files[`${app.appDir}/sitemap.${ext}`] = `${route}import { siteConfig } from "../lib/site";
${dynamic}
// Add every public route here, or build the list from your content.
export default function sitemap()${ts ? ": MetadataRoute.Sitemap" : ""} {
  return [
    { url: siteConfig.url, changeFrequency: "monthly", priority: 1 },
  ];
}
`;

  if (level === "pro") {
    files[`${app.appDir}/manifest.${ext}`] = `${route}import { siteConfig } from "../lib/site";
${dynamic}
export default function manifest()${ts ? ": MetadataRoute.Manifest" : ""} {
  return {
    name: siteConfig.name,
    short_name: siteConfig.name,
    description: siteConfig.description,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: ${jsString(primaryColor ?? "#f25c0a")},
  };
}
`;

    const data = `{
    "@context": "https://schema.org",
    "@graph": [
      { "@type": ${jsString(organizationType(siteType))}, "@id": \`\${siteConfig.url}/#organization\`, name: siteConfig.name, url: siteConfig.url, description: siteConfig.description },
      { "@type": "WebSite", "@id": \`\${siteConfig.url}/#website\`, name: siteConfig.name, url: siteConfig.url, description: siteConfig.description, publisher: { "@id": \`\${siteConfig.url}/#organization\` } },
    ],
  }`;
    files[`${root}components/seo/site-json-ld.${jsx}`] = `import { siteConfig } from "../../lib/site";

// Site-wide structured data. Page schema (Product, Article, FAQPage) belongs on those pages.
export function SiteJsonLd() {
  const data = ${data};
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\\\u003c") }}
    />
  );
}
`;
  }

  const social = level === "pro" ? `
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: siteConfig.name,
    description: siteConfig.description,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
  },
  robots: { index: true, follow: true },` : "";
  const metadata = `export const metadata${ts ? ": Metadata" : ""} = {
  metadataBase: new URL(siteConfig.url),
  title: { default: siteConfig.name, template: \`%s | \${siteConfig.name}\` },
  description: siteConfig.description,
  alternates: { canonical: "/" },${social}
};`;
  steps.push(`In the root layout import { siteConfig } from "../lib/site" and replace the default metadata with this. Merge it when the layout already has its own:\n${metadata}`);
  if (level === "pro") steps.push('In the root layout import { SiteJsonLd } from "../components/seo/site-json-ld" and render <SiteJsonLd /> first inside <body>.');
  steps.push("If the project keeps app/ at the root instead of src/app, drop src/ from the SEO file paths.");
}

function viteSeo(options, files, steps) {
  const { level, siteName, siteDescription, primaryColor } = options;
  const url = (options.siteUrl ?? PLACEHOLDER_URL).replace(/\/$/, "");
  const tags = [
      `<meta name="description" content="${escapeHtml(siteDescription)}" />`,
      `<link rel="canonical" href="${url}/" />`,
      ...(level === "pro" ? [
        '<meta property="og:type" content="website" />',
        `<meta property="og:site_name" content="${escapeHtml(siteName)}" />`,
        `<meta property="og:title" content="${escapeHtml(siteName)}" />`,
        `<meta property="og:description" content="${escapeHtml(siteDescription)}" />`,
        `<meta property="og:url" content="${url}/" />`,
        '<meta name="twitter:card" content="summary_large_image" />',
        `<meta name="theme-color" content="${primaryColor ?? "#f25c0a"}" />`,
        '<link rel="manifest" href="/site.webmanifest" />',
        `<script type="application/ld+json">${JSON.stringify(siteJsonLd({ ...options, siteUrl: url })).replace(/</g, "\\u003c")}</script>`,
      ] : []),
  ].join("\n");
  steps.push(`In index.html set <title>${escapeHtml(siteName)}</title> and add before </head>, unless it already has a description:\n${tags}`);
  files["public/robots.txt"] = robotsTxt(url);
  files["public/sitemap.xml"] = sitemapXml(url);
  if (level === "pro") {
    files["public/site.webmanifest"] = `${JSON.stringify({ name: siteName, short_name: siteName, description: siteDescription, start_url: "/", display: "standalone", background_color: "#ffffff", theme_color: primaryColor ?? "#f25c0a" }, null, 2)}\n`;
  }
  steps.push("A Vite SPA serves one HTML page: per-route titles need a head manager or prerendering. Run neuctra-ui-seo-setup for page-level SEO.");
}

function routerSeo(options, files, steps) {
  const { level, siteName, siteDescription } = options;
  const url = (options.siteUrl ?? PLACEHOLDER_URL).replace(/\/$/, "");
  files["public/robots.txt"] = robotsTxt(url);
  files["public/sitemap.xml"] = sitemapXml(url);
  steps.push(`Add a meta export to app/root (React Router / Remix):
export const meta = () => [
  { title: ${jsString(siteName)} },
  { name: "description", content: ${jsString(siteDescription)} },
  { tagName: "link", rel: "canonical", href: ${jsString(`${url}/`)} },${level === "pro" ? `
  { property: "og:type", content: "website" },
  { property: "og:title", content: ${jsString(siteName)} },
  { property: "og:description", content: ${jsString(siteDescription)} },
  { name: "twitter:card", content: "summary_large_image" },
  { "script:ld+json": ${JSON.stringify(siteJsonLd({ ...options, siteUrl: url }))} },` : ""}
];`);
}

/** { files, steps } of the project-level SEO for this framework. */
export function seoSetup({ framework, ...options }) {
  const files = {};
  const steps = [];
  if (!options.level || options.level === "none") return { files, steps };
  ({ nextjs: nextSeo, vite: viteSeo }[framework] ?? routerSeo)(options, files, steps);
  if (!options.siteUrl) steps.push(`No site URL given: ${framework === "nextjs" ? "set NEXT_PUBLIC_SITE_URL" : `replace ${PLACEHOLDER_URL} in the SEO files`} with the live domain before deploying.`);
  steps.push("Page-level SEO (per-page titles, Product/Article/FAQ schema, audits) comes from neuctra-ui-seo-setup.");
  return { files, steps };
}
