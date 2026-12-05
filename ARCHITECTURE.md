# Smart Dukaan AI --- System Architecture

**Document:** Architecture Specification\
**Version:** 1.0\
**Status:** Planned / Initial Development\
**Application:** Progressive Web Application (PWA)\
**Frontend:** React.js + Vite\
**Backend:** Python FastAPI\
**Database:** PostgreSQL (Supabase)\
**Primary user:** Grocery shopkeeper

> **Core principle:** Scan a product, identify the exact variant, and
> retrieve its selling price from the shop's own database. AI and
> barcode services identify products; they never invent or determine the
> shop's selling price.

------------------------------------------------------------------------

## 1. Project Overview

Smart Dukaan AI is an intelligent grocery shop assistant designed to
simplify product identification and selling-price retrieval for small
grocery shopkeepers.

The shopkeeper can scan a product barcode or capture a photograph using
a smartphone. The system identifies the product, searches the shop's
database, and displays the saved selling price.

### 1.1 Problem Statement

-   Remembering the selling prices of numerous products is difficult.
-   Purchase costs and supplier rates may change frequently.
-   Products may have similar names but different brands, variants, or
    package sizes.
-   Finding the correct selling price while serving customers takes
    time.
-   Manual product and price records can become difficult to maintain.

### 1.2 Proposed Solution

The shopkeeper opens the application, scans a barcode or takes a product
photo, and the system identifies the product. It retrieves the saved
selling price from the shop's database.

If the product is not registered, the shopkeeper can add it manually.
The product and its price are then available for future scans.

### 1.3 Main Objectives

-   Identify grocery products using barcode scanning and AI-assisted
    image recognition.
-   Display the correct shop-specific selling price quickly.
-   Maintain product information and price history.
-   Allow the shopkeeper to add products and update prices.
-   Distinguish products with different brands, variants, and package
    sizes.
-   Provide a simple, mobile-first, installable PWA.
-   Add reliable offline access in a later development phase.

------------------------------------------------------------------------

## 2. Scope

### 2.1 Included in the Initial System

-   Barcode scanning using a smartphone camera.
-   Photo capture for AI-assisted product identification.
-   Product registration and management.
-   Separate storage of purchase price, MRP, and selling price.
-   Quick display of the saved selling price.
-   Manual selling-price updates.
-   Price history.
-   Product search.
-   Basic scan history.
-   Installable PWA support.

### 2.2 Future Scope

-   Marathi language support and voice-based search.
-   Stock management and low-stock alerts.
-   Supplier management and purchase invoice scanning.
-   Sales records and daily/monthly reports.
-   Profit analysis and business insights.
-   Multiple shop support.

These future features are not required for the first working version.

------------------------------------------------------------------------

## 3. Functional Requirements

### 3.1 Product Identification

**Barcode identification** 1. Open the scanner. 2. Request camera
permission. 3. Scan a supported barcode. 4. Extract the barcode value.
5. Search the internal barcode database. 6. Retrieve the associated
product and selling price.

**Image-based identification** 1. Capture a clear product photo. 2.
Validate the uploaded image. 3. Send the image to the backend. 4. Use a
vision model to identify possible product details. 5. Match the result
against registered products. 6. Ask the shopkeeper to confirm when the
match is uncertain. 7. Retrieve the saved selling price only after a
product record is matched.

### 3.2 Product Management

-   Add a new product.
-   View product details.
-   Search products.
-   Edit product details.
-   Deactivate a product.
-   Store brand, barcode, package size, variant, and image.
-   Maintain separate records for different package sizes and variants.

### 3.3 Price Management

-   Store purchase price, MRP, and selling price separately.
-   Allow the shopkeeper to update the selling price.
-   Record every selling-price change.
-   Validate that the selling price is positive and does not exceed the
    applicable MRP.
-   Do not automatically change the selling price when the purchase
    price changes.

### 3.4 Price History

Whenever the shopkeeper changes a selling price, the system records the
old price, new price, and timestamp. Historical records must not be
overwritten during ordinary price updates.

------------------------------------------------------------------------

