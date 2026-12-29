// A website's header, written from its plan and brief: the name, a menu to the sections that
// matter and one button for what the owner wants. No AI, so its links and labels are always right.
import { GOAL_QUESTION, goalsOf } from "./interview.js";

const LINE = "sticky top-0 z-30 border-b border-border bg-background text-foreground";
/** The looks. bar: the row itself; split: the name in the middle; info: a line with address and hours on top. */
export const HEADERS = {
  line: { label: "Line", header: LINE, bar: "h-16" },
  center: { label: "Centred", header: LINE, bar: "h-20 lg:grid lg:grid-cols-[1fr_auto_1fr]", split: true },
  soft: { label: "Soft bar", header: "sticky top-0 z-30 bg-background p-3 text-foreground", bar: "h-16 rounded-2xl bg-muted" },
  dark: { label: "Dark bar", header: "sticky top-0 z-30 p-3", bar: "h-16 rounded-2xl bg-foreground text-background" },
  info: { label: "With details", header: LINE, bar: "h-16", info: true },
};

// A menu label from the block a section was made from; blocks give long names, such as "Photo collage hero".
const LABELS = [
  [/^(service|make-bento|photo-info|treatment|widening)/, "Services"],
  [/^(stair|photo-steps|drawn-path|visit-minutes|week-count)/, "How it works"],
  [/^(feature-index|promise)/, "Why us"],
  [/^(story|joined-photo)/, "About"],
  [/^(faq|large-questions|topic-faq|question)/, "Questions"],
  [/^(table|visit)-booking/, "Book"],
  [/^contact/, "Contact"],
  [/^(food-menu|menu)/, "Menu"],
  [/^(stacked|project)/, "Work"],
  [/^(photo-gallery|drift-gallery)/, "Photos"],
  [/^pricing/, "Prices"],
  [/^journal/, "News"],
  [/^(product|category)/, "Products"],
];
export const labelOf = (id) => LABELS.find(([test]) => test.test(id))?.[1];
const NOT_IN_MENU = /hero|cta|mosaic|header|foot|scroll-words|closing/;

function menuOf(sections) {
  const links = new Map();
  for (const { id, name } of sections.slice(1)) {
    const label = labelOf(id) ?? (name.length <= 18 && name);
    if (label && !NOT_IN_MENU.test(id) && !links.has(label)) links.set(label, `#${id}`);
  }
  return [...links];
}

/** The one button: what the owner wants most and the page can do. */
function actionOf(goals, sections, { phone, email }) {
  const find = (test) => sections.find(({ id, name }) => test.test(id) || test.test(name.toLowerCase()));
  const booking = find(/book/);
  const contact = find(/contact|enquir|quote-form|get in touch/);
  const signup = find(/newsletter|sign-?up|donat|join/);
  const call = phone && ["Call us", `tel:${phone.replace(/[^\d+]/g, "")}`];
  const to = (label, section) => section && [label, `#${section.id}`];
  const byGoal = { bookings: to("Book now", booking), leads: to("Get in touch", contact), orders: to("Order", contact), signups: to("Join in", signup), calls: call };
  return Object.keys(byGoal).filter((goal) => goals.includes(goal)).map((goal) => byGoal[goal]).find(Boolean)
    || to("Book now", booking) || to("Contact", contact) || call || (email && ["Email us", `mailto:${email}`]) || null;
}

