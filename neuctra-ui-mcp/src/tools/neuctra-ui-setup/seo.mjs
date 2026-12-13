import fs from "node:fs/promises";
import path from "node:path";

// Project-level SEO written by neuctra-ui-setup. Page-level work (per-page titles,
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

async function writeNew(projectPath, relPath, content, changes) {
  const file = path.join(projectPath, relPath);
  if (await fs.access(file).then(() => true, () => false)) {
    changes.push(`Kept the existing ${relPath}`);
    return false;
  }
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, content);
  changes.push(`Created ${relPath}`);
  return true;
}

function robotsTxt(url) {
  return `User-agent: *\nAllow: /\n\nSitemap: ${url}/sitemap.xml\n`;
}

function sitemapXml(url) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<!-- Add one <url> per public page. -->\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${url}/</loc><changefreq>monthly</changefreq><priority>1.0</priority></url>\n</urlset>\n`;
}

async function findNextApp(projectPath) {
  for (const dir of ["src/app", "app"]) {
    for (const ext of ["tsx", "jsx", "js", "ts"]) {
      const layout = path.join(dir, `layout.${ext}`);
      if (await fs.access(path.join(projectPath, layout)).then(() => true, () => false)) return { appDir: dir, layout };
    }
  }
  return null;
}

async function setupNextSeo(projectPath, options, changes, manual) {
  const { level, language, siteName, siteDescription, siteType, primaryColor } = options;
  const ts = language !== "js";
  const ext = ts ? "ts" : "js";
  const jsx = ts ? "tsx" : "jsx";
  const app = await findNextApp(projectPath);
  if (!app) {
    manual.push("No Next.js app/layout file found; add metadata, app/robots and app/sitemap by hand (see neuctra-ui-seo-setup).");
    return;
  }
  const root = path.dirname(app.appDir) === "." ? "" : `${path.dirname(app.appDir)}/`;
  const route = ts ? 'import type { MetadataRoute } from "next";\n' : "";

  await writeNew(projectPath, `${root}lib/site.${ext}`, `// Site details used by metadata, robots, sitemap${level === "pro" ? ", the manifest and structured data" : ""}.
// Set NEXT_PUBLIC_SITE_URL to the live domain (no trailing slash) before deploying.
export const siteConfig = {
  name: ${jsString(siteName)},
  description: ${jsString(siteDescription)},
  url: process.env.NEXT_PUBLIC_SITE_URL ?? ${jsString(options.siteUrl ?? PLACEHOLDER_URL)},
  siteType: ${jsString(siteType ?? "custom")},
};
`, changes);

  await writeNew(projectPath, `${app.appDir}/robots.${ext}`, `${route}import { siteConfig } from "../lib/site";

export const dynamic = "force-static";

export default function robots()${ts ? ": MetadataRoute.Robots" : ""} {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: \`\${siteConfig.url}/sitemap.xml\`,
  };
}
`, changes);

  await writeNew(projectPath, `${app.appDir}/sitemap.${ext}`, `${route}import { siteConfig } from "../lib/site";

export const dynamic = "force-static";

// Add every public route here, or build the list from your content.
export default function sitemap()${ts ? ": MetadataRoute.Sitemap" : ""} {
  return [
    { url: siteConfig.url, lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
  ];
}
`, changes);

  if (level === "pro") {
    await writeNew(projectPath, `${app.appDir}/manifest.${ext}`, `${route}import { siteConfig } from "../lib/site";

export const dynamic = "force-static";

export default function manifest()${ts ? ": MetadataRoute.Manifest" : ""} {
  return {
    name: siteConfig.name,
    short_name: siteConfig.name,
    description: siteConfig.description,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: ${jsString(primaryColor ?? "#00c214")},
  };
}
`, changes);

    const data = `{
    "@context": "https://schema.org",
    "@graph": [
      { "@type": ${jsString(organizationType(siteType))}, "@id": \`\${siteConfig.url}/#organization\`, name: siteConfig.name, url: siteConfig.url, description: siteConfig.description },
      { "@type": "WebSite", "@id": \`\${siteConfig.url}/#website\`, name: siteConfig.name, url: siteConfig.url, description: siteConfig.description, publisher: { "@id": \`\${siteConfig.url}/#organization\` } },
    ],
  }`;
    await writeNew(projectPath, `${root}components/seo/site-json-ld.${jsx}`, `import { siteConfig } from "../../lib/site";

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
`, changes);
  }

  // Metadata in the root layout: replaced only while it is still the create-next-app default.
  const layoutFile = path.join(projectPath, app.layout);
  let layout = await fs.readFile(layoutFile, "utf8");
  const metadataBlock = /export const metadata(\s*:\s*Metadata)?\s*=\s*\{[\s\S]*?\n\};?/;
  const match = layout.match(metadataBlock);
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
  const metadata = `export const metadata${match?.[1] ?? (ts ? ": Metadata" : "")} = {
  metadataBase: new URL(siteConfig.url),
  title: { default: siteConfig.name, template: \`%s | \${siteConfig.name}\` },
  description: siteConfig.description,
  alternates: { canonical: "/" },${social}
};`;
  if (match && /Create Next App|Generated by create next app/i.test(match[0])) {
    layout = layout.replace(metadataBlock, metadata);
    changes.push(`Set the site metadata in ${app.layout}${level === "pro" ? " (title template, description, canonical, Open Graph, Twitter, robots)" : " (title template, description, canonical)"}`);
  } else if (!layout.includes("siteConfig.name")) {
    manual.push(`${app.layout} already has custom metadata; merge this into it:\n${metadata}`);
  }
  const imports = [
    ...(layout.includes('from "../lib/site"') || !layout.includes("siteConfig") ? [] : ['import { siteConfig } from "../lib/site";']),
    ...(level === "pro" && !layout.includes("SiteJsonLd") ? ['import { SiteJsonLd } from "../components/seo/site-json-ld";'] : []),
  ];
  if (level === "pro" && !layout.includes("<SiteJsonLd")) {
    if (/<body[^>]*>/.test(layout)) {
      layout = layout.replace(/(<body[^>]*>)/, "$1\n        <SiteJsonLd />");
      changes.push(`Rendered <SiteJsonLd /> in ${app.layout}`);
    } else {
      manual.push(`Render <SiteJsonLd /> inside <body> in ${app.layout}.`);
    }
  }
  if (imports.length) {
    const lastImport = [...layout.matchAll(/^import .*;?$/gm)].pop();
    layout = lastImport
      ? `${layout.slice(0, lastImport.index + lastImport[0].length)}\n${imports.join("\n")}${layout.slice(lastImport.index + lastImport[0].length)}`
      : `${imports.join("\n")}\n${layout}`;
  }
  await fs.writeFile(layoutFile, layout);
}

