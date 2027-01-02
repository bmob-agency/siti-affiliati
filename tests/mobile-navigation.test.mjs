import assert from "node:assert/strict";
import { test } from "node:test";
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "https://example.test/",
});
Object.assign(globalThis, {
  window: dom.window,
  document: dom.window.document,
  HTMLElement: dom.window.HTMLElement,
  MouseEvent: dom.window.MouseEvent,
  IS_REACT_ACT_ENVIRONMENT: true,
});
Object.defineProperty(globalThis, "navigator", {
  configurable: true,
  value: dom.window.navigator,
});

const React = await import("react");
const { cleanup, render, screen } = await import("@testing-library/react");
const userEvent = (await import("@testing-library/user-event")).default;
const { MobileNavigation } = await import("@workspace/landing-ui/app/mobile-navigation");

function makeProps(overrides = {}) {
  return {
    activeItem: "map",
    navigationLabel: "Main menu",
    explore: { href: "/experiences", label: "Explore" },
    map: { href: "/map", label: "Map" },
    language: {
      href: "/en/",
      label: "EN",
      ariaLabel: "Read this page in English",
    },
    onOpenSaved: () => {},
    savedLabel: "Saved",
    savedCount: 2,
    savedCountLabel: "saved tours",
    menuLabel: "Menu",
    menuOpen: false,
    menuDialogId: "site-menu",
    onOpenMenu: () => {},
    onNavigate: (action, event) => event.preventDefault(),
    ...overrides,
  };
}

test("exposes accessible labels, active state, menu state and native controls", () => {
  render(React.createElement(MobileNavigation, makeProps()));

  const navigation = screen.getByRole("navigation", { name: "Main menu" });
  const explore = screen.getByRole("link", { name: "Explore" });
  const map = screen.getByRole("link", { name: "Map" });
  const saved = screen.getByRole("button", { name: /Saved/ });
  const menu = screen.getByRole("button", { name: "Menu" });
  const language = screen.getAllByRole("link", { name: "Read this page in English" });

  assert.equal(navigation.contains(explore), true);
  assert.equal(explore.getAttribute("href"), "/experiences");
  assert.equal(map.getAttribute("href"), "/map");
  assert.equal(map.getAttribute("aria-current"), "page");
  assert.equal(explore.hasAttribute("aria-current"), false);
  assert.equal(saved.getAttribute("type"), "button");
  assert.equal(menu.getAttribute("type"), "button");
  assert.equal(menu.getAttribute("aria-haspopup"), "dialog");
  assert.equal(menu.getAttribute("aria-expanded"), "false");
  assert.equal(menu.getAttribute("aria-controls"), "site-menu");
  assert.equal(language[0].getAttribute("href"), "/en/");
  assert.equal(language.length, 2);
  assert.equal(navigation.querySelectorAll('svg[aria-hidden="true"]').length, 4);
  cleanup();
});

test("supports keyboard navigation and activates all four actions", async () => {
  const actions = [];
  render(
    React.createElement(
      MobileNavigation,
      makeProps({
        onNavigate: (action, event) => {
          event.preventDefault();
          actions.push(action);
        },
        onOpenSaved: () => actions.push("saved"),
        onOpenMenu: () => actions.push("menu"),
      }),
    ),
  );
  const user = userEvent.setup();

  await user.tab();
  assert.equal(document.activeElement, screen.getByRole("link", { name: "Explore" }));
  await user.keyboard("{Enter}");
  await user.tab();
  assert.equal(document.activeElement, screen.getByRole("link", { name: "Map" }));
  await user.keyboard("{Enter}");
  await user.tab();
  assert.equal(document.activeElement, screen.getByRole("button", { name: /Saved/ }));
  await user.keyboard("{Enter}");
  await user.tab();
  assert.equal(document.activeElement, screen.getByRole("button", { name: "Menu" }));
  await user.keyboard(" ");

  assert.deepEqual(actions, ["explore", "map", "saved", "menu"]);
  cleanup();
});
