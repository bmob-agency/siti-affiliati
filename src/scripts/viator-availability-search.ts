type CatalogOptions = {
  destinations?: { destinationId: string | number; name: string }[];
  tags?: { tagId: string | number; name: string }[];
};

type CatalogProduct = {
  productCode: string;
  title: string;
  productUrl?: string | null;
  tagIds?: number[];
  fromPrice?: number | null;
  fromPriceMessage?: string | null;
  currency?: string | null;
  rating?: number | null;
  reviewCount?: number | null;
  duration?: unknown;
};

type CatalogProductsLoadedDetail = {
  products: CatalogProduct[];
  destinationId: string;
  tagId: string | null;
  offset: number;
  totalCount: number;
};

type ProductOption = {
  productOptionCode?: string | null;
  startTime?: string | null;
  available?: boolean | null;
  totalPrice?: number | null;
  unavailableReason?: string | null;
};

type ProductAvailability = {
  available?: boolean;
  currency?: string | null;
  lowestTotalPrice?: number | null;
  pricePerPerson?: number | null;
  availabilityMessage?: string | null;
  priceMessage?: string | null;
  options?: ProductOption[];
};

type SearchItem = {
  productCode: string;
  status: "available" | "unavailable" | "error";
  availability?: ProductAvailability | null;
  error?: string | { message?: string } | null;
};

