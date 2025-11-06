# Amazon Transaction Annotator

A browser extension that helps you track your Amazon purchases by automatically extracting and displaying the items from each transaction directly on your Amazon transactions page. Perfect for budgeting, expense tracking, and getting detailed breakdowns of what you actually bought.

## What it does

- **Adds detailed item information** to your Amazon transactions page
- **Shows exactly what you bought** in each order without clicking through
- **Displays quantities and prices** for better expense tracking
- **Works seamlessly** with Amazon's transaction history
- **Saves time** by eliminating the need to click into each order individually

## Features

- **Automatic Detection**: Finds all order links on your transactions page
- **Item Details**: Shows product names, quantities, and prices
- **Inline Display**: Information appears directly on the transactions page
- **One-Click Operation**: Simple button to extract all transaction details
- **Privacy Focused**: Works entirely in your browser after YOU login - no data sent to external servers
- **Clean Interface**: Nicely formatted display that integrates with Amazon's design

## Installation

### Chrome Installation

1. **Download the extension files**
   - Clone this repository or download the ZIP file
   - Extract to a folder on your computer

2. **Enable Developer Mode**
   - Open Chrome and go to `chrome://extensions/`
   - Toggle "Developer mode" ON (top-right corner)

3. **Load the extension**
   - Click "Load unpacked"
   - Select the folder containing the extension files
   - The extension will appear in your extensions list

4. **Verify installation**
   - You should see the Amazon Transaction Annotator in your extensions
   - The extension will automatically activate on Amazon pages

### Firefox Installation

1. **Download the extension files**
   - Clone this repository or download the ZIP file
   - Extract to a folder on your computer

2. **Temporary Installation (for testing)**
   - Open Firefox and go to `about:debugging`
   - Click "This Firefox" in the sidebar
   - Click "Load Temporary Add-on..."
   - Navigate to the extension folder and select `manifest.json`

3. **Permanent Installation (requires signing)**
   - For permanent installation, the extension needs to be signed by Mozilla
   - You can either:
     - Submit to Firefox Add-ons store, or
     - Use Firefox Developer Edition with `xpinstall.signatures.required` set to `false`

## How to Use

1. **Log into Amazon**
   - Make sure you're logged into your Amazon account

2. **Navigate to Your Transactions**
   - Go to [Amazon Payments & Transactions](https://www.amazon.com/cpe/yourpayments/transactions)
   - Or access it via: Your Account → Your Payments → Transactions

3. **Extract Transaction Details**
   - Look for the orange "Extract Amazon Order Items" button (bottom-right corner)
   - Click the button and wait while it processes your transactions
   - Item details will appear inline below each transaction

4. **View Your Results**
   - Each transaction will show expanded details including:
     - Individual item names
     - Quantities purchased
     - Item prices (when available)
     - Direct links to order details

## 🔧 Technical Details

### Permissions Required

- **scripting**: To inject the content script
- **activeTab**: To access the current Amazon tab
- **Host permissions**: Access to `amazon.com` and `smile.amazon.com`

### How It Works

1. **Content Script Injection**: Automatically runs on Amazon pages
2. **Order Link Detection**: Scans the page for transaction/order links
3. **Data Fetching**: Retrieves detailed order pages using your existing session
4. **HTML Parsing**: Extracts item information from order detail pages
5. **Inline Display**: Injects formatted item lists directly into the transactions page

### Browser Compatibility

- ✅ **Chrome**: Full support (Manifest V3)
- ✅ **Firefox**: Compatible (may require developer installation)
- ✅ **Edge**: Should work (Chromium-based)
- ❓ **Safari**: Not tested (would need conversion)


## Important Notes

- **Login Required**: You must be logged into Amazon for the extension to work
- **Rate Limiting**: The extension includes delays between requests to be respectful to Amazon's servers
- **Page Compatibility**: Designed for the transactions page - may not work on other Amazon pages
- **Session Dependent**: Uses your existing Amazon session - no separate authentication required

## Troubleshooting

**Button doesn't appear:**
- Make sure you're on the Amazon transactions page
- Check that the extension is enabled in your browser
- Try refreshing the page

**No items found:**
- Ensure you're logged into Amazon
- The transaction must have viewable order details
- Some older orders may not have accessible detail pages

**Items not showing:**
- Amazon occasionally changes their page structure
- Check the browser console for error messages
- Try the extension on different transactions

## Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly on both Chrome and Firefox
5. Submit a pull request

## 📄 License & Usage Terms

This extension is provided **exclusively for personal budgeting and expense tracking use by individual human users**. By using this extension, you agree to the following terms:

### Permitted Use:
- **Personal budgeting only**: Use by live human beings logged into their own Amazon accounts
- **Individual expense tracking**: Analyzing your own purchase history for financial planning
- **Educational purposes**: Learning about browser extension development

### Prohibited Use:
- **Commercial applications**: Integration into any commercial product or service
- **Automated systems**: Use in bots, scrapers, or any automated data collection
- **Third-party tools**: Incorporation into other software or web services
- **Bulk data extraction**: Large-scale or systematic data harvesting
- **Account sharing**: Using on accounts that don't belong to you
- **Resale or redistribution**: Selling access to this tool or its functionality

### Additional Requirements:
- Must be used while **personally logged into your own Amazon account**
- Must comply with **Amazon's Terms of Service** at all times
- Must respect **rate limits** and not overload Amazon's servers
- **No warranty provided** - use at your own risk


## Related Links

- [Amazon Transactions Page](https://www.amazon.com/cpe/yourpayments/transactions)
- [Chrome Extension Developer Guide](https://developer.chrome.com/docs/extensions/)
- [Firefox Add-on Developer Hub](https://extensionworkshop.com/)

---

**Disclaimer**: This extension is not affiliated with Amazon. Use responsibly and in accordance with Amazon's terms of service.