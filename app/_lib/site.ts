/**
 * Everything the homepage says about the business, in one place.
 * Copy, services, towns, FAQ and photos come from the client's previous site
 * (a2zmowingandplowingoh.com) and the brief they sent. Nothing here states a
 * price, a rating or a review count; reviews live on their Google profile.
 */

export const BIZ = {
  name: "A2Z Mowing and Plowing",
  legal: "A2Z Mowing & Plowing LLC",
  owners: "Alec and Zach Taylor",
  city: "Nelsonville",
  state: "Ohio",
  region: "Nelsonville & Athens County",
  phone: "(740) 818-9770",
} as const;

export const LINKS = {
  phone: "tel:+17408189770",
  sms: "sms:+17408189770",
  google: "https://share.google/Xd6GYmiadT89zkGOf",
  facebook: "https://www.facebook.com/people/A2Z-Mowing-and-Plowing/61574303973983/",
} as const;

/** The client's existing LeadConnector form, so requests keep landing in their CRM. */
export const LEAD_FORM = {
  id: "OJlS3Vs9xCbJrhgJMfE6",
  src: "https://api.leadconnectorhq.com/widget/form/OJlS3Vs9xCbJrhgJMfE6",
  script: "https://link.msgsndr.com/js/form_embed.js",
  name: "Client Website Form ",
  height: 742,
} as const;

export const NAV = [
  { label: "Services", href: "#services" },
  { label: "Service area", href: "#area" },
  { label: "About", href: "#about" },
  { label: "Our work", href: "#work" },
  { label: "FAQ", href: "#faq" },
] as const;

export type Photo = { src: string; alt: string; w: number; h: number };

const p = (name: string, alt: string, w: number, h: number): Photo => ({ src: `/photos/${name}.jpg`, alt, w, h });

export const PHOTOS = {
  brothers: p("brothers", "Alec and Zach Taylor in A2Z shirts on a front porch", 1350, 1800),
  team: p("team", "The A2Z crew in company shirts looking out over a lake", 1800, 1350),
  mowerStripes: p("mower-stripes", "A red zero-turn mower parked by a mailbox in front of a freshly striped lawn", 1800, 1013),
  lawnMailbox: p("lawn-mailbox", "Striped front lawn of a small house with the mower at the curb", 1800, 1350),
  houseStripes: p("house-stripes", "Large two-story house behind a deep-striped front lawn", 1350, 1800),
  curvedStripes: p("curved-stripes", "Curved mowing stripes following a driveway in a neighborhood", 1350, 1800),
  hillside: p("hillside-stripes", "Striped grass running up a steep hillside", 1012, 1800),
  stripesField: p("stripes-field", "Long striped field in front of a single-story building", 1012, 1800),
  mowersSlope: p("mowers-slope", "Two red mowers on a striped slope", 1012, 1800),
  fallYard: p("fall-yard", "Red maple over a fenced backyard lawn covered in fallen leaves", 1800, 1200),
  mowersAutumn: p("mowers-autumn", "Two red zero-turn mowers on a walkway between duplexes in fall", 1013, 1800),
  commercialLawn: p("commercial-lawn", "Striped lawn in front of a commercial tire shop", 1013, 1800),
  commercialMowing: p("commercial-mowing", "Mowing the lawn beside a commercial building and parking lot", 1013, 1800),
  crewTrailer: p("crew-trailer", "Two mowers, an enclosed trailer and the work truck lined up at a job", 1800, 1013),
  mulchBeds: p("mulch-beds", "Fresh black mulch beds along the front of a brick house", 1350, 1800),
  lotMulch: p("lot-mulch", "Mulched tree islands in a store parking lot", 1800, 1350),
  trailerMulch: p("trailer-mulch", "Work truck towing a trailer stacked with mulch bags", 1800, 1350),
  landscapeBed: p("landscape-bed", "Ornamental grasses and shrubs in a curved bed by a brick house", 1350, 1800),
  deckLandscaping: p("deck-landscaping", "New planting bed wrapped around a backyard deck", 1350, 1800),
  stonePlantings: p("stone-plantings", "Shrubs and a young tree planted with a stone border beside a house", 1350, 1800),
  bedCleanup: p("bed-cleanup", "Raking out an overgrown bed along a brick porch", 1350, 1800),
  debrisTrailer: p("debris-trailer", "Loading yard debris onto the dump trailer at a commercial property", 1350, 1800),
  excavator: p("excavator", "Mini excavator regrading a rutted alley behind houses", 1397, 1800),
  grading: p("grading", "Side yard reshaped and seeded beside new stone steps", 1350, 1800),
  plowLot: p("plow-lot", "Two plow trucks clearing a business parking lot after snow", 1350, 1800),
  saltTruck: p("salt-truck", "Salt spreader on the back of a pickup in a slushy lot", 1350, 1800),
  truckSnow: p("truck-snow", "A2Z truck with a plow beside a pushed-up snowbank", 1013, 1800),
  truckSnowWide: p("truck-snow-wide", "A2Z plow truck next to a high bank of plowed snow", 1800, 1013),
} as const;