type SearchResponse = { results?: SearchItem[] };
type Language = "it" | "en";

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
    resultRange: (start: number, end: number, total: number) =>
      `${start}–${end} di ${total} tour`,
    unableToVerify: "Non è stato possibile verificare questo tour.",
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
    resultRange: (start: number, end: number, total: number) =>
      `${start}–${end} of ${total} tours`,
    unableToVerify: "We couldn’t verify this tour.",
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

  dateInput.min = localToday();

  let offset = 0;
  let totalCount = 0;
  let requestSequence = 0;
  let searchSequence = 0;
  const selectedCodes = new Set<string>();
  const availabilityByCode = new Map<string, SearchItem>();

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
  };

  const emitCatalogProductsLoaded = (products: CatalogProduct[]) => {
    productsRoot.dispatchEvent(
      new CustomEvent<CatalogProductsLoadedDetail>("viator:catalog-products-loaded", {
        bubbles: true,
        detail: {
          products,
          destinationId,
          tagId: tagId || null,
          offset,
          totalCount,
        },
      }),
    );
  };

  const updateSelectionUi = () => {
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

  const renderAvailability = (card: HTMLElement, result: SearchItem | undefined) => {
    const area = card.querySelector<HTMLElement>("[data-product-availability]");
    if (!area) return;
    area.replaceChildren();
    area.removeAttribute("data-state");
    if (!result) return;

    const state = result.status;
    area.dataset.state = state;
    const availability = result.availability ?? undefined;
    const heading =
      state === "available" ? text.available :
      state === "unavailable" ? text.unavailable :
      text.productError;
    area.append(element("strong", undefined, heading));

    if (state === "error") {
      const message = getMessage(result.error);
      if (message) area.append(element("span", undefined, message));
    }

    if (state !== "error" && availability) {
      const amounts: string[] = [];
      if (typeof availability.lowestTotalPrice === "number") {
        amounts.push(`${text.total}: ${formatMoney(availability.lowestTotalPrice, availability.currency, lang)}`);
      }
      if (typeof availability.pricePerPerson === "number") {
        amounts.push(`${formatMoney(availability.pricePerPerson, availability.currency, lang)} ${text.perPerson}`);
      }
      if (amounts.length) area.append(element("span", undefined, amounts.join(" · ")));
      const message = availability.availabilityMessage || availability.priceMessage;
      if (message) area.append(element("span", undefined, message));
    }

    const options = Array.isArray(availability?.options) ? availability.options : [];
    const optionsArea = card.querySelector<HTMLElement>("[data-product-options]");
    if (!optionsArea) return;
    optionsArea.replaceChildren();
    if (!options.length) return;

    optionsArea.append(element("h4", undefined, text.options));
    options.forEach((option, index) => {
      const label = element("label", "viator-search__option");
      const radio = element("input");
      radio.type = "radio";
      radio.name = `viator-option-${card.dataset.productCode}`;
      radio.value = String(index);
      radio.dataset.productOptionCode = option.productOptionCode || "";
      radio.dataset.startTime = option.startTime || "";
      const details = [
        option.productOptionCode,
        option.startTime,
        option.available === true ? text.optionAvailable :
          option.available === false ? text.optionUnavailable : "",
        typeof option.totalPrice === "number"
          ? formatMoney(option.totalPrice, availability?.currency, lang)
          : "",
      ].filter(Boolean);
      label.append(radio, element("span", undefined, details.join(" · ")));
      radio.addEventListener("change", () => {
        if (!radio.checked) return;
        card.dataset.selectedProductOptionCode = radio.dataset.productOptionCode || "";
        card.dataset.selectedStartTime = radio.dataset.startTime || "";
      });
      optionsArea.append(label);
    });
  };

  const createProductCard = (product: CatalogProduct): HTMLElement => {
    const card = element("article", "viator-search__product");
    card.dataset.productCode = product.productCode;
    const title = element("h3", undefined, product.title);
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
    card.append(title, element("small", undefined, `${text.productCode}: ${product.productCode}`), checkboxLabel);

    const availabilityArea = element("div", "viator-search__availability");
    availabilityArea.dataset.productAvailability = "";
    availabilityArea.setAttribute("aria-live", "polite");
    card.append(availabilityArea);
    const optionsArea = element("div", "viator-search__options");
    optionsArea.dataset.productOptions = "";
    card.append(optionsArea);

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
    renderAvailability(card, availabilityByCode.get(product.productCode));
    return card;
  };

  const loadProducts = async () => {
    const currentRequest = ++requestSequence;
    productsRoot.replaceChildren();
    pagination.hidden = true;
    setStatus(text.loading);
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
        emitCatalogProductsLoaded([]);
        setStatus(text.noProducts);
        updateSelectionUi();
        return;
      }
      setStatus("");
      const visibleProducts = products.filter((product) => product.productCode && product.title);
      visibleProducts.forEach((product) => productsRoot.append(createProductCard(product)));
      const end = Math.min(offset + products.length, totalCount);
      range.textContent = text.resultRange(offset + 1, end, totalCount);
      previous.disabled = offset <= 0;
      next.disabled = offset + products.length >= totalCount;
      pagination.hidden = totalCount <= pageSize;
      updateSelectionUi();
      emitCatalogProductsLoaded(visibleProducts);
    } catch (error) {
      if (currentRequest !== requestSequence) return;
      setStatus(error instanceof Error && error.message && !error.message.startsWith("HTTP ")
        ? error.message
        : text.loadError, true);
      const retry = element("button", undefined, lang === "it" ? "Riprova" : "Try again");
      retry.type = "button";
      retry.addEventListener("click", () => void loadProducts());
      productsRoot.append(retry);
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
    } catch (error) {
      setStatus(error instanceof Error && error.message && !error.message.startsWith("HTTP ")
        ? error.message
        : text.optionsError, true);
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
    availabilityByCode.clear();
    productsRoot.querySelectorAll<HTMLElement>(".viator-search__product").forEach((card) => {
      renderAvailability(card, undefined);
    });
  };
  [dateInput, adultsInput, childrenInput].forEach((input) => {
    input.addEventListener("change", clearOldResults);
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
    const productCodes = Array.from(selectedCodes);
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
      currency: "EUR",
      lang,
    };
    submitButton.disabled = true;
    submitButton.textContent = text.checking;
    setStatus(text.checking);
    productCodes.forEach((code) => {
      availabilityByCode.delete(code);
      const card = productsRoot.querySelector<HTMLElement>(`[data-product-code="${CSS.escape(code)}"]`);
      if (card) renderAvailability(card, undefined);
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
        const card = productsRoot.querySelector<HTMLElement>(`[data-product-code="${CSS.escape(code)}"]`);
        if (card) renderAvailability(card, result);
      });
      setStatus("");
    } catch (error) {
      if (currentSearch !== searchSequence) return;
      const message = error instanceof Error && error.message && !error.message.startsWith("HTTP ")
        ? error.message
        : text.unableToVerify;
      productCodes.forEach((code) => {
        const result: SearchItem = { productCode: code, status: "error", error: message };
        availabilityByCode.set(code, result);
        const card = productsRoot.querySelector<HTMLElement>(`[data-product-code="${CSS.escape(code)}"]`);
        if (card) renderAvailability(card, result);
      });
      setStatus(message, true);
    } finally {
      if (currentSearch === searchSequence) {
        submitButton.disabled = selectedCodes.size === 0;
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
  void loadOptions();
}

document.querySelectorAll<HTMLElement>("[data-viator-search]").forEach(initialize);
