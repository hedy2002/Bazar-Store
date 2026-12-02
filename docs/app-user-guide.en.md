# Bazar App User Guide

This guide covers the customer storefront, account access, store-owner dashboard, product workflows, orders, languages, and current limitations.

## 1. Who the app is for

Bazar is a wholesale ordering and catalog-management app for two user groups:

- **Retailers (shop owners):** browse a multilingual catalog, prepare wholesale orders, follow order statuses, and request products that are not listed.
- **Store owners:** maintain the product catalog, handle product imports and exports, review sales and gross product profit, manage wholesale orders, and respond to product requests.

The app records orders; it does not collect online payments, arrange delivery automatically, or decrement stock when an order is submitted. The store owner must coordinate payment, fulfillment, and stock updates separately.

## 2. Pages and sections

### Storefront: `/en`, `/ar`, and `/ckb`

The storefront includes:

- A welcome/announcement area and a link to the product collection.
- A searchable product catalog with product names, categories, descriptions where available, prices, stock, and specifications.
- A language switcher, sign-in link, and link to the customer’s orders.
- A wholesale order draft for signed-in retailers.
- A custom-item request form near the bottom of the page.

The catalog loads products in batches of up to 50. Search checks product text and specifications. Only products with a translation for the selected language are shown in that language, so products need complete English, Arabic, and Central Kurdish names and categories.

### Sign-in: `/login`

Users can sign in with an email and password or request a one-time sign-in link by email. There is no public account-registration page; an account must already be provisioned in the authentication system.

After sign-in, a store owner is directed to `/admin`; a retailer returns to the storefront. The login page supports English, Arabic, and Central Kurdish.

### Store-owner dashboard: `/admin`

Access is limited to store-owner accounts. The dashboard provides:

1. **Product import and export:** download the CSV template, import CSV/XLSX files, and export the catalog as CSV or Excel.
2. **Product management:** search products, add and edit product details, activate or hide products, and delete products when they are not referenced by an order.
3. **Sales and gross product profit:** view totals grouped by currency. Gross product profit is calculated from recorded item prices minus recorded product costs; it excludes delivery and other expenses and is not net company profit.
4. **Orders and delivery:** review up to the latest 200 orders, filter by delivery city, update order status, and open an invoice.
5. **Custom-item requests:** review retailer requests and update their status.

Store-owner access is assigned to email addresses listed in the server’s `ADMIN_EMAILS` configuration. Authenticated accounts not on that list have retailer permissions, not dashboard permissions.

### Customer orders: `/orders`

Retailers can see their own order list, including order date, delivery city, total, and current status. This page is currently English-only.

### Invoice: `/orders/[id]/invoice`

An authenticated retailer can view their own invoice; store owners can access invoices for orders they manage. The page shows the customer and delivery details, ordered items, quantities, prices, and total. Use **Print / Save as PDF** to print or save a PDF. This page is currently English-only.

### Offline page: `/offline`

This is a simple reconnection message used when the app cannot provide live content. The app can be installable on supported mobile browsers, but the offline page does not provide a working catalog, sign-in, order submission, or current order updates. Those features need an internet connection.

### Other navigation

- `/` redirects to `/en`.
- Authentication callback routes complete sign-in and return the user to the appropriate page; they are not normal content pages.

## 3. Languages and text direction

The storefront, sign-in page, and admin dashboard support:

- **English (`en`)** — left-to-right (LTR)
- **Arabic (`ar`)** — right-to-left (RTL)
- **Central Kurdish (`ckb`)** — right-to-left (RTL)

Use the language switcher on the storefront, login page, or admin dashboard. The selected language is remembered in the browser, and switching on login or admin updates that page directly. Product names and categories must be provided in all three languages. The manual product form can copy a selected source language into empty fields as you type; this is a copy, not a machine translation. The `/orders` and invoice pages are currently English-only.

## 4. Add a product manually

1. Sign in with an authorized store-owner account at `/login`, then open `/admin`.
2. In the product form, enter a unique **slug**, such as `usb-c-cable`. It must contain lowercase English letters, numbers, and single hyphens between parts.
3. Enter **price**, **cost price**, and **stock** as non-negative whole numbers. Prices are stored as integer cents: `1250` represents `12.50` in the selected currency. Enter a three-letter currency code, for example `USD`.
4. Optionally add up to 12 images using **Choose from device** to select multiple gallery/files, **Take a photo** to open the device camera, or the HTTPS URL field. JPEG, PNG, WebP, HEIC/HEIF, GIF, AVIF, BMP, TIFF, and SVG are accepted. Each source file can be up to 20 MB and 40 megapixels. Larger files are compressed in the browser to fit the serverless upload limit, then resized and stored as WebP. If the browser cannot decode a selected format for compression, use a smaller file or convert it to a supported format.
5. Reorder images with the arrow controls or choose **Make cover**. The first image is the primary image shown on product cards. Remove images you do not need, then save the product.
6. Choose a **Source language** and enter the name, category, and optional description there first. Empty fields in the other locales copy as you type. For existing text, use **Fill empty language fields**. Review and manually edit each locale as needed; copied text is not translated. Names and categories are required in all three locales: `en`, `ar`, and `ckb`.
7. Optionally enter specifications as a JSON object, for example:

   ```json
   {
     "brand": "Example",
     "model": "X1",
     "compatibility": "USB-C devices",
     "color": "Black"
   }
   ```

   Use text, number, or `true`/`false` values. The object can contain up to 40 properties, with a total size of 8 KB or less.
