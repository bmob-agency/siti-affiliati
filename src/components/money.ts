/* Unico formato dei prezzi: due decimali solo se ci sono i centesimi («83,50 €», «55 €»). */
export const formatEuro = (lang: "it" | "en", amount: number) =>
  new Intl.NumberFormat(lang === "en" ? "en-IE" : "it-IT", { style: "currency", currency: "EUR", trailingZeroDisplay: "stripIfInteger" }).format(amount);
