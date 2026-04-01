const { chromium } = require("playwright");
const fs = require("fs");
const { resolve } = require("dns");
const path = require("path");

console.log("Script Start");

(async () => {
  console.log("Start");

  const browser = await chromium.launch({
    headless: false,
  });

  console.log("Browser Launched");

  // ✅ pakai auth.json dengan benar
  const context = await browser.newContext({
    storageState: "auth.json",
  });

  const page = await context.newPage();

  let allReviews = [];

  // ✅ listener ambil review
  page.on("response", async (response) => {
    try {
      if (response.url().includes("get_ratings")) {
        const data = await response.json();

        const ratings = data?.data?.ratings || [];

        const cleaned = ratings
          .filter((r) => r.comment && r.comment.trim() !== "")
          .map((r) => ({
            username: r.author_username,
            rating: r.rating_star,
            comment: r.comment,
            created_at: r.ctime,
          }));

        allReviews.push(...cleaned);

        console.log("Dapat:", cleaned.length, "review");
      }
    } catch {}
  });

  // ✅ masuk search page
  await page.goto("https://shopee.co.id/search?keyword=laptop");

  const readline = require("readline");

  function waitForEnter() {
    const rl = readline.createInterface({
        input: process.stdin, 
        output: process.stdout,
    }); 

    return new Promise((resolve) => {
        rl.question("Jika login sudah selesai tekan enter di terminal", () => {
            rl.close(); 
            resolve();
        });
    });
  }

  console.log("Page loaded");

  // ✅ scroll biar produk kebaca
  for (let i = 0; i < 6; i++) {
    await page.mouse.wheel(0, 3000);
    await page.waitForTimeout(100000);
  }

  // ✅ ambil semua produk
  const productUrls = await page.$$eval(
    'a[href*="/product/"]',
    (els) => [...new Set(els.map((el) => el.href))]
  );

  console.log("Total produk:", productUrls.length);

  // ✅ loop produk
  for (const url of productUrls.slice(0, 5)) {
    console.log("Scraping:", url);

    await page.goto(url);

    await page.waitForEnter(); 

    await context.storageState( path: "auth.json")

    console.log("Login tersimpan")
    // klik tab penilaian
    try {
      await page.click("text=Penilaian");
    } catch {}

    // scroll untuk trigger review API
    for (let i = 0; i < 5; i++) {
      await page.mouse.wheel(0, 3000);
      await page.waitForTimeout(3000);
    }
  }

  // ✅ simpan hasil
  fs.writeFileSync(
    "reviews.json",
    JSON.stringify(allReviews, null, 2)
  );

  console.log("TOTAL REVIEW:", allReviews.length);

  await browser.close();
})();