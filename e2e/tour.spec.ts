import { expect, test, type Browser, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function expectCleanAxe(page: Page, label: string) {
  const results = await new AxeBuilder({ page }).analyze();
  const summary = results.violations.map((violation) => `${violation.id}(${violation.nodes.length})`).join(", ");
  expect(summary, `violations axe sur ${label}`).toBe("");
}

async function expectNoHorizontalOverflow(page: Page, label: string) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, `debordement horizontal sur ${label}`).toBeLessThanOrEqual(1);
}

async function mobileContext(browser: Browser, width: number, height: number) {
  return browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: "reduce" });
}

async function smallControls(page: Page, scopeSelector?: string) {
  return page.evaluate((selector) => {
    const scope = selector ? document.querySelector(selector) : document;
    if (!scope) return [];
    return Array.from(scope.querySelectorAll('button, input, select, [role="button"], a[href]'))
      .filter((node) => {
        const rect = node.getBoundingClientRect();
        const style = getComputedStyle(node);
        return rect.width >= 1 && rect.height >= 1 && style.display !== "none" && style.visibility !== "hidden";
      })
      .map((node) => {
        const rect = node.getBoundingClientRect();
        return {
          label: (node.getAttribute("aria-label") || node.textContent || "").replace(/\s+/g, " ").trim().slice(0, 32),
          w: Math.round(rect.width),
          h: Math.round(rect.height),
        };
      })
      .filter((item) => item.w < 44 || item.h < 44);
  }, scopeSelector ?? null);
}

const DIALOGS: Array<{ button: RegExp; dialog: string }> = [
  { button: /Ouvrir le Grimoire de l'Alchimie Suprême/, dialog: "Grimoires" },
  { button: /Ajouter des ingrédients/, dialog: "Ingrédients" },
  { button: /Ouvrir les quêtes/, dialog: "Quêtes" },
  { button: /Ouvrir l'inventaire/, dialog: "Inventaire arcanique" },
  { button: /Ouvrir le grimoire des sorts/, dialog: "Grimoire des sorts" },
  { button: /Ouvrir les caractéristiques/, dialog: "Caractéristiques arcaniques" },
  { button: /Ouvrir le bestiaire céleste/, dialog: "Bestiaire céleste" },
  { button: /Ouvrir le tirage des arcanes/, dialog: "Tirage des arcanes" },
  { button: /Ouvrir l'arbre des talents/, dialog: "Arbre des talents" },
  { button: /Ouvrir le sanctuaire des rituels/, dialog: "Sanctuaire des rituels" },
];

test("accueil accessible et sans debordement sur trois formats", async ({ browser, page }) => {
  for (const [width, height] of [
    [390, 844],
    [320, 568],
  ] as const) {
    const context = await mobileContext(browser, width, height);
    const mobile = await context.newPage();
    await mobile.goto("./", { waitUntil: "domcontentloaded" });
    await expect(mobile.getByRole("heading", { level: 1 })).toContainText("Tour du Sorcier");
    await expect(mobile.getByRole("main")).toHaveCount(1);
    await expectCleanAxe(mobile, `accueil ${width}x${height}`);
    await expectNoHorizontalOverflow(mobile, `accueil ${width}x${height}`);
    const small = await smallControls(mobile);
    expect(small, `petites commandes en ${width}x${height}`).toEqual([]);
    await context.close();
  }
  await page.goto("./", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("main")).toHaveCount(1);
  await expectCleanAxe(page, "accueil 1440x900");
  await expectNoHorizontalOverflow(page, "accueil 1440x900");
});

test("les modales principales sont accessibles, a 44 px et se ferment", async ({ browser }) => {
  const context = await mobileContext(browser, 390, 844);
  const page = await context.newPage();
  await page.goto("./", { waitUntil: "domcontentloaded" });

  for (const { button, dialog: name } of DIALOGS) {
    const trigger = page.getByRole("button", { name: button }).first();
    await expect(trigger, `bouton ${String(button)}`).toBeVisible();
    await trigger.click({ force: true });
    const dialog = page.getByRole("dialog", { name });
    await expect(dialog, `modale ${name}`).toBeVisible();
    await expectCleanAxe(page, `modale ${name}`);
    const small = await smallControls(page, '[role="dialog"]');
    expect(small, `petites commandes dans ${name}`).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(dialog, `fermeture de ${name}`).toHaveCount(0);
  }
  await context.close();
});

test("un tome ouvre les grimoires et la modale tient en 320", async ({ browser }) => {
  const context = await mobileContext(browser, 320, 568);
  const page = await context.newPage();
  await page.goto("./", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: /Ouvrir le Grimoire de l'Alchimie Suprême/ }).first().click({ force: true });
  const dialog = page.getByRole("dialog", { name: "Grimoires" });
  await expect(dialog).toBeVisible();
  await expectCleanAxe(page, "grimoire 320");
  await expectNoHorizontalOverflow(page, "grimoire 320");
  const small = await smallControls(page, '[role="dialog"]');
  expect(small).toEqual([]);
  await context.close();
});

test("le chaudron accepte trois ingredients et se vide", async ({ browser }) => {
  const context = await mobileContext(browser, 390, 844);
  const page = await context.newPage();
  await page.goto("./", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: /Ajouter des ingrédients/ }).first().click({ force: true });
  const dialog = page.getByRole("dialog", { name: "Ingrédients" });
  await expect(dialog).toBeVisible();
  for (let index = 0; index < 3; index++) {
    const jar = dialog.getByRole("button", { name: /Jeter/ }).first();
    await expect(jar).toBeVisible();
    await jar.click({ force: true });
    await page.waitForTimeout(350);
  }
  await expect(dialog).toHaveCount(0);
  await context.close();
});
