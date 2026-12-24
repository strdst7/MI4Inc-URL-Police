import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";

const WORKSPACE = `design-browser-${randomUUID()}`;
const INK = "rgb(5, 5, 5)";
const COAL = "rgb(13, 13, 12)";
const BONE = "rgb(236, 233, 226)";
const SIGNAL = "rgb(255, 77, 0)";
const HAIRLINE = "rgba(236, 233, 226, 0.16)";
const LIGHT_INK = "rgb(236, 233, 226)";
const LIGHT_COAL = "rgb(247, 245, 240)";
const LIGHT_BONE = "rgb(15, 15, 14)";

async function chooseMalay(page: Page) {
  await page.locator(".language-control select").selectOption("ms");
  await expect(page.locator("html")).toHaveAttribute("lang", "ms");
}

async function chooseTheme(page: Page, theme: "system" | "light" | "dark") {
  await page.locator(".theme-control select").selectOption(theme);
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
}

test("design system: ground, coal surface, type, sharp corners, hairlines, one accent", async ({ page }) => {
  // Disable transitions so colour sampling never catches a mid-theme-switch frame.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await chooseTheme(page, "dark");
  const styles = await page.evaluate(() => {
    const el = (selector: string) => document.querySelector(selector)!;
    const css = (selector: string, property: string) => getComputedStyle(el(selector)).getPropertyValue(property);
    const all = Array.from(document.querySelectorAll("body, body *"));
    const triples = (values: string[]) => Array.from(new Set(values.map((value) => {
      const match = value.match(/[\d.]+/g);
      return match ? match.slice(0, 3).join(",") : value;
    }))).sort();
    return {
      html: getComputedStyle(document.documentElement).backgroundColor,
      body: css("body", "background-color"),
      text: css("body", "color"),
      header: css(".site-header", "background-color"),
      headerBorder: css(".site-header", "border-bottom-color"),
      headerBlur: css(".site-header", "backdrop-filter"),
      readout: css(".readout", "background-color"),
      h1Font: css(".hero h1", "font-family"),
      h1Case: css(".hero h1", "text-transform"),
      bodyFont: css("body", "font-family"),
      monoFont: css(".label", "font-family"),
      gradients: [".hero", ".site-header", ".readout", ".cta-band", ".tile", ".card"].map((selector) => css(selector, "background-image")),
      radii: Array.from(new Set(Array.from(document.querySelectorAll("button, input, select, .card, .panel, .readout, .pill, .tile, .input-shell")).map((element) => getComputedStyle(element).borderTopLeftRadius))),
      backgrounds: triples(all.map((element) => getComputedStyle(element).backgroundColor)),
      colors: triples(all.map((element) => getComputedStyle(element).color)),
      accentFill: all.filter((element) => getComputedStyle(element).backgroundColor === "rgb(255, 77, 0)").map((element) => String(element.className)),
      accentBorders: all.filter((element) => {
        const style = getComputedStyle(element);
        return [style.borderTopColor, style.borderBottomColor, style.borderLeftColor, style.borderRightColor].includes("rgb(255, 77, 0)");
      }).length,
      rules: document.querySelectorAll(".signal-rule").length,
      sections: Array.from(document.querySelectorAll(".sec-index")).map((element) => element.textContent),
    };
  });
  expect(styles.html).toBe(INK);
  expect(styles.body).toBe(INK);
  expect(styles.text).toBe(BONE);
  expect(styles.header).toBe(INK);
  expect(styles.headerBorder).toBe(HAIRLINE);
  expect(styles.headerBlur).toBe("none");
  expect(styles.readout).toBe(COAL);
  expect(styles.h1Font).toContain("Anton");
  expect(styles.h1Case).toBe("uppercase");
  expect(styles.bodyFont).toContain("Space Grotesk");
  expect(styles.monoFont).toContain("Space Mono");
  expect(styles.gradients).toEqual(["none", "none", "none", "none", "none", "none"]);
  expect(styles.radii).toEqual(["0px"]);
  // Only ink, coal, bone and signal exist anywhere: no second accent colour.
  const allowed = ["5,5,5", "13,13,12", "236,233,226", "255,77,0", "0,0,0"];
  expect(styles.backgrounds.filter((colour) => !allowed.includes(colour))).toEqual([]);
  expect(styles.colors.filter((colour) => !allowed.includes(colour))).toEqual([]);
  // Orange fills are limited to the two CTAs and the single rule.
  expect(styles.accentFill.filter((name) => !/btn-primary|btn-lime|signal-rule/.test(name))).toEqual([]);
  expect(styles.accentFill).toHaveLength(3);
  expect(styles.accentBorders).toBe(0);
  expect(styles.rules).toBe(1);
  expect(styles.sections).toEqual(["01", "02", "03", "04"]);
  await page.screenshot({ animations: "disabled", path: "test-results/home-desktop.png", fullPage: true });
});