/** { code, uses } of a header in this look. */
export function headerSection(spec, look) {
  const { header, bar, split, info } = HEADERS[look];
  const brief = spec.brief ?? {};
  const name = brief.name || spec.title || "My website";
  const page = spec.sections.filter((item) => item !== headerOf(spec));
  const action = actionOf(goalsOf({ x_goals: brief.extras?.find(({ q }) => q === GOAL_QUESTION)?.a }), page, brief);
  const links = menuOf(page).filter(([, href]) => href !== action?.[1]).slice(0, 5);
  const tel = brief.phone && `tel:${brief.phone.replace(/[^\d+]/g, "")}`;
  const phone = tel && action?.[1] !== tel;
  const details = info ? [brief.location, brief.hours].filter(Boolean) : [];
  const text = (value) => `{${JSON.stringify(value)}}`;
  const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
  const hover = look === "dark" ? "hover:bg-background/15" : look === "soft" ? "hover:bg-background" : "hover:bg-muted";
  const quiet = look === "dark" ? "bg-background/15" : look === "soft" ? "bg-background" : "bg-muted";
  const button = `items-center justify-center whitespace-nowrap rounded-xl bg-primary font-semibold text-primary-foreground transition-opacity hover:opacity-90 ${focus}`;

  const code = `// Header: ${look}
const LINKS = ${JSON.stringify(links)};

function Section() {
  const [open, setOpen] = useState(false);
  return (
    <header className="${header}">${details.length ? `
      <div className="bg-primary text-sm font-medium text-primary-foreground max-sm:hidden">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-x-6 px-4 py-2 sm:px-6">${details.map((item) => `<p>${text(item)}</p>`).join("")}</div>
      </div>` : ""}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 ${bar}">
        <a href="#top" className="flex min-w-0 items-center gap-2.5 rounded-lg text-lg font-bold tracking-tight ${focus}">
          <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-base text-primary-foreground">${text([...name][0].toUpperCase())}</span>
          <span className="truncate">${text(name)}</span>
        </a>
        <nav aria-label="Main" className="hidden items-center text-[0.95rem] font-medium lg:flex${split ? " lg:order-first lg:-ml-3" : ""}">
          {LINKS.map(([label, href]) => <a key={href} href={href} className="whitespace-nowrap rounded-xl px-3 py-2.5 transition-colors ${hover} ${focus}">{label}</a>)}
        </nav>
        <div className="flex shrink-0 items-center justify-end gap-2">${phone ? `
          <a href=${text(tel)} aria-label=${text(`Call ${brief.phone}`)} className="grid size-11 place-items-center rounded-xl ${quiet} transition-colors hover:text-primary ${focus}"><Phone size={18} aria-hidden="true" /></a>` : ""}${action ? `
          <a href=${text(action[1])} className="inline-flex h-11 px-5 text-sm max-sm:px-4${phone ? " max-sm:hidden" : ""} ${button}">${text(action[0])}</a>` : ""}${links.length ? `
          <button type="button" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)} className="grid size-11 cursor-pointer place-items-center rounded-xl transition-colors ${hover} ${focus} lg:hidden"><Menu size={22} aria-hidden="true" /></button>` : ""}
        </div>
      </div>
      <Drawer isOpen={open} onClose={() => setOpen(false)} ariaLabel="Site menu" panelClassName="bg-background text-foreground">
        <nav aria-label="Phone" className="flex min-h-full flex-col gap-1 p-5 text-xl font-semibold">
          <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="grid size-11 cursor-pointer place-items-center self-end rounded-xl transition-colors hover:bg-muted ${focus}"><X size={22} aria-hidden="true" /></button>
          {LINKS.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)} className="rounded-xl px-4 py-3 transition-colors hover:bg-muted ${focus}">{label}</a>)}${action ? `
          <a href=${text(action[1])} onClick={() => setOpen(false)} className="mt-4 flex h-13 px-5 text-base ${button}">${text(action[0])}</a>` : ""}
        </nav>
      </Drawer>
    </header>
  );
}`;
  return { code, uses: { ui: ["Drawer"], icons: ["Menu", ...(phone ? ["Phone"] : []), "X"] } };
}

const headerOf = (spec) => spec.sections.find((item) => item.id === "header") ?? spec.sections.find((item) => /<header\b/.test(item.code ?? ""));
/** The look of the page's header, when it was made here. */
export const lookOf = (spec) => headerOf(spec)?.code?.match(/^\/\/ Header: (\w+)/)?.[1];

/** The website with its header written anew in this look; one is added when it has none. */
export function withHeader(spec, look) {
  const current = headerOf(spec);
  const next = { id: "header", name: "Header", goal: "The name, a menu to the sections and one main button.", content: "", layout: "", components: [], ...current, ...headerSection(spec, look) };
  return { ...spec, sections: current ? spec.sections.map((item) => (item === current ? next : item)) : [next, ...spec.sections] };
}

/** A look for a page without a template: the same name always gets the same one. */
export const lookFor = (name) => Object.keys(HEADERS)[[...name].reduce((sum, letter) => sum + letter.codePointAt(0), 0) % 4];