8. Leave **Show in store** enabled to make the product available in the catalog, then select **Add product**.
9. To change a product, select **Edit**, update its fields, and save. Products referenced by orders cannot be deleted; deactivate them instead.

## 5. Add or update products with CSV or Excel

### Prepare the file

1. In the dashboard’s import/export section, download the template or start with [the CSV template](../public/products-import-template.csv).
2. Keep the template’s column names unchanged. The template header is:

   ```text
   slug,priceCents,costPriceCents,stock,currency,imageUrl,active,imageUrls,specifications,name_en,category_en,description_en,name_ar,category_ar,description_ar,name_ckb,category_ckb,description_ckb
   ```

3. Required columns are `slug`, `priceCents`, `costPriceCents`, `stock`, `currency`, `imageUrl`, `active`, and `name_` and `category_` for all three locales. The `imageUrls` column is optional and, when provided, must be a JSON array of HTTPS image URLs in display order. Its first URL is the cover. The `description_` columns and `specifications` are also optional; specifications, when supplied, must be a JSON object.
4. For every product row:
   - Use a unique lowercase slug. Duplicate slugs within the same file are rejected.
   - Enter price, cost, and stock as non-negative whole numbers; prices and costs are in cents.
   - Use a three-letter currency code.
   - Set `active` to `true`, `false`, `1`, or `0`.
   - Leave `imageUrl` blank or use an HTTPS URL.
   - Provide names and categories in English, Arabic, and Central Kurdish. Descriptions may be blank.
5. Save as a UTF-8 CSV (`.csv`) or Excel workbook (`.xlsx`). Legacy `.xls` files are not supported. The upload limit is 4 MB and 5,000 product rows. Formula cells in Excel files are rejected.

### Import the file

1. In `/admin`, choose the file in the import/export section.
2. Select **Import / Update** and wait for the result. The app validates the file before saving it; invalid files are rejected rather than partially imported.
3. A slug that already exists in the catalog updates that product instead of creating another one.

**Important when updating existing products:** blank or omitted description values can clear existing descriptions. If `imageUrls` is omitted, the legacy `imageUrl` column is used as a single-image gallery; if `imageUrls` is blank, `imageUrl` is used as the cover. If both are blank, existing images are cleared. If the `specifications` column is omitted entirely, existing specifications are preserved; if the column is present but blank for a product, its existing specifications are cleared. Review the file before importing updates.

## 6. Export the catalog

In the admin import/export section, select **Export CSV** or **Export Excel**. The export includes all products, including inactive products, and includes prices, internal cost prices, specifications, and translations. Cost prices are store-owner information; do not share the export with customers.

## 7. Place a wholesale order

1. A retailer signs in and browses the catalog in their preferred language.
2. Select **Add to order** on available products. An order can contain up to 50 distinct products, with a maximum of 20 units per product. The selected quantities must be in stock.
3. Products in one order must use the same currency.
4. Complete the delivery city, customer name, phone number, and delivery address, then submit the order. The supported cities are Sayed Sadiq, Halabja Taza, Darbandikhan, and Sharazoor. The selected city is saved to the retailer profile as part of the checkout flow.
5. Review the order and its status on `/orders`. New orders start as **Pending**.

Store owners can update an order to **Pending**, **Processing**, **Out for Delivery**, or **Delivered** in `/admin`. The order process is not a payment or delivery service: no online payment is taken and stock is not automatically reduced.

## 8. Request a product that is not listed

Signed-in retailers can use the custom-item request form on the storefront. Enter the item name and delivery city; additional details are optional. Store owners can review requests in `/admin` and set their status to **Submitted**, **Reviewing**, **Approved**, or **Declined**.

## 9. Current limitations to know

- There is no public self-service account registration.
- `/orders` and invoice screens are English-only.
- Online payment, automatic delivery, and automatic stock deduction are not provided.
- Products need a name and category in each supported language to appear in each locale’s catalog.
- Importing a product with an existing slug replaces its translation records; review blank fields carefully before updating.
