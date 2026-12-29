// The questions Studio asks for a website. The reason for the site comes early, and decides
// what is asked after it. Steps: see PromptHero. `needs`: the fields that must be filled.

/** How the goal reaches the brief. */
export const GOAL_QUESTION = "What the website must bring the business";
export const GOALS = {
  calls: "Phone calls",
  leads: "Leads and enquiries",
  bookings: "Bookings",
  orders: "Orders and sales",
  visits: "Visits to my place",
  work: "Show my work",
  signups: "Donations or sign-ups",
};
const GOAL_TEXT = {
  calls: "People call you straight from the page",
  leads: "People fill in a form and you get back to them",
  bookings: "People ask for an appointment, a table or a place",
  orders: "People see what you sell and order it",
  visits: "People find your address and opening hours",
  work: "People see what you have done before they contact you",
  signups: "People give, join or leave their email",
};

/** The goals picked, as keys. Something typed by hand still reaches the AI, as text. */
export const goalsOf = (brief) => {
  const picked = (brief.x_goals ?? "").split(", ");
  return Object.keys(GOALS).filter((key) => picked.includes(GOALS[key]));
};

/** The steps for this brief, in order. examples: starters for the business description. */
export function siteSteps(brief, examples) {
  const goals = goalsOf(brief);
  const wants = (...keys) => keys.some((key) => goals.includes(key));
  const long = (name, label, max = 600) => [{ name, label, max, long: true }];
  return [
    { label: "Name", ask: () => "Great, a website. What's the business called?", fields: [{ name: "name", label: "Business name", max: 60, autoComplete: "organization" }], required: true },
    { label: "Business", ask: (b) => `Nice. Tell me about ${b.name}: what do you do, for whom, and why do customers choose you?`, fields: long("offer", "What you do and why customers choose you", 1200), required: true, options: examples, fillOnly: true, title: "Start from an example" },
    { label: "Goal", ask: (b) => `Why do you want this website? Pick what ${b.name} needs most. My next questions and the page itself depend on it.`, title: "What should the website bring you?", extra: GOAL_QUESTION, fields: [{ name: "x_goals", label: "What the website should bring you", max: 300 }], required: true, options: Object.keys(GOALS).map((key) => ({ label: GOALS[key], description: GOAL_TEXT[key] })), multi: true },
    { label: "Services", ask: () => "List your services or products, one per line. Add a price only if you want it on the site.", extra: "Services or products", fields: long("x_services", "One service per line", 800) },
    { label: "Areas", ask: () => "Which areas do you serve? Name the towns or districts.", extra: "Areas served", fields: [{ name: "x_areas", label: "Towns or districts, for example Leeds and Bradford", max: 300 }], options: ["Only at our own address", "The whole country", "Online, anywhere"] },
    wants("calls", "bookings", "visits") && { label: "Hours", ask: () => (wants("bookings", "visits") ? "When are you open?" : "When can people call you?"), fields: [{ name: "hours", label: "For example Monday to Friday, 9:00 to 17:00", max: 120 }] },
    wants("leads") && { label: "Form", ask: () => "What do you need to know from people who ask for a quote or more information?", title: "What should the form ask?", extra: "What the enquiry form asks", fields: [{ name: "x_form", label: "What the form asks", max: 300 }], options: ["Name and phone number", "Email address", "Which service they need", "Their address or area", "Their budget", "A day and time that suits them"], multi: true },
    wants("bookings") && { label: "Booking", ask: () => "How does a booking work with you?", extra: "How booking works", fields: [{ name: "x_booking", label: "How booking works", max: 300 }], options: ["They ask for a time and we confirm it", "They call us to book", "They write to us to book"] },
    wants("orders") && { label: "Ordering", ask: () => "How do people order, and how do they get it?", extra: "How ordering works", fields: [{ name: "x_orders", label: "How ordering works", max: 300 }], options: ["They write to us and we send a price", "They order by phone", "They order and collect it from us", "They order and we deliver"], multi: true },
    wants("work") && { label: "Work", ask: () => "Which projects or results are you proud of? A line for each is enough.", extra: "Work to show", fields: long("x_work", "One project per line") },
    wants("signups") && { label: "Sign-ups", ask: () => "What do people join or give to, and what happens after that?", extra: "Donations or sign-ups", fields: long("x_signups", "What they join or give to") },
    { label: "Trust", ask: () => "What is true about you that helps people trust you? Years in business, licences, guarantees, awards. I never make these up, so the site only says what you tell me.", extra: "True facts that build trust", fields: long("x_trust", "Years, licences, guarantees, awards") },
    { label: "Contact", ask: () => `How should customers reach you?${wants("calls") ? " I need the phone number, because you want calls." : ""}${wants("leads") ? " I need the email, because you want enquiries." : ""} Leave out anything you don't want on the site.`, fields: [{ name: "phone", label: "Phone", type: "tel", max: 40 }, { name: "email", label: "Email", type: "email", max: 120 }, { name: "location", label: "Address", max: 160 }], needs: [wants("calls") && "phone", wants("leads") && "email"].filter(Boolean) },
  ].filter(Boolean);
}