## 4. Non-Functional Requirements

  -----------------------------------------------------------------------
  Requirement                         Description
  ----------------------------------- -----------------------------------
  Performance                         Retrieve and display saved prices
                                      quickly.

  Usability                           Simple interface with minimal
                                      navigation.

  Reliability                         Never display an unverified
                                      AI-generated price.

  Security                            Protect shop data and credentials.

  Maintainability                     Use modular frontend and backend
                                      code.

  Availability                        Online operation first; offline
                                      support later.

  Compatibility                       Support Android mobile browsers and
                                      suitable desktop browsers.

  Accuracy                            Match exact product variants and
                                      package sizes.
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 5. High-Level System Architecture

``` text
                 SHOPKEEPER
                      |
                      v
          SMART DUKAAN AI - PWA
                      |
             +--------+--------+
             |                 |
             v                 v
        BARCODE SCAN       PHOTO CAPTURE
             |                 |
             v                 v
        ZXING SCANNER     AI RECOGNITION
             |                 |
             v                 v
         BARCODE ID      PRODUCT CANDIDATES
             |                 |
             +--------+--------+
                      |
                      v
              PRODUCT MATCHING
                      |
                      v
               FASTAPI BACKEND
                      |
                      v
               PRODUCT SERVICE
                      |
                      v
             POSTGRESQL DATABASE
                      |
                      v
             RETRIEVE PRODUCT DATA
                      |
                      v
              CURRENT SELLING PRICE
                      |
                      v
             DISPLAY PRICE TO USER
```

### 5.1 Architecture Layers

  -----------------------------------------------------------------------
  Layer                               Responsibility
  ----------------------------------- -----------------------------------
  Frontend                            User interface, camera access,
                                      barcode scanning, photo capture,
                                      and price display.

  Identification                      Barcode extraction, image
                                      recognition, candidate matching,
                                      and confidence handling.

  Backend                             API requests, product logic, price
                                      management, validation, and
                                      database operations.

  Database                            Products, barcode mappings, prices,
                                      price history, and scan records.
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 6. Technology Stack

  -----------------------------------------------------------------------
  Component               Technology              Purpose
  ----------------------- ----------------------- -----------------------
  Frontend                React.js                Component-based user
                                                  interface

  Build tool              Vite                    Development server and
                                                  production build

  Styling                 Tailwind CSS            Responsive UI styling

  Routing                 React Router            Page navigation

  Barcode scanning        ZXing                   Barcode scanning

  Backend                 Python + FastAPI        REST API and business
                                                  logic

  Validation              Pydantic                Request and response
                                                  validation

  ORM                     SQLAlchemy              Database interaction

  Migrations              Alembic                 Database schema changes

  Database                Supabase PostgreSQL     Persistent product and
                                                  price records

  PWA                     Vite PWA plugin         Installability and
                                                  service worker

  AI                      Vision model            Image-based product
                          integration             identification
  -----------------------------------------------------------------------

The exact AI vision provider can be selected during implementation. AI
recognition is an identification service, not the source of product
prices.

------------------------------------------------------------------------

## 7. Frontend Architecture

The frontend uses reusable React components and separates screens, UI
components, API services, hooks, context, and utilities.

### 7.1 Frontend Structure

``` text
frontend/
├── public/
│   ├── icons/
│   │   ├── icon-192.png
│   │   ├── icon-512.png
│   │   └── apple-touch-icon.png
│   ├── images/
│   ├── favicon.ico
│   └── manifest.webmanifest
│
├── src/
│   ├── assets/
│   │   ├── images/
│   │   └── styles/
│   ├── components/
│   │   ├── common/
│   │   │   ├── Header.jsx
│   │   │   ├── BottomNavigation.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   └── ErrorMessage.jsx
│   │   ├── scanner/
│   │   │   ├── BarcodeScanner.jsx
│   │   │   ├── CameraCapture.jsx
│   │   │   └── ScannerControls.jsx
│   │   ├── products/
│   │   │   ├── ProductCard.jsx
│   │   │   ├── ProductForm.jsx
│   │   │   ├── ProductList.jsx
│   │   │   └── ProductSearch.jsx
│   │   └── prices/
│   │       ├── PriceDisplay.jsx
│   │       ├── PriceEditor.jsx
│   │       └── PriceHistoryList.jsx
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Scanner.jsx
│   │   ├── ProductDetails.jsx
│   │   ├── ProductManagement.jsx
│   │   ├── AddProduct.jsx
│   │   ├── EditProduct.jsx
│   │   ├── PriceHistory.jsx
│   │   └── NotFound.jsx
│   ├── services/
│   │   ├── api.js
│   │   ├── barcodeService.js
│   │   ├── imageService.js
│   │   ├── productService.js
│   │   ├── priceService.js
│   │   └── historyService.js
│   ├── hooks/
│   │   ├── useScanner.js
│   │   ├── useProducts.js
│   │   └── useNetworkStatus.js
│   ├── context/
│   │   └── AppContext.jsx
│   ├── utils/
│   │   ├── formatPrice.js
│   │   ├── validateProduct.js
│   │   └── constants.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── .env.example
├── index.html
├── package.json
├── vite.config.js
└── tailwind.config.js
```

