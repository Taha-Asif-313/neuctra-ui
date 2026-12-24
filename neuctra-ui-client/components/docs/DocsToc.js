"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp } from "lucide-react";

const slug = (text) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 60) || "section";

/** Gives every h2/h3 in the article an id (pages don't set them) and lists them. */
function collectHeadings(root) {
  const used = new Set();
  return [...root.querySelectorAll("h2, h3")]
    .filter((heading) => heading.textContent.trim() && !heading.closest("[data-toc-skip], [aria-hidden='true']"))
    .map((heading) => {
      if (!heading.id) {
        let id = slug(heading.textContent);
        for (let n = 2; used.has(id) || document.getElementById(id); n += 1) id = `${slug(heading.textContent)}-${n}`;
        heading.id = id;
      }
      used.add(heading.id);
      heading.style.scrollMarginTop = "5rem"; // clears the fixed header
      return { id: heading.id, text: heading.textContent.trim(), level: heading.tagName === "H3" ? 3 : 2 };
    });
}

export default function DocsToc() {
  const pathname = usePathname();
  const [headings, setHeadings] = useState([]);
  const [active, setActive] = useState("");

  useEffect(() => {
    const root = document.getElementById("docs-content");
    if (!root) return undefined;
    let observer;
    // Read after paint, so the page that just rendered is the one being listed.
    const frame = requestAnimationFrame(() => {
      const found = collectHeadings(root);
      setHeadings(found);
      setActive(found[0]?.id ?? "");
      observer = new IntersectionObserver(
        (entries) => {
          const visible = entries.filter((entry) => entry.isIntersecting);
          if (visible.length) setActive(visible[0].target.id);
        },
        { rootMargin: "-72px 0px -65% 0px" },
      );
      found.forEach(({ id }) => observer.observe(document.getElementById(id)));
    });
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [pathname]);

  if (headings.length < 2) return null;

  return (
    <nav aria-label="On this page" className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pb-6 text-[13px]">
      <p className="mb-3 font-semibold text-foreground">On this page</p>
      <ul className="space-y-1 border-l border-border">
        {headings.map(({ id, text, level }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={active === id ? "location" : undefined}
              className={`-ml-px block border-l py-1 leading-5 transition-colors ${level === 3 ? "pl-6" : "pl-3"} ${
                active === id
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {text}
            </a>
          </li>
        ))}
      </ul>
      <a
        href="#top"
        onClick={(event) => {
          event.preventDefault();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        className="mt-5 inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
      >
        <ArrowUp size={13} aria-hidden="true" /> Back to top
      </a>
    </nav>
  );
}
