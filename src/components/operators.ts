/* Operatori calcolati dal catalogo del sito: recensioni e voto contano solo i tour inclusi,
   mai il totale del profilo GetYourGuide (comprende altre destinazioni). */
export interface OperatorTour {
  provider: string;
  providerUrl: string;
  providerLogo?: string;
  rating: number | null;
  reviewCount: number;
  amount: number;
  priceBasis: "person" | "group";
}

export const buildOperators = <T extends OperatorTour>(catalog: readonly T[]) =>
  [...new Set(catalog.map((tour) => tour.providerUrl))]
    .map((url) => {
      const tours = catalog.filter((tour) => tour.providerUrl === url).sort((a, b) => b.reviewCount - a.reviewCount);
      const rated = tours.filter((tour) => tour.rating);
      const reviewCount = rated.reduce((sum, tour) => sum + tour.reviewCount, 0);
      const rating = reviewCount ? rated.reduce((sum, tour) => sum + tour.rating! * tour.reviewCount, 0) / reviewCount : null;
      const perPerson = tours.filter((tour) => tour.priceBasis === "person" && tour.amount > 0);
      const priced = perPerson.length ? perPerson : tours.filter((tour) => tour.amount > 0);
      return {
        name: tours[0].provider,
        url,
        logo: tours[0].providerLogo,
        tours,
        reviewCount,
        rating,
        from: priced.length ? Math.min(...priced.map((tour) => tour.amount)) : null,
        perGroup: !perPerson.length,
      };
    })
    .sort((a, b) => b.reviewCount - a.reviewCount || b.tours.length - a.tours.length || a.name.localeCompare(b.name, "it"));