### 7.2 Main Frontend Modules

  -----------------------------------------------------------------------
  Module                              Responsibility
  ----------------------------------- -----------------------------------
  Dashboard                           Main screen with a prominent scan
                                      action and navigation.

  Scanner                             Camera access, barcode scanning,
                                      photo capture, and scan status.

  Product Details                     Product image, name, brand, package
                                      size, and prominent selling price.

  Product Management                  List, search, view, and edit
                                      registered products.

  Add Product                         Register product details, purchase
                                      price, MRP, and selling price.

  Price History                       Display previous and current prices
                                      with timestamps.
  -----------------------------------------------------------------------

### 7.3 Quick Price Mode

After a successful scan, the result screen should prioritize: - Product
name. - Product image, when available. - Brand and exact package size. -
Large, clearly visible saved selling price. - MRP as secondary
information. - Last synchronization time when showing cached data.

The shopkeeper should not need to navigate through multiple screens to
see the price.

------------------------------------------------------------------------

## 8. Backend Architecture

FastAPI provides REST endpoints. API route files handle HTTP requests,
service files contain business logic, schemas validate data, and models
represent database entities.

### 8.1 Backend Structure

``` text
backend/
├── app/
│   ├── api/
│   │   ├── products.py
│   │   ├── scanner.py
│   │   ├── prices.py
│   │   └── history.py
│   ├── services/
│   │   ├── product_service.py
│   │   ├── barcode_service.py
│   │   ├── image_service.py
│   │   ├── matching_service.py
│   │   └── price_service.py
│   ├── models/
│   │   ├── product.py
│   │   ├── barcode.py
│   │   └── price_history.py
│   ├── schemas/
│   │   ├── product_schema.py
│   │   ├── price_schema.py
│   │   └── scanner_schema.py
│   ├── database/
│   │   ├── connection.py
│   │   └── base.py
│   ├── core/
│   │   ├── config.py
│   │   └── security.py
│   ├── utils/
│   │   ├── image_validation.py
│   │   └── response_handler.py
│   └── main.py
├── tests/
│   ├── test_products.py
│   ├── test_scanner.py
│   ├── test_prices.py
│   └── test_history.py
├── requirements.txt
├── .env.example
└── alembic.ini
```

### 8.2 Backend Responsibilities

-   `products.py`: Create, retrieve, search, update, and deactivate
    products.
-   `scanner.py`: Receive barcode or image identification requests.
-   `prices.py`: Retrieve and update selling prices with validation.
-   `history.py`: Retrieve historical price changes.
-   `matching_service.py`: Match scan results with registered product
    variants.
-   `price_service.py`: Apply price rules and write price history
    transactionally.

------------------------------------------------------------------------

## 9. Database Architecture

PostgreSQL is the central source of truth for the shop's product records
and selling prices. The initial design contains four main tables.

### 9.1 Products Table

  Column           Type                Description
  ---------------- ------------------- ----------------------------
  id               UUID                Primary key
  name             VARCHAR             Product name
  brand            VARCHAR             Brand name
  package_size     VARCHAR             Packet size or weight
  variant          VARCHAR, nullable   Product variant or flavour
  purchase_price   NUMERIC(10,2)       Purchase price
  mrp              NUMERIC(10,2)       Maximum retail price
  selling_price    NUMERIC(10,2)       Shop selling price
  stock_quantity   INTEGER             Available quantity
  image_url        TEXT                Product image location
  is_active        BOOLEAN             Product availability
  created_at       TIMESTAMPTZ         Creation timestamp
  updated_at       TIMESTAMPTZ         Last update timestamp

### 9.2 Barcodes Table

  Column          Type          Description
  --------------- ------------- -------------------------------------
  id              UUID          Primary key
  product_id      UUID          Foreign key referencing products.id
  barcode_value   VARCHAR       Barcode number; unique
  barcode_type    VARCHAR       Barcode format
  created_at      TIMESTAMPTZ   Creation timestamp

