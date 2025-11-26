# Ishwar Quotation Builder

A professional, React-based quotation and invoice generator designed to replicate specific business document formats with pixel-perfect precision. This application features real-time editing, automatic calculations, AI-powered data entry, and high-fidelity PDF export.

## 🚀 Key Features

*   **Pixel-Perfect Layout**: Custom-designed to match specific invoice standards (A4 portrait) using Tailwind CSS.
*   **WYSIWYG Editing**: Click and edit any text field directly on the document preview.
*   **AI Smart Fill**: Powered by **Google Gemini 2.5 Flash**. Paste a rough text request (e.g., "Quote for John for 10 iPhones at 50k"), and the AI structures it into the form automatically.
*   **Automatic Calculations**: Instantly calculates line totals, taxes (CGST/SGST), subtotals, and grand totals.
*   **Number-to-Words**: Automatically converts the final amount into Indian Rupee text format.
*   **Client-Side PDF Export**: Uses `html2pdf.js` to generate high-quality PDFs directly in the browser, preserving styling, fonts, and layout.
*   **Smart Layout Handling**: Ensures long text in "Terms and Conditions" preserves newlines and that header dates stay on a single line.

## 🛠️ Tech Stack

*   **Frontend**: React 19, TypeScript
*   **Styling**: Tailwind CSS
*   **AI Integration**: Google GenAI SDK (`@google/genai`)
*   **PDF Generation**: `html2pdf.js`
*   **Icons**: Lucide React

## 📂 Project Structure

```
├── components/
│   └── QuotationBuilder.tsx  # Main application logic and UI
├── services/
│   └── geminiService.ts      # AI integration for parsing natural language
├── types.ts                  # TypeScript interfaces for data models
├── App.tsx                   # Root component
├── index.tsx                 # Entry point
└── index.html                # HTML template with Tailwind & Font scripts
```

## ⚙️ Setup & Installation

1.  **Clone the repository** (or download source files).

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Environment Configuration**:
    You need a Google Gemini API Key for the "Smart Fill" feature.
    Create a `.env` file in the root directory:
    ```env
    API_KEY=your_google_gemini_api_key_here
    ```

4.  **Run the application**:
    ```bash
    npm start
    ```

## 📖 Usage Guide

### Manual Entry
1.  Click on any field (Company Name, Address, Bill To, Item Description, etc.) to edit.
2.  Click **"Add Item"** to insert new rows.
3.  Adjust **Quantity** and **Rate**; totals are calculated automatically.

### AI Smart Fill
1.  Click the **"Smart Fill"** button in the top right.
2.  Enter a natural language prompt.
    *   *Example: "Make a quote for Rahul Enterprises, Mumbai. 50 units of Wireless Mouse at 450 rs and 10 Keyboards at 1200 rs."*
3.  Click **Generate**. The AI will parse the text and fill the form fields.

### PDF Export
1.  Review your quotation.
2.  Click **"Download PDF"**.
3.  The app will generate a clean `Quotation_[No].pdf` file, removing UI buttons (trash icons, add buttons) automatically.

## 📝 Notes
*   **Terms & Conditions**: The terms section supports multi-line text. Paste or type heavily formatted text, and it will appear exactly the same in the generated PDF.
*   **Printing**: The app is optimized for A4. The CSS `@media print` rules ensure background colors and layout integrity are maintained.
