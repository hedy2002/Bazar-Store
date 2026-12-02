# Bazar Demo Video Script

**Suggested runtime:** 6–7 minutes<br>
**Format:** screen recording with English voiceover<br>
**Audience:** retailers placing wholesale orders and store owners managing the catalog<br>
**Demo setup:** use a test account and sample products; never expose real customer data, passwords, email sign-in links, or private access tokens.

## Visual and narration direction

- Record at desktop width, then include a brief mobile-width storefront shot if time allows.
- Keep the cursor deliberate and pause on important form fields.
- Use captions for key figures and filenames. Add a brief on-screen note when a feature is English-only or does not process payments.
- Use a disposable demo product and test order. Do not create real customer orders during recording.

## Timed scenes and voiceover

### 0:00–0:20 — Opening

**Screen recording:** Open the Bazar storefront at `/en`. Hold on the Bazar wordmark and opening section.

**Voiceover:**<br>
“Welcome to Bazar, a wholesale catalog and ordering app. Retailers can browse products and submit orders, while store owners can manage the catalog and follow orders from one dashboard.”

**On-screen title:** `Bazar | Wholesale catalog and order management`

### 0:20–0:50 — Language and direction

**Screen recording:** Use the language switcher to show English, Arabic, and Central Kurdish on the storefront. Show the text direction change. Briefly visit `/login` and `/admin` and switch languages there as well.

**Voiceover:**<br>
“The storefront, sign-in page, and admin dashboard support English, Arabic, and Central Kurdish. English reads left to right; Arabic and Kurdish read right to left. The selected language is remembered in your browser. The orders and invoice pages are currently in English.”

**On-screen labels:** `English — LTR` · `العربية — RTL` · `کوردی — RTL`

### 0:50–1:30 — Explore the storefront

**Screen recording:** Scroll through the storefront introduction, search for a sample product, point out its category, price, stock, and specifications, then show the load-more control.

**Voiceover:**<br>
“The storefront presents the active product catalog. Retailers can search by product information, compare prices and stock, and review available specifications. Products are shown in a language when that translation is available, so store owners should complete each product’s English, Arabic, and Kurdish name and category.”

### 1:30–1:55 — Sign-in

**Screen recording:** Open `/login`. Point out email and password sign-in and the email sign-in-link option. Use a test account, keeping credentials concealed, and continue to the correct destination.

**Voiceover:**<br>
“Retailers and store owners sign in with an existing account, either with a password or an emailed sign-in link. There is no public sign-up form. Store-owner access is assigned to authorized email addresses.”

### 1:55–2:30 — Admin dashboard overview

**Screen recording:** Show the dashboard header and language switcher, import/export panel, product list and form, sales and gross-profit cards, order list, and custom-item requests. Briefly demonstrate the city filter and an order-status selector without changing live data.

**Voiceover:**<br>
“The store-owner dashboard brings together product management, file import and export, sales summaries, order handling, and custom-item requests. Orders can be filtered by delivery city and moved through Pending, Processing, Out for Delivery, and Delivered. Gross product profit subtracts recorded product cost, but does not include delivery or other expenses.”

### 2:30–3:55 — Add a product manually

**Screen recording:** In the test dashboard, demonstrate a new product form. Enter a sample slug such as `usb-c-cable`; show price and cost in integer cents, stock and currency; choose two sample images from the gallery, then use **Take a photo** if a device camera is available. Show image previews, reorder one image, and set the cover. Select English as the source language, enter a name, category, and description, and show empty Arabic and Kurdish fields copying as you type. Manually adjust the Kurdish text, then add a small JSON specifications object, leave **Show in store** enabled, and submit.

**Voiceover:**<br>
“To add a product, start with a unique slug using lowercase English letters, numbers, and hyphens. Enter price, cost, and stock as whole numbers. Prices are stored in cents, so 1,250 means 12.50 in the selected currency. Add up to 12 images from the device gallery or camera, or use public HTTPS image URLs. Common formats including JPEG, PNG, WebP, HEIC, GIF, and AVIF are supported; uploads are resized and stored as WebP. The first image is the cover, and you can reorder or remove images before saving. Choose a source language and enter the product text once: empty fields in the other languages copy from it as you type. This is a copy, not machine translation, and every language remains editable. Names and categories are required in all three languages. Descriptions and JSON specifications are optional. Keep the product active if you want it visible in the storefront.”

**On-screen callout:** `Complete all three languages: en · ar · ckb`

### 3:55–4:55 — Import products from CSV or Excel

**Screen recording:** Download the CSV template, open or display its header row, then show a prepared sample file with a product row. Return to `/admin`, select the prepared CSV or XLSX file, and activate **Import / Update**. Show the success message without displaying sensitive data.

**Voiceover:**<br>
“For a larger catalog, download the CSV template and keep its column headers unchanged. Fill in the required product fields and all three languages, then save as CSV or XLSX. Imports support up to five thousand product rows and a four-megabyte file. The app checks the file before saving; a repeated slug already in the catalog updates that product, so review blank image, description, and specification fields carefully.”

**On-screen callout:** `CSV or XLSX · Up to 5,000 rows · 4 MB max`

### 4:55–5:20 — Export

**Screen recording:** Choose **Export CSV** and **Export Excel** in turn, then show the downloaded filenames without opening real product-cost data.

**Voiceover:**<br>
“Store owners can export the catalog as CSV or Excel. Exports include inactive products and internal cost prices, so keep these files private and share only customer-safe information.”

### 5:20–6:10 — Retailer order and order tracking

**Screen recording:** Return to the storefront as a test retailer. Add one or two sample products, show the order draft, delivery-city selector and required contact fields. If submitting, use a test environment and test data. Then show `/orders` and an invoice’s print/save control.

**Voiceover:**<br>
“A signed-in retailer adds available products to an order, chooses a delivery city, and enters contact and address details. Each order supports up to fifty different products and up to twenty units of each, subject to stock; all items must use the same currency. Retailers can follow order status on the orders page and open an invoice to print or save as PDF.”

**On-screen note:** `Orders and invoices are currently English-only.`

### 6:10–6:35 — Custom-item request and close

**Screen recording:** Show the custom-item request form and its item-name, city, and optional-details fields. Finish on the storefront and the Bazar logo.

**Voiceover:**<br>
“If a product is not listed, a signed-in retailer can send a custom-item request for the store team to review. Bazar records wholesale orders, but does not take online payments, arrange delivery, or automatically reduce stock. Thank you for exploring Bazar.”

**Closing card:** `Bazar | Browse · Request · Manage`

## Optional short-form edit (30 seconds)

**Visuals:** Fast cuts of the three languages, product search, admin dashboard, manual product form, CSV template, and order-status list.

**Voiceover:**<br>
“Meet Bazar: a multilingual wholesale catalog for retailers and store owners. Browse products in English, Arabic, or Kurdish, submit and track wholesale orders, and manage products from one dashboard. Add products by hand or import up to five thousand rows from CSV or Excel. Bazar keeps catalog and order workflows together—while payment and delivery remain coordinated by the store.”