export type Season = "summer" | "winter";

export type Service = {
  title: string;
  season: Season;
  who: "Homes" | "Businesses" | "Homes & businesses";
  blurb: string;
  icon: "mower" | "trimmer" | "leaf" | "mulch" | "hedge" | "plow" | "salt" | "shovel";
  photo: Photo;
};

export const SERVICES: Service[] = [
  { title: "Lawn mowing", season: "summer", who: "Homes", icon: "mower", photo: PHOTOS.houseStripes, blurb: "Weekly and biweekly mowing across Athens County, cut at the right height and trimmed every visit." },
  { title: "Commercial lawn maintenance", season: "summer", who: "Businesses", icon: "mower", photo: PHOTOS.commercialMowing, blurb: "Grounds care for businesses, rentals and multi-unit property, on a schedule you don't have to chase." },
  { title: "Trimming & edging", season: "summer", who: "Homes & businesses", icon: "trimmer", photo: PHOTOS.curvedStripes, blurb: "String trimming and hard edging on every visit, so the lawn reads as finished instead of just cut." },
  { title: "Mulch installation", season: "summer", who: "Homes & businesses", icon: "mulch", photo: PHOTOS.mulchBeds, blurb: "Beds edged, weeded and mulched to an even depth." },
  { title: "Landscaping & planting", season: "summer", who: "Homes & businesses", icon: "hedge", photo: PHOTOS.deckLandscaping, blurb: "New beds, shrubs, ornamental plantings and stone work, built to be maintained after they go in." },
  { title: "Grading & seeding", season: "summer", who: "Homes & businesses", icon: "shovel", photo: PHOTOS.excavator, blurb: "Rough, rutted and bare ground reshaped, seeded and strawed, so a yard can be mowed instead of fought with." },
  { title: "Yard cleanup", season: "summer", who: "Homes & businesses", icon: "leaf", photo: PHOTOS.debrisTrailer, blurb: "Spring and fall cleanups, leaf removal and overgrown property reclaimed, with debris hauled off on our own trailer." },
  { title: "Commercial snow plowing", season: "winter", who: "Businesses", icon: "plow", photo: PHOTOS.plowLot, blurb: "Parking lots, drive aisles and commercial access cleared through the storm, so you open on time." },
  { title: "Residential snow plowing", season: "winter", who: "Homes", icon: "plow", photo: PHOTOS.truckSnow, blurb: "Driveways cleared after the storm, including the steep ones and the bank the city plow leaves across your entrance." },
  { title: "Salting & de-icing", season: "winter", who: "Homes & businesses", icon: "salt", photo: PHOTOS.saltTruck, blurb: "Salt for lots, drives, walks and entrances, including the refreeze that shows up after the plow has gone." },
];