### 9.3 Price History Table

  Column       Type            Description
  ------------ --------------- -------------------------------------
  id           UUID            Primary key
  product_id   UUID            Foreign key referencing products.id
  old_price    NUMERIC(10,2)   Previous selling price
  new_price    NUMERIC(10,2)   Updated selling price
  changed_at   TIMESTAMPTZ     Change timestamp

### 9.4 Scan History Table

  Column        Type             Description
  ------------- ---------------- ------------------------------
  id            UUID             Primary key
  product_id    UUID, nullable   Identified product, if found
  scan_method   VARCHAR          Barcode or image
  scan_status   VARCHAR          Success or failure
  scanned_at    TIMESTAMPTZ      Scan timestamp

### 9.5 Database Relationships

``` text
                  PRODUCTS
                     |
          +----------+----------+
          |          |          |
          v          v          v
       BARCODES  PRICE_HISTORY SCAN_HISTORY
```

-   One product can have multiple barcode records when required.
-   One product can have multiple price history records.
-   One product can have multiple scan history records.
-   A barcode must not map to multiple active product variants.

### 9.6 Database Rules

1.  Barcode values must be unique.
2.  Prices must use a decimal numeric type, not floating-point.
3.  Selling price must be positive and must not exceed the applicable
    MRP.
4.  Different package sizes and variants must be separate product
    records.
5.  Price history must be preserved during ordinary updates.
6.  Price updates and history insertion must occur in one database
    transaction.
7.  Currency is initially Indian Rupees (INR).

------------------------------------------------------------------------

## 10. Barcode Identification Architecture

``` text
SMARTPHONE CAMERA
        |
        v
ZXING BARCODE SCANNER
        |
        v
EXTRACT BARCODE NUMBER
        |
        v
SEND TO BACKEND API
        |
        v
SEARCH BARCODE TABLE
        |
        +----------+
        |          |
        v          v
     FOUND      NOT FOUND
        |          |
        v          v
   GET PRODUCT   OFFER PRODUCT
     DETAILS     REGISTRATION
        |
        v
  GET SELLING PRICE
        |
        v
   DISPLAY PRICE
```

The barcode identifies a product record, not its selling price. External
product catalogues may help with product descriptions, but the internal
shop database determines the selling price.

------------------------------------------------------------------------

## 11. AI Image Recognition Architecture

Image recognition is the secondary identification method for products
whose barcodes are missing, damaged, or difficult to scan.

``` text
CAPTURE PRODUCT IMAGE
          |
          v
IMAGE VALIDATION
          |
          v
IMAGE PROCESSING
          |
          v
AI VISION MODEL
          |
          v
EXTRACT PRODUCT INFORMATION
          |
          v
PRODUCT MATCHING ENGINE
          |
          v
SEARCH DATABASE
          |
     +----+----+
     |         |
     v         v
  MATCHED   UNCERTAIN
     |         |
     v         v
  DISPLAY   SHOW MATCH
   PRICE    CANDIDATES
               |
               v
          USER CONFIRMATION
               |
               v
          DISPLAY PRICE
```

### 11.1 Example Recognition Output

``` json
{
  "product_name": "Parle-G",
  "brand": "Parle",
  "package_size": "100 g",
  "confidence": 0.94
}
```

This is identification output only. The price is retrieved from the shop
database after the exact product variant is matched.

### 11.2 Initial Confidence Policy

  Confidence   Action
  ------------ -----------------------------------------------
  0.90--1.00   Strong candidate; still verify exact variant.
  0.70--0.89   Show candidates for shopkeeper confirmation.
  Below 0.70   Request another photo or manual search.

These are initial thresholds to calibrate during testing. A high
confidence score does not replace checking the brand, package size, and
variant.

------------------------------------------------------------------------

## 12. Product Matching Engine

The matching engine connects barcode and image identification results to
existing product records.

### 12.1 Matching Priority

1.  Exact barcode match.
2.  Exact product name and brand match.
3.  Package size match.
4.  Product variant match.
5.  AI-assisted candidate matching.
6.  Manual shopkeeper confirmation.

### 12.2 Duplicate Prevention

