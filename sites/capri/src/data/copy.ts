import { SITE, tours, minPrice, maxPrice, type Lang } from "./capri";

export const path = {
  home: { it: "/", en: "/en/" },
  departure: { it: (slug: string) => `/escursioni-capri-da/${slug}/`, en: (slug: string) => `/en/boat-tours-from/${slug}/` },
  theme: { it: (slug: string) => `/tour-capri/${slug}/`, en: (slug: string) => `/en/capri-tours/${slug}/` },
};

export const faq = (lang: Lang) => {
  const n = tours.length;
  if (lang === "en") return [
    { id: "price", topic: "price", q: "How much do boat tours to Capri cost?", a: `In this catalogue the ${n} boat tours start from €${minPrice} per person and go up to €${maxPrice}. Prices and availability are shown on the booking page of each tour.` },
    { id: "departures", topic: "departure", q: "Where can I leave from for a boat tour to Capri?", a: "Tours depart from Sorrento, Naples, Positano, Amalfi, Salerno, Rome and other points on the Amalfi Coast. Each departure has its own page with the tours that leave from there." },
    { id: "blue-grotto", topic: "grotta", q: "Is the Blue Grotto included in boat tours?", a: "Many tours include a stop at the Blue Grotto. Check the tour description: the entrance and the rowboat transfer are not always included in the price." },
  ];
  return [
    { id: "prezzo", topic: "prezzo", q: "Quanto costano le escursioni in barca a Capri?", a: `In questo catalogo le ${n} escursioni in barca partono da ${minPrice} € a persona e arrivano fino a ${maxPrice} €. Prezzi e disponibilità sono indicati nella pagina di prenotazione di ogni tour.` },
    { id: "partenze", topic: "partenza", q: "Da dove si parte per un giro in barca a Capri?", a: "Le escursioni partono da Sorrento, Napoli, Positano, Amalfi, Salerno, Roma e da altri punti della Costiera Amalfitana. Ogni partenza ha una pagina dedicata con i tour che salpano da lì." },
    { id: "grotta", topic: "grotta", q: "La Grotta Azzurra è inclusa nelle escursioni in barca?", a: "Molti tour includono una sosta alla Grotta Azzurra. Controlla la descrizione del tour: l'ingresso e il trasbordo in barchetta non sono sempre compresi nel prezzo." },
  ];
};

export const copy = {
  it: {
    h1: `Escursioni in barca a Capri: ${tours.length} tour con prezzi reali`,
    answer: `Da Sorrento, Napoli, Positano e Amalfi: ${tours.length} escursioni in barca a Capri, da ${minPrice} € a persona.`,
    catalogTitle: "Tutte le escursioni in barca a Capri",
    catalogIntro: "Ordinate per numero di recensioni. Filtra per partenza, tipo di giro e durata.",
    departureTitle: "Parti da dove sei",
    departureIntro: "Ogni partenza ha la sua pagina con i tour che salpano da lì.",
    departureNote: "I tour sono elencati solo se hanno almeno due opzioni reali per quel punto di partenza.",
    typesTitle: "Scegli il tipo di giro",
    faqTitle: "Domande frequenti",
    finalTitle: "Scegli la tua escursione in barca a Capri",
    finalText: "Confronta le partenze, la durata e il prezzo di ogni tour, poi prenota sulla scheda ufficiale.",
    finalButton: "Vedi i tour",
    sticky: "Vedi i tour",
    skip: "Vai al contenuto",
    footerNote: "Questo sito raccoglie tour in barca a Capri e offre link di prenotazione. Prezzi e disponibilità sono quelli della scheda del fornitore.",
    affiliate: "Alcuni link portano a schede di prenotazione con cui il sito può ricevere una commissione, senza costi aggiuntivi per chi prenota.",
    builtFor: "Pagina in pre-lancio.",
    langSwitch: { it: "Italiano", en: "English" },
    home: "Home",
  },
  en: {
    h1: `Boat tours to Capri: ${tours.length} trips with real prices`,
    answer: `From Sorrento, Naples, Positano and Amalfi: ${tours.length} boat tours to Capri, from €${minPrice} per person.`,
    catalogTitle: "All boat tours to Capri",
    catalogIntro: "Sorted by number of reviews. Filter by departure, type of trip and duration.",
    departureTitle: "Pick where you leave from",
    departureIntro: "Each departure has its own page with the tours that leave from there.",
    departureNote: "Tours are listed only when there are at least two real options for that departure point.",
    typesTitle: "Choose the type of trip",
    faqTitle: "Frequently asked questions",
    finalTitle: "Choose your boat tour to Capri",
    finalText: "Compare the departure, duration and price of each tour, then book on the official listing.",
    finalButton: "See the tours",
    sticky: "See the tours",
    skip: "Skip to content",
    footerNote: "This site lists boat tours to Capri and offers booking links. Prices and availability are those on the provider's listing.",
    affiliate: "Some links lead to booking pages that may pay this site a commission, at no extra cost to the person booking.",
    builtFor: "Pre-launch page.",
    langSwitch: { it: "Italiano", en: "English" },
    home: "Home",
  },
} as const;

export const sameSiteUrl = (p: string) => new URL(p, SITE.origin).toString();
