# Gen-Vyapar — Live Product Demonstration Guide (5–7 Minutes)

**Tagline:** *Your neighbourhood. Your shops. One network.*  
**Pilot Location:** Surendranagar, Gujarat, India  
**Demo Storefront:** `/shop/neighbourhood-demo-store`

---

## Before You Sit With the Shopkeeper

1. Start the application locally (`npm run dev` or `npm start`) on `http://localhost:3000`.
2. Open `/demo` in a browser tab so you can switch roles in one click without re-typing passwords.
3. Optional: If you ran an earlier demo and want a fresh slate, sign in as **Admin** and click **Reset Demo Data**.

---

## Demo Accounts (Local Demonstration Only)

| Role | Name | Email | Password |
| :--- | :--- | :--- | :--- |
| **Customer** | Aarav Shah | `customer@demo.local` | `Customer@123` |
| **Merchant** | Kiran Patel | `merchant@demo.local` | `Merchant@123` |
| **Delivery Partner** | Rakesh Parmar | `delivery@demo.local` | `Delivery@123` |
| **Admin** | Meera Desai | `admin@demo.local` | `Admin@123` |

---

## 5–7 Minute Presentation Script

### Minute 1 — The Vision & Shopkeeper Storefront (`/` & `/shop/neighbourhood-demo-store`)
1. Open `/` and show the core positioning: **Gen-Vyapar does not operate warehouses or force 10-minute delivery. It brings existing neighbourhood shops online.**
2. Switch the language selector briefly between **English**, **हिंदी**, and **ગુજરાતી** to show local-language readiness.
3. Click **Visit Storefront** (or open `/shop/neighbourhood-demo-store`) and show:
   - The shopkeeper gets their **own shareable website link** (`/shop/neighbourhood-demo-store`), using the **exact same live catalogue and inventory** as the universal marketplace.
   - Click **Share Store** to demonstrate sharing via WhatsApp or copy link.
   - Show the **WhatsApp Commerce Preview** mockup at the bottom of the storefront.

### Minute 2–3 — Customer Discovery & Order Placement (`/demo` → Customer)
1. Open `/demo` and click **Login as Customer**.
2. On `/customer`, browse categories (Grocery, Stationery, Home Essentials, Personal Care, Snacks, Beverages) and search for an item (e.g., *Atta* or *Milk*).
3. Add 2–3 items to the cart, open `/customer/cart`, adjust quantity, and point out:
   - Single-shop cart rule (prevents split fulfilment confusion).
   - Server-calculated subtotal, ₹25 demo delivery fee, and free-delivery threshold (₹499).
4. Proceed to `/customer/checkout`:
   - Show Surendranagar saved addresses.
   - Highlight **Immediate Delivery** vs **Scheduled Delivery** (date + 2-hour time slot).
   - Choose **Cash on Delivery** (or **Demo UPI**) and click **Place Order**.
5. On the Order Tracking screen (`/customer/orders/[id]`):
   - Point out the **8-stage live timeline** and the **4-digit Delivery Confirmation Code** shown privately to the customer.

### Minute 4 — Merchant Order Inbox & Stock Control (`/demo` → Merchant)
1. Open `/demo` in the same browser (or a second window) and click **Login as Merchant**.
2. On `/merchant`, show live KPIs calculated from PostgreSQL (Today's Orders, Total Sales, Pending Orders, Low-Stock Items) and the **AI Merchant Assistant** preview.
3. Open **Orders** (`/merchant/orders`), click the new customer order, and walk through:
   - **Accept Order** → **Mark as Preparing** → **Mark Ready for Pickup**.
4. Briefly show **Products** (`/merchant/products`), **Inventory** (`/merchant/inventory`), and **Storefront Settings** (`/merchant/store`) where the shopkeeper can rename their store, toggle open/closed, or adjust minimum order and delivery fees.

### Minute 5 — Delivery Partner Workflow (`/demo` → Delivery Partner)
1. Open `/demo` and click **Login as Delivery Partner**.
2. On `/delivery`, show the Online/Offline toggle and the newly eligible pickup request from *Neighbourhood Demo Store*.
3. Click **Accept Delivery** (atomic lock ensures two riders never claim the same order).
4. Click **Confirm Shop Pickup** → **Start Out for Delivery**.
5. Enter the customer's **4-digit Delivery Confirmation Code** and click **Complete Delivery**.

### Minute 6 — Customer Verification & Admin Oversight (`/demo` → Customer → Admin)
1. Switch back to **Customer** (`/demo` → Customer → **Orders**), open the order, and confirm it now shows **Delivered**.
2. Switch to **Admin** (`/demo` → Admin):
   - Show platform KPIs, **Shops & Merchant Governance**, **All Orders** (read-only audit view of customer + shop + rider + payment), and the **Immutable Audit Log**.
   - Mention the **Reset Demo Data** button for repeatable investor and merchant demos.