For example, Parle-G 100g, Parle-G 200g, and Parle-G 500g must be
treated as separate variants. The system must not retrieve the price of
one size for another.

If more than one product is a possible match, the system must ask the
shopkeeper to choose the correct product.

------------------------------------------------------------------------

## 13. Price Management Architecture

Price management is the most important business module.

### 13.1 Price Types

  -----------------------------------------------------------------------
  Price                               Meaning
  ----------------------------------- -----------------------------------
  Purchase Price                      Amount paid by the shopkeeper to
                                      acquire the product.

  MRP                                 Maximum retail price printed on the
                                      packaged product.

  Selling Price                       Actual price charged by the
                                      shopkeeper.
  -----------------------------------------------------------------------

### 13.2 Price Retrieval Workflow

``` text
PRODUCT IDENTIFIED
        |
        v
FETCH PRODUCT RECORD
        |
        v
RETRIEVE SELLING PRICE
        |
        v
VALIDATE PRODUCT STATUS
        |
        v
DISPLAY SAVED PRICE
```

### 13.3 Price Update Workflow

``` text
OPEN PRODUCT DETAILS
        |
        v
ENTER NEW SELLING PRICE
        |
        v
VALIDATE NEW PRICE
        |
        v
CHECK AGAINST MRP
        |
        v
SAVE OLD PRICE IN HISTORY
        |
        v
UPDATE CURRENT SELLING PRICE
        |
        v
CONFIRM PRICE UPDATE
```

**Example:** If the previous selling price is ₹10 and the new selling
price is ₹9, the system saves ₹10 in price history and updates the
current selling price to ₹9. The shopkeeper explicitly approves the
change.

The application must not automatically change the selling price merely
because the purchase price changes.

------------------------------------------------------------------------

## 14. API Architecture

FastAPI exposes REST endpoints under the base path `/api/v1`.

### 14.1 Product APIs

  Method   Endpoint             Purpose
  -------- -------------------- ---------------------
  POST     `/products`          Add product
  GET      `/products`          Get product list
  GET      `/products/search`   Search products
  GET      `/products/{id}`     Get product details
  PUT      `/products/{id}`     Update product
  DELETE   `/products/{id}`     Deactivate product

**Implementation note:** Define `/products/search` before
`/products/{id}` in route registration to avoid dynamic-route conflicts.

### 14.2 Scanner APIs

  Method   Endpoint             Purpose
  -------- -------------------- ------------------------
  POST     `/scanner/barcode`   Identify barcode
  POST     `/scanner/image`     Identify product image

### 14.3 Price and History APIs

  Method   Endpoint                         Purpose
  -------- -------------------------------- -----------------------
  GET      `/prices/{product_id}`           Get current price
  PUT      `/prices/{product_id}`           Update selling price
  GET      `/prices/{product_id}/history`   Get price history
  GET      `/history/scans`                 Retrieve scan history

### 14.4 Example Barcode Request

``` json
{
  "barcode": "8901234567890"
}
```

### 14.5 Example Successful Response

``` json
{
  "success": true,
  "product": {
    "id": "product-uuid",
    "name": "Parle-G",
    "brand": "Parle",
    "package_size": "100 g",
    "selling_price": 9.50,
    "mrp": 10.00
  }
}
```

Example values are illustrative, not verified market prices.

------------------------------------------------------------------------

## 15. Progressive Web Application Architecture

Smart Dukaan AI will be an installable Progressive Web Application that
can be added to an Android home screen using a supported browser.

### 15.1 PWA Components

-   **Web app manifest:** Application name, icons, theme color, display
    mode, and start URL.
-   **Service worker:** Cache application assets, provide an offline
    application shell, and manage updates.
-   **Responsive interface:** Support Android smartphones, tablets, and
    desktop browsers.

### 15.2 Offline Strategy

-   Cache application resources.
-   Store previously retrieved product information locally.
-   Display cached prices with their last synchronization time.
-   Queue only approved changes for later synchronization.
-   Synchronize pending changes when connectivity returns.

A cached price may be out of date. The application must clearly show its
last synchronization time and must not present stale data as guaranteed
current.

Camera access in production generally requires HTTPS. Local development
on `localhost` is supported by modern browsers.

------------------------------------------------------------------------

## 16. Security Architecture

-   Protect database credentials and keep secrets in environment
    variables.
