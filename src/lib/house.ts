import { asset } from "./config";

const a = (name: string) => asset(`/foto/accommodatie/${name}.webp`);

// Inhoud uit de aangeleverde teksten en Booking.com. Foto's zijn de oude foto's van Booking.com.
// TODO: klantdata. Vervangen door de nieuwe foto's van Marith (public/foto/accommodatie/).

// Homepage: het appartement in het algemeen, zonder de twee boekvormen te noemen. De keuze staat op /accommodatie.
export const HOUSE_FACTS: { value: string; label: string; note?: string }[] = [
  { value: "Max 4", label: "personen" },
  { value: "Eigen", label: "terras" },
  { value: "Privé", label: "wellness", note: "(optioneel)" },
];

export type Room = { key: string; title: string; text: string; image: string; alt: string };

// TODO: klantdata. Welke slaapkamer en badkamer bij het appartement voor 2 horen is een aanname (slaapkamer-2 en
// badkamer-2); bevestigen met de eigenaar en vervangen door de nieuwe foto's.
const LIVING: Room = {
  key: "woonkamer",
  title: "Woonkamer",
  text: "Gezellig ingericht, met tuindeuren die direct op het terras uitkomen.",
  image: a("woonkamer-2"),
  alt: "Woonkamer met bank, fauteuils en televisie",
};
// TODO: klantdata. Er is nog geen foto van de keuken (staat op de fotolijst); tot die tijd het terras.
const TERRACE: Room = {
  key: "terras",
  title: "Terras",
  text: "Je eigen terras met tuinset en vrij uitzicht over de weilanden.",
  image: a("terras"),
  alt: "Terras met tuinset en vrij uitzicht over de weilanden",
};
const BEDROOM: Room = {
  key: "slaapkamer",
  title: "Slaapkamer",
  text: "Ruim tweepersoonsbed en een eigen badkamer met toilet.",
  image: a("slaapkamer-2"),
  alt: "Slaapkamer met tweepersoonsbed, nachtkastjes en sfeerverlichting",
};
const BATHROOM: Room = {
  key: "badkamer",
  title: "Badkamer",
  text: "Inloopdouche, wastafel en toilet, direct naast de slaapkamer.",
  image: a("badkamer-2"),
  alt: "Badkamer met inloopdouche, wastafelmeubel en toilet",
};

/** Ruimtes van het appartement voor 2. Ook de fotorij op de homepage: daar staan alleen foto's van het appartement voor 2. */
export const ROOMS: Room[] = [LIVING, TERRACE, BEDROOM, BATHROOM];

/** Ruimte op de pagina van een verblijf: foto, naam en wat je er vindt. */
export type StayRoom = Room & { items: string[] };

// TODO: klantdata. Wat er per ruimte staat komt uit de aangeleverde teksten en de foto's; laten nalopen.
const LIVING_ITEMS = ["Bank, fauteuils en televisie", "Volledig uitgeruste keuken", "Tuindeuren naar het terras"];
const TERRACE_ITEMS = ["Tuinset op je eigen terras", "Uitzicht over de weilanden", "Buitenhaard en barbecue"];
const BATH_ITEMS = ["Inloopdouche", "Wastafel", "Toilet"];

const STAY_ROOMS_2: StayRoom[] = [
  { ...LIVING, title: "Woonkamer en keuken", items: LIVING_ITEMS },
  { ...TERRACE, title: "Terras en tuin", items: TERRACE_ITEMS },
  { ...BEDROOM, items: ["Ruim tweepersoonsbed", "Eigen badkamer ernaast", "Kinderbedje op verzoek"] },
  { ...BATHROOM, items: BATH_ITEMS },
];

