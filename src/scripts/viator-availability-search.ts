import { getLocalBookingDate } from "./viator-special-offers.mjs";
import { resolveViatorCatalogPrice, getViatorPricingBasis } from "./viator-pricing.mjs";
import { interleaveProviderCards } from "./viator-provider-priority.mjs";

type CatalogOptions = {
  destinations?: { destinationId: string | number; name: string }[];
  tags?: { tagId: string | number; name: string }[];
};

type CatalogProduct = {
  productCode: string;
  title: string;
  productUrl?: string | null;
  fromPrice?: number | null;
  fromPriceMessage?: string | null;
  currency?: string | null;
  rating?: number | null;
  reviewCount?: number | null;
  duration?: unknown;
  tagIds?: (number | string)[];
  imageUrl?: string | null;
  thumbnailUrl?: string | null;
  image?: string | { url?: string | null } | null;
  images?: unknown;
  pricingPackageType?: string | null;
  priceType?: string | null;
};

type ProductOption = {
  productOptionCode?: string | null;
  startTime?: string | null;
  available?: boolean | null;
  totalPrice?: number | null;
  pricingPackageType?: string | null;
  unavailableReason?: string | null;
};

type ProductAvailability = {
  available?: boolean;
  currency?: string | null;
  lowestTotalPrice?: number | null;
  pricePerPerson?: number | null;
  pricingPackageType?: string | null;
  availabilityMessage?: string | null;
  priceMessage?: string | null;
  options?: ProductOption[];
};

type ProductPrice = {
  productCode: string;
  fromPrice?: number | null;
  fromPriceMessage?: string | null;
  currency?: string | null;
  pricingPackageType?: string | null;
  priceType?: string | null;
  specialOffers?: unknown;
};

type SearchItem = {
  productCode: string;
  status: "available" | "unavailable" | "error";
  availability?: ProductAvailability | null;
  error?: string | { message?: string } | null;
};

type SearchResponse = { results?: SearchItem[] };
type PriceResponse = { results?: ProductPrice[] };
type Language = "it" | "en";

class HubRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "HubRequestError";
  }
}

const copy = {
  it: {
    optionsError: "Non riusciamo a caricare i filtri Viator.",
    filterError: "I filtri configurati non sono disponibili nel catalogo Viator.",
    loading: "Caricamento dei tour...",
    noProducts: "Nessun tour trovato per questi filtri.",
    loadError: "Non riusciamo a caricare i tour. Riprova.",
    selectProducts: "Seleziona almeno un tour per verificarne la disponibilità.",
    selected: "selezionati",
    limit: "Puoi verificare al massimo 50 tour per volta.",
    selectVisible: "Seleziona i tour visibili",
    deselectVisible: "Deseleziona i tour visibili",
    clearSelection: "Deseleziona tutti",
    checking: "Verifica della disponibilità...",
    available: "Disponibile",
    unavailable: "Questo tour non è disponibile per la selezione.",
    productError: "Non è stato possibile verificare questo tour.",
    total: "Prezzo per questa data",
    perPerson: "a persona",
    options: "Varianti e orari",
    optionAvailable: "disponibile",
    optionUnavailable: "non disponibile",
    productSelected: "Seleziona il tour",
    dateRequired: "Scegli una data e il numero di adulti.",
    tooMany: "Seleziona al massimo 50 tour.",
    previous: "Precedente",
    next: "Successiva",
    openProduct: "Vedi il tour",
    productCode: "Codice prodotto",
    noRating: "Nessuna valutazione",
    resultRange: (start: number, end: number, total: number) =>
      `${start}–${end} di ${total} tour`,
    unableToVerify: "Non è stato possibile verificare questo tour.",
    noDateResults: "Nessun tour verificato è disponibile per questa data.",
    catalogPriceUnavailable: "Prezzo non disponibile",
    priceForRequest: "Prezzo per questa richiesta",
    priceLoadError: "Prezzi Viator non aggiornati; mostro solo il prezzo del catalogo quando disponibile.",
  },
  en: {
    optionsError: "We couldn’t load the Viator filters.",
    filterError: "The configured filters aren’t available in the Viator catalog.",
    loading: "Loading tours...",
    noProducts: "No tours found for these filters.",
    loadError: "We couldn’t load the tours. Try again.",
    selectProducts: "Select at least one tour to check availability.",
    selected: "selected",
    limit: "You can check up to 50 tours at a time.",
    selectVisible: "Select visible tours",
    deselectVisible: "Deselect visible tours",
    clearSelection: "Clear selection",
    checking: "Checking availability...",
    available: "Available",
    unavailable: "This tour isn’t available for your selection.",
    productError: "We couldn’t verify this tour.",
    total: "Price for this date",
    perPerson: "per person",
    options: "Options and times",
    optionAvailable: "available",
    optionUnavailable: "unavailable",
    productSelected: "Select this tour",
    dateRequired: "Choose a date and number of adults.",
    tooMany: "Select no more than 50 tours.",
    previous: "Previous",
    next: "Next",
    openProduct: "View tour",
    productCode: "Product code",
    noRating: "No rating yet",
    resultRange: (start: number, end: number, total: number) =>
      `${start}–${end} of ${total} tours`,
    unableToVerify: "We couldn’t verify this tour.",
    noDateResults: "No verified tours are available for this date.",
    catalogPriceUnavailable: "Price unavailable",
    priceForRequest: "Price for this request",
    priceLoadError: "Viator prices could not be refreshed; showing the catalog price when available.",
  },
};

