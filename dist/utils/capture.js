// Capture utilities for screenshots and page content
export async function captureScreenshot(tabId) {
    try {
        // Capture visible tab as PNG data URL
        const dataUrl = await chrome.tabs.captureVisibleTab({
            format: 'png'
        });
        return dataUrl;
    }
    catch (error) {
        console.error('Error capturing screenshot:', error);
        throw new Error('Failed to capture screenshot');
    }
}
export async function capturePageContent(tabId) {
    try {
        // Execute script in content to extract receipt data
        const [result] = await chrome.scripting.executeScript({
            target: { tabId },
            func: extractReceiptData
        });
        return result.result;
    }
    catch (error) {
        console.error('Error capturing page content:', error);
        throw new Error('Failed to capture page content');
    }
}
// This function runs in the context of the webpage
function extractReceiptData() {
    const data = {
        url: window.location.href,
        title: document.title,
        timestamp: Date.now()
    };
    // Try to find receipt-like content
    const priceElements = document.querySelectorAll('[class*="price"], [class*="total"], [class*="amount"]');
    const prices = [];
    priceElements.forEach(el => {
        const text = el.textContent?.trim();
        if (text && /[\$£€]/.test(text)) {
            prices.push(text);
        }
    });
    if (prices.length > 0) {
        data.prices = prices;
    }
    // Extract merchant information
    const merchant = extractMerchant();
    if (merchant) {
        data.merchant = merchant;
    }
    // Get meta tags for additional info
    const description = document.querySelector('meta[name="description"]')?.getAttribute('content');
    if (description) {
        data.description = description;
    }
    // Capture main content
    const mainContent = document.querySelector('main, article, [role="main"]')?.textContent?.trim();
    if (mainContent) {
        data.content = mainContent.substring(0, 5000); // Limit to 5000 chars
    }
    return data;
}
function extractMerchant() {
    // Try common merchant indicators
    const hostname = window.location.hostname;
    // Check for common e-commerce platforms
    if (hostname.includes('amazon'))
        return 'Amazon';
    if (hostname.includes('ebay'))
        return 'eBay';
    if (hostname.includes('walmart'))
        return 'Walmart';
    if (hostname.includes('target'))
        return 'Target';
    if (hostname.includes('etsy'))
        return 'Etsy';
    // Try to extract from page title
    const title = document.title;
    const parts = title.split(/[-|]/);
    if (parts.length > 1) {
        return parts[parts.length - 1].trim();
    }
    // Fallback to hostname
    return hostname.replace(/^www\./, '').split('.')[0];
}
//# sourceMappingURL=capture.js.map