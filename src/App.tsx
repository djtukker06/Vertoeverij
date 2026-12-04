import { Suspense, lazy, useEffect } from "react";
import { Footer } from "./components/Footer";
import { BRAND_NAME } from "./components/Logo";
import { BookingProvider } from "./lib/booking";
import { LEGACY_PATHS, ROUTES, RouterProvider, useRouter } from "./lib/router";
import { HomePage } from "./pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";

// De homepage is een onepager. Losse pagina's (lazy geladen): accommodatie (keuze en de twee verblijven) en huisregels.
const AccommodationPage = lazy(() => import("./pages/AccommodationPage").then((m) => ({ default: m.AccommodationPage })));
const HouseRulesPage = lazy(() => import("./pages/HouseRulesPage").then((m) => ({ default: m.HouseRulesPage })));

const SITE_URL = "https://vertoeverijdezandloper.nl";

type Page = {
  title: string;
  description: string;
  render: () => React.ReactNode;
  /** Pagina's met dezelfde key blijven staan bij het wisselen (accommodatie: het gekozen vlak schuift open) */
  key?: string;
  /** Het keuzescherm is alleen een schermvullende kop, zonder footer eronder */
  footer?: boolean;
};

const PAGES: Record<string, Page> = {
  [ROUTES.home]: {
    title: `${BRAND_NAME} | Bed & Wellness in Kloosterhaar`,
    description: "Comfortabel appartement in het buitengebied van Kloosterhaar, met vrij uitzicht over de weilanden en een privé wellness.",
    render: () => <HomePage />,
  },
  [ROUTES.accommodation]: {
    title: `Accommodatie | ${BRAND_NAME}`,
    description: "Kies het appartement voor 2 of het appartement voor 4 bij De Zandloper in Kloosterhaar. Eén appartement, met één of twee slaapkamers en badkamers.",
    render: () => <AccommodationPage />,
    key: "accommodatie",
    footer: false,
  },
  [ROUTES.stay2]: {
    title: `Appartement voor 2 | ${BRAND_NAME}`,
    description: "Het appartement voor 2 bij De Zandloper: één slaapkamer met eigen badkamer, woonkamer, keuken en terras voor jullie samen.",
    render: () => <AccommodationPage stay={2} />,
    key: "accommodatie",
  },
  [ROUTES.stay4]: {
    title: `Appartement voor 4 | ${BRAND_NAME}`,
    description: "Het appartement voor 4 bij De Zandloper: twee slaapkamers, elk met eigen badkamer. Ook met 2 of 3 personen te boeken.",
    render: () => <AccommodationPage stay={4} />,
    key: "accommodatie",
  },
  [ROUTES.houseRules]: {
    title: `Huisregels | ${BRAND_NAME}`,
    description: "In- en uitchecken, kinderen, huisdieren en andere huisregels van De Zandloper.",
    render: () => <HouseRulesPage />,
  },
};

function Pages() {
  const { path, navigate } = useRouter();
  const legacy = LEGACY_PATHS[path];
  const page = PAGES[legacy ? ROUTES.home : path];

  // Oude adressen van de losse pagina's (bijv. /omgeving) naar de juiste sectie of pagina
  useEffect(() => {
    if (legacy) navigate(legacy);
  }, [legacy, navigate]);

  useEffect(() => {
    document.title = page?.title ?? `Pagina volgt | ${BRAND_NAME}`;
    document.querySelector('meta[name="description"]')?.setAttribute("content", page?.description ?? "");
    // Canonical en deel-informatie volgen de pagina (domein van de klant, ook op de Vercel-preview)
    const url = `${SITE_URL}${path === "/" ? "/" : path}`;
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", url);
    document.querySelector('meta[property="og:url"]')?.setAttribute("content", url);
    if (page) {
      document.querySelector('meta[property="og:title"]')?.setAttribute("content", page.title);
      document.querySelector('meta[property="og:description"]')?.setAttribute("content", page.description);
    }
  }, [page, path]);

  return (
    <>
      {/* key: elke pagina start met een schone staat en eigen intro-animatie */}
      {/* Fallback met minimale hoogte, zodat de footer niet even omhoog springt tijdens het laden */}
      <main key={page?.key ?? path}>
        <Suspense fallback={<div className="min-h-[100dvh]" />}>{page ? page.render() : <NotFoundPage />}</Suspense>
      </main>
      {page?.footer !== false && <Footer />}
    </>
  );
}

export function App() {
  return (
    <RouterProvider>
      <BookingProvider>
        <Pages />
      </BookingProvider>
    </RouterProvider>
  );
}
