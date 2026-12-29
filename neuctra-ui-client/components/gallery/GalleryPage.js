import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Badge } from "@neuctra/ui";
import ConnectButton from "@/components/ConnectButton";
import JsonLd from "@/components/JsonLd";
import PreviewFrame from "@/components/gallery/PreviewFrame";
import { sidebarSections } from "@/lib/docs-pages";
import gallery from "@/lib/gallery/items";
import { componentsUsed, readSource } from "@/lib/gallery/source";
import { buildMetadata } from "@/lib/seo/buildMetadata";
import { breadcrumbSchema } from "@/lib/seo/schemas/breadcrumbSchema";

const DOCS = new Set(sidebarSections.flatMap((section) => section.links.map((link) => link.href)));
const docsHref = (name) => {
  const href = `/docs/${name.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase()}`;
  return DOCS.has(href) ? href : null;
};

/** The three exports of a /<area>/[slug]/page.js. */
export function itemPage(area) {
  const list = gallery.inArea(area);
  const { title: areaTitle, href: areaHref } = gallery.AREAS[area];

  async function generateMetadata({ params }) {
    const { slug } = await params;
    const item = list.find((entry) => entry.id === slug);
    return buildMetadata({ title: `${item.title} - Neuctra UI ${areaTitle}`, description: `${item.description} Live responsive preview and React code, built with Neuctra UI.`, path: gallery.hrefOf(item) });
  }

  async function Page({ params }) {
    const { slug } = await params;
    const index = list.findIndex((entry) => entry.id === slug);
    const item = list[index];
    const files = readSource(item.src);
    const used = componentsUsed(files);
    const neighbours = [list[index - 1], list[index + 1]];
    return (
      <>
        <JsonLd data={breadcrumbSchema([{ label: "Home", path: "/" }, { label: areaTitle, path: areaHref }, { label: item.title, path: gallery.hrefOf(item) }])} />
        <nav aria-label="Breadcrumb" className="text-sm text-secondary">
          <Link href={areaHref} className="hover:text-primary">{areaTitle}</Link> <span aria-hidden="true">/</span> {item.group}
        </nav>
        {item.tag && <Badge text={item.tag} variant="outline" className="mt-4" />}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">{item.title}</h1>
          <ConnectButton key={item.id} id={item.id} />
        </div>
        <p className="mb-8 mt-3 max-w-2xl leading-7 text-secondary">{item.description}</p>
        <PreviewFrame key={item.id} id={item.id} title={item.title} fitContent={area === "blocks" && !item.motion} />

        <section aria-labelledby="built-with" className="mt-10">
          <h2 id="built-with" className="text-lg font-semibold text-foreground">Built with</h2>
          {used.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {used.map((name) => {
                const href = docsHref(name);
                const chip = "block rounded-md border border-border px-3 py-1.5 text-sm text-foreground";
                return <li key={name}>{href ? <Link href={href} prefetch={false} className={`${chip} transition-colors hover:border-primary hover:text-primary`}>{name}</Link> : <span className={chip}>{name}</span>}</li>;
              })}
            </ul>
          )}
          <p className="mt-4 max-w-2xl text-sm leading-6 text-secondary">
            {files.length > 1 ? `This one uses ${files.length} files. The Code tab lists each with its path.` : "One file. Copy it into your project and change the content."} Names, prices and people are samples. {files[0].code.includes("/gallery/photos/") && "Photos are from Unsplash: replace them with your own before you launch."}
          </p>
        </section>

        <nav aria-label="Previous and next" className="mt-14 flex justify-between gap-4 border-t border-border pt-6 text-sm">
          {neighbours.map((next, side) => next ? (
            <Link key={next.id} href={gallery.hrefOf(next)} className="flex items-center gap-2 font-medium text-foreground hover:text-primary">
              {side === 0 && <ArrowLeft size={16} aria-hidden="true" />}{next.title}{side === 1 && <ArrowRight size={16} aria-hidden="true" />}
            </Link>
          ) : <span key={side} />)}
        </nav>
      </>
    );
  }

  return { Page, generateMetadata, generateStaticParams: () => list.map(({ id }) => ({ slug: id })) };
}
