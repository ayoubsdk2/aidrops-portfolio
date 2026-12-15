import { chromium } from "playwright";
import { mkdir, readFile } from "node:fs/promises";
import assert from "node:assert/strict";

const projects = JSON.parse(
  await readFile(new URL("../lib/projects.json", import.meta.url), "utf8")
);

const baseURL = process.env.QA_URL || "http://localhost:3000";

const screens = [
  { name: "desktop", width: 1600, height: 1000 },
  { name: "laptop", width: 1366, height: 768 },
  { name: "tablet", width: 820, height: 1180 },
  { name: "mobile", width: 390, height: 844 },
  { name: "small-mobile", width: 320, height: 700 },
];

await mkdir("qa", { recursive: true });

const browser = await chromium.launch();
let failed = false;

try {
  for (const screen of screens) {
    const page = await browser.newPage({
      viewport: { width: screen.width, height: screen.height },
      reducedMotion: "reduce",
    });

    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("response", (response) => {
      if (response.status() >= 400 && response.url().startsWith(baseURL)) {
        errors.push(`HTTP ${response.status()} ${response.url()}`);
      }
    });

    try {
      await page.goto(baseURL, { waitUntil: "networkidle" });
      await page.locator("h1").waitFor();

      const title = await page.locator("h1").innerText();
      assert.match(title.replace(/\s+/g, " "), /I build\s*things that\s*think\./i);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      assert.ok(overflow <= 1, `Horizontal overflow: ${overflow}px`);

      assert.equal(await page.locator("article").count(), projects.length);

      for (const project of projects) {
        const href = await page
          .locator(`article a[data-project][href="${project.url}"]`)
          .count();
        assert.equal(href, 1, `Missing link: ${project.name}`);
      }

      if (screen.width <= 800) {
        await page.getByRole("button", { name: "Open navigation" }).click();
        await page
          .getByRole("navigation", { name: "Mobile navigation" })
          .getByText("Work")
          .click();
        await page.waitForURL("**/#work");
      }

      await page.locator("#work").scrollIntoViewIfNeeded();

      for (const filter of [
        "Commerce & Hospitality",
        "Services & Real Estate",
        "SaaS & Platforms",
        "AI Solutions",
        "All",
      ]) {
        await page
          .locator(".filters")
          .getByRole("button", { name: filter, exact: true })
          .click();

        const expected =
          filter === "All"
            ? projects.length
            : projects.filter((p) => p.group === filter).length;

        await page.waitForFunction(
          (count) => document.querySelectorAll("article").length === count,
          expected
        );

        assert.equal(await page.locator("article").count(), expected);
      }

      const expertise = page.getByRole("button", { name: /Full-Stack Development/ });
      await expertise.click();
      assert.equal(await expertise.getAttribute("aria-expanded"), "true");

      await page.locator("#contact").scrollIntoViewIfNeeded();

      const formValid = await page
        .locator("form")
        .evaluate((form) => form.checkValidity());
      assert.equal(formValid, false, "Empty form should be invalid.");

      for (const section of await page.locator("main section").all()) {
        await section.scrollIntoViewIfNeeded();
        await page.waitForTimeout(150);
      }

      // Every preview image should have loaded a real asset.
      const brokenImages = await page.evaluate(() =>
        [...document.querySelectorAll("img.preview-image")]
          .filter((img) => !img.complete || img.naturalWidth === 0)
          .map((img) => img.getAttribute("alt"))
      );
      assert.deepEqual(brokenImages, [], "Broken preview images");

      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(300);

      await page.screenshot({
        path: `qa/${screen.name}.png`,
        fullPage: true,
        animations: "disabled",
      });

      assert.deepEqual(errors, []);
      console.log(`✓ ${screen.name}`);
    } catch (error) {
      failed = true;
      console.error(`✗ ${screen.name}`, error.message);
      console.error(errors);

      await page.screenshot({
        path: `qa/${screen.name}-failure.png`,
        fullPage: true,
      });
    } finally {
      await page.close();
    }
  }
} finally {
  await browser.close();
}

if (failed) process.exitCode = 1;
