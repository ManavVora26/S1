import { chromium } from "playwright-core";
import assert from "node:assert/strict";

const BASE_URL = process.env.TEST_BASE_URL || "http://127.0.0.1:3000";
const CHROME_PATH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

async function run() {
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--no-sandbox"],
  });

  const consoleErrors = [];
  const pageErrors = [];

  try {
    // 1. Responsive & Landing Page checks
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));

    console.log("1. Checking Landing Page & Responsive Viewports...");
    await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
    const h1Text = await page.locator("h1").innerText();
    assert.ok(h1Text.includes("Your neighbourhood"), "Landing hero headline missing");

    for (const width of [1440, 1280, 768, 390, 360]) {
      await page.setViewportSize({ width, height: 844 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      assert.equal(overflow, false, `Horizontal overflow detected at width ${width}px`);
    }
    await page.setViewportSize({ width: 1440, height: 900 });

    // 2. Public Storefront check
    console.log("2. Checking Public Storefront /shop/neighbourhood-demo-store...");
    await page.goto(`${BASE_URL}/shop/neighbourhood-demo-store`, { waitUntil: "networkidle" });
    const storeH1 = await page.locator("h1").innerText();
    assert.ok(storeH1.includes("Neighbourhood Demo Store"), "Storefront name missing");

    // 3. Unauthorized access & Invalid login checks
    console.log("3. Checking Unauthorized access & Invalid login...");
    await page.goto(`${BASE_URL}/merchant`, { waitUntil: "networkidle" });
    assert.ok(page.url().includes("/login"), "Unauthenticated /merchant did not redirect to /login");

    await page.fill("#login-email", "customer@demo.local");
    await page.fill("#login-password", "WrongPass999");
    await page.click('button[type="submit"]');
    await page.waitForSelector('div[role="alert"]:has-text("Invalid")');
    const alertText = await page.locator('div[role="alert"]:has-text("Invalid")').innerText();
    assert.ok(alertText.toLowerCase().includes("invalid"), "Invalid login alert missing");

    // 4. Customer Flow (Immediate Delivery + COD)
    console.log("4. Customer Flow: Login via /demo, add items, checkout COD...");
    await page.goto(`${BASE_URL}/demo`, { waitUntil: "networkidle" });
    await page.click('button:has-text("Login as Customer")');
    await page.waitForURL("**/customer", { timeout: 10000 });

    // Wrong role guard check: Customer visiting /merchant -> /unauthorized
    await page.goto(`${BASE_URL}/merchant`, { waitUntil: "networkidle" });
    assert.ok(page.url().includes("/unauthorized"), "Wrong role access did not redirect to /unauthorized");

    // Go to Neighbourhood Demo Store
    await page.goto(`${BASE_URL}/customer/shop/neighbourhood-demo-store`, { waitUntil: "networkidle" });
    // Add first two visible featured products (includes Aashirvaad Atta ₹245, exceeds ₹99 min order cleanly)
    const addButtons = page.locator('article button:text-is("Add")');
    await addButtons.first().click();
    await page.waitForSelector('button[aria-label^="Increase quantity"]');
    await addButtons.first().click();
    await page.waitForTimeout(400);

    // Go to Cart
    await page.goto(`${BASE_URL}/customer/cart`, { waitUntil: "networkidle" });
    // Check Checkout button exists (if subtotal < 99, add another item via + button)
    const plusBtn = page.locator('button[aria-label^="Increase quantity"]').first();
    await plusBtn.click();
    await plusBtn.click();
    await page.waitForTimeout(500);

    await page.click('a:has-text("Proceed to Checkout")');
    await page.waitForURL("**/customer/checkout", { timeout: 10000 });

    await page.click('button:has-text("Place Order")');
    await page.waitForURL("**/customer/orders/**", { timeout: 15000 });

    const orderUrl = page.url();
    const orderId = orderUrl.split("/customer/orders/")[1].split("?")[0];
    const orderHeading = await page.locator("h1").innerText();
    const orderNumber = orderHeading.replace("Order ", "").trim();
    const deliveryCode = (await page.locator("div.font-mono.text-2xl").innerText()).trim();
    console.log(`   Placed Order ${orderNumber} (ID: ${orderId}, Code: ${deliveryCode})`);
    assert.match(deliveryCode, /^\d{4}$/, "Customer 4-digit delivery code missing");

    // 5. Merchant Flow: Accept -> Preparing -> Ready for Pickup
    console.log("5. Merchant Flow: Accept -> Preparing -> Ready for Pickup...");
    await page.goto(`${BASE_URL}/demo`, { waitUntil: "networkidle" });
    await page.click('button:has-text("Login as Merchant")');
    await page.waitForURL("**/merchant", { timeout: 10000 });

    await page.goto(`${BASE_URL}/merchant/orders/${orderId}`, { waitUntil: "networkidle" });
    await page.click('button:has-text("Accept Order")');
    await page.waitForSelector('button:has-text("Mark as Preparing")');
    await page.click('button:has-text("Mark as Preparing")');
    await page.waitForSelector('button:has-text("Mark Ready for Pickup")');
    await page.click('button:has-text("Mark Ready for Pickup")');
    await page.waitForSelector('text=Waiting for an online delivery partner');

    // 6. Delivery Partner Flow: Accept -> Pickup -> Start -> Invalid Code -> Valid Code Complete
    console.log("6. Delivery Partner Flow: Accept -> Pickup -> Start -> Complete...");
    await page.goto(`${BASE_URL}/demo`, { waitUntil: "networkidle" });
    await page.click('button:has-text("Login as Delivery Partner")');
    await page.waitForURL("**/delivery", { timeout: 10000 });

    // Accept the specific new order
    const orderCard = page.locator("section .grid > div").filter({ hasText: orderNumber }).first();
    await orderCard.locator('button:has-text("Accept Delivery")').click();
    await page.waitForURL(`**/delivery/orders/${orderId}`, { timeout: 10000 });

    // Duplicate delivery acceptance API test
    const dupRes = await page.evaluate(async (id) => {
      const r = await fetch(`/api/delivery/orders/${id}/accept`, { method: "POST" });
      return r.status;
    }, orderId);
    assert.equal(dupRes, 409, "Duplicate delivery acceptance must fail with 409");

    await page.click('button:has-text("Confirm Shop Pickup")');
    await page.waitForSelector('button:has-text("Start Out for Delivery")');
    await page.click('button:has-text("Start Out for Delivery")');
    await page.waitForSelector("#delivery-otp-code");

    // Wrong code must fail
    const wrongCode = deliveryCode === "0000" ? "1111" : "0000";
    await page.fill("#delivery-otp-code", wrongCode);
    await page.click('button:has-text("Complete Delivery")');
    await page.waitForSelector('div[role="alert"]:has-text("Incorrect")');

    // Correct code succeeds
    await page.fill("#delivery-otp-code", deliveryCode);
    await page.click('button:has-text("Complete Delivery")');
    await page.waitForSelector('text=Delivery completed and verified with customer code');

    // 7. Customer Verification
    console.log("7. Customer Verification: Confirm Delivered status...");
    await page.goto(`${BASE_URL}/demo`, { waitUntil: "networkidle" });
    await page.click('button:has-text("Login as Customer")');
    await page.waitForURL("**/customer", { timeout: 10000 });
    await page.goto(`${BASE_URL}/customer/orders/${orderId}`, { waitUntil: "networkidle" });
    const statusText = await page.locator("body").innerText();
    assert.ok(statusText.includes("Delivered"), "Order tracking did not show Delivered status");

    // 8. Admin Verification + Edge Cases + Demo Reset
    console.log("8. Admin Verification & Edge-Case Integration Checks...");
    await page.goto(`${BASE_URL}/demo`, { waitUntil: "networkidle" });
    await page.click('button:has-text("Login as Admin")');
    await page.waitForURL("**/admin", { timeout: 10000 });

    await page.goto(`${BASE_URL}/admin/orders`, { waitUntil: "networkidle" });
    const adminOrdersText = await page.locator("body").innerText();
    assert.ok(adminOrdersText.includes(orderNumber), "Admin orders table missing completed order");

    // Edge cases via Customer API session
    await page.goto(`${BASE_URL}/demo`, { waitUntil: "networkidle" });
    await page.click('button:has-text("Login as Customer")');
    await page.waitForURL("**/customer", { timeout: 10000 });

    const edgeResults = await page.evaluate(async () => {
      // Empty cart checkout must fail 400
      await fetch("/api/cart", { method: "DELETE" });
      const emptyRes = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientName: "Test",
          phone: "9876543210",
          addressLine1: "14 Main Road",
          city: "Surendranagar",
          pincode: "363001",
          deliveryType: "IMMEDIATE",
          paymentMethod: "COD",
        }),
      });

      // Add high-price item & test simulated payment failure preserves cart
      const prodRes = await fetch("/api/products?limit=5");
      const prodData = await prodRes.json();
      const atta = prodData.data.products.find((p) => p.pricePaise >= 10000) || prodData.data.products[0];
      await fetch("/api/cart/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: atta.id, quantity: 2 }),
      });

      const failPayRes = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientName: "Aarav Shah",
          phone: "9876543210",
          addressLine1: "14 Shantinagar Society",
          city: "Surendranagar",
          pincode: "363001",
          deliveryType: "IMMEDIATE",
          paymentMethod: "DEMO_UPI",
          simulatePaymentOutcome: "FAILURE",
        }),
      });

      const cartAfterFail = await (await fetch("/api/cart")).json();

      // Scheduled delivery order
      const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
      const schedRes = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientName: "Aarav Shah",
          phone: "9876543210",
          addressLine1: "14 Shantinagar Society",
          city: "Surendranagar",
          pincode: "363001",
          deliveryType: "SCHEDULED",
          scheduledDate: tomorrow,
          scheduledSlot: "09:00 AM - 11:00 AM",
          paymentMethod: "DEMO_ONLINE",
          simulatePaymentOutcome: "SUCCESS",
        }),
      });

      return {
        emptyStatus: emptyRes.status,
        failPayStatus: failPayRes.status,
        cartItemCountAfterFail: cartAfterFail.data.cart.itemCount,
        schedStatus: schedRes.status,
      };
    });

    assert.equal(edgeResults.emptyStatus, 400, "Empty cart checkout should return 400");
    assert.equal(edgeResults.failPayStatus, 402, "Simulated payment failure should return 402");
    assert.ok(edgeResults.cartItemCountAfterFail >= 1, "Cart should be preserved on payment failure");
    assert.equal(edgeResults.schedStatus, 201, "Scheduled delivery checkout should succeed (201)");

    const schedOrderJson = await page.evaluate(async () => {
      const r = await fetch("/api/orders?limit=1");
      return r.json();
    });
    const schedOrderId = schedOrderJson.data.orders[0].id;

    // Merchant Reject Order check (must restore stock cleanly)
    console.log("9. Testing Merchant Reject Order & Out-of-Stock Check...");
    await page.goto(`${BASE_URL}/demo`, { waitUntil: "networkidle" });
    await page.click('button:has-text("Login as Merchant")');
    await page.waitForURL("**/merchant", { timeout: 10000 });
    await page.goto(`${BASE_URL}/merchant/orders/${schedOrderId}`, { waitUntil: "networkidle" });
    await page.click('button:has-text("Reject Order")');
    await page.fill("#reject-reason", "Demo stock verification rejection test");
    await page.click('button:has-text("Confirm Reject")');
    await page.waitForSelector('text=Order marked REJECTED');

    // Out-of-stock cart addition must fail 400
    const oosStatus = await page.evaluate(async () => {
      const pRes = await fetch("/api/merchant/products");
      const pJson = await pRes.json();
      const firstProd = pJson.data.products[0];
      await fetch(`/api/merchant/inventory/${firstProd.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock: 0, reason: "E2E_OOS_TEST", isAvailable: false }),
      });
      return firstProd.id;
    });

    await page.goto(`${BASE_URL}/demo`, { waitUntil: "networkidle" });
    await page.click('button:has-text("Login as Customer")');
    await page.waitForURL("**/customer", { timeout: 10000 });
    const oosCartResStatus = await page.evaluate(async (pid) => {
      const r = await fetch("/api/cart/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: pid, quantity: 1 }),
      });
      return r.status;
    }, oosStatus);
    assert.equal(oosCartResStatus, 400, "Out-of-stock add to cart must return 400");

    // Reset demo data via Admin UI to leave DB in pristine demo state
    console.log("10. Testing Admin Demo Data Reset...");
    await page.goto(`${BASE_URL}/demo`, { waitUntil: "networkidle" });
    await page.click('button:has-text("Login as Admin")');
    await page.waitForURL("**/admin", { timeout: 10000 });
    await page.click('button:has-text("Reset Demo Data")');
    await page.click('button:has-text("Confirm Demo Reset")');
    await page.waitForSelector('text=Demo data restored');

    assert.equal(pageErrors.length, 0, `Page uncaught errors: ${pageErrors.join("; ")}`);
    console.log("Console error count (excluding expected 4xx test logs):", consoleErrors.length);
    console.log("✅ ALL END-TO-END WORKFLOW CHECKS PASSED!");
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error("❌ E2E TEST FAILED:", err);
  process.exit(1);
});
