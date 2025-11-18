// Content script for webpage interactions and Amazon order detection
// Detect if we're on Amazon order page
function isAmazonOrderPage() {
    return window.location.hostname.includes('amazon.') &&
        (window.location.pathname.includes('/order') ||
            window.location.pathname.includes('/gp/your-account/order-history'));
}
// Extract Amazon orders from the page
function extractAmazonOrders() {
    const orders = [];
    // Try to find order elements
    const orderElements = document.querySelectorAll('[data-order-id], .order, .a-box-group');
    orderElements.forEach(element => {
        try {
            const orderIdElement = element.querySelector('[data-order-id]');
            const orderId = orderIdElement?.getAttribute('data-order-id') ||
                extractOrderIdFromText(element.textContent || '');
            if (!orderId)
                return;
            // Extract date
            const dateText = element.querySelector('.order-date, .a-color-secondary')?.textContent || '';
            const date = extractDate(dateText) || new Date();
            // Extract total
            const totalText = element.querySelector('.grand-total, .order-total, .a-color-price')?.textContent || '';
            const total = extractPrice(totalText);
            // Extract items
            const items = extractItems(element);
            if (orderId) {
                orders.push({
                    orderId,
                    date,
                    total,
                    items
                });
            }
        }
        catch (error) {
            console.error('Error extracting order:', error);
        }
    });
    return orders;
}
function extractOrderIdFromText(text) {
    const match = text.match(/Order[#\s]*(\d{3}-\d{7}-\d{7})/i);
    return match ? match[1] : null;
}
function extractDate(text) {
    // Try to parse common date formats
    const dateMatch = text.match(/(\w+\s+\d{1,2},?\s+\d{4})/);
    if (dateMatch) {
        return new Date(dateMatch[1]);
    }
    return null;
}
function extractPrice(text) {
    const match = text.match(/\$?([\d,]+\.?\d*)/);
    if (match) {
        return parseFloat(match[1].replace(/,/g, ''));
    }
    return 0;
}
function extractItems(orderElement) {
    const items = [];
    const itemElements = orderElement.querySelectorAll('.a-fixed-left-grid, .shipment-item');
    itemElements.forEach(itemEl => {
        const name = itemEl.querySelector('.product-title, .a-link-normal')?.textContent?.trim() || 'Unknown Item';
        const priceText = itemEl.querySelector('.a-color-price')?.textContent || '';
        const price = extractPrice(priceText);
        items.push({
            name,
            price,
            quantity: 1
        });
    });
    return items;
}
// Listen for Amazon import trigger
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'EXTRACT_AMAZON_ORDERS') {
        if (isAmazonOrderPage()) {
            const orders = extractAmazonOrders();
            sendResponse({ orders, found: orders.length > 0 });
        }
        else {
            sendResponse({ orders: [], found: false, error: 'Not on Amazon order page' });
        }
        return true;
    }
    if (message.type === 'GET_PAGE_INFO') {
        sendResponse({
            title: document.title,
            url: window.location.href,
            selectedText: window.getSelection()?.toString() || ''
        });
        return true;
    }
});
// Auto-detect Amazon orders and show import button
if (isAmazonOrderPage()) {
    // Create floating button for Amazon import
    const button = document.createElement('button');
    button.id = 'citrus-import-button';
    button.innerHTML = '🍊 Import Orders to Citrus';
    button.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    z-index: 10000;
    padding: 12px 20px;
    background: #ff8c00;
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 14px;
    font-weight: bold;
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    transition: all 0.3s ease;
  `;
    button.addEventListener('mouseenter', () => {
        button.style.transform = 'scale(1.05)';
        button.style.boxShadow = '0 6px 16px rgba(0,0,0,0.4)';
    });
    button.addEventListener('mouseleave', () => {
        button.style.transform = 'scale(1)';
        button.style.boxShadow = '0 4px 12px rgba(0,0,0,0.3)';
    });
    button.addEventListener('click', async () => {
        button.disabled = true;
        button.innerHTML = '⏳ Importing...';
        const orders = extractAmazonOrders();
        if (orders.length > 0) {
            chrome.runtime.sendMessage({
                type: 'IMPORT_AMAZON_ORDERS',
                data: orders
            }, (response) => {
                if (response?.count) {
                    button.innerHTML = `✅ Imported ${response.count} orders!`;
                    setTimeout(() => {
                        button.style.display = 'none';
                    }, 2000);
                }
                else {
                    button.innerHTML = '❌ Import failed';
                    button.disabled = false;
                }
            });
        }
        else {
            button.innerHTML = '❌ No orders found';
            button.disabled = false;
        }
    });
    document.body.appendChild(button);
}
console.log('Citrus content script loaded');
export {};
