import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch({
  channel: process.env.CHANNEL || "chrome",
});
try {
  const page = await browser.newPage({
    permissions: ["clipboard-read", "clipboard-write"],
  });
  page.setDefaultTimeout(45000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto(process.argv[2] || "http://localhost:4173");
  await page.reload();
  const rows = page.locator("tbody tr");
  await rows.first().waitFor();
  for (const width of [1920, 1440, 1024, 768, 375]) {
    await page.setViewportSize({ width, height: 1050 });
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await rows.count(), 10);
    console.log(
      width,
      await page.evaluate(() => [
        document.documentElement.scrollWidth,
        ...Array.from(document.querySelectorAll("td,.products,.doc"))
          .filter((e) => e.scrollWidth > e.clientWidth + 1)
          .map((e) => e.innerText),
      ]),
    );
    await page.screenshot({ path: "docs/" + width + ".png", fullPage: true });
  }
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await page.getByText("Скопировано").waitFor();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    "853933",
  );
  await page.locator("summary").click();
  await page.getByText("buyer@example.com").waitFor();
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.locator("a").click(),
  ]);
  assert.deepEqual(
    fs.readFileSync(await file.path()),
    fs.readFileSync("public/materials/invoice-demo.pdf"),
  );
  const input = page.locator("input");
  for (const [query, n] of [
    ["demo-001", 1],
    ["sinikon", 1],
    ["ТРУБА", 3],
    ["zzz", 0],
    ["", 10],
  ]) {
    await input.fill(query);
    assert.equal(await rows.count(), n);
  }
  for (const [i, n] of [
    [1, 9],
    [2, 1],
    [0, 10],
  ]) {
    await page.locator(".filters button").nth(i).click();
    assert.equal(await rows.count(), n);
  }
  for (const i of [1, 2, 3, 4, 5, 0]) {
    await page.selectOption("select", String(i));
    assert.equal(await page.locator("a").count(), +(i !== 1 && i !== 2));
    assert.equal(
      await page.locator(".metrics .pill").innerText(),
      i >= 4 ? "Оплачено" : "Не оплачено",
    );
  }
  assert.deepEqual(errors, []);
  console.log("OK");
} finally {
  await browser.close();
}

