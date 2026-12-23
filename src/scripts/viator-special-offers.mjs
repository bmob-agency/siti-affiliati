const weekdayNames = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
];

const allWeekdays = new Set(weekdayNames);

const knownFields = new Set([
  "productCode",
  "productOptionCode",
  "originalPrice",
  "specialPrice",
  "discountPercentage",
  "currency",
  "pricingPackageType",
  "priceType",
  "ageBand",
  "minAge",
  "maxAge",
  "ageRange",
  "minTravelers",
  "maxTravelers",
  "offerStartDate",
  "offerEndDate",
  "seasonStartDate",
  "seasonEndDate",
  "daysOfWeek",
  "startTimes",
]);

function hasValue(value) {
  return value !== null &&
    value !== undefined &&
    value !== "" &&
    !(Array.isArray(value) && value.length === 0);
}

function isDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function withinRange(value, start, end) {
  if (!isDate(value)) return false;
  if ((hasValue(start) && !isDate(start)) || (hasValue(end) && !isDate(end))) return false;
  if (isDate(start) && value < start) return false;
  if (isDate(end) && value > end) return false;
  return true;
}

function matchesUnknownConditions(offer) {
  return !Object.entries(offer).some(([key, value]) => {
    if (knownFields.has(key) || !hasValue(value)) return false;
    return /(date|season|day|time|option|traveler|age|range|period|validity|start|end|condition)/i.test(key);
  });
}

function matchesAgeConditions(offer, context) {
  const ageBand = typeof offer.ageBand === "string" ? offer.ageBand.toUpperCase() : "";
  if (ageBand && ageBand !== "TRAVELER") {
    const ageBands = Array.isArray(context.ageBands)
      ? context.ageBands.map((value) => String(value).toUpperCase())
      : [];
    if (ageBands.length !== 1 || ageBands[0] !== ageBand) return false;
  }

  const ageRange = offer.ageRange && typeof offer.ageRange === "object"
    ? offer.ageRange
    : {};
  if (hasValue(offer.ageRange) &&
    (!offer.ageRange || typeof offer.ageRange !== "object" || Array.isArray(offer.ageRange))) {
    return false;
  }
  const rangeKeys = Object.keys(ageRange);
  if (rangeKeys.some((key) => !["min", "max", "minAge", "maxAge"].includes(key))) return false;
  const rawMinAge = offer.minAge ?? ageRange.minAge ?? ageRange.min;
  const rawMaxAge = offer.maxAge ?? ageRange.maxAge ?? ageRange.max;
  if ((hasValue(rawMinAge) && typeof rawMinAge !== "number") ||
    (hasValue(rawMaxAge) && typeof rawMaxAge !== "number")) return false;
  const minAge = typeof offer.minAge === "number"
    ? offer.minAge
    : ageRange.minAge ?? ageRange.min;
  const maxAge = typeof offer.maxAge === "number"
    ? offer.maxAge
    : ageRange.maxAge ?? ageRange.max;
  if (typeof minAge === "number" || typeof maxAge === "number") {
    if (!Array.isArray(context.ages) || context.ages.length === 0) return false;
    if (context.ages.some((age) =>
      typeof age !== "number" ||
      (typeof minAge === "number" && age < minAge) ||
      (typeof maxAge === "number" && age > maxAge),
    )) return false;
  }
  return true;
}

function matchesDateConditions(offer, context) {
  if (hasValue(offer.daysOfWeek) && !Array.isArray(offer.daysOfWeek)) return false;
  if (hasValue(offer.startTimes) && !Array.isArray(offer.startTimes)) return false;
  const bookingWindow = hasValue(offer.offerStartDate) || hasValue(offer.offerEndDate);
  if (bookingWindow && !withinRange(context.bookingDate, offer.offerStartDate, offer.offerEndDate)) {
    return false;
  }

  const season = hasValue(offer.seasonStartDate) || hasValue(offer.seasonEndDate);
  if (season && !withinRange(context.travelDate, offer.seasonStartDate, offer.seasonEndDate)) {
    return false;
  }

  if (Array.isArray(offer.daysOfWeek) && offer.daysOfWeek.length > 0) {
    const days = offer.daysOfWeek.map((day) => String(day).toUpperCase());
    if (days.some((day) => !allWeekdays.has(day))) return false;
    const includesEveryDay = days.length === allWeekdays.size &&
      [...allWeekdays].every((day) => days.includes(day));
    if (!includesEveryDay) {
      if (!isDate(context.travelDate)) return false;
      const weekday = weekdayNames[new Date(`${context.travelDate}T00:00:00Z`).getUTCDay()];
      if (!days.includes(weekday)) return false;
    }
  }

  if (Array.isArray(offer.startTimes) && offer.startTimes.length > 0) {
    if (!context.startTime || !offer.startTimes.includes(context.startTime)) return false;
  }
  return true;
}

function matchesTravelerLimits(offer, context) {
  if (
    (hasValue(offer.minTravelers) && typeof offer.minTravelers !== "number") ||
    (hasValue(offer.maxTravelers) && typeof offer.maxTravelers !== "number")
  ) return false;
  const constrained =
    typeof offer.minTravelers === "number" ||
    typeof offer.maxTravelers === "number";
  if (!constrained) return true;
  if (!Number.isInteger(context.travelerCount) || context.travelerCount < 1) return false;
  if (typeof offer.minTravelers === "number" && context.travelerCount < offer.minTravelers) {
    return false;
  }
  if (typeof offer.maxTravelers === "number" && context.travelerCount > offer.maxTravelers) {
    return false;
  }
  return true;
}

function isValidOffer(offer, context) {
  if (!offer || typeof offer !== "object" || Array.isArray(offer)) return false;
  if (offer.productCode && offer.productCode !== context.productCode) return false;
  if (offer.productOptionCode &&
    offer.productOptionCode !== context.productOptionCode) return false;
  if (offer.currency && String(offer.currency).toUpperCase() !== String(context.currency || "").toUpperCase()) {
    return false;
  }
  if (
    typeof offer.originalPrice !== "number" ||
    !Number.isFinite(offer.originalPrice) ||
    offer.originalPrice <= 0 ||
    typeof offer.specialPrice !== "number" ||
    !Number.isFinite(offer.specialPrice) ||
    offer.specialPrice <= 0 ||
    offer.specialPrice >= offer.originalPrice
  ) return false;
  if (
    offer.discountPercentage !== undefined &&
    offer.discountPercentage !== null &&
    (typeof offer.discountPercentage !== "number" ||
      !Number.isFinite(offer.discountPercentage) ||
      offer.discountPercentage <= 0 ||
      offer.discountPercentage >= 100)
  ) return false;
  if (!matchesUnknownConditions(offer)) return false;
  return matchesDateConditions(offer, context) &&
    matchesAgeConditions(offer, context) &&
    matchesTravelerLimits(offer, context);
}

/**
 * Select one unambiguous offer only when its product, option, currency and
 * every returned condition match. Unknown restrictions are rejected.
 */
export function selectApplicableSpecialOffer(offers, context) {
  if (!Array.isArray(offers) || offers.length === 0) return null;
  const eligible = offers.filter((offer) => isValidOffer(offer, context));
  return eligible.length === 1 ? eligible[0] : null;
}

export function getLocalBookingDate(date = new Date()) {
  const local = new Date(date);
  local.setMinutes(local.getMinutes() - local.getTimezoneOffset());
  return local.toISOString().slice(0, 10);
}
