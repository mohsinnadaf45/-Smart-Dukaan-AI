# -Smart-Dukaan-AI

🛒 Smart Dukaan AI
Your Intelligent Grocery Shop Assistant
Smart Dukaan AI is an AI-powered grocery shop management application designed to help small shopkeepers manage product information and selling prices without memorizing prices of hundreds of products.

With barcode scanning and AI-based image recognition, shopkeepers can identify products and instantly retrieve their saved selling prices.

The application is designed as a mobile-friendly Progressive Web App (PWA), making it easy to use on Android smartphones without installing a traditional application.

🎯 Problem Statement
Small grocery shopkeepers deal with hundreds or even thousands of products. Product prices frequently change because of changes in purchase costs, discounts and supplier rates.

Remembering the selling price of every product becomes difficult.

This can lead to:
- Incorrect selling prices.
- Confusion while attending customers.
- Difficulty remembering updated prices.
- Time wasted searching for product prices.
- Manual record-keeping problems.
Smart Dukaan AI aims to solve this problem through product scanning and intelligent price management.

💡 Proposed Solution
Smart Dukaan AI provides a simple solution:
1. Open the application.
2. Scan the product barcode or take a photo.
3. Identify the product.
4. Retrieve its saved information from the shop database.
5. Display the current selling price immediately.
If the product is not available in the database, the shopkeeper can add it manually and save its selling price for future use.

✨ Key Features
1. Barcode Scanning
- Scan product barcodes using a smartphone camera.
- Identify products using their barcode numbers.
- Retrieve saved product information instantly.
2. AI-Based Image Recognition
- Identify grocery products using photographs.
- Help identify products when barcodes are unavailable or damaged.
- Match identified products with existing shop records.
- Allow manual confirmation when identification is uncertain.
3. Smart Price Management
- Store product purchase prices.
- Store maximum retail prices (MRP).
- Maintain shop-specific selling prices.
- Update selling prices whenever required.
- Maintain previous price records.
4. Product Management
- Add new grocery products.
- Edit existing product information.
- Search products by name or barcode.
- Maintain separate records for different packet sizes.
5. Price History
- Track previous selling prices.
- Record the date of price changes.
- View the latest saved selling price.
6. Progressive Web Application
- Mobile-friendly interface.
- Installable on Android devices.
- Fast and simple navigation.
- Planned offline access to previously saved products.

🛠️ Technology Stack
Component	Technology
Frontend	React.js
Build Tool	Vite
Styling	Tailwind CSS
Backend	Python FastAPI
Database	Supabase PostgreSQL
Barcode Scanner	ZXing
Image Recognition	AI Vision Model
PWA	Vite PWA Plugin
Version Control	Git and GitHub
🏗️ Application Workflow
       SHOPKEEPER
            |
            v
      OPEN APPLICATION
            |
            v
       SCAN PRODUCT
            |
       +----+----+
       |         |
    BARCODE    PHOTO
       |         |
       v         v
   BARCODE    AI IMAGE
   SCANNER   RECOGNITION
       |         |
       +----+----+
            |
            v
      IDENTIFY PRODUCT
            |
            v
      SEARCH DATABASE
            |
       +----+----+
       |         |
     FOUND    NOT FOUND
       |         |
       v         v
  SHOW SAVED   ADD PRODUCT
  SELLING      INFORMATION
  PRICE           |
       |          |
       |          v
       |       SAVE PRODUCT
       |          |
       +----+-----+
            |
            v
       DISPLAY PRICE

📂 Project Structure
The planned project structure is:
smart-dukaan-ai/
│
├── public/
│   ├── icons/
│   └── manifest.json
│
├── src/
│   ├── components/
│   │   ├── Home.jsx
│   │   ├── Scanner.jsx
│   │   ├── ProductDetails.jsx
│   │   └── ProductForm.jsx
│   │
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Products.jsx
│   │   └── PriceHistory.jsx
│   │
│   ├── services/
│   │   ├── barcodeService.js
│   │   ├── productService.js
│   │   └── api.js
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
├── backend/
│   ├── main.py
│   ├── routes/
│   ├── models/
│   └── requirements.txt
│
├── README.md
├── package.json
└── vite.config.js
This is the planned structure; files will be created as development progresses.

🚀 Getting Started
Prerequisites
Install the following:
- Node.js (LTS version)
- npm
- Visual Studio Code
- Python 3.10 or later (for backend development)
- Git
1. Clone the Repository
git clone YOUR_GITHUB_REPOSITORY_URL
2. Navigate to Project Folder
cd smart-dukaan-ai
3. Install Dependencies
npm install
4. Start Development Server
npm run dev
5. Open Application
Visit:
http://localhost:5173

🗄️ Product Database Design
Each grocery product will have its own record.
Field	Description
product_id	Unique product identifier
product_name	Product name
brand	Product brand
barcode	Product barcode
quantity	Packet size or weight
purchase_price	Shopkeeper's purchase price
mrp	Maximum retail price
selling_price	Actual shop selling price
stock_quantity	Available stock
updated_at	Last price update dateImportant: MRP and shop selling price are different fields. The application will display the shop's saved selling price and help ensure it does not exceed the applicable MRP.

🗺️ Development Roadmap
- [ ] Project initialization using React and Vite.
- [ ] Design mobile-friendly home screen.
- [ ] Develop product management interface.
- [ ] Implement product database.
- [ ] Implement barcode scanning.
- [ ] Retrieve selling prices after scanning.
- [ ] Implement product image recognition.
- [ ] Add new product functionality.
- [ ] Implement selling price updates.
- [ ] Develop price history.
- [ ] Connect FastAPI backend.
- [ ] Integrate Supabase database.
- [ ] Add Marathi language support.
- [ ] Implement offline functionality.
- [ ] Convert application into an installable PWA.
- [ ] Test application in a real grocery shop.

🔮 Future Enhancements
- Voice-based product search in Marathi.
- Automatic stock management.
- Daily sales reports.
- Profit calculation.
- Low-stock notifications.
- Supplier purchase records.
- Multiple shop support.
- Secure shopkeeper login.

🎯 Project Objective
The main objective of Smart Dukaan AI is to reduce the daily workload of small grocery shopkeepers by making product identification and price retrieval faster, easier and more accurate.

Instead of remembering hundreds of product prices, shopkeepers can simply scan a product and instantly see its selling price.

Scan it. Identify it. Know its price.

👨‍💻 Project Status
Status: Initial Development

This project is currently under development. Features will be implemented and tested progressively.

📜 License
This project is currently developed as an independent software project. License terms can be added before public distribution.



What is this?