async function setupViteSeo(projectPath, options, changes, manual) {
  const { level, siteName, siteDescription, primaryColor } = options;
  const url = (options.siteUrl ?? PLACEHOLDER_URL).replace(/\/$/, "");
  const indexFile = path.join(projectPath, "index.html");
  let html = await fs.readFile(indexFile, "utf8").catch(() => null);
  if (html === null) {
    manual.push("index.html not found; add the title, description and canonical tags to your HTML entry.");
  } else if (!html.includes('name="description"')) {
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
        `<meta name="theme-color" content="${primaryColor ?? "#00c214"}" />`,
        '<link rel="manifest" href="/site.webmanifest" />',
        `<script type="application/ld+json">${JSON.stringify(siteJsonLd({ ...options, siteUrl: url })).replace(/</g, "\\u003c")}</script>`,
      ] : []),
    ].map((tag) => `    ${tag}`).join("\n");
    html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(siteName)}</title>`).replace(/(\s*)<\/head>/, `\n${tags}$1</head>`);
    await fs.writeFile(indexFile, html);
    changes.push(`Added the title, description and canonical${level === "pro" ? ", Open Graph, Twitter, theme colour, manifest link and JSON-LD" : ""} to index.html`);
  } else {
    changes.push("Kept the existing description and head tags in index.html");
  }
  await writeNew(projectPath, "public/robots.txt", robotsTxt(url), changes);
  await writeNew(projectPath, "public/sitemap.xml", sitemapXml(url), changes);
  if (level === "pro") {
    await writeNew(projectPath, "public/site.webmanifest", `${JSON.stringify({ name: siteName, short_name: siteName, description: siteDescription, start_url: "/", display: "standalone", background_color: "#ffffff", theme_color: primaryColor ?? "#00c214" }, null, 2)}\n`, changes);
  }
  manual.push("A Vite SPA serves one HTML page: per-route titles need a head manager or prerendering. Run neuctra-ui-seo-setup for page-level SEO.");
}

async function setupRouterSeo(projectPath, options, changes, manual) {
  const { level, siteName, siteDescription } = options;
  const url = (options.siteUrl ?? PLACEHOLDER_URL).replace(/\/$/, "");
  await writeNew(projectPath, "public/robots.txt", robotsTxt(url), changes);
  await writeNew(projectPath, "public/sitemap.xml", sitemapXml(url), changes);
  manual.push(`Add a meta export to app/root (React Router / Remix):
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

/** Writes project-level SEO for the framework. Returns what changed and what is left to do by hand. */
export async function setupSeo({ projectPath, framework, ...options }) {
  const changes = [];
  const manual = [];
  if (!options.level || options.level === "none") return { level: "none", changes, manual };
  if (framework === "nextjs") await setupNextSeo(projectPath, options, changes, manual);
  else if (framework === "vite") await setupViteSeo(projectPath, options, changes, manual);
  else await setupRouterSeo(projectPath, options, changes, manual);
  if (!options.siteUrl) manual.push(`No site URL given: ${framework === "nextjs" ? "set NEXT_PUBLIC_SITE_URL" : `replace ${PLACEHOLDER_URL} in the SEO files`} with the live domain before deploying.`);
  return {
    level: options.level,
    changes,
    manual,
    nextStep: "Project-level SEO is in place. For per-page titles, Product/Article/FAQ schema and an audit, use neuctra-ui-seo-setup.",
  };
}

export function manualSeoSteps(level, framework) {
  if (!level || level === "none") return [];
  const pro = level === "pro";
  return [
    `SEO (${level}): one site config with name, description and URL; a title template "%s | Site name"; a meta description; a canonical URL.`,
    framework === "nextjs"
      ? "Next.js: export metadata (metadataBase, title template, description, alternates.canonical) from the root layout, and add app/robots and app/sitemap route files (export const dynamic = \"force-static\" for static export)."
      : "Add public/robots.txt (Allow: /, Sitemap: <url>/sitemap.xml) and public/sitemap.xml listing every public page; put the title, description and canonical in the HTML head or the root meta export.",
    ...(pro ? [
      "Pro: Open Graph and Twitter card tags, a web app manifest with the brand theme colour, and site-wide JSON-LD (@graph with Organization / ProfessionalService / OnlineStore plus WebSite).",
    ] : []),
    "Page-level SEO (per-page titles, Product/Article/FAQ schema, audits) comes from neuctra-ui-seo-setup.",
  ];
}
