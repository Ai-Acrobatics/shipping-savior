import { test, expect } from "@playwright/test";

test.describe("Ocean-to-sky homepage", () => {
  // This suite verifies the public marketing layout only. It never calls a
  // funded chat provider or requires an authenticated account.
  test.beforeEach(async ({page}) => {
    await page.route("**/api/auth/session", route=>route.fulfill({json:{}}));
    await page.route("**/api/home-chat", route=>route.fulfill({status:503,json:{error:"Disabled for marketing QA"}}));
    await page.route("**/api/consent", route=>route.fulfill({json:{ok:true}}));
  });
  test("scrolls through four chapters, changes camera, reverses and preserves tools", async ({page}) => {
    test.setTimeout(90000);
    await page.goto("/",{waitUntil:"domcontentloaded"});
    const stage=page.getByTestId("journey-stage");
    const journey=page.getByTestId("shipping-journey");
    await expect(journey.getByRole("heading", {name: "Ship smarter. From sea to sky."})).toBeVisible();
    await expect(journey).toHaveAttribute("data-motion", "ready");
    await page.getByRole("button",{name:"Essential only"}).click();
    await expect(journey.getByRole("heading", {name: "Know your cost before the cargo lands."})).toBeAttached();
    await expect(journey.getByRole("heading", {name: "Find the smarter way there."})).toBeAttached();
    await expect(journey.getByRole("heading", {name: "One operating surface for every shipment."})).toBeAttached();
    const at=async (p:number) => {
      await journey.evaluate(async (el,p)=>{const r=el.getBoundingClientRect();const stage=el.querySelector('[data-testid=journey-stage]') as HTMLElement;
        document.documentElement.style.scrollBehavior="auto";
        window.scrollTo(0,window.scrollY+r.top+p*(r.height-stage.clientHeight));
        // Actual WebKit scroll commits arrive on a rendering frame; wait for
        // the browser, not a synthetic scroll event or an arbitrary sleep.
        await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
      },p);
      await expect.poll(async()=>Number(await stage.evaluate(el=>(el as HTMLElement).style.getPropertyValue("--journey-progress"))),{timeout:15000}).toBeCloseTo(p,1);
      return stage.evaluate(el=>({top:Math.round(el.getBoundingClientRect().top),port:Number((el as HTMLElement).style.getPropertyValue("--port-opacity")),sky:Number((el as HTMLElement).style.getPropertyValue("--sky-opacity")),ocean:Number((el as HTMLElement).style.getPropertyValue("--ocean-scale"))}));
    };
    const ocean=await at(0), port=await at(1/3);
    await at(.57);
    // A bright cloud must not wash out the editorial copy at a mid-scroll frame.
    const skyCopy=journey.locator("#journey-sky").getByRole("heading").locator("..");
    const shade=await skyCopy.evaluate(el=>({content:getComputedStyle(el,"::before").content,opacity:Number(getComputedStyle(el,"::before").opacity)}));
    expect(shade.content).not.toBe("none");
    expect(shade.opacity).toBeGreaterThan(.75);
    const sky=await at(2/3);
    expect(ocean.port).toBe(0); expect(port.port).toBeCloseTo(1,1); expect(sky.sky).toBeCloseTo(1,1);
    expect(Math.abs(port.top)).toBeLessThan(3); expect(Math.abs(sky.top)).toBeLessThan(3);
    expect(port.ocean).toBeLessThan(ocean.ocean);
    const reversed=await at(0);
    expect(reversed.port).toBe(0); expect(reversed.sky).toBe(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth+1)).toBe(true);
    await expect(journey.getByRole("link",{name:"Explore the demo"}).first()).toHaveAttribute("href","/demo");
    await expect(page.getByRole("search",{name:"Track a shipment"})).toBeAttached();
    await journey.getByRole("link",{name:"Skip to shipment tools"}).click();
    await expect(page.locator("#shipping-tools")).toBeInViewport();
  });

  test("selects dedicated portrait art at mobile width", async ({page}) => {
    await page.setViewportSize({width:390,height:844});
    await page.goto("/");
    const img=page.getByTestId("journey-ocean-image");
    await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>el.currentSrc)).toContain("ocean-mobile.webp");
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth+1)).toBe(true);
    await page.setViewportSize({width:844,height:390});
    await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>el.currentSrc)).toContain("ocean.webp");
  });

  test("reduced motion uses all four readable static chapters and working links", async ({page}) => {
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.goto("/");
    await expect(page.getByTestId("journey-stage")).toBeHidden();
    await expect(page.getByTestId("shipping-journey")).not.toHaveAttribute("data-motion","ready");
    const arrival=page.getByRole("heading",{name:"One operating surface for every shipment."});
    await arrival.scrollIntoViewIfNeeded();
    await expect(arrival).toBeInViewport();
    await expect(page.getByRole("link",{name:"Explore the demo"}).last()).toBeVisible();
  });

  test("renders the story and CTA before hydration or without JavaScript", async ({browser,baseURL,ignoreHTTPSErrors}) => {
    const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844},ignoreHTTPSErrors});
    try {
      const page=await context.newPage();
      await page.goto(baseURL ?? "http://localhost:3000");
      const journey=page.getByTestId("shipping-journey");
      await expect(journey).toHaveAttribute("data-motion","static");
      await expect(page.getByTestId("journey-stage")).toBeHidden();
      await expect(journey.getByRole("heading",{name:"Ship smarter. From sea to sky."})).toBeVisible();
      await expect(journey.getByRole("link",{name:"Explore the demo"}).first()).toHaveAttribute("href","/demo");
      await journey.getByRole("heading",{name:"One operating surface for every shipment."}).scrollIntoViewIfNeeded();
      await expect(journey.getByRole("heading",{name:"One operating surface for every shipment."})).toBeInViewport();
    } finally { await context.close(); }
  });
});
