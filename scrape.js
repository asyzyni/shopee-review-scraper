const { chromium } = require("playwright");
const fs = require("fs");

(async () => {
  const browser = await chromium.launchPersistentContext(
    "./user-data",
    {
    headless: false,
  });

  // ✅ pakai session login
  const context = await browser.newContext({
    storageState: "auth.json",
  });

  const page = await context.newPage();

  let allReviews = [];

  // 🎯 tangkap API review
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
          }));

        allReviews.push(...cleaned);

        console.log("Dapat:", cleaned.length, "review");
      }
    } catch {}
  });

  // 🔎 search produk
  await page.goto("https://shopee.co.id/search?keyword=laptop");

  // scroll supaya produk muncul
  for (let i = 0; i < 5; i++) {
    await page.mouse.wheel(0, 3000);
    await page.waitForTimeout(2000);
  }

  // ambil URL produk
  const productUrls = await page.$$eval(
    'a[href*="/product/"]',
    (els) => [...new Set(els.map((el) => el.href))]
  );

  console.log("Total produk:", productUrls.length);

  // loop produk
  for (const url of productUrls.slice(0, 5)) {
    console.log("Scraping:", url);

    await page.goto(url);
    await page.waitForTimeout(5000);

    // klik tab penilaian
    try {
      await page.click("text=Penilaian");
    } catch {}

    // scroll biar review ke-load
    for (let i = 0; i < 5; i++) {
      await page.mouse.wheel(0, 3000);
      await page.waitForTimeout(3000);
    }
  }

  // simpan hasil
  fs.writeFileSync(
    "reviews.json",
    JSON.stringify(allReviews, null, 2)
  );

  console.log("TOTAL REVIEW:", allReviews.length);

  await browser.close();
})();