function getMessage(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (typeof record.message === "string" && record.message.trim()) {
      return record.message.trim();
    }
    if (typeof record.error === "string" && record.error.trim()) {
      return record.error.trim();
    }
  }
  return null;
}

function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function createProductSkeleton(): HTMLElement {
  const card = element("article", "viator-catalog-skeleton");
  card.setAttribute("aria-hidden", "true");
  const image = element("span", "viator-catalog-skeleton__image");
  const body = element("div", "viator-catalog-skeleton__body");
  const title = element("span", "viator-catalog-skeleton__line viator-catalog-skeleton__line--title");
  const subtitle = element("span", "viator-catalog-skeleton__line viator-catalog-skeleton__line--subtitle");
  const footer = element("span", "viator-catalog-skeleton__line viator-catalog-skeleton__line--footer");
  body.append(title, subtitle, footer);
  card.append(image, body);
  return card;
}

function formatDuration(duration: unknown, lang: Language): string | null {
  if (!duration || typeof duration !== "object" || Array.isArray(duration)) return null;
  const record = duration as Record<string, unknown>;
  const formatMinutes = (minutes: number) =>
    `${new Intl.NumberFormat(lang === "it" ? "it-IT" : "en-GB", { maximumFractionDigits: 1 }).format(minutes)} min`;
  const fixed = record.fixedDurationInMinutes;
  if (typeof fixed === "number" && Number.isFinite(fixed) && fixed > 0) return formatMinutes(fixed);
  const from = record.variableDurationFromMinutes;
  const to = record.variableDurationToMinutes;
  if (
    typeof from === "number" &&
    Number.isFinite(from) &&
    from > 0 &&
    typeof to === "number" &&
    Number.isFinite(to) &&
    to >= from
  ) {
    return from === to ? formatMinutes(from) : `${formatMinutes(from)}–${formatMinutes(to)}`;
  }
  return null;
}

function getProductImage(product: CatalogProduct): string | null {
  const candidates: string[] = [];
  if (typeof product.imageUrl === "string") candidates.push(product.imageUrl);
  if (typeof product.thumbnailUrl === "string") candidates.push(product.thumbnailUrl);
  if (typeof product.image === "string") candidates.push(product.image);
  if (product.image && typeof product.image === "object" && typeof product.image.url === "string") {
    candidates.push(product.image.url);
  }
  if (Array.isArray(product.images)) {
    product.images.forEach((image) => {
      if (typeof image === "string") candidates.push(image);
      if (image && typeof image === "object") {
        const record = image as Record<string, unknown>;
        if (typeof record.url === "string") candidates.push(record.url);
        if (Array.isArray(record.variants)) {
          record.variants.forEach((variant) => {
            if (variant && typeof variant === "object" && typeof (variant as Record<string, unknown>).url === "string") {
              candidates.push((variant as Record<string, unknown>).url as string);
            }
          });
        }
      }
    });
  }
  for (const candidate of candidates) {
    try {
      const url = new URL(candidate);
      if (url.protocol === "https:") return url.toString();
    } catch {
      // Ignore malformed or non-absolute image URLs from catalog data.
    }
  }
  return null;
}

function formatMoney(amount: number, currency: string | null | undefined, lang: Language): string {
  try {
    return new Intl.NumberFormat(lang === "it" ? "it-IT" : "en-GB", {
      style: "currency",
      currency: currency || "EUR",
    }).format(amount);
  } catch {
    return `${amount} ${currency || "EUR"}`;
  }
}

