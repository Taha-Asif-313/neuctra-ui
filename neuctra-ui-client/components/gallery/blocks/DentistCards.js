const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
// "days" says who is in on Monday to Friday: 1 is in, 0 is out.
const TEAM = [
  { name: "Dr Adam Noor", role: "Dentist, runs the clinic", text: "Will draw your tooth on paper if the screen does not help.", days: [1, 1, 0, 1, 1], photo: "/gallery/photos/dentist-white.webp" },
  { name: "Dr Ben Holt", role: "Dentist for children", text: "Knows the names of forty dinosaurs.", days: [1, 0, 1, 1, 0], photo: "/gallery/photos/dentist-blue.webp" },
  { name: "Dr Omar Aziz", role: "Implants and gums", text: "Plans every implant twice, once with you.", days: [0, 1, 1, 0, 1], photo: "/gallery/photos/dentist-glasses.webp" },
];

export default function DentistCards() {
  return (
    <section id="team" className="mx-auto max-w-7xl scroll-mt-17 px-4 py-3 text-foreground sm:px-6 sm:py-8 flex min-h-[clamp(36rem,calc(100svh-4.25rem),56rem)] flex-col">
      <h2 className="text-balance text-3xl font-semibold leading-[1.04] tracking-tight sm:text-5xl">You will see the same face each time</h2>
      <ul className="mt-5 sm:mt-8 flex flex-1 snap-x snap-mandatory gap-3 overflow-x-auto [scrollbar-width:none] max-md:-mx-4 max-md:px-4 sm:max-md:-mx-6 sm:max-md:px-6 md:grid md:grid-cols-3">
        {TEAM.map(({ name, role, text, days, photo }) => (
          <li key={name} className="group relative flex min-h-96 flex-col justify-end overflow-hidden rounded-3xl bg-muted p-3 max-md:w-[84%] max-md:shrink-0 max-md:snap-center">
            <img src={photo} alt={name} width={667} height={800} loading="lazy" className="absolute inset-0 size-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transform-none" />
            <div className="relative rounded-2xl bg-background p-4">
              <h3 className="text-xl font-semibold tracking-tight">{name}</h3><p className="text-sm font-medium text-secondary">{role}</p>
              <p className="mt-2 leading-6 lg:min-h-12">{text}</p>
              <ul aria-label="In the clinic on" className="mt-3 flex gap-1.5 text-sm font-semibold">{DAYS.map((day, index) => <li key={day} className={`flex-1 rounded-xl py-1.5 text-center ${days[index] ? "bg-foreground text-background" : "bg-muted text-secondary line-through"}`}><span>{day}</span>{!days[index] && <span className="sr-only"> (not in)</span>}</li>)}</ul>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
