const { chromium } = require("playwright"); 

console.log("Script Start");
(async () => {
    console.log("Start");
    const browser = await chromium.launch({
        headless: false,
    });

    console.log("Browser Launched");

    const context = await browser.newContext({
        userAgent: "auth.json",
    }); 


    const page = await browser.newPage(); 

    console.log("page created");
    await page.goto("https://shopee.co.id");

    console.log("Page loaded"); 

    const title = await page.title(); 
    console.log("Title", title); 

    await page.waitForTimeout(60000);

    // save session login 
    await context.storageState({ path: "auth.json"});

    await browser.close();
})();