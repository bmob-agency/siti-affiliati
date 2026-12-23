import test from "node:test";
import assert from "node:assert/strict";
import {
  getViatorPricingBasis,
  resolveViatorCatalogPrice,
} from "../src/scripts/viator-pricing.mjs";
import { interleaveProviderCards } from "../src/scripts/viator-provider-priority.mjs";

const baseContext = {
  bookingDate: "2026-12-23",
  travelDate: null,
  travelerCount: 2,
  ageBands: ["ADULT"],
  ages: [],
  currency: "EUR",
};

test("keeps normal catalog price when no special offers exist", () => {
  const resolved = resolveViatorCatalogPrice(
    { productCode: "TEST-P1", fromPrice: 44, currency: "EUR" },
    { productCode: "TEST-P1", fromPrice: 44, currency: "EUR", specialOffers: [] },
    baseContext,
  );

  assert.deepEqual(resolved, {
    kind: "regular",
    amount: 44,
    currency: "EUR",
    pricingPackageType: null,
    message: null,
  });
});

test("shows a Viator promotion only from an applicable returned offer", () => {
  const resolved = resolveViatorCatalogPrice(
    { productCode: "TEST-P2", fromPrice: 90, currency: "EUR" },
    {
      productCode: "TEST-P2",
      currency: "EUR",
      specialOffers: [{
        productCode: "TEST-P2",
        originalPrice: 100,
        specialPrice: 80,
        discountPercentage: 20,
        currency: "EUR",
        pricingPackageType: "PER_GROUP",
        minTravelers: 2,
        maxTravelers: 4,
      }],
    },
    baseContext,
  );

  assert.deepEqual(resolved, {
    kind: "promotion",
    amount: 80,
    originalPrice: 100,
    discountPercentage: 20,
    currency: "EUR",
    pricingPackageType: "PER_GROUP",
  });
  assert.equal(getViatorPricingBasis(resolved.pricingPackageType, "it"), "a gruppo");
});

test("rejects offers with mismatched product option, date, age, travelers, or currency", () => {
  const offer = {
    productCode: "TEST-P3",
    productOptionCode: "OPTION-A",
    originalPrice: 100,
    specialPrice: 75,
    currency: "EUR",
    seasonStartDate: "2026-06-01",
    seasonEndDate: "2026-09-30",
    daysOfWeek: ["MONDAY"],
    startTimes: ["09:00"],
    ageBand: "ADULT",
    minTravelers: 3,
  };
  const product = { productCode: "TEST-P3", fromPrice: 100, currency: "EUR" };
  const price = { currency: "EUR", specialOffers: [offer] };

  assert.equal(resolveViatorCatalogPrice(product, price, baseContext).kind, "regular");
  assert.equal(
    resolveViatorCatalogPrice(product, price, {
      ...baseContext,
      productOptionCode: "OPTION-B",
      travelDate: "2026-07-06",
      startTime: "09:00",
      travelerCount: 3,
    }).kind,
    "regular",
  );
  assert.equal(
    resolveViatorCatalogPrice(product, { ...price, currency: "USD" }, {
      ...baseContext,
      productOptionCode: "OPTION-A",
      travelDate: "2026-07-06",
      startTime: "09:00",
      travelerCount: 3,
      currency: "USD",
    }).kind,
    "regular",
  );
});

test("rejects promotions when age, traveler count, weekday, or time is unknown or mismatched", () => {
  const product = { productCode: "TEST-P5", fromPrice: 100, currency: "EUR" };
  const price = {
    currency: "EUR",
    specialOffers: [{
      productCode: "TEST-P5",
      originalPrice: 100,
      specialPrice: 80,
      currency: "EUR",
      ageBand: "CHILD",
      ageRange: { min: 8, max: 12 },
      minTravelers: 3,
      daysOfWeek: ["MONDAY"],
      startTimes: ["09:00"],
    }],
  };

  assert.equal(resolveViatorCatalogPrice(product, price, baseContext).kind, "regular");
  assert.equal(
    resolveViatorCatalogPrice(product, price, {
      ...baseContext,
      travelDate: "2026-07-06",
      startTime: "09:00",
      travelerCount: 3,
      ageBands: ["CHILD"],
      ages: [10],
    }).kind,
    "promotion",
  );
  assert.equal(
    resolveViatorCatalogPrice(product, price, {
      ...baseContext,
      travelDate: "2026-07-07",
      startTime: "09:00",
      travelerCount: 3,
      ageBands: ["CHILD"],
      ages: [10],
    }).kind,
    "regular",
  );
  assert.equal(
    resolveViatorCatalogPrice(product, price, {
      ...baseContext,
      travelDate: "2026-07-06",
      startTime: "10:00",
      travelerCount: 3,
      ageBands: ["CHILD"],
      ages: [10],
    }).kind,
    "regular",
  );
});

test("requires the exact product option and traveler limit before applying an offer", () => {
  const product = { productCode: "TEST-P6", fromPrice: 100, currency: "EUR" };
  const price = {
    currency: "EUR",
    specialOffers: [{
      productCode: "TEST-P6",
      productOptionCode: "OPTION-A",
      originalPrice: 100,
      specialPrice: 80,
      currency: "EUR",
      minTravelers: 3,
      maxTravelers: 4,
    }],
  };

  assert.equal(resolveViatorCatalogPrice(product, price, baseContext).kind, "regular");
  assert.equal(
    resolveViatorCatalogPrice(product, price, {
      ...baseContext,
      productOptionCode: "OPTION-A",
      travelerCount: 2,
    }).kind,
    "regular",
  );
  assert.equal(
    resolveViatorCatalogPrice(product, price, {
      ...baseContext,
      productOptionCode: "OPTION-A",
      travelerCount: 3,
    }).kind,
    "promotion",
  );
});

test("applies a date- and option-bound promotion only with matching trip details", () => {
  const product = { productCode: "TEST-P7", fromPrice: 160, currency: "EUR" };
  const price = {
    currency: "EUR",
    specialOffers: [{
      productCode: "TEST-P7",
      productOptionCode: "TG1",
      originalPrice: 200,
      specialPrice: 160,
      discountPercentage: 20,
      pricingPackageType: "PER_PERSON",
      ageBand: "ADULT",
      minTravelers: 0,
      maxTravelers: 10,
      seasonStartDate: "2025-09-27",
      daysOfWeek: ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"],
      startTimes: ["15:00", "11:00"],
    }],
  };

  assert.equal(resolveViatorCatalogPrice(product, price, baseContext).kind, "regular");
  assert.equal(
    resolveViatorCatalogPrice(product, price, {
      ...baseContext,
      travelDate: "2026-12-25",
      productOptionCode: "TG1",
      startTime: "11:00",
    }).kind,
    "promotion",
  );
});

test("does not calculate a discount percentage when Viator omits it", () => {
  const resolved = resolveViatorCatalogPrice(
    { productCode: "TEST-P4", fromPrice: 99, currency: "EUR" },
    {
      currency: "EUR",
      specialOffers: [{
        productCode: "TEST-P4",
        originalPrice: 99,
        specialPrice: 88,
        currency: "EUR",
      }],
    },
    baseContext,
  );

  assert.equal(resolved.kind, "promotion");
  assert.equal(resolved.discountPercentage, null);
});

test("interleaves Viator after two primary-provider cards", () => {
  const gyg = ["g1", "g2", "g3", "g4"];
  const viator = ["v1", "v2"];
  assert.deepEqual(interleaveProviderCards(gyg, viator, 2), ["g1", "g2", "v1", "g3", "g4", "v2"]);
});