test("language switch persists across navigation and reload; branding stays text-only", async ({ page, context }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.locator(".hero h1")).toHaveText(/Website audits, built on evidence\./i);
  await chooseMalay(page);
  await expect(page.locator(".header-nav")).toContainText("Bandingkan");
  await expect(page.locator(".hero h1")).toContainText("bukti");
  await page.locator(".header-nav").getByRole("link", { name: "Metodologi" }).click();
  await expect(page.locator("h1")).toHaveText("Metodologi, pemarkahan & pengendalian data");
  await page.reload();
  await expect(page.locator(".language-control select")).toHaveValue("ms");
  await expect(page.locator("html")).toHaveAttribute("lang", "ms");
  expect((await context.cookies()).find((cookie) => cookie.name === "mi4-language")?.value).toBe("ms");
  await expect(page.locator(".site-header .brand svg, .site-header .brand img, .site-footer .brand svg, .site-footer .brand img")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("mobile layout fits 375px and 320px and navigation works", async ({ page }) => {
  await page.goto("/");
  await chooseMalay(page);
  for (const width of [375, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.locator(".language-control select")).toBeVisible();
    await expect(page.locator(".theme-control select")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const clipped = await page.evaluate(() => Array.from(document.querySelectorAll(".hero h1, .hero-line, .hero .input-shell, .hero .btn-primary, .readout, .readout-status, .readout-rows li, .stat"))
      .filter((element) => { const rect = element.getBoundingClientRect(); return rect.width > 0 && (rect.right > window.innerWidth + 1 || rect.left < -1); })
      .map((element) => String(element.className) || element.tagName));
    expect(clipped).toEqual([]);
  }
  await page.setViewportSize({ width: 375, height: 900 });
  await page.getByRole("button", { name: "Buka menu" }).click();
  await page.locator("#primary-mobile-menu").getByRole("link", { name: "Laporan", exact: true }).click();
  await expect(page).toHaveURL(/\/reports$/);
  await expect(page.locator("h1")).toHaveText("Sejarah laporan");
  await page.goto("/");
  await page.screenshot({ animations: "disabled", path: "test-results/home-bm-mobile.png" });
});

test("BM validation and server errors are localized", async ({ page }) => {
  await page.goto("/");
  await chooseMalay(page);
  await page.locator(".hero button[type=submit]").click();
  await expect(page.locator(".hero .form-error")).toHaveText("Masukkan URL laman web untuk dianalisis.");
  await page.locator(".hero input").fill("http://localhost");
  await page.locator(".hero button[type=submit]").click();
  await expect(page.getByRole("dialog")).toContainText("Alamat rangkaian tempatan dan dalaman tidak dibenarkan.");
  await page.getByRole("button", { name: "Tutup ralat" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("BM report, recommendations, evidence, CSV export and design tokens stay functional", async ({ page }) => {
  await page.goto("/");
  await chooseMalay(page);
  await chooseTheme(page, "dark");
  await page.locator(".hero-sample button").click();
  await expect(page).toHaveURL(/\/report\/[0-9a-f-]+$/);
  await expect(page.locator(".report-preferences .language-control select")).toHaveValue("ms");
  await expect(page.locator("h1")).toContainText("Laporan isyarat untuk");
  await expect(page.locator(".summary-text")).toContainText(" Skor keseluruhan ialah ");
  const tokens = await page.evaluate(() => ({
    panel: getComputedStyle(document.querySelector(".panel")!).backgroundColor,
    headingRule: getComputedStyle(document.querySelector(".report-heading")!).borderBottomColor,
    exportFill: getComputedStyle(document.querySelector(".report-actions .btn-primary")!).backgroundColor,
    tile: getComputedStyle(document.querySelector(".metric-tile")!).backgroundColor,
  }));
  expect(tokens).toEqual({ panel: COAL, headingRule: SIGNAL, exportFill: SIGNAL, tile: INK });
  await page.locator(".report-sidebar .tab-button").filter({ hasText: "Prestasi" }).click();
  await expect(page.locator(".check-list")).toContainText("Masa respons pelayan");
  await page.locator(".report-sidebar .tab-button").filter({ hasText: "Pelan tindakan" }).click();
  await page.locator(".rec-trigger").first().click();
  await expect(page.locator(".rec-detail")).toContainText("Mengapa ia penting");
  await page.getByRole("button", { name: "Eksport", exact: true }).click();
  const downloadEvent = page.waitForEvent("download");
  await page.getByRole("menuitem", { name: "Lejar semakan (CSV)" }).click();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toMatch(/-bm\.csv$/);
  const csv = await readFile((await download.path())!, "utf8");
  expect(csv).toContain("Pembaikan disyorkan");
  await page.locator(".report-sidebar .tab-button").filter({ hasText: "Bukti & batasan" }).click();
  await expect(page.locator(".limitation-list")).toContainText("Satu pengambilan HTML sisi pelayan");
  await page.getByRole("button", { name: "Eksport", exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Eksport", exact: true })).toBeFocused();
  await page.screenshot({ animations: "disabled", path: "test-results/report-bm-desktop.png", fullPage: true });
  await page.setViewportSize({ width: 375, height: 900 });
  await expect(page.locator(".report-preferences .language-control select")).toBeVisible();
  await expect(page.locator(".report-preferences .theme-control select")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ animations: "disabled", path: "test-results/report-bm-mobile.png" });
});

test("comparison and history use BM without changing saved scores", async ({ page, request }) => {
  const headers = { "x-mi4-workspace": WORKSPACE };
  const first = await request.post("/api/analyze", { headers, data: { mode: "fixture", force: true } });
  const second = await request.post("/api/analyze", { headers, data: { mode: "fixture", force: true } });
  expect(first.ok()).toBeTruthy();
  expect(second.ok()).toBeTruthy();
  const a = (await first.json()).id as string;
  const b = (await second.json()).id as string;
  await page.addInitScript((workspace) => localStorage.setItem("mi4-aimirah-workspace", workspace), WORKSPACE);
  await page.goto(`/compare?a=${a}&b=${b}`);
  await chooseMalay(page);
  await expect(page.locator("h1")).toHaveText("Bandingkan dua imbasan");
  await expect(page.locator(".panel").filter({ hasText: "Perubahan skor" })).toBeVisible();
  await expect(page.locator(".comparison-row")).toHaveCount(6);
  await page.goto("/reports");
  await expect(page.locator("tbody tr")).toHaveCount(2);
  await page.locator('input[aria-label="Cari laporan"]').fill("no-such-domain.example");
  await expect(page.locator(".empty-state h3")).toHaveText("Tiada laporan sepadan");
  await page.locator('input[aria-label="Cari laporan"]').fill("");
  page.once("dialog", (dialog) => dialog.accept());
  await page.locator('button[title="Padam laporan"]').first().click();
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await expect(page.locator(".toast[role=status]")).toHaveText("Laporan dipadam.");
});

test("blocked cookies and storage keep the language usable for the session", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => { throw new Error("Storage blocked"); };
    Storage.prototype.setItem = () => { throw new Error("Storage blocked"); };
    Object.defineProperty(document, "cookie", { configurable: true, get: () => "", set: () => {} });
  });
  await page.goto("/");
  await chooseMalay(page);
  await page.locator(".header-nav").getByRole("link", { name: "Bandingkan" }).click();
  await expect(page.locator("h1")).toHaveText("Bandingkan dua imbasan");
  await expect(page.locator("html")).toHaveAttribute("lang", "ms");
});

test("theme setting: light, dark and system resolve, persist and keep one accent", async ({ page, context }) => {
  await page.goto("/");
  // Default is system; this browser reports a light OS preference.
  await expect(page.locator("html")).toHaveAttribute("data-theme", "system");
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(LIGHT_INK);
  expect(await page.evaluate(() => getComputedStyle(document.body).color)).toBe(LIGHT_BONE);

  await chooseTheme(page, "dark");
  const dark = await page.evaluate(() => ({
    html: getComputedStyle(document.documentElement).backgroundColor,
    body: getComputedStyle(document.body).backgroundColor,
    text: getComputedStyle(document.body).color,
    card: getComputedStyle(document.querySelector(".readout")!).backgroundColor,
    cta: getComputedStyle(document.querySelector(".btn-primary")!).color,
  }));
  expect(dark).toEqual({ html: INK, body: INK, text: BONE, card: COAL, cta: INK });
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(INK);
  expect((await context.cookies()).find((cookie) => cookie.name === "mi4-theme")?.value).toBe("dark");

  await chooseTheme(page, "light");
  const light = await page.evaluate(() => ({
    html: getComputedStyle(document.documentElement).backgroundColor,
    body: getComputedStyle(document.body).backgroundColor,
    text: getComputedStyle(document.body).color,
    card: getComputedStyle(document.querySelector(".readout")!).backgroundColor,
    cta: getComputedStyle(document.querySelector(".btn-primary")!).color,
    ctaFill: getComputedStyle(document.querySelector(".btn-primary")!).backgroundColor,
  }));
  expect(light).toEqual({ html: LIGHT_INK, body: LIGHT_INK, text: LIGHT_BONE, card: LIGHT_COAL, cta: INK, ctaFill: SIGNAL });
  await page.screenshot({ animations: "disabled", path: "test-results/home-light.png", fullPage: true });
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

  await page.emulateMedia({ colorScheme: "dark" });
  await chooseTheme(page, "system");
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(INK);
  await page.emulateMedia({ colorScheme: "light" });
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(LIGHT_INK);
});
