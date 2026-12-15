import { chromium } from "playwright";
import sharp from "sharp";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const allProjects = JSON.parse(
  await readFile(new URL("../lib/projects.json", import.meta.url), "utf8")
);

const only = new Set(process.argv.slice(2));
const projects = only.size
  ? allProjects.filter((project) => only.has(project.id))
  : allProjects;

const output = new URL("../public/projects/", import.meta.url);
await mkdir(output, { recursive: true });

const escapeXml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

const browser = await chromium.launch({ headless: true });
const results = [];

try {
  for (const project of projects) {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
      reducedMotion: "reduce",
    });

    console.log(`Capturing ${project.name}...`);
    const destination = new URL(`${project.id}.webp`, output);

    try {
      const response = await page.goto(project.url, {
        waitUntil: "domcontentloaded",
        timeout: 45000,
      });

      if (!response || !response.ok()) {
        throw new Error(`HTTP ${response?.status() ?? "unknown"}`);
      }

      await page
        .waitForLoadState("networkidle", { timeout: 12000 })
        .catch(() => {});

      await page.evaluate(async () => {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 5000)),
        ]);
      });

      await page.waitForFunction(
        () => document.body.innerText.trim().length > 60,
        undefined,
        { timeout: 15000 }
      );

      await page.waitForTimeout(1800);

      const content = await page.locator("body").innerText();

      if (
        /deployment not found|application error|page not found|access denied|404: not found/i.test(
          content.slice(0, 500)
        )
      ) {
        throw new Error("Possible error page detected.");
      }

      const screenshot = await page.screenshot({
        animations: "disabled",
        fullPage: false,
        type: "png",
      });

      const image = await sharp(screenshot)
        .resize(1440, 900, { fit: "cover" })
        .webp({ quality: 86, effort: 5 })
        .toBuffer();

      await writeFile(destination, image);

      results.push({
        project: project.name,
        status: "captured",
        destination: fileURLToPath(destination),
      });

      console.log(`  ✓ ${project.id}.webp`);
    } catch (error) {
      console.error(`  ✗ ${project.name}: ${error.message}`);

      results.push({
        project: project.name,
        status: "manual review required",
        error: error.message,
      });

      // Branded cover (never an error page). Existing real captures are kept.
      const svg = `
        <svg width="1440" height="900" xmlns="http://www.w3.org/2000/svg">
          <rect width="1440" height="900" fill="${project.color}"/>
          <circle cx="720" cy="450" r="315" fill="none" stroke="${project.accent}" stroke-width="1" opacity=".25"/>
          <circle cx="720" cy="450" r="355" fill="none" stroke="${project.accent}" stroke-width="1" opacity=".15"/>
          <text x="720" y="580" font-size="380" text-anchor="middle" fill="${project.accent}" opacity=".1" font-family="serif" font-style="italic">${escapeXml(project.glyph)}</text>
          <text x="720" y="455" font-size="105" text-anchor="middle" fill="${project.accent}" font-family="sans-serif">${escapeXml(project.name)}</text>
          <text x="720" y="525" font-size="30" text-anchor="middle" fill="${project.accent}" font-family="sans-serif">${escapeXml(project.category)}</text>
        </svg>`;

      const cover = await sharp(Buffer.from(svg)).webp({ quality: 88 }).toBuffer();

      await writeFile(destination, cover, { flag: "wx" }).catch((writeError) => {
        if (writeError.code !== "EEXIST") throw writeError;
      });
    } finally {
      await page.close();
    }
  }
} finally {
  await browser.close();
}

await writeFile(
  new URL("../capture-report.json", import.meta.url),
  JSON.stringify(results, null, 2)
);

console.table(results.map(({ project, status, error }) => ({ project, status, error })));

if (results.some((item) => item.status !== "captured")) {
  process.exitCode = 1;
}
