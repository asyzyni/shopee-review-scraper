const { chromium } = require("playwright");
const readline = require("readline");

function waitForEnter() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question("Login dulu, lalu tekan ENTER di terminal...", () => {
      rl.close();
      resolve();
    });
  });
}

(async () => {
  const browser = await chromium.launch({
    headless: false,
  });

  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto("https://shopee.co.id/search?keyword=laptop");

  console.log("Silakan login di browser");

  // ⛔ tunggu kamu login
  await waitForEnter();

  // ✅ simpan session login
  await context.storageState({ path: "auth.json" });

  console.log("auth.json berhasil dibuat");

  await browser.close();
})();