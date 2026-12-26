import { useState } from "react";
import { Accordion, Button, Callout, Carousel, DatePicker, Divider, Input, Price, Progress, Rating, Select, Stat, Stepper, Switch, Table, Tabs, Textarea, Timeline } from "@neuctra/ui";
import { Check } from "lucide-react";

// Small parts for the Studio builder. lib/studio/library.js reads this file as text and
// cuts it at each "export function", so every element must stand alone: keep its data
// inside the function and add nothing between functions.
// Titles, icons and groups are in lib/studio/library-items.js.

export function Heading() {
  return (
    <section className="mx-auto max-w-4xl px-5 py-12">
      <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">Say one clear thing here</h2>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-secondary">Then explain it in a sentence or two, the way you would to a customer.</p>
    </section>
  );
}

export function Paragraph() {
  return (
    <section className="mx-auto max-w-2xl px-5 py-10">
      <p className="text-lg leading-8 text-foreground">Write about what you do and who it is for. Short paragraphs are easier to read on a phone.</p>
      <p className="mt-5 text-lg leading-8 text-secondary">Add a second thought here, or clear this line.</p>
    </section>
  );
}

export function Buttons() {
  return (
    <section className="flex flex-wrap justify-center gap-3 px-5 py-10">
      <Button size="lg">Get started</Button>
      <Button size="lg" variant="outline">Learn more</Button>
    </section>
  );
}

export function Photo() {
  return (
    <figure className="mx-auto max-w-6xl px-5 py-10">
      <img src="/gallery/photos/living.webp" alt="A bright lounge with pale chairs" width={1200} height={800} loading="lazy" className="aspect-[16/9] w-full rounded-2xl object-cover" />
      <figcaption className="mt-3 text-sm text-secondary">A short caption</figcaption>
    </figure>
  );
}

export function PhotoText() {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 md:grid-cols-2">
      <img src="/gallery/photos/coffee.webp" alt="People touching coffee cups together" width={1200} height={800} loading="lazy" className="aspect-[4/3] w-full rounded-2xl object-cover" />
      <div>
        <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Tell the story beside the picture</h2>
        <p className="mt-4 leading-7 text-secondary">Say what people see here and why it matters to them.</p>
        <Button className="mt-6">Read more</Button>
      </div>
    </section>
  );
}

export function Columns() {
  const items = [
    { title: "First point", text: "One or two sentences about it." },
    { title: "Second point", text: "Keep each about the same length." },
    { title: "Third point", text: "End with what the visitor gets." },
  ];
  return (
    <section className="mx-auto grid max-w-6xl gap-8 px-5 py-14 md:grid-cols-3">
      {items.map((item) => (
        <div key={item.title} className="border-t-2 border-primary pt-5">
          <h3 className="text-xl font-semibold text-foreground">{item.title}</h3>
          <p className="mt-2 leading-7 text-secondary">{item.text}</p>
        </div>
      ))}
    </section>
  );
}

export function Checklist() {
  const items = ["What is included", "Another thing people ask about", "Something you do that others do not"];
  return (
    <section className="mx-auto max-w-2xl px-5 py-10">
      <h2 className="text-2xl font-semibold text-foreground">What you get</h2>
      <ul className="mt-5 space-y-3">
        {items.map((item) => <li key={item} className="flex items-start gap-3 text-foreground"><Check size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />{item}</li>)}
      </ul>
    </section>
  );
}

export function Questions() {
  const items = [
    { title: "How long does it take?", content: "Write the honest answer here." },
    { title: "What does it cost?", content: "Give a price or say how you work it out." },
    { title: "Can I change my mind?", content: "Explain your policy in plain words." },
  ];
  return (
    <section className="mx-auto max-w-3xl px-5 py-14">
      <h2 className="mb-6 text-3xl font-semibold tracking-tight text-foreground">Questions</h2>
      <Accordion items={items} defaultOpen={[0]} />
    </section>
  );
}

export function TabsPanel() {
  return (
    <section className="mx-auto max-w-3xl px-5 py-12">
      <Tabs defaultActive={0}>
        <Tabs.List>
          <Tabs.Tab index={0}>Overview</Tabs.Tab>
          <Tabs.Tab index={1}>Details</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel index={0}><p className="py-4 leading-7 text-secondary">The short version goes here.</p></Tabs.Panel>
        <Tabs.Panel index={1}><p className="py-4 leading-7 text-secondary">The longer version goes here.</p></Tabs.Panel>
      </Tabs>
    </section>
  );
}

export function Stats() {
  const items = [{ label: "First number", value: "00" }, { label: "Second number", value: "00" }, { label: "Third number", value: "00" }];
  return (
    <section className="mx-auto grid max-w-5xl gap-4 px-5 py-12 sm:grid-cols-3">
      {items.map((item) => <Stat key={item.label} label={item.label} value={item.value} />)}
    </section>
  );
}

export function Steps() {
  const steps = [{ label: "Ask" }, { label: "Plan" }, { label: "Make" }, { label: "Hand over" }];
  const [step, setStep] = useState(1);
  return (
    <section className="mx-auto max-w-4xl px-5 py-12">
      <h2 className="mb-8 text-2xl font-semibold text-foreground">How it works</h2>
      <Stepper steps={steps} activeStep={step} onStepClick={setStep} />
    </section>
  );
}

export function TimelineList() {
  const items = [
    { title: "The first thing that happens", time: "Day 1", status: "done" },
    { title: "What comes next", time: "Day 3", status: "active" },
    { title: "The result", time: "Day 7", status: "pending" },
  ];
  return (
    <section className="mx-auto max-w-2xl px-5 py-12">
      <h2 className="mb-6 text-2xl font-semibold text-foreground">What happens when</h2>
      <Timeline items={items} />
    </section>
  );
}

