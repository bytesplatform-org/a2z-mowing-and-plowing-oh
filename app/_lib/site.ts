/**
 * Everything the homepage says about the business, in one place.
 *
 * TODO(client): every value marked TODO is a placeholder written for the build.
 * Confirm phone, email, service area and the service list with the client
 * before launch. Nothing on the page states a price, rating or review count.
 */

export const BIZ = {
  name: "A2Z Mowing & Plowing",
  short: "A2Z",
  state: "Ohio",
  region: "Southeast Ohio", // TODO(client): confirm the area they cover
  phone: "740-000-0000", // TODO(client): real number
  email: "hello@a2zmowingandplowing.com", // TODO(client): real inbox
} as const;

export const LINKS = {
  phone: `tel:+1${BIZ.phone.replace(/\D/g, "")}`,
  sms: `sms:+1${BIZ.phone.replace(/\D/g, "")}`,
  email: `mailto:${BIZ.email}`,
} as const;

export const NAV = [
  { label: "Services", href: "#services" },
  { label: "Seasons", href: "#seasons" },
  { label: "How it works", href: "#process" },
  { label: "Service area", href: "#area" },
] as const;

export type Season = "summer" | "winter";

export type Service = {
  title: string;
  season: Season;
  blurb: string;
  icon: "mower" | "trimmer" | "leaf" | "mulch" | "hedge" | "plow" | "salt" | "shovel";
};

// TODO(client): trim or extend to match what the crew actually offers.
export const SERVICES: Service[] = [
  { title: "Lawn mowing", season: "summer", icon: "mower", blurb: "Weekly or bi-weekly cuts at the right height, with clippings blown off every hard surface." },
  { title: "Edging & trimming", season: "summer", icon: "trimmer", blurb: "Crisp lines along drives, walks and beds, plus string-trim around every post and tree." },
  { title: "Hedges & shrubs", season: "summer", icon: "hedge", blurb: "Shaping and trimming that keeps the front of the house looking cared for." },
  { title: "Mulch & beds", season: "summer", icon: "mulch", blurb: "Fresh mulch, weeded beds and clean borders, put down in spring and topped up when it fades." },
  { title: "Spring & fall cleanup", season: "summer", icon: "leaf", blurb: "Leaves, sticks and storm debris raked, bagged and hauled before the season turns." },
  { title: "Snow plowing", season: "winter", icon: "plow", blurb: "Driveways and lots pushed clear after each snowfall, so you can get out in the morning." },
  { title: "Salt & de-icing", season: "winter", icon: "salt", blurb: "Salt on drives, steps and walkways so the ice doesn't come back after the plow leaves." },
  { title: "Walks & steps", season: "winter", icon: "shovel", blurb: "Hand-shoveled sidewalks, porches and steps, the spots a plow truck can't reach." },
];

export const STEPS = [
  { n: "01", title: "Tell us about the property", body: "Call, text or send the form. Address, what you need, and how often." },
  { n: "02", title: "Get a straight quote", body: "We walk the property and give you one price per visit or per season. No surprises." },
  { n: "03", title: "We show up on schedule", body: "Same day each week in summer. After every snowfall in winter. You don't have to call twice." },
] as const;

// TODO(client): replace with the real towns they serve.
export const AREAS = ["Nelsonville", "Athens", "Logan", "The Plains", "Glouster", "Buchtel", "Haydenville", "Chauncey"] as const;

/** Three plain promises shown in the hero and the "why us" grid. TODO(client): confirm each one is true. */
export const PROMISES = [
  { title: "One crew, all year", body: "The people who cut your grass in July are the people who clear your drive in January." },
  { title: "Fully insured", body: "Every job is covered, from the first cut to the last push." },
  { title: "Free estimates", body: "We look at the property and quote it before any work starts." },
  { title: "Storm-ready", body: "When snow is in the forecast, the trucks are loaded and salted the night before." },
] as const;