/** Appartement voor 4: dezelfde leefruimtes, plus de tweede slaapkamer en badkamer. */
const STAY_ROOMS_4: StayRoom[] = [
  { ...LIVING, title: "Woonkamer en keuken", image: a("woonkamer-3"), alt: "Lichte woonkamer met bank, fauteuils, salontafel en een eiken buffetkast", items: LIVING_ITEMS },
  { ...TERRACE, title: "Terras en tuin", image: a("terras-huis"), alt: "Het terras met de tuinset in de zon, voor het appartement", items: TERRACE_ITEMS },
  { ...BEDROOM, key: "slaapkamer-1", title: "Eerste slaapkamer", items: ["Ruim tweepersoonsbed", "Eigen badkamer", "Kinderbedje op verzoek"] },
  {
    key: "slaapkamer-2",
    title: "Tweede slaapkamer",
    text: "Onder het schuine dak, met twee bedden en ook een eigen badkamer.",
    image: a("slaapkamer-3"),
    alt: "Tweede slaapkamer met twee bedden onder het schuine dak",
    items: ["Twee bedden", "Onder het schuine dak", "Eigen badkamer"],
  },
  { ...BATHROOM, title: "Twee badkamers", items: ["Bij elke slaapkamer een badkamer", "Inloopdouche en wastafel", "Toilet"] },
];

// Eén appartement, twee manieren van boeken. Bij het appartement voor 2 zijn de tweede slaapkamer en badkamer op slot.
// Beide delen één agenda en zijn dus nooit tegelijk te boeken. De keuze staat alleen op /accommodatie.
export type StayOption = {
  stay: 2 | 4;
  title: string;
  /** Uitnodigende zin in het keuzevlak en de paginakop */
  lead: string;
  /** Kerncijfers, groot weergegeven zoals in de home-hero */
  facts: { value: string; label: string }[];
  /** Voor wie dit verblijf is, klein boven de naam */
  audience: string;
  /** Kop en intro van de sectie met de ruimtes */
  roomsTitle: string;
  roomsText: string;
  /** Regel over wat er dicht is of extra kan */
  note: string;
  /** Dezelfde regel, kort, voor in het keuzevlak */
  noteShort: string;
  image: string;
  rooms: StayRoom[];
};

export const STAYS: Record<2 | 4, StayOption> = {
  2: {
    stay: 2,
    title: "Appartement voor 2",
    audience: "Met z'n tweeën",
    lead: "Met z'n tweeën in alle rust. Woonkamer, keuken en terras zijn helemaal van jullie.",
    facts: [
      { value: "1", label: "slaapkamer" },
      { value: "1", label: "badkamer" },
      { value: "2", label: "personen" },
    ],
    note: "De tweede slaapkamer en badkamer zijn op slot. Er verblijft verder niemand.",
    noteShort: "Tweede slaapkamer en badkamer op slot",
    image: a("slaapkamer-1"),
    rooms: STAY_ROOMS_2,
    roomsTitle: "Wat je met z'n tweeën gebruikt",
    roomsText: "De tweede slaapkamer en badkamer zijn op slot. Er verblijft verder niemand in het appartement.",
  },
  4: {
    stay: 4,
    title: "Appartement voor 4",
    audience: "Met 3 of 4 personen",
    lead: "Het hele appartement open, voor gezin, vrienden of collega's. Ieder een eigen slaapkamer en badkamer.",
    facts: [
      { value: "2", label: "slaapkamers" },
      { value: "2", label: "badkamers" },
      { value: "4", label: "personen" },
    ],
    note: "Met 2 of 3 personen kan ook, met korting. Handig als je ieder een eigen slaapkamer wilt.",
    noteShort: "Ook met 2 of 3 personen, met korting",
    image: a("terras-huis"),
    rooms: STAY_ROOMS_4,
    roomsTitle: "Het hele appartement is open",
    roomsText: "Twee slaapkamers, elk met een eigen badkamer. Met 2 of 3 personen kan ook, met korting.",
  },
};

// Per groep één foto die in de sectie meewisselt. TODO: klantdata, vervangen door de foto's van Marith.
export type AmenityGroup = { title: string; items: string[]; image: string; alt: string };