function localToday(): string {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

function initialize(root: HTMLElement): void {
  const lang: Language = root.dataset.lang === "en" ? "en" : "it";
  const text = copy[lang];
  const apiBase = (root.dataset.apiBase || "").replace(/\/+$/, "");
  const destinationId = root.dataset.destinationId || "";
  const tagId = root.dataset.tagId || "";
  const configuredDestinationName = root.dataset.destinationName || "";
  const configuredCategoryName = root.dataset.categoryName || "";
  const pageSize = Math.min(50, Math.max(1, Number(root.dataset.pageSize) || 30));
  const displayMode = root.dataset.displayMode === "mixed" ? "mixed" : "standalone";
  const fastProducts = root.dataset.fastProducts === "true";
  const autoCheckAvailability = root.dataset.autoCheck === "true";
  const hideUnconfirmed = true;
  const currency = root.dataset.currency || "EUR";
  const initialAdults = Math.max(1, Number(root.dataset.initialAdults) || 2);
  const initialChildren = Math.max(0, Number(root.dataset.initialChildren) || 0);
  const gridSelector = root.dataset.gridSelector || "";

  const destinationNode = root.querySelector<HTMLElement>("[data-viator-destination]");
  const categoryNode = root.querySelector<HTMLElement>("[data-viator-category]");
  const form = root.querySelector<HTMLFormElement>("[data-viator-form]");
  const dateInput = root.querySelector<HTMLInputElement>("[data-viator-date]");
  const adultsInput = root.querySelector<HTMLInputElement>("[data-viator-adults]");
  const childrenInput = root.querySelector<HTMLInputElement>("[data-viator-children]");
  const submitButton = root.querySelector<HTMLButtonElement>("[data-viator-submit]");
  const selectVisibleButton = root.querySelector<HTMLButtonElement>("[data-viator-select-visible]");
  const clearSelectionButton = root.querySelector<HTMLButtonElement>("[data-viator-clear-selection]");
  const selectionCount = root.querySelector<HTMLElement>("[data-viator-selection-count]");
  const status = root.querySelector<HTMLElement>("[data-viator-status]");
  const catalogLoading = root.querySelector<HTMLElement>("[data-catalog-loading]");
  const catalogProgressFill = root.querySelector<HTMLElement>("[data-catalog-progress-fill]");
  const productsRoot = root.querySelector<HTMLElement>("[data-viator-products]");
  const pagination = root.querySelector<HTMLElement>("[data-viator-pagination]");
  const range = root.querySelector<HTMLElement>("[data-viator-range]");
  const previous = root.querySelector<HTMLButtonElement>("[data-viator-previous]");
  const next = root.querySelector<HTMLButtonElement>("[data-viator-next]");

  if (
    !apiBase || !destinationId || !destinationNode || !form || !dateInput ||
    !adultsInput || !childrenInput || !submitButton || !selectVisibleButton ||
    !clearSelectionButton || !selectionCount || !status || !productsRoot ||
    !pagination || !range || !previous || !next
  ) return;

  const mixedGrid = displayMode === "mixed" && gridSelector
    ? document.querySelector<HTMLElement>(gridSelector)
    : null;
  if (displayMode === "mixed" && !mixedGrid) {
    status.textContent = lang === "it"
      ? "La griglia del catalogo configurata non è stata trovata."
      : "The configured catalog grid was not found.";
    status.dataset.error = "true";
    status.hidden = false;
    return;
  }
  if (mixedGrid) mixedGrid.append(productsRoot);

  dateInput.min = localToday();
  const query = new URLSearchParams(window.location.search);
  const queryDate = query.get("travelDate") || "";
  if (!dateInput.value && /^\d{4}-\d{2}-\d{2}$/.test(queryDate) && queryDate >= localToday()) {
    dateInput.value = queryDate;
  }
  const queryAdults = Number(query.get("adults"));
  const queryChildren = Number(query.get("children"));
  if (Number.isInteger(queryAdults) && queryAdults > 0) adultsInput.value = String(queryAdults);
  if (Number.isInteger(queryChildren) && queryChildren >= 0) childrenInput.value = String(queryChildren);

  let offset = 0;
  let totalCount = 0;
  let requestSequence = 0;
  let searchSequence = 0;
  let catalogProgressSequence = 0;
  let catalogProgressTimeout: number | undefined;
  let autoSearchTimeout: number | undefined;
  const selectedCodes = new Set<string>();
  const availabilityByCode = new Map<string, SearchItem>();
  const productByCode = new Map<string, CatalogProduct>();
  const priceByCode = new Map<string, ProductPrice>();

  const requestHub = async <T,>(path: string, init?: RequestInit): Promise<T> => {
    const response = await fetch(`${apiBase}${path}`, {
      ...init,
      headers: {
        Accept: "application/json",
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...init?.headers,
      },
    });
    let body: unknown = null;
    try {
      body = await response.json();
    } catch {
      // Handle non-JSON responses with a useful fallback below.
    }
    if (!response.ok) {
      throw new HubRequestError(getMessage(body) || `HTTP ${response.status}`);
    }
    return body as T;
  };

  const setStatus = (message: string, isError = false) => {
    status.textContent = message;
    status.dataset.error = String(isError);
    status.hidden = !message;
  };

  const startCatalogProgress = () => {
    if (!fastProducts || !catalogLoading || !catalogProgressFill) return;
    if (catalogProgressTimeout !== undefined) window.clearTimeout(catalogProgressTimeout);
    catalogProgressTimeout = undefined;
    const sequence = ++catalogProgressSequence;
    catalogLoading.hidden = false;
    catalogLoading.removeAttribute("data-complete");
    catalogProgressFill.style.transition = "none";
    catalogProgressFill.style.width = "0%";
    void catalogProgressFill.offsetWidth;
    catalogProgressFill.style.transition = "";
    window.requestAnimationFrame(() => {
      if (sequence === catalogProgressSequence && !catalogLoading.hidden) {
        catalogProgressFill.style.width = "88%";
      }
    });
  };

  const finishCatalogProgress = (success: boolean) => {
    if (!fastProducts || !catalogLoading || !catalogProgressFill) return;
    catalogProgressSequence += 1;
    if (catalogProgressTimeout !== undefined) window.clearTimeout(catalogProgressTimeout);
    catalogProgressTimeout = undefined;
    if (!success) {
      catalogLoading.hidden = true;
      catalogProgressFill.style.width = "0%";
      catalogLoading.removeAttribute("data-complete");
      return;
    }
    catalogLoading.dataset.complete = "true";
    catalogProgressFill.style.width = "100%";
    catalogProgressTimeout = window.setTimeout(() => {
      catalogLoading.hidden = true;
      catalogLoading.removeAttribute("data-complete");
      catalogProgressFill.style.transition = "none";
      catalogProgressFill.style.width = "0%";
      void catalogProgressFill.offsetWidth;
      catalogProgressFill.style.transition = "";
      catalogProgressTimeout = undefined;
    }, 260);
  };

  const reorderMixedCards = () => {
    if (!mixedGrid) return;
    const cards = Array.from(mixedGrid.querySelectorAll<HTMLElement>(".static-experience-card"));
    const primary = cards.filter((card) => card.dataset.provider === "getyourguide");
    const viator = cards.filter((card) => card.dataset.provider === "viator");
    const mixed = interleaveProviderCards(primary, viator, 2);
    const other = cards.filter((card) =>
      card.dataset.provider !== "getyourguide" && card.dataset.provider !== "viator");
    const ordered = [...mixed, ...other];
    if (cards.every((card, index) => card === ordered[index])) return;
    ordered.forEach((card) => mixedGrid.append(card));
  };
  const getViatorCards = () =>
    Array.from((mixedGrid || productsRoot).querySelectorAll<HTMLElement>(
      ".viator-search__product[data-product-code]",
    ));
  const getViatorCard = (code: string) =>
    (mixedGrid || productsRoot).querySelector<HTMLElement>(
      `.viator-search__product[data-product-code="${CSS.escape(code)}"]`,
    );

  if (mixedGrid) {
    const observer = new MutationObserver(() => reorderMixedCards());
    observer.observe(mixedGrid, { childList: true });
  }

  const updateSelectionUi = () => {
    if (!selectionCount || !clearSelectionButton || !selectVisibleButton) return;
    selectionCount.textContent = `${selectedCodes.size} ${text.selected}`;
    clearSelectionButton.disabled = selectedCodes.size === 0;
    const visible = Array.from(productsRoot.querySelectorAll<HTMLInputElement>("[data-product-select]"));
    const checked = visible.filter((checkbox) => checkbox.checked).length;
    const newCodes = visible.filter((checkbox) => !checkbox.checked).map((checkbox) => checkbox.value);
    selectVisibleButton.textContent =
      visible.length > 0 && checked === visible.length ? text.deselectVisible : text.selectVisible;
    selectVisibleButton.disabled =
      visible.length === 0 ||
      (checked !== visible.length && selectedCodes.size + newCodes.length > 50);
    submitButton.disabled = selectedCodes.size === 0;
  };

  const renderCatalogPrice = (card: HTMLElement) => {
    const product = productByCode.get(card.dataset.productCode || "");
    if (!product) return;
    const label = card.querySelector<HTMLElement>("[data-viator-price]");
    if (!label) return;
    const price = priceByCode.get(product.productCode);
    const adults = Number(adultsInput.value);
    const children = Number(childrenInput.value);
    const selectedDate = dateInput.value || null;
    const ageBands = adults > 0 && children === 0
      ? ["ADULT"]
      : children > 0 && adults === 0
        ? ["CHILD"]
        : [];
    const resolved = resolveViatorCatalogPrice(product, price, {
      bookingDate: getLocalBookingDate(),
      travelDate: selectedDate,
      startTime: card.dataset.selectedStartTime || null,
      productOptionCode: card.dataset.selectedProductOptionCode || null,
      travelerCount: Number.isInteger(adults) && Number.isInteger(children) ? adults + children : null,
      ageBands,
      ages: [],
      currency,
    });
    label.replaceChildren();
    label.classList.remove("viator-price--promo");
    delete label.dataset.promotion;
    delete card.dataset.viatorPromotion;
    const basis = getViatorPricingBasis(resolved.pricingPackageType, lang);
    if (resolved.kind === "promotion") {
      label.classList.add("viator-price--promo");
      label.dataset.promotion = "true";
      card.dataset.viatorPromotion = "true";
      const original = element("s", "viator-promo-original", formatMoney(resolved.originalPrice, resolved.currency, lang));
      original.setAttribute("aria-label", lang === "en" ? "Original price" : "Prezzo originale");
      const current = element("span", "viator-promo-current",
        `${lang === "en" ? "From " : "Da "}${formatMoney(resolved.amount, resolved.currency, lang)}`);
      label.append(original, current);
      if (typeof resolved.discountPercentage === "number" &&
        Number.isFinite(resolved.discountPercentage) &&
        resolved.discountPercentage > 0 &&
        resolved.discountPercentage < 100) {
        const percentage = new Intl.NumberFormat(lang === "it" ? "it-IT" : "en-GB", {
          maximumFractionDigits: 2,
        }).format(resolved.discountPercentage);
        label.append(element("span", "viator-promo-badge", `−${percentage}%`));
      }
    } else if (typeof resolved.amount === "number") {
      label.textContent = `${lang === "en" ? "From " : "Da "}${formatMoney(resolved.amount, resolved.currency, lang)}`;
    } else {
      label.textContent = resolved.message || text.catalogPriceUnavailable;
    }
    if (basis) label.append(element("small", "viator-price-basis", basis));
    const numeric = resolved.amount;
    if (typeof numeric === "number" && Number.isFinite(numeric)) {
      card.dataset.catalogPrice = String(numeric);
      card.dataset.catalogCurrency = resolved.currency || currency;
      card.dataset.sortPrice = String(numeric);
      card.dataset.tourPrice = label.textContent || "";
    } else {
      delete card.dataset.catalogPrice;
      delete card.dataset.tourPrice;
      card.dataset.sortPrice = "0";
    }
  };

  const renderConfirmedPrice = (
    card: HTMLElement,
    amount: number | null,
    resultCurrency: string | null | undefined,
    packageType?: string | null,
  ) => {
    const label = card.querySelector<HTMLElement>("[data-viator-price]");
    if (!label) return;
    label.replaceChildren();
    label.classList.remove("viator-price--promo");
    delete label.dataset.promotion;
    delete card.dataset.viatorPromotion;
    if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
      label.textContent = text.catalogPriceUnavailable;
      delete card.dataset.tourPrice;
      return;
    }
    if (displayMode === "mixed") {
      label.append(element("small", "viator-price-context", text.priceForRequest));
    }
    label.append(document.createTextNode(formatMoney(amount, resultCurrency || currency, lang)));
    const basis = getViatorPricingBasis(packageType, lang);
    if (basis) label.append(element("small", "viator-price-basis", basis));
    card.dataset.availabilityConfirmedPrice = String(amount);
    card.dataset.availabilityConfirmedCurrency = resultCurrency || currency;
    card.dataset.sortPrice = String(amount);
    card.dataset.tourPrice = label.textContent;
  };

  const renderProductOptions = (card: HTMLElement, availability: ProductAvailability) => {
    const optionsArea = card.querySelector<HTMLElement>("[data-product-options]");
    const options = Array.isArray(availability.options) ? availability.options : [];
    if (!optionsArea) return;
    optionsArea.replaceChildren();
    if (!options.length) return;
    optionsArea.append(element("h4", undefined, text.options));
    options.forEach((option, index) => {
      const label = element("label", displayMode === "mixed" ? "viator-availability-option" : "viator-search__option");
      const radio = element("input");
      radio.type = "radio";
      radio.name = `viator-option-${card.dataset.productCode}`;
      radio.value = String(index);
      radio.disabled = option.available === false;
      radio.dataset.productOptionCode = option.productOptionCode || "";
      radio.dataset.startTime = option.startTime || "";
      const details = [
        option.productOptionCode,
        option.startTime,
        option.available === true ? text.optionAvailable :
          option.available === false ? text.optionUnavailable : "",
        typeof option.totalPrice === "number"
          ? formatMoney(option.totalPrice, availability.currency, lang)
          : "",
      ].filter(Boolean);
      label.append(radio, element("span", undefined, details.join(" · ")));
      radio.addEventListener("change", () => {
        if (!radio.checked) return;
        card.dataset.selectedProductOptionCode = radio.dataset.productOptionCode || "";
        card.dataset.selectedStartTime = radio.dataset.startTime || "";
        if (displayMode === "mixed") {
          renderConfirmedPrice(
            card,
            typeof option.totalPrice === "number" ? option.totalPrice : null,
            availability.currency,
            option.pricingPackageType || availability.pricingPackageType,
          );
        }
      });
      optionsArea.append(label);
    });
  };

  const renderAvailability = (card: HTMLElement, result: SearchItem | undefined) => {
    const area = card.querySelector<HTMLElement>("[data-product-availability]");
    if (!area) return;
    area.replaceChildren();
    area.removeAttribute("data-state");
    const optionsArea = card.querySelector<HTMLElement>("[data-product-options]");
    optionsArea?.replaceChildren();
    if (!result) {
      delete card.dataset.availabilityState;
      delete card.dataset.availabilityConfirmedPrice;
      delete card.dataset.availabilityConfirmedCurrency;
      const dateSelected = Boolean(dateInput.value);
      card.hidden = hideUnconfirmed && dateSelected;
      if (!dateSelected) renderCatalogPrice(card);
      reorderMixedCards();
      return;
    }

    const state = result.status;
    card.dataset.availabilityState = state;
    area.dataset.state = state;
    const availability = result.availability ?? undefined;
    if (hideUnconfirmed) {
      if (state !== "available" || availability?.available === false) {
        card.hidden = true;
        return;
      }
      card.hidden = false;
      const packageType = availability?.pricingPackageType;
      const confirmedAmount = packageType?.toUpperCase() === "PER_PERSON" &&
        typeof availability?.pricePerPerson === "number"
        ? availability.pricePerPerson
        : typeof availability?.lowestTotalPrice === "number"
          ? availability.lowestTotalPrice
          : typeof availability?.pricePerPerson === "number"
            ? availability.pricePerPerson
            : null;
      renderConfirmedPrice(card, confirmedAmount, availability?.currency, packageType);
      if (availability) renderProductOptions(card, availability);
      reorderMixedCards();
      return;
    }
  };

  const createProductCard = (product: CatalogProduct): HTMLElement => {
    const mixed = displayMode === "mixed";
    const card = element(
      "article",
      mixed
        ? "viator-search__product static-experience-card static-experience-card--compact viator-experience-card"
        : "viator-search__product",
    );
    card.dataset.productCode = product.productCode;
    const title = element("h3", undefined, product.title);
    const availabilityArea = element("div", "viator-search__availability");
    availabilityArea.dataset.productAvailability = "";
    availabilityArea.setAttribute("aria-live", "polite");
    const optionsArea = element("div", "viator-search__options");
    optionsArea.dataset.productOptions = "";

    if (mixed) {
      const imageWrap = element("div", "static-experience-card-image-wrap");
      const imageUrl = getProductImage(product);
      if (imageUrl) {
        const image = element("img", "static-experience-card-image");
        image.src = imageUrl;
        image.alt = product.title;
        image.width = 800;
        image.height = 533;
        image.loading = "lazy";
        image.decoding = "async";
        imageWrap.append(image);
        card.dataset.tourPhoto = imageUrl;
      } else {
        const placeholder = element("span", "viator-experience-card__image-placeholder");
        placeholder.setAttribute("aria-hidden", "true");
        imageWrap.append(placeholder);
        card.dataset.tourPhoto = "";
      }
      const body = element("div", "static-experience-card-body");
      const duration = formatDuration(product.duration, lang);
      if (duration) body.append(element("p", "static-experience-card-meta", duration));
      const rating = element("p", "static-experience-card-rating");
      const reviewCount = typeof product.reviewCount === "number" &&
        Number.isInteger(product.reviewCount) && product.reviewCount > 0
        ? product.reviewCount
        : 0;
      const score = typeof product.rating === "number" &&
        Number.isFinite(product.rating) && product.rating >= 0 && product.rating <= 5
        ? product.rating
        : null;
      if (reviewCount > 0 && score !== null) {
        const star = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        star.setAttribute("class", "static-experience-card-star");
        star.setAttribute("viewBox", "0 0 20 20");
        star.setAttribute("width", "16");
        star.setAttribute("height", "16");
        star.setAttribute("aria-hidden", "true");
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("fill", "#f5b400");
        path.setAttribute("d", "M10 1.6l2.54 5.15 5.68.83-4.11 4.01.97 5.66L10 14.58l-5.08 2.67.97-5.66L1.78 7.58 7.46 6.75 10 1.6z");
        star.append(path);
        rating.append(
          star,
          element("span", "static-experience-card-score", new Intl.NumberFormat(
            lang === "it" ? "it-IT" : "en-US",
            { minimumFractionDigits: 2, maximumFractionDigits: 2 },
          ).format(score)),
          element("span", "static-experience-card-reviews", `(${new Intl.NumberFormat(lang === "it" ? "it-IT" : "en-US").format(reviewCount)})`),
        );
      } else {
        rating.classList.add("static-experience-card-rating--empty");
        rating.textContent = text.noRating;
      }
      const bottom = element("div", "static-experience-card-bottom");
      const footer = element("div", "static-experience-card-footer");
      const priceLabel = element("span", "static-experience-card-price");
      priceLabel.dataset.viatorPrice = "";
      const source = element("span", "static-experience-card-source", "Viator");
      footer.append(priceLabel, source);
      bottom.append(rating, availabilityArea, optionsArea, footer);
      body.append(title, bottom);
      card.append(imageWrap, body);
      card.dataset.provider = "viator";
      card.dataset.catalogProvider = "viator";
      card.dataset.viatorOwned = "true";
      card.dataset.tourCard = `viator-${product.productCode}`;
      card.dataset.tourTitle = product.title;
      card.dataset.filterTags = Array.isArray(product.tagIds) ? product.tagIds.join(" ") : "";
      card.dataset.sortPrice = "0";
      card.dataset.sortRating = String(score ?? 0);
      card.dataset.sortReviews = String(reviewCount);
      card.dataset.reviewCount = String(reviewCount);
      card.setAttribute("lang", lang);
    } else {
      const checkboxLabel = element("label");
      const checkbox = element("input");
      checkbox.type = "checkbox";
      checkbox.value = product.productCode;
      checkbox.checked = selectedCodes.has(product.productCode);
      checkbox.dataset.productSelect = "";
      checkbox.setAttribute("aria-label", `${text.productSelected}: ${product.title}`);
      checkbox.addEventListener("change", () => {
        if (checkbox.checked && !selectedCodes.has(product.productCode) && selectedCodes.size >= 50) {
          checkbox.checked = false;
          setStatus(text.tooMany, true);
          return;
        }
        if (checkbox.checked) selectedCodes.add(product.productCode);
        else selectedCodes.delete(product.productCode);
        updateSelectionUi();
      });
      checkboxLabel.append(checkbox, document.createTextNode(text.productSelected));
      card.append(title, element("small", "viator-search__product-code", `${text.productCode}: ${product.productCode}`), checkboxLabel);
      card.append(availabilityArea, optionsArea);
    }

    if (product.productUrl) {
      try {
        const url = new URL(product.productUrl);
        if (url.protocol === "https:" && (url.hostname === "viator.com" || url.hostname.endsWith(".viator.com"))) {
          const cardLink = element("a", "viator-search__product-link-overlay");
          cardLink.href = url.toString();
          cardLink.target = "_blank";
          cardLink.rel = "sponsored nofollow noreferrer";
          cardLink.setAttribute("aria-label", text.openProduct + ": " + product.title);
          card.append(cardLink);

          const link = element("a", "viator-search__product-link", text.openProduct);
          link.href = url.toString();
          link.target = "_blank";
          link.rel = "sponsored nofollow noreferrer";
          card.append(link);
        }
      } catch {
        // Ignore malformed or non-Viator URLs from catalog data.
      }
    }
    productByCode.set(product.productCode, product);
    renderCatalogPrice(card);
    renderAvailability(card, availabilityByCode.get(product.productCode));
    return card;
  };

  const loadPrices = async (products: CatalogProduct[]) => {
    const productCodes = products.map((product) => product.productCode).filter(Boolean).slice(0, 50);
    if (!productCodes.length) return;
    try {
      const response = await requestHub<PriceResponse>("/prices", {
        method: "POST",
        body: JSON.stringify({ productCodes, currency, lang }),
      });
      (Array.isArray(response.results) ? response.results : [])
        .filter((item) => productCodes.includes(item.productCode))
        .forEach((item) => priceByCode.set(item.productCode, item));
      productCodes.forEach((code) => {
        const card = getViatorCard(code);
        if (card) renderCatalogPrice(card);
      });
      reorderMixedCards();
    } catch {
      setStatus(text.priceLoadError, true);
      productCodes.forEach((code) => {
        const card = getViatorCard(code);
        if (card) renderCatalogPrice(card);
      });
    }
  };

  const loadProducts = async () => {
    const currentRequest = ++requestSequence;
    searchSequence += 1;
    productByCode.clear();
    priceByCode.clear();
    availabilityByCode.clear();
    if (mixedGrid) {
      mixedGrid.querySelectorAll<HTMLElement>(".viator-experience-card[data-viator-owned]")
        .forEach((card) => card.remove());
    }
    if (fastProducts) {
      productsRoot.replaceChildren(
        ...Array.from({ length: Math.min(4, pageSize) }, () => createProductSkeleton()),
      );
      startCatalogProgress();
      setStatus("");
    } else {
      productsRoot.replaceChildren();
      setStatus(text.loading);
    }
    pagination.hidden = true;
    const query = new URLSearchParams({
      destinationId,
      limit: String(pageSize),
      offset: String(offset),
    });
    if (tagId) query.set("tagId", tagId);
    try {
      const result = await requestHub<{ products?: CatalogProduct[]; totalCount?: number }>(
        `/catalog/products?${query.toString()}`,
      );
      if (currentRequest !== requestSequence) return;
      const products = Array.isArray(result.products) ? result.products : [];
      totalCount = Number.isFinite(result.totalCount) ? Number(result.totalCount) : 0;
      if (!products.length) {
        productsRoot.replaceChildren();
        finishCatalogProgress(true);
        setStatus(text.noProducts);
        updateSelectionUi();
        reorderMixedCards();
        return;
      }
      const validProducts = products.filter((product) =>
        product.productCode && product.title && product.productUrl);
      productsRoot.replaceChildren();
      finishCatalogProgress(true);
      setStatus("");
      validProducts.forEach((product) => {
        const card = createProductCard(product);
        if (mixedGrid) mixedGrid.append(card);
        else productsRoot.append(card);
      });
      const end = Math.min(offset + products.length, totalCount);
      range.textContent = text.resultRange(offset + 1, end, totalCount);
      previous.disabled = offset <= 0;
      next.disabled = offset + products.length >= totalCount;
      pagination.hidden = totalCount <= pageSize;
      updateSelectionUi();
      reorderMixedCards();
      await loadPrices(validProducts);
      if (autoCheckAvailability && dateInput.value && currentRequest === requestSequence) {
        form.requestSubmit();
      }
    } catch {
      if (currentRequest !== requestSequence) return;
      finishCatalogProgress(false);
      setStatus(text.loadError, true);
      productsRoot.replaceChildren();
      if (displayMode !== "mixed") {
        const retry = element("button", undefined, lang === "it" ? "Riprova" : "Try again");
        retry.type = "button";
        retry.addEventListener("click", () => void loadProducts());
        productsRoot.append(retry);
      }
    }
  };

  const loadOptions = async () => {
    setStatus(lang === "it" ? "Caricamento dei filtri Viator..." : "Loading Viator filters...");
    try {
      const options = await requestHub<CatalogOptions>("/catalog/options");
      const destination = options.destinations?.find((item) => String(item.destinationId) === destinationId);
      const category = tagId
        ? options.tags?.find((item) => String(item.tagId) === tagId)
        : undefined;
      if (!destination || (tagId && !category)) {
        setStatus(text.filterError, true);
        return;
      }
      destinationNode.textContent = configuredDestinationName || destination.name;
      if (categoryNode && category) {
        categoryNode.textContent = configuredCategoryName || category.name;
      }
      submitButton.disabled = false;
      await loadProducts();
    } catch {
      setStatus(text.optionsError, true);
    }
  };

  selectVisibleButton.addEventListener("click", () => {
    const visible = Array.from(productsRoot.querySelectorAll<HTMLInputElement>("[data-product-select]"));
    const allChecked = visible.length > 0 && visible.every((checkbox) => checkbox.checked);
    if (allChecked) {
      visible.forEach((checkbox) => {
        checkbox.checked = false;
        selectedCodes.delete(checkbox.value);
      });
    } else {
      const newItems = visible.filter((checkbox) => !selectedCodes.has(checkbox.value));
      if (selectedCodes.size + newItems.length > 50) {
        setStatus(text.tooMany, true);
        return;
      }
      newItems.forEach((checkbox) => {
        checkbox.checked = true;
        selectedCodes.add(checkbox.value);
      });
    }
    updateSelectionUi();
  });

  clearSelectionButton.addEventListener("click", () => {
    selectedCodes.clear();
    productsRoot.querySelectorAll<HTMLInputElement>("[data-product-select]").forEach((checkbox) => {
      checkbox.checked = false;
    });
    updateSelectionUi();
  });

  const clearOldResults = () => {
    searchSequence += 1;
    availabilityByCode.clear();
    getViatorCards().forEach((card) => {
      renderAvailability(card, undefined);
    });
    if (!dateInput.value) setStatus("");
  };
  const scheduleAutoSearch = () => {
    clearOldResults();
    if (!autoCheckAvailability || !dateInput.value) return;
    if (autoSearchTimeout !== undefined) window.clearTimeout(autoSearchTimeout);
    autoSearchTimeout = window.setTimeout(() => {
      autoSearchTimeout = undefined;
      form.requestSubmit();
    }, 180);
  };
  [dateInput, adultsInput, childrenInput].forEach((input) => {
    input.addEventListener("input", scheduleAutoSearch);
    input.addEventListener("change", scheduleAutoSearch);
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const adults = Number(adultsInput.value);
    const children = Number(childrenInput.value);
    if (!dateInput.value || !Number.isInteger(adults) || adults < 1 ||
      !Number.isInteger(children) || children < 0) {
      setStatus(text.dateRequired, true);
      return;
    }
    const productCodes = displayMode === "mixed"
      ? getViatorCards().map((card) => card.dataset.productCode || "")
          .filter(Boolean)
      : Array.from(selectedCodes);
    if (!productCodes.length) {
      setStatus(text.selectProducts, true);
      return;
    }
    if (productCodes.length > 50) {
      setStatus(text.tooMany, true);
      return;
    }

    const currentSearch = ++searchSequence;
    const body = {
      productCodes,
      travelDate: dateInput.value,
      adults,
      children,
      currency,
      lang,
    };
    submitButton.disabled = true;
    submitButton.textContent = text.checking;
    setStatus(text.checking);
    productCodes.forEach((code) => {
      availabilityByCode.delete(code);
      const card = getViatorCard(code);
      if (card) {
        if (hideUnconfirmed) card.hidden = true;
        renderAvailability(card, undefined);
      }
    });
    try {
      const response = await requestHub<SearchResponse>("/availability/search", {
        method: "POST",
        body: JSON.stringify(body),
      });
      if (currentSearch !== searchSequence) return;
      const byCode = new Map(
        (Array.isArray(response.results) ? response.results : [])
          .filter((result) => productCodes.includes(result.productCode))
          .map((result) => [result.productCode, result]),
      );
      productCodes.forEach((code) => {
        const result = byCode.get(code) || {
          productCode: code,
          status: "error" as const,
          error: text.unableToVerify,
        };
        availabilityByCode.set(code, result);
        const card = getViatorCard(code);
        if (card) renderAvailability(card, result);
      });
      const visibleConfirmed = productCodes.some((code) => {
        const card = getViatorCard(code);
        return card && !card.hidden && card.dataset.availabilityState === "available";
      });
      setStatus(hideUnconfirmed && !visibleConfirmed ? text.noDateResults : "");
    } catch (error) {
      if (currentSearch !== searchSequence) return;
      const message = text.unableToVerify;
      productCodes.forEach((code) => {
        const result: SearchItem = { productCode: code, status: "error", error: message };
        availabilityByCode.set(code, result);
        const card = getViatorCard(code);
        if (card) renderAvailability(card, result);
      });
      setStatus(hideUnconfirmed ? text.noDateResults : message, true);
    } finally {
      if (currentSearch === searchSequence) {
        submitButton.disabled = displayMode === "mixed"
          ? getViatorCards().length === 0
          : selectedCodes.size === 0;
        submitButton.textContent = lang === "it" ? "Verifica disponibilità" : "Check availability";
      }
    }
  });

  previous.addEventListener("click", () => {
    if (offset <= 0) return;
    offset = Math.max(0, offset - pageSize);
    void loadProducts();
  });
  next.addEventListener("click", () => {
    if (offset + pageSize >= totalCount) return;
    offset += pageSize;
    void loadProducts();
  });

  updateSelectionUi();
  if (fastProducts) {
    submitButton.disabled = false;
    void loadProducts();
  } else {
    void loadOptions();
  }
}

document.querySelectorAll<HTMLElement>("[data-viator-search]").forEach(initialize);
