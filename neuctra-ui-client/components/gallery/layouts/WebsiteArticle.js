import { Avatar, Badge } from "@neuctra/ui";

const NOTES = { 1: "Counted over ten working days at our own studio.", 2: "The kettle rule: if you can make tea, you can take ten minutes." };

export default function WebsiteArticle() {
  return (
    <main className="bg-background pb-24">
      <header className="mx-auto max-w-4xl px-5 pb-12 pt-16 text-center sm:pt-24">
        <Badge text="Field notes" variant="soft" />
        <h1 className="mt-6 text-balance font-serif text-5xl leading-[1.05] tracking-tight text-foreground sm:text-7xl">The hour nobody books</h1>
        <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-secondary">We left one hour empty every day for a month. Here is what moved in.</p>
        <div className="mt-8 flex items-center justify-center gap-3 text-sm text-secondary"><Avatar fallback="MS" size="sm" alt="" /> Mika Sato, 6 minutes</div>
      </header>
      <img src="/gallery/photos/desk.webp" alt="An empty desk by a tall window, with one laptop and a palm" width={1200} height={800} className="h-[45vw] max-h-[34rem] w-full object-cover" />
      <div className="mx-auto grid max-w-6xl gap-x-12 px-5 pt-16 lg:grid-cols-[12rem_minmax(0,40rem)_12rem]">
        {[
          ["The plan was simple. From two to three, no calls, no meetings, no “quick question”. We thought people would use it to catch up on email.", 1],
          ["They did not. In the first week the hour filled with drawing, reading and one long walk around the block. By the third week it was the hour when problems got solved.", null],
          ["You do not need a policy to try it. Pick a time, put it on the wall, and protect it for ten days. If it fails, you have lost ten hours. If it works, you will not want to give it back.", 2],
        ].map(([text, note], index) => (
          <div key={text} className="contents">
            <p className={`mb-8 font-serif text-xl leading-9 text-foreground lg:col-start-2 ${index ? "" : "first-letter:float-left first-letter:mr-3 first-letter:text-7xl first-letter:leading-[0.8] first-letter:text-primary"}`}>{text}{note && <sup className="text-primary">{note}</sup>}</p>
            {note && <p className="mb-8 border-l-2 border-primary pl-4 text-sm leading-6 text-secondary lg:col-start-3"><sup>{note}</sup> {NOTES[note]}</p>}
          </div>
        ))}
        <blockquote className="my-8 text-balance border-y border-border py-10 text-center font-serif text-3xl leading-snug text-foreground lg:col-span-3 lg:text-5xl">An empty hour is not a gap. It is a room.</blockquote>
      </div>
    </main>
  );
}
