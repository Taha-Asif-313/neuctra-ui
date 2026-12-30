const LINES = [["Monday to Friday", "07:30 - 17:00"], ["Saturday", "08:30 - 17:00"], ["Sunday", "09:00 - 14:00"]];
const LINKS = [["Coffee", "#coffee"], ["Breakfast", "#breakfast"], ["Beans by post", "#beans"], ["Hire the room", "#room"], ["Jobs", "#jobs"], ["Allergies", "#allergies"]];
// The receipt prints upwards out of the counter while the footer scrolls in.
const CSS = `
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .till { view-timeline: --till; }
  .till-paper { animation: till-paper linear both; animation-timeline: --till; animation-range: entry 20% entry 95%; }
} }
@keyframes till-paper { from { transform: translateY(75%); } }`;
// A saw-tooth edge cut into the top of the paper.
const TEETH = { maskImage: "conic-gradient(from 135deg at top, #0000, #000 1deg 89deg, #0000 90deg), linear-gradient(#000 0 0)", maskSize: "16px 8px, 100% calc(100% - 8px)", maskPosition: "top, bottom", maskRepeat: "repeat-x, no-repeat" };

export default function ReceiptFooter() {
  return (
    <footer className="till relative overflow-clip bg-primary text-primary-foreground">
      <style>{CSS}</style>
      <div className="mx-auto grid max-w-7xl items-end gap-x-16 px-4 pt-14 sm:px-8 lg:grid-cols-[1fr_27rem]">
        <div className="pb-12 max-lg:order-last max-lg:pt-10 lg:self-center">
          <p className="text-[clamp(3.5rem,11vw,9.5rem)] font-black leading-[0.82] tracking-[-0.06em]">Second<br />Cup</p>
          <p className="mt-10 text-xl font-medium sm:mt-14">61 Copper Row, by the tram stop</p>
          <a href="tel:+15550161" className="mt-1 inline-block py-2 text-xl font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-current">555 0161</a>
        </div>
        <div style={TEETH} className="till-paper bg-white px-6 pb-10 pt-10 font-mono text-[0.95rem] text-black sm:px-8">
          <h2 className="text-center text-lg font-bold">OPENING HOURS</h2>
          <dl className="mt-4 border-y-2 border-dashed border-black py-3">{LINES.map(([day, time]) => <div key={day} className="flex justify-between gap-4 py-1"><dt>{day}</dt><dd>{time}</dd></div>)}</dl>
          <nav aria-label="Footer" className="py-2"><ul>{LINKS.map(([label, href]) => <li key={href}><a href={href} className="group flex items-end gap-2 py-2 hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-black"><span>{label}</span><span aria-hidden="true" className="mb-1.5 flex-1 border-b-2 border-dotted border-current" /><span aria-hidden="true">see</span></a></li>)}</ul></nav>
          <p className="flex justify-between border-t-2 border-dashed border-black pt-4 text-lg font-bold"><span>REFILLS</span><span>0.00</span></p>
          <p className="mt-4 text-center">Keep this for next time.</p>
        </div>
      </div>
    </footer>
  );
}
