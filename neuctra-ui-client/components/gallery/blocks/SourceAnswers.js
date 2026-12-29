"use client";

import { useState } from "react";
import { FileText } from "lucide-react";

const TALKS = [
  { question: "When can we leave the lease?", parts: [
    { text: "You can leave on 31 March 2028 or on 31 March 2030. Between those dates the lease runs on.", file: "Shop lease", page: "Page 9", quote: "The Tenant may end this lease on the third or the fifth anniversary of the start date." },
    { text: "Tell the owner in writing at least six months before.", file: "Shop lease", page: "Page 10", quote: "Not less than six months’ written notice shall be given to the Landlord." },
  ] },
  { question: "What if the oven breaks?", parts: [
    { text: "A sudden fault is covered up to $15,000. Wear over time is not.", file: "Insurance policy", page: "Page 17", quote: "Sudden and unforeseen damage to baking equipment, to a limit of $15,000 per event." },
    { text: "You also get lost sales for up to ten days, starting on the third day you are closed.", file: "Insurance policy", page: "Page 22", quote: "Loss of income is paid from the third day of closure for no more than ten days." },
  ] },
  { question: "Can flour get more expensive this year?", parts: [
    { text: "Once, on 1 October, and by no more than 4 percent.", file: "Flour contract", page: "Page 2", quote: "Prices may be reviewed each 1 October. No increase shall exceed four percent." },
    { text: "If it goes up more than that, you can end the contract with 30 days’ notice.", file: "Flour contract", page: "Page 5", quote: "A larger increase entitles the Buyer to end this agreement on thirty days’ notice." },
  ] },
];
const CSS = `
@media (prefers-reduced-motion: no-preference) { .source-part { animation: source-part .45s ease-out both; animation-delay: var(--wait); } .source-page { animation: source-page .5s cubic-bezier(.22,1,.36,1) both; } .source-mark { animation: source-mark .7s .3s ease-out both; } }
@keyframes source-part { from { opacity: 0; transform: translateY(12px); } }
@keyframes source-page { from { transform: translateY(3rem) rotate(3deg); } }
@keyframes source-mark { from { background-size: 0% 100%; } to { background-size: 100% 100%; } }`;
const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground";
const Lines = ({ widths }) => <div aria-hidden="true" className="grid gap-3">{widths.map((width, index) => <span key={index} style={{ width: `${width}%` }} className="h-2 rounded-full bg-foreground/12" />)}</div>;

/** Press a sentence of the answer and the page it came from opens beside it. */
export default function SourceAnswers() {
  const [talk, setTalk] = useState(0);
  const [part, setPart] = useState(0);
  const { parts } = TALKS[talk];
  const source = parts[part];
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 text-foreground sm:px-6 sm:py-20">
      <style>{CSS}</style>
      <h2 className="max-w-3xl text-balance text-4xl font-semibold leading-[1.02] tracking-[-0.045em] sm:text-6xl">Every answer shows the page it came from</h2>
      <div className="mt-10 grid gap-3 lg:grid-cols-[1.35fr_1fr]">
        <div className="flex flex-col gap-8 rounded-3xl bg-muted p-5 sm:p-9">
          <div role="group" aria-label="Questions" className="flex flex-wrap gap-2">{TALKS.map(({ question }, index) => <button key={question} type="button" aria-pressed={talk === index} onClick={() => { setTalk(index); setPart(0); }} className={`min-h-11 cursor-pointer rounded-full px-5 py-2 text-left font-medium transition-colors duration-300 ${focus} ${talk === index ? "bg-foreground text-background" : "bg-background hover:text-primary"}`}>{question}</button>)}</div>
          <ol key={talk} className="grid flex-1 content-center gap-2">
            {parts.map(({ text, file, page }, index) => (
              <li key={text} style={{ "--wait": `${index * 180}ms` }} className="source-part">
                <button type="button" aria-pressed={part === index} onClick={() => setPart(index)} className={`w-full cursor-pointer rounded-2xl p-5 text-left transition-colors duration-300 sm:p-6 ${focus} ${part === index ? "bg-background" : "hover:bg-background/60"}`}>
                  <span className="block text-xl font-medium leading-8 tracking-tight sm:text-2xl sm:leading-9">{text}</span>
                  <span className="mt-3 inline-flex items-center gap-2 text-sm font-semibold"><FileText size={16} aria-hidden="true" className="text-primary" />{file}, {page.toLowerCase()}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div aria-live="polite" className="overflow-hidden rounded-3xl bg-primary px-5 pt-8 sm:px-10 sm:pt-12">
          <div key={`${talk}-${part}`} className="source-page flex h-full min-h-[28rem] flex-col gap-7 rounded-t-2xl bg-background p-6 sm:p-9">
            <p className="flex justify-between gap-4 text-sm font-semibold"><span>{source.file}</span><span className="text-secondary">{source.page}</span></p>
            <Lines widths={part ? [92, 100, 84, 96, 60] : [96, 70]} />
            <blockquote className="text-lg leading-8"><span className="source-mark bg-[linear-gradient(var(--color-primary),var(--color-primary))] bg-[length:100%_100%] bg-no-repeat box-decoration-clone px-1 text-primary-foreground">{source.quote}</span></blockquote>
            <Lines widths={part ? [98, 88, 45] : [100, 91, 97, 83, 52]} />
          </div>
        </div>
      </div>
    </section>
  );
}