export const STEPS = [
  { n: "01", title: "Tell us about the property", body: "Send the form or call and ask for Alec or Zach. The address, what you need done and the best way to reach you." },
  { n: "02", title: "We walk it, then quote it", body: "Square footage doesn't tell us much about slope, access or what's actually there, so for most properties we come look first." },
  { n: "03", title: "You go on the route", body: "Mowing on a rhythm we set with you through the growing season. Plowing and salting after the snow in winter." },
] as const;

/** Home base and the towns around it. Bearings and distances are rough, for the radar only. */
export const AREAS = [
  { name: "Athens", angle: 38, r: 0.9 },
  { name: "The Plains", angle: 22, r: 0.6 },
  { name: "Chauncey", angle: 62, r: 0.46 },
  { name: "Glouster", angle: -52, r: 0.82 },
  { name: "Buchtel", angle: -30, r: 0.3 },
  { name: "Hemlock", angle: -100, r: 0.86 },
  { name: "Logan", angle: -150, r: 0.84 },
] as const;

export const TOWNS = ["Nelsonville", ...AREAS.map((a) => a.name)];

export const PROMISES = [
  { title: "Two brothers, two seasons", body: "Alec and Zach run the route themselves, cutting grass all summer and pushing snow all winter." },
  { title: "Homes and businesses", body: "A good share of our work is commercial: businesses, rentals, multi-unit property, churches and offices." },
  { title: "We look before we quote", body: "Slope, access and what's in the ground change the job, so we walk the property first." },
  { title: "It leaves with us", body: "Brush, leaves and debris go on our own trailer, not in a pile by the curb." },
] as const;

export const FAQ = [
  {
    q: "What services do you offer?",
    a: "Through the growing season: lawn mowing, commercial grounds maintenance, trimming and edging, yard cleanups, mulch, landscaping and planting, and grading and seeding. Once the weather turns: residential and commercial snow plowing, and salting and de-icing.",
  },
  {
    q: "Which towns do you serve?",
    a: `We work out of Nelsonville and cover ${AREAS.map((a) => a.name).join(", ")}. If you're near one of those and not sure whether you're in range, call us and ask.`,
  },
  {
    q: "Do you work with businesses as well as homes?",
    a: "Yes, and a good share of our work is commercial. On the grounds side that's businesses, rental and multi-unit property, churches and offices. In winter it's plowing lots and drive aisles, plus salting the areas people walk.",
  },
  {
    q: "How do I get a quote?",
    a: "Send us a message through the form on this page or call us. For most properties we want to come look before quoting, because square footage alone doesn't tell us much about slope, access or what's actually there.",
  },
  {
    q: "How often will you mow my lawn?",
    a: "Most of our mowing customers sit on a regular route through the growing season, and we set the rhythm with you when you come on. Grass in southeast Ohio moves quickly in late spring and slows down in the heat of summer, so the right interval isn't the same in June as in August.",
  },
  {
    q: "My yard has gotten completely out of hand. Will you still take it?",
    a: "Yes. Overgrown property is a normal call for us. That's a yard cleanup rather than a mowing visit, because the brush, weeds and buildup have to come out and leave with us before a regular schedule makes sense. We quote those after walking the property.",
  },
  {
    q: "Do you salt, or only plow?",
    a: "Both, and they're separate passes. Plowing takes the snow off; salting deals with what's left bonded to the pavement and what refreezes overnight. Some properties get salted on days we never plow at all.",
  },
  {
    q: "What should I have ready before you come out?",
    a: "For mowing: gates unlocked, pets inside and anything loose picked up off the grass. For winter work: vehicles off the driveway or lot, and markers along the edges of the drive before the first snow so we can see where the pavement stops. Point out anything in the ground we should steer clear of once and we'll remember it.",
  },
] as const;

/** Photos for the "our work" mosaic, centre tile first. */
export const WORK = [
  PHOTOS.lawnMailbox,
  PHOTOS.commercialLawn,
  PHOTOS.plowLot,
  PHOTOS.deckLandscaping,
  PHOTOS.lotMulch,
  PHOTOS.truckSnowWide,
  PHOTOS.hillside,
  PHOTOS.stonePlantings,
  PHOTOS.crewTrailer,
];
