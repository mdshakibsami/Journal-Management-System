import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { expect } from "@playwright/test";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const API_BASE =
  process.env.E2E_API_URL || "http://localhost:3000/api/v1";
export const FRONTEND_BASE =
  process.env.E2E_BASE_URL || "http://localhost:5173";

const samplePdfPath = path.resolve(__dirname, "../../public/CallForPaper.pdf");

export function samplePdfBuffer() {
  return fs.readFileSync(samplePdfPath);
}

export function uploadPayload(name) {
  return {
    name,
    mimeType: "application/pdf",
    buffer: samplePdfBuffer(),
  };
}

export function uniqueText(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

export function futureLocalDateTime(daysFromNow) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function isExpectedAuthProbe(text, url) {
  if (!/\/auth\/(me|refresh-token)/.test(`${url} ${text}`)) return false;
  return (
    /\/auth\/(me|refresh-token)/.test(url) ||
    /401|Unauthorized|Failed to load resource/i.test(text)
  );
}

export function monitorPage(
  page,
  { allowAuthProbes = true, allowConsolePatterns = [] } = {},
) {
  const pageErrors = [];
  const consoleMessages = [];

  page.on("pageerror", (error) => {
    pageErrors.push(`pageerror: ${error.message}`);
  });

  page.on("console", (message) => {
    const type = message.type();
    if (type !== "error" && type !== "warning") return;
    const text = message.text();
    const url = message.location().url || "";
    if (allowAuthProbes && isExpectedAuthProbe(text, url)) return;
    if (/fonts\.(googleapis|gstatic)\.com/.test(text)) return;
    if (allowConsolePatterns.some((pattern) => pattern.test(text))) return;
    consoleMessages.push(`${type}: ${text}${url ? ` @ ${url}` : ""}`);
  });

  return {
    get errors() {
      return [...pageErrors, ...consoleMessages];
    },
    get pageErrors() {
      return pageErrors;
    },
    get consoleMessages() {
      return consoleMessages;
    },
    expectClean() {
      expect(pageErrors, "Uncaught page errors").toEqual([]);
      expect(consoleMessages, "Console errors/warnings").toEqual([]);
    },
  };
}

export async function waitForImages(page) {
  await page
    .waitForFunction(
      () => Array.from(document.images).every((image) => image.complete),
      null,
      { timeout: 15_000 },
    )
    .catch(() => {});

  const broken = await page.evaluate(() =>
    Array.from(document.images)
      .filter((image) => !image.complete || image.naturalWidth === 0)
      .map((image) => ({
        src: image.currentSrc || image.src,
        alt: image.alt,
      })),
  );
  expect(broken, `Broken images on ${page.url()}`).toEqual([]);
}

export async function expectNoHorizontalOverflow(page, label = "") {
  const metrics = await page.evaluate(() => {
    const doc = document.documentElement;
    const body = document.body;
    const viewportWidth = window.innerWidth;
    const offenders = [];
    for (const element of document.querySelectorAll("body *")) {
      const rect = element.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      if (rect.right > viewportWidth + 0.5 || rect.left < -0.5) {
        offenders.push({
          tag: element.tagName,
          className: String(element.className || "").slice(0, 160),
          text: (element.textContent || "").trim().slice(0, 80),
          left: Math.round(rect.left * 10) / 10,
          right: Math.round(rect.right * 10) / 10,
          width: Math.round(rect.width * 10) / 10,
        });
      }
    }
    return {
      viewportWidth,
      documentClientWidth: doc.clientWidth,
      documentScrollWidth: doc.scrollWidth,
      bodyScrollWidth: body.scrollWidth,
      offenders: offenders.slice(0, 8),
    };
  });

  const maxWidth = Math.max(
    metrics.documentScrollWidth,
    metrics.bodyScrollWidth,
  );
  expect(
    maxWidth,
    `Horizontal overflow ${label ? `on ${label}` : `at ${page.url()}`}: ${JSON.stringify(
      metrics,
    )}`,
  ).toBeLessThanOrEqual(metrics.viewportWidth + 1);
}

export function modalByTitle(page, title) {
  return page
    .locator("div.fixed.inset-0")
    .filter({
      has: page.getByRole("heading", { name: title, exact: true }),
    })
    .last();
}

export async function modalCard(page, title) {
  const overlay = modalByTitle(page, title);
  await expect(overlay).toBeVisible();
  const roleDialog = overlay.locator('[role="dialog"]');
  if ((await roleDialog.count()) > 0) return roleDialog.first();
  return overlay.locator(":scope > div").first();
}

export async function expectAlert(
  page,
  title,
  message,
  { close = true } = {},
) {
  const dialog = page
    .getByRole("dialog")
    .filter({
      has: page.getByRole("heading", { name: title, exact: true }),
    })
    .last();
  await expect(dialog).toBeVisible();
  if (message instanceof RegExp) {
    await expect(dialog).toContainText(message);
  } else if (typeof message === "string") {
    await expect(dialog).toContainText(message);
  }
  if (close) {
    await dialog.getByRole("button", { name: "OK", exact: true }).click();
  }
  return dialog;
}

export async function openDashboardSidebar(page) {
  const toggle = page.getByRole("button", {
    name: "Toggle dashboard navigation",
  });
  if (await toggle.isVisible().catch(() => false)) {
    const aside = page.locator("aside");
    const isOpen = await aside
      .evaluate((element) => element.classList.contains("translate-x-0"))
      .catch(() => false);
    if (!isOpen) {
      await toggle.click();
      await expect(aside).toHaveClass(/translate-x-0/);
    }
  }
}

export async function clickDashboardLink(page, name) {
  await openDashboardSidebar(page);
  await page
    .locator("aside")
    .getByRole("link", { name, exact: true })
    .click();
}

export async function expectModalBounds(
  page,
  title,
  { footerButtons = [] } = {},
) {
  const card = await modalCard(page, title);
  const box = await card.boundingBox();
  const viewport = page.viewportSize();
  expect(box, `Modal "${title}" has no bounding box`).toBeTruthy();
  expect(viewport).toBeTruthy();

  expect(box.x, `Modal "${title}" left clipped`).toBeGreaterThanOrEqual(-1);
  expect(box.y, `Modal "${title}" top clipped`).toBeGreaterThanOrEqual(-1);
  expect(box.x + box.width, `Modal "${title}" right clipped`).toBeLessThanOrEqual(
    viewport.width + 1,
  );
  expect(
    box.y + box.height,
    `Modal "${title}" bottom clipped`,
  ).toBeLessThanOrEqual(viewport.height + 1);

  const cardOverflow = await card.evaluate((element) => ({
    clientWidth: element.clientWidth,
    scrollWidth: element.scrollWidth,
  }));
  expect(
    cardOverflow.scrollWidth,
    `Modal "${title}" horizontal overflow: ${JSON.stringify(cardOverflow)}`,
  ).toBeLessThanOrEqual(cardOverflow.clientWidth + 1);

  for (const name of footerButtons) {
    const button = card.getByRole("button", { name, exact: true }).last();
    await expect(button).toBeVisible();
    const buttonBox = await button.boundingBox();
    expect(buttonBox, `Modal "${title}" button "${name}" missing`).toBeTruthy();
    expect(buttonBox.x).toBeGreaterThanOrEqual(-1);
    expect(buttonBox.y).toBeGreaterThanOrEqual(-1);
    expect(buttonBox.x + buttonBox.width).toBeLessThanOrEqual(
      viewport.width + 1,
    );
    expect(buttonBox.y + buttonBox.height).toBeLessThanOrEqual(
      viewport.height + 1,
    );
  }
  return card;
}

export async function waitForPath(page, pathname) {
  await expect
    .poll(() => new URL(page.url()).pathname, {
      message: `Expected pathname ${pathname}, got ${page.url()}`,
    })
    .toBe(pathname);
}