export function PriceTable() {
  const columns = [{ key: "service", header: "Service" }, { key: "time", header: "Time" }, { key: "cost", header: "Price", align: "right" }];
  const rows = [
    { service: "First service", time: "30 min", cost: "$00" },
    { service: "Second service", time: "45 min", cost: "$00" },
    { service: "Third service", time: "60 min", cost: "$00" },
  ];
  return (
    <section className="mx-auto max-w-4xl px-5 py-12">
      <h2 className="mb-6 text-2xl font-semibold text-foreground">Prices</h2>
      <Table columns={columns} data={rows} getRowId={(row) => row.service} />
    </section>
  );
}

export function Offer() {
  return (
    <section className="mx-auto max-w-md px-5 py-12">
      <div className="rounded-2xl border border-border bg-card p-7">
        <h2 className="text-xl font-semibold text-foreground">One simple plan</h2>
        <Price value={29} period="month" fractionDigits={0} size="lg" className="mt-4" />
        <p className="mt-3 leading-7 text-secondary">Say who it is for and what it includes.</p>
        <Button fullWidth className="mt-6">Choose this plan</Button>
      </div>
    </section>
  );
}

export function Notice() {
  return (
    <section className="mx-auto max-w-3xl px-5 py-8">
      <Callout type="info" title="Good to know">Opening hours, a change of address or a short announcement.</Callout>
    </section>
  );
}

export function Slides() {
  const photos = [
    { src: "/gallery/photos/peaks.webp", alt: "Snowy peaks at sunrise" },
    { src: "/gallery/photos/lake.webp", alt: "A boat on a turquoise lake" },
    { src: "/gallery/photos/beach.webp", alt: "Waves on a pale beach" },
  ];
  return (
    <section className="mx-auto max-w-5xl px-5 py-12">
      <Carousel label="Photos" loop>
        {photos.map((photo) => <img key={photo.src} src={photo.src} alt={photo.alt} width={1200} height={800} loading="lazy" className="aspect-[16/9] w-full rounded-2xl object-cover" />)}
      </Carousel>
    </section>
  );
}

export function EnquiryForm() {
  const [sent, setSent] = useState(false);
  return (
    <section className="mx-auto max-w-xl px-5 py-14">
      <h2 className="text-3xl font-semibold tracking-tight text-foreground">Send us a message</h2>
      {/* Connect this form to your own email or form service before you publish. */}
      <form onSubmit={(event) => { event.preventDefault(); setSent(true); }} className="mt-6 space-y-4">
        <Input label="Name" name="name" required />
        <Input label="Email" name="email" type="email" required />
        <Textarea label="Message" name="message" minRows={4} required />
        <Button type="submit" fullWidth>Send message</Button>
        <p role="status" className="text-sm text-secondary">{sent ? "Thank you. We will reply soon." : ""}</p>
      </form>
    </section>
  );
}

export function BookingForm() {
  const [day, setDay] = useState(null);
  const [time, setTime] = useState("10:00");
  const [booked, setBooked] = useState(false);
  return (
    <section className="mx-auto max-w-xl px-5 py-14">
      <h2 className="text-3xl font-semibold tracking-tight text-foreground">Book a time</h2>
      <div className="mt-6 space-y-4">
        <DatePicker label="Day" value={day} onChange={setDay} />
        <Select label="Time" value={time} onValueChange={setTime} options={["09:00", "10:00", "11:00", "14:00"].map((value) => ({ value, label: value }))} />
        <Button fullWidth disabled={!day} onClick={() => setBooked(true)}>Ask for this time</Button>
        <p role="status" className="text-sm text-secondary">{booked ? "Thank you. We will confirm soon." : ""}</p>
      </div>
    </section>
  );
}

export function Review() {
  return (
    <figure className="mx-auto max-w-3xl px-5 py-14 text-center">
      <Rating value={5} readOnly label="Rating" className="justify-center" />
      <blockquote className="mt-5 text-2xl font-medium leading-snug text-foreground sm:text-3xl">Paste the real words of a real customer here.</blockquote>
      <figcaption className="mt-5 text-secondary">Customer name, town</figcaption>
    </figure>
  );
}

export function ProgressBars() {
  const items = [{ label: "First goal", value: 70 }, { label: "Second goal", value: 45 }];
  return (
    <section className="mx-auto max-w-2xl space-y-6 px-5 py-10">
      {items.map((item) => <div key={item.label}><p className="mb-2 font-medium text-foreground">{item.label}</p><Progress value={item.value} label={item.label} showValue /></div>)}
    </section>
  );
}

export function SettingsList() {
  const [on, setOn] = useState([]);
  const items = ["Reminders", "Weekly summary", "Offers"];
  return (
    <section className="mx-auto max-w-xl px-5 py-8">
      <h2 className="text-lg font-semibold text-foreground">Preferences</h2>
      <ul className="mt-3 divide-y divide-border">
        {items.map((item) => <li key={item} className="py-3"><Switch label={item} checked={on.includes(item)} onCheckedChange={() => setOn(on.includes(item) ? on.filter((name) => name !== item) : [...on, item])} /></li>)}
      </ul>
    </section>
  );
}

export function Line() {
  return <div className="mx-auto max-w-6xl px-5"><Divider spacing="lg" /></div>;
}

export function Space() {
  return <div aria-hidden="true" className="h-16 sm:h-24" />;
}
