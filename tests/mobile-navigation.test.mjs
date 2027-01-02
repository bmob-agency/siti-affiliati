import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import react from '@vitejs/plugin-react';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const packageDir = path.resolve(import.meta.dirname, '..');
const appSource = path.join(packageDir, 'app/src');

test('opens the real menu dialog and restores focus after Escape', async () => {
  const siteDir = await mkdtemp(path.join(packageDir, 'tests/.mobile-navigation-test-'));
  let server;
  let browser;

  try {
    await mkdir(path.join(siteDir, 'data'));
    await writeFile(
      path.join(siteDir, 'index.html'),
      '<!doctype html><html><body><div id="root"></div><script type="module" src="/test-app.tsx"></script></body></html>',
    );
    await writeFile(
      path.join(siteDir, 'test-app.tsx'),
      `import { createRoot } from 'react-dom/client';
import { MobileNavigation } from '@/components/mobile-navigation';
createRoot(document.getElementById('root')!).render(
  <MobileNavigation current="esplora" alternate="/en/" resetKey="/" />,
);`,
    );
    await writeFile(
      path.join(siteDir, 'config.ts'),
      `export default {
  routes: {
    catalog: ['/tours/', '/en/tours/'],
    guides: ['/guide/', '/en/guides/'],
    attractions: ['/attractions/', '/en/attractions/'],
    operators: ['/operators/', '/en/operators/'],
    prices: ['/prices/', '/en/prices/'],
  },
  menuTypes: [],
  filterPages: {},
  brand: { name: 'Test', accent: ['Sea', 'Sea'] },
  storagePrefix: 'menu-test',
  words: {},
  englishPlaces: {},
  englishGuides: [],
  shortPlaceNames: {},
  departureNames: {},
  stories: [],
};`,
    );
    await writeFile(
      path.join(siteDir, 'data/site.json'),
      JSON.stringify({
        tours: [],
        places: [],
        operators: [],
        guides: [],
        faqs: [],
        snapshotDate: '2026-01-01',
      }),
    );
    await writeFile(
      path.join(siteDir, 'data/english.json'),
      JSON.stringify({ tours: {}, operators: [], faqs: [] }),
    );

    server = await createServer({
      configFile: false,
      root: siteDir,
      plugins: [react()],
      resolve: {
        alias: [
          { find: /^@site\/config$/, replacement: path.join(siteDir, 'config.ts') },
          { find: /^@\/data(?=\/)/, replacement: path.join(siteDir, 'data') },
          { find: /^@(?=\/)/, replacement: appSource },
        ],
      },
      server: {
        host: '127.0.0.1',
        port: 0,
        fs: { allow: [packageDir, process.cwd(), siteDir] },
      },
    });
    await server.listen();

    const launchOptions = { headless: true };
    if (process.env.REPLIT_PLAYWRIGHT_CHROMIUM_EXECUTABLE) {
      launchOptions.executablePath = process.env.REPLIT_PLAYWRIGHT_CHROMIUM_EXECUTABLE;
    }
    browser = await chromium.launch(launchOptions);
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.goto(server.resolvedUrls.local[0]);

    const menuButton = page.getByTestId('button-menu');
    const menuDialog = page.getByTestId('dialog-menu');

    assert.equal(await menuButton.getAttribute('aria-expanded'), 'false');
    await menuButton.click();
    await page.waitForFunction(() => {
      const button = document.querySelector('[data-testid="button-menu"]');
      const dialog = document.querySelector('[data-testid="dialog-menu"]');
      return button?.getAttribute('aria-expanded') === 'true' && dialog?.open;
    });

    await page.keyboard.press('Escape');
    await page.waitForFunction(() => {
      const button = document.querySelector('[data-testid="button-menu"]');
      const dialog = document.querySelector('[data-testid="dialog-menu"]');
      return (
        button?.getAttribute('aria-expanded') === 'false' &&
        dialog?.open === false &&
        document.activeElement === button
      );
    });

    assert.equal(await menuDialog.evaluate((dialog) => dialog.open), false);
  } finally {
    await browser?.close();
    await server?.close();
    await rm(siteDir, { recursive: true, force: true });
  }
});