-   Never expose Supabase service-role credentials in frontend code.
-   Use HTTPS in production.
-   Validate all backend requests and uploaded images.
-   Restrict selling-price update operations to the authorized
    shopkeeper.
-   Configure Supabase Row Level Security appropriately.
-   Use a shopkeeper PIN or authentication mechanism.
-   Keep production credentials separate from development credentials.

The initial deployment targets one shop and one primary shopkeeper
account.

------------------------------------------------------------------------

## 17. Error Handling

  -----------------------------------------------------------------------
  Situation                           Expected Behaviour
  ----------------------------------- -----------------------------------
  Camera permission denied            Show instructions to grant camera
                                      permission.

  Barcode not detected                Allow another scan or manual
                                      search.

  Product not found                   Offer product registration.

  Image unclear                       Request another photo.

  AI result uncertain                 Show candidates for confirmation.

  Internet unavailable                Show offline status and cached-data
                                      timestamp.

  Database unavailable                Display a friendly error; do not
                                      guess a price.

  Invalid selling price               Reject the update.

  Selling price above MRP             Prevent saving.

  Duplicate barcode                   Prevent duplicate registration.
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 18. Performance Requirements

-   Fast initial application loading.
-   Minimal unnecessary API requests.
-   Efficient database queries and indexes for barcode lookup.
-   Optimized product images.
-   Lightweight barcode scanning.
-   Loading indicators and clear error messages.
-   Proper camera resource cleanup when leaving the scanner screen.

The main performance objective is to minimize the time between scanning
a product and displaying its saved selling price.

------------------------------------------------------------------------

## 19. Testing Architecture

### 19.1 Frontend Testing

-   Dashboard navigation and responsive layout.
-   Scanner interface and camera permissions.
-   Product display and price prominence.
-   Product forms and price editing.

### 19.2 Backend Testing

-   Product creation and retrieval.
-   Barcode lookup and not-found responses.
-   Selling-price retrieval and updates.
-   MRP validation and price-history creation.
-   Database transaction behaviour.

### 19.3 AI Testing

-   Brand and product identification.
-   Package-size and variant identification.
-   Similar packaging and low-confidence cases.
-   Incorrect product matching and confirmation flow.

### 19.4 Real-World Testing

Test actual products in the shop, including different brands, package
sizes, similar packaging, damaged barcodes, and products without
barcodes.

------------------------------------------------------------------------

## 20. Environment Configuration

The backend uses environment variables. The following is an example
configuration; actual secret values must never be committed.

``` env
APP_NAME=Smart Dukaan AI
APP_ENV=development
DATABASE_URL=
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
FRONTEND_URL=http://localhost:5173
AI_PROVIDER=
AI_API_KEY=
```

-   Do not commit the actual `.env` file.
-   Keep secret keys on the backend.
-   Do not expose service-role credentials to React.
-   Configure production credentials separately.
-   Commit an `.env.example` containing variable names but no secrets.

------------------------------------------------------------------------

## 21. Development Phases

  -----------------------------------------------------------------------
  Phase                               Scope
  ----------------------------------- -----------------------------------
  1\. Foundation                      Initialize React and Vite,
                                      configure project structure, and
                                      build responsive dashboard.

  2\. Product Management              Create product forms, list, search,
                                      edit, and initial database schema.

  3\. Barcode Identification          Integrate ZXing, scan barcodes,
                                      connect lookup API, and retrieve
                                      saved prices.

  4\. Price Management                Implement price updates, MRP
                                      validation, and price history.

  5\. AI Recognition                  Capture images, integrate vision
                                      service, match candidates, and
                                      confirm uncertain results.

  6\. Backend Integration             Complete FastAPI endpoints,
                                      PostgreSQL integration, and
                                      validation.

  7\. PWA and Offline                 Configure manifest, service worker,
                                      installability, cached product
                                      access, and sync.

  8\. Testing and Deployment          Test Android devices and real
                                      products, secure and deploy the
                                      system.
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 22. Deployment Architecture

``` text
          ANDROID SMARTPHONE
                  |
                  v
           SMART DUKAAN PWA
                  |
                  v
                VERCEL
             (FRONTEND)
                  |
                  v
              FASTAPI API
                  |
                  v
                RENDER
              (BACKEND)
                  |
                  v
           SUPABASE POSTGRESQL
               (DATABASE)
```

AI recognition communicates with the backend through a separate service
integration. Hosting platforms may change based on cost, availability,
and project requirements.

