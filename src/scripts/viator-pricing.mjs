import { selectApplicableSpecialOffer } from "./viator-special-offers.mjs";

function validAmount(value) {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

/**
 * Uses only catalog prices and an explicitly matching Viator special offer.
 * It never derives a discount from fromPrice.
 */
export function resolveViatorCatalogPrice(product, price, context) {
  const currency = price?.currency || product?.currency || context.currency || null;
  const offer = selectApplicableSpecialOffer(price?.specialOffers, {
    ...context,
    productCode: product.productCode,
    currency,
  });

  if (offer) {
    return {
      kind: "promotion",
      amount: offer.specialPrice,
      originalPrice: offer.originalPrice,
      discountPercentage: offer.discountPercentage ?? null,
      currency: offer.currency || currency,
      pricingPackageType: offer.pricingPackageType || offer.priceType || null,
    };
  }

  const amount = validAmount(price?.fromPrice)
    ? price.fromPrice
    : validAmount(product?.fromPrice)
      ? product.fromPrice
      : null;
  return {
    kind: "regular",
    amount,
    currency,
    pricingPackageType: price?.pricingPackageType ||
      price?.priceType ||
      product?.pricingPackageType ||
      product?.priceType ||
      null,
    message: price?.fromPriceMessage || product?.fromPriceMessage || null,
  };
}

export function getViatorPricingBasis(type, lang = "it") {
  const normalized = typeof type === "string" ? type.toUpperCase() : "";
  if (normalized === "PER_PERSON") return lang === "en" ? "per person" : "a persona";
  if (normalized === "PER_GROUP" || normalized === "GROUP") {
    return lang === "en" ? "per group" : "a gruppo";
  }
  if (normalized === "UNIT") return lang === "en" ? "per unit" : "per unità";
  return null;
}
