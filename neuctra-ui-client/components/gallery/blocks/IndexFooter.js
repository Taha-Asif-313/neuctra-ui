const ROWS = [
  { label: "Lessons", href: "#lessons", note: "Beginners on Mondays", photo: "pottery" },
  { label: "Open studio", href: "#studio", note: "Bring your own clay", photo: "workshop" },
  { label: "Shop", href: "#shop", note: "Bowls, mugs, seconds", photo: "ceramics" },
  { label: "Vouchers", href: "#vouchers", note: "Sent by email in a minute", photo: "vases" },
];

/** Four full-width rows. The one you point at opens, turns solid and shows its photo. */
export default function IndexFooter() {
  return (
    <footer className="bg-background pt-10 text-foreground">
      <nav aria-label="Footer" className="border-t-2 border-foreground">
        {ROWS.map(({ label, href, note, photo }) => (
          <a key={href} href={href} className="group block border-b-2 border-foreground transition-colors duration-300 hover:bg-foreground hover:text-background focus-visible:bg-foreground focus-visible:text-background focus-visible:outline-none">
            <span className="mx-auto grid max-w-7xl grid-cols-[1fr_auto] items-center gap-x-6 px-4 sm:px-6 lg:grid-cols-[1.4fr_1fr_16rem]">
              <span className="py-4 text-[clamp(2.25rem,7vw,6rem)] font-bold leading-none tracking-[-0.05em]">{label}</span>
              <span className="text-lg max-lg:hidden">{note}</span>
              <span className="grid grid-rows-[3.5rem] overflow-hidden transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.3,1,.3,1)] group-hover:grid-rows-[9rem] group-focus-visible:grid-rows-[9rem] motion-reduce:transition-none max-lg:w-24 lg:grid-rows-[4.5rem]"><img src={`/gallery/photos/${photo}.webp`} alt="" width={600} height={400} loading="lazy" className="size-full min-h-0 object-cover" /></span>
            </span>
          </a>
        ))}
      </nav>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-2 px-4 py-6 sm:px-6"><p className="font-semibold">Slip & Glaze, 3 Kiln Lane</p><p>Open Wednesday to Sunday</p><a href="tel:+15550133" className="py-2 underline underline-offset-4">555 0133</a></div>
    </footer>
  );
}