------------------------------------------------------------------------

## 23. Important Architectural Decisions

1.  **Database is the source of truth:** The shop database determines
    the shop's selling prices. AI and external catalogues must not
    invent them.
2.  **Barcode first, AI second:** Barcode is the primary identification
    method; image recognition is the fallback.
3.  **Separate product variants:** Different sizes and variants have
    separate records.
4.  **Preserve price history:** Every selling-price update creates a
    historical record.
5.  **Simple user experience:** The main scanning screen prominently
    displays the selling price.
6.  **Modular development:** Keep frontend, backend, identification,
    price management, and database responsibilities separated.
7.  **No unverified prices:** If identification or database lookup
    fails, request confirmation or manual entry.
8.  **Manual price control:** Purchase-price changes must not silently
    change the selling price.
9.  **Stale data transparency:** Offline cached prices must show their
    last synchronization time.

------------------------------------------------------------------------

## 24. Future Enhancements

-   Marathi language support.
-   Voice-based product search and price retrieval.
-   Automatic stock deduction and low-stock alerts.
-   Supplier management and purchase invoice scanning.
-   Sales management and daily/monthly reports.
-   Profit analysis and business insights.
-   Multiple shop support and advanced product recognition.

These features are future enhancements and are not part of the initial
implementation scope.

------------------------------------------------------------------------

## 25. Final System Workflow

``` text
          SHOPKEEPER OPENS APP
                   |
                   v
              SCAN PRODUCT
                   |
          +--------+--------+
          |                 |
          v                 v
       BARCODE             PHOTO
          |                 |
          v                 v
    BARCODE SCAN       AI RECOGNITION
          |                 |
          v                 v
       BARCODE ID      PRODUCT MATCHING
          |                 |
          +--------+--------+
                   |
                   v
           PRODUCT IDENTIFIED
                   |
                   v
            DATABASE LOOKUP
                   |
                   v
          RETRIEVE SELLING PRICE
                   |
                   v
           DISPLAY LARGE PRICE
                   |
                   v
              SHOPKEEPER
               SEES PRICE
```

If the product is not found, the shopkeeper can register it with its
correct selling price for future use.

------------------------------------------------------------------------

## 26. Project Success Criteria

-   The shopkeeper can scan a grocery product using a smartphone.
-   The system identifies registered products through barcodes.
-   Image recognition assists with products that cannot be scanned.
-   The correct saved selling price appears after identification.
-   The shopkeeper can update selling prices easily.
-   Previous prices are preserved.
-   Similar products with different package sizes are distinguished.
-   The application can be installed as an Android PWA.
-   The application is reliable enough for daily shop operations.

------------------------------------------------------------------------

## 27. Complete Project Directory Structure

The project follows a modular directory structure to maintain clean code
organization, separation of responsibilities, scalability, and easier
maintenance.