export const AMENITIES: AmenityGroup[] = [
  {
    title: "Wonen en koken",
    items: ["Ruime woonkamer met televisie", "Volledig uitgeruste keuken", "Gratis wifi", "Rookvrij"],
    image: a("woonkamer-3"),
    alt: "Lichte woonkamer met bank, fauteuils, salontafel en een eiken buffetkast",
  },
  {
    title: "Slapen",
    items: ["Ruime slaapkamers", "Elke slaapkamer een eigen badkamer", "Geschikt voor maximaal 4 personen", "Kinderbedje op verzoek (0 tot 3 jaar)"],
    image: a("badkamer-wastafel"),
    alt: "Wastafel in de badkamer, met doorkijk naar het bed in de slaapkamer",
  },
  {
    title: "Buiten",
    items: ["Eigen terras", "Tuin met uitzicht over de weilanden", "Buitenhaard en barbecue", "Gratis parkeren"],
    image: a("terras-huis"),
    alt: "Het terras met de tuinset in de zon, voor het appartement",
  },
  {
    title: "Wellness",
    items: ["Privé wellness, volledig voor jullie alleen", "Sauna, jacuzzi en Turks stoombad", "Bij je verblijf of los te boeken", "Onbemand: alle rust en privacy"],
    image: asset("/foto/wellness/sauna-warm.webp"),
    alt: "Sauna met houten banken, saunastenen en warm licht",
  },
];

/** Wellness De Zandloper: sectie op de homepage (zelfde opbouw als de kennismaking in het ontwerp) */
export const WELLNESS = {
  title: "Even helemaal ontspannen",
  image: asset("/foto/wellness/samen.webp"),
  alt: "Twee gasten in badjas in de sauna",
  // Carrousel in de wellness-sectie. TODO: klantdata, stockfoto's vervangen door foto's van de echte wellness.
  images: [
    { src: asset("/foto/wellness/samen.webp"), alt: "Twee gasten in badjas in de sauna", caption: "Samen in de sauna" },
    { src: asset("/foto/wellness/jacuzzi.webp"), alt: "Jacuzzi met warm licht", caption: "Jacuzzi" },
    { src: asset("/foto/wellness/sauna-glas.webp"), alt: "Stoomruimte achter een glazen deur", caption: "Turks stoombad" },
    { src: asset("/foto/wellness/sauna-warm.webp"), alt: "Sauna met houten banken en een emmer bij de saunakachel", caption: "Sauna" },
    { src: asset("/foto/wellness/regendouche.webp"), alt: "Regendouche naast de sauna", caption: "Regendouche", position: "50% 0%" },
  ],
  // Uit de aangeleverde teksten (Teksten.pdf, Wellness De Zandloper)
  story: [
    "Bij De Zandloper kun je gebruikmaken van een privé wellness. De wellness is volledig voor jullie alleen en is onbemand.",
    "Je hoeft dus met niemand rekening te houden. Je hebt alle privacy en maakt er rustig je eigen moment van.",
    "De wellness is een fijne aanvulling op je verblijf, maar is ook los te boeken. Even ontspannen na een wandeling of fietstocht, of omdat je zin hebt in wat rust.",
    "Geen drukte, geen andere gasten. Een moment voor jezelf.",
  ],
  // Staande foto bij het eerste onderdeel (sauna) in de wellness-sectie op home. TODO: klantdata, stockfoto.
  tall: { image: asset("/foto/wellness/bank.webp"), alt: "Houten bank in de sauna, warm verlicht" },
  // De drie onderdelen met elk een eigen foto (home en de fotokaart op /accommodatie)
  facts: [
    { value: "Sauna", label: "Opwarmen tussen het hout", image: asset("/foto/wellness/samen.webp"), alt: "Twee gasten in badjas in de sauna", position: "50% 25%" },
    { value: "Turks stoombad", label: "Zachte, vochtige warmte", image: asset("/foto/wellness/sauna-glas.webp"), alt: "Stoomruimte achter een glazen deur", position: "50% 50%" },
    { value: "Jacuzzi", label: "Bruisend water om in weg te zakken", image: asset("/foto/wellness/jacuzzi.webp"), alt: "Jacuzzi met warm licht", position: "50% 60%" },
  ],
};
