// The words, prices and people on the Pingdeck site. Change this file to make it yours.
const photo = (name) => `/gallery/photos/${name}.webp`;

export const NAV = [["Try it", "#try"], ["What it checks", "#checks"], ["Status page", "#status"], ["Services", "#services"], ["Pricing", "#pricing"], ["Questions", "#faq"]];

// The film in the hero: one bad night in four scenes.
export const SCENES = [
  { id: "watch", label: "Watching", time: "03:12:04", text: "Five regions open your site every ten seconds." },
  { id: "down", label: "It breaks", time: "03:12:14", text: "The checkout stops answering. Two regions agree." },
  { id: "call", label: "One call", time: "03:12:39", text: "Eli is on duty, so only Eli's phone rings." },
  { id: "fixed", label: "Back up", time: "03:19:20", text: "Fixed in seven minutes. The shop opens as normal." },
];

export const REGIONS = [
  { id: "dublin", name: "Dublin", lon: -6, lat: 53, ms: 38 },
  { id: "virginia", name: "Virginia", lon: -78, lat: 38, ms: 91 },
  { id: "tokyo", name: "Tokyo", lon: 139, lat: 36, ms: 164 },
  { id: "saopaulo", name: "São Paulo", lon: -47, lat: -23, ms: 187 },
  { id: "sydney", name: "Sydney", lon: 150, lat: -33, ms: 212 },
];
export const SITE = { lon: 32, lat: 22 };

export const MOMENTS = [
  { at: 0, title: "A check fails", text: "Dublin asks for your home page and gets an error. Nobody is woken for one bad answer." },
  { at: 10, title: "A second region agrees", text: "Virginia tries the same page. It fails there too, so the network in Dublin is not to blame." },
  { at: 25, title: "One phone rings", text: "The person on duty gets a call that says what broke, where, and since when." },
  { at: 30, title: "Customers can read why", text: "Your status page changes by itself, so your inbox stays quiet while you work." },
];

export const PROBLEMS = [
  { id: "down", label: "Site is down", to: ["call", "text", "page"] },
  { id: "slow", label: "Site is slow", to: ["chat", "summary"] },
  { id: "certificate", label: "Certificate runs out", to: ["email", "summary"] },
];
export const CHANNELS = [
  { id: "call", label: "Phone call" },
  { id: "text", label: "Text message" },
  { id: "page", label: "Status page" },
  { id: "chat", label: "Team chat" },
  { id: "email", label: "Email" },
  { id: "summary", label: "Morning summary" },
];

export const PEOPLE = [
  { id: "eli", name: "Eli", photo: photo("person-2") },
  { id: "mia", name: "Mia", photo: photo("person-1") },
  { id: "ravi", name: "Ravi", photo: photo("person-4") },
];
export const NIGHTS = [["Mon", "eli"], ["Tue", "mia"], ["Wed", "ravi"], ["Thu", "eli"], ["Fri", "mia"], ["Sat", "ravi"], ["Sun", "eli"]];

export const SERVICES = [
  { title: "Set up with you", text: "One 30-minute call. We add your sites, write the first checks and ring your phone as a test.", photo: photo("pair-debug"), alt: "Two people looking at code on a monitor together" },
  { title: "Move from another tool", text: "Send us your old list of checks. We bring it over and run both side by side for a week.", photo: photo("laptop-hands"), alt: "Hands typing on a laptop by a window" },
  { title: "Review a bad night", text: "After a long outage we go through the timeline together and write the notes for your team.", photo: photo("sticky-notes"), alt: "A team placing sticky notes on a white wall" },
  { title: "Watch private servers", text: "A small agent checks machines that are not on the public internet, from inside your network.", photo: photo("server-rack"), alt: "Server racks with yellow cables" },
];

export const PROMISES = [
  { title: "Ring your own phone", text: "Break a test page during the trial and time the call. You will know if it works before you pay." },
  { title: "Miss one, pay nothing", text: "If your site was down and we did not alert you, that month is free." },
  { title: "Every check is yours", text: "Download all raw results as a CSV file, whenever you want, on both plans." },
];

export const PLANS = [
  { id: "free", name: "Side project", month: 0, year: 0, text: "For the site you run in the evenings.", items: ["3 sites", "A check every minute", "Alerts by email", "Raw data as CSV"], action: "Start free" },
  { id: "team", name: "On call", month: 24, year: 19, text: "For the site that pays the bills. One price for the whole team.", items: ["50 sites", "A check every 10 seconds", "Phone calls and texts", "On-duty rota", "Status page on your domain", "Raw data as CSV"], action: "Try it for 14 days" },
];

export const FAQ = [
  { title: "Do I install anything?", content: "No. Paste a web address and the first check runs within a minute. Only private servers need the small agent." },
  { title: "What counts as down?", content: "Two regions must fail the same check. A slow network in one place never wakes you." },
  { title: "What if the person on duty sleeps through it?", content: "We call twice, two minutes apart. Then we call the next person on the rota." },
  { title: "Can customers see the status page?", content: "Yes, on your own domain. You choose which services are listed, and you can edit every message." },
  { title: "Will the checks slow my site down?", content: "No. One check is one small page request, and five regions take turns." },
  { title: "Can I stop at any time?", content: "Yes, from the billing page. Paid plans run to the end of the month you paid for." },
];