``` text
smart-dukaan-ai/
│
├── frontend/
│   ├── public/
│   │   ├── icons/
│   │   │   ├── icon-192.png
│   │   │   ├── icon-512.png
│   │   │   └── apple-touch-icon.png
│   │   ├── images/
│   │   ├── favicon.ico
│   │   └── manifest.webmanifest
│   │
│   ├── src/
│   │   ├── assets/
│   │   │   ├── images/
│   │   │   └── styles/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Header.jsx
│   │   │   │   ├── BottomNavigation.jsx
│   │   │   │   ├── LoadingSpinner.jsx
│   │   │   │   └── ErrorMessage.jsx
│   │   │   ├── scanner/
│   │   │   │   ├── BarcodeScanner.jsx
│   │   │   │   ├── CameraCapture.jsx
│   │   │   │   └── ScannerControls.jsx
│   │   │   ├── products/
│   │   │   │   ├── ProductCard.jsx
│   │   │   │   ├── ProductForm.jsx
│   │   │   │   ├── ProductList.jsx
│   │   │   │   └── ProductSearch.jsx
│   │   │   └── prices/
│   │   │       ├── PriceDisplay.jsx
│   │   │       ├── PriceEditor.jsx
│   │   │       └── PriceHistoryList.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Scanner.jsx
│   │   │   ├── ProductDetails.jsx
│   │   │   ├── ProductManagement.jsx
│   │   │   ├── AddProduct.jsx
│   │   │   ├── EditProduct.jsx
│   │   │   ├── PriceHistory.jsx
│   │   │   └── NotFound.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── barcodeService.js
│   │   │   ├── imageService.js
│   │   │   ├── productService.js
│   │   │   ├── priceService.js
│   │   │   └── historyService.js
│   │   ├── hooks/
│   │   │   ├── useScanner.js
│   │   │   ├── useProducts.js
│   │   │   └── useNetworkStatus.js
│   │   ├── context/
│   │   │   └── AppContext.jsx
│   │   ├── utils/
│   │   │   ├── formatPrice.js
│   │   │   ├── validateProduct.js
│   │   │   └── constants.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── products.py
│   │   │   ├── scanner.py
│   │   │   ├── prices.py
│   │   │   └── history.py
│   │   ├── services/
│   │   │   ├── product_service.py
│   │   │   ├── barcode_service.py
│   │   │   ├── image_service.py
│   │   │   ├── matching_service.py
│   │   │   └── price_service.py
│   │   ├── models/
│   │   │   ├── product.py
│   │   │   ├── barcode.py
│   │   │   └── price_history.py
│   │   ├── schemas/
│   │   │   ├── product_schema.py
│   │   │   ├── price_schema.py
│   │   │   └── scanner_schema.py
│   │   ├── database/
│   │   │   ├── connection.py
│   │   │   └── base.py
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   └── security.py
│   │   ├── utils/
│   │   │   ├── image_validation.py
│   │   │   └── response_handler.py
│   │   └── main.py
│   ├── tests/
│   │   ├── test_products.py
│   │   ├── test_scanner.py
│   │   ├── test_prices.py
│   │   └── test_history.py
│   ├── requirements.txt
│   ├── .env.example
│   └── alembic.ini
│
├── database/
│   ├── migrations/
│   ├── schemas/
│   │   └── database_schema.sql
│   ├── seed/
│   │   └── sample_products.sql
│   └── README.md
│
├── docs/
│   ├── ARCHITECTURE.md
│   ├── API_DOCUMENTATION.md
│   ├── DATABASE_SCHEMA.md
│   └── DEVELOPMENT_GUIDE.md
│
├── tests/
│   ├── frontend/
│   ├── backend/
│   ├── integration/
│   └── test_cases.md
│
├── .gitignore
├── README.md
└── LICENSE
```

### 27.1 Directory Responsibilities

  -----------------------------------------------------------------------
  Directory                           Responsibility
  ----------------------------------- -----------------------------------
  `frontend/`                         React-based PWA application.

  `frontend/src/components/`          Reusable user-interface components.

  `frontend/src/pages/`               Main application screens.

  `frontend/src/services/`            API communication and scanning
                                      services.

  `frontend/src/hooks/`               Reusable React hooks.

  `frontend/src/context/`             Shared application state.

  `frontend/public/`                  PWA icons and static assets.

  `backend/`                          Python FastAPI application.

  `backend/app/api/`                  REST API endpoints.

  `backend/app/services/`             Business logic.

  `backend/app/models/`               Database models.

  `backend/app/schemas/`              Request and response validation.

  `backend/app/database/`             Database connection and base
                                      configuration.

  `database/`                         SQL schemas, migrations, and sample
                                      data.

  `docs/`                             Technical documentation.

  `tests/`                            Frontend, backend, and integration
                                      tests.
  -----------------------------------------------------------------------

### 27.2 Development Rules

-   Keep frontend and backend code separate.
-   Keep API endpoints separate from business logic.
-   Keep reusable UI components inside `components/`.
-   Keep database operations inside appropriate backend services.
-   Never store secret credentials in frontend files.
-   Maintain database migrations whenever the schema changes.
-   Write tests for important features.
-   Update documentation whenever architecture changes.
-   Avoid unnecessary duplicate files.
-   Create folders progressively as their modules are implemented.

**Important:** This is the target directory structure. Empty folders and
unused modules do not need to be created during initial development.
Implement each module when its development phase begins.

------------------------------------------------------------------------

## Conclusion

Smart Dukaan AI combines barcode scanning, AI-assisted image
recognition, a centralized product database, and price management to
reduce the need for shopkeepers to memorize product prices.

The shop's own database remains the only source of truth for selling
prices. The system is designed to identify products accurately, retrieve
prices quickly, preserve price history, and provide a simple experience
suitable for daily grocery shop operations.
