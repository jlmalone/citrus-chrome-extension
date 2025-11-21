"use strict";
// Amazon order import content script
console.log('Citrus Amazon content script loaded');
// Wait for page to be ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
}
else {
    init();
}
function init() {
    // Add import button to order pages
    if (isOrderPage()) {
        addImportButton();
    }
    // Auto-detect if on orders list page
    if (isOrdersListPage()) {
        addBulkImportButton();
    }
}
function isOrderPage() {
    return window.location.pathname.includes('/gp/your-account/order-details') ||
        window.location.pathname.includes('/order-details');
}
function isOrdersListPage() {
    return window.location.pathname.includes('/gp/your-account/order-history') ||
        window.location.pathname.includes('/order-history');
}
function addImportButton() {
    // Find order details container
    const orderContainer = document.querySelector('.order-info, .od-order-header');
    if (!orderContainer)
        return;
    // Check if button already exists
    if (document.querySelector('.citrus-import-btn'))
        return;
    const button = document.createElement('button');
    button.className = 'citrus-import-btn';
    button.textContent = '🍊 Save to Citrus';
    button.style.cssText = `
    background: linear-gradient(135deg, #FF6B35 0%, #FF8E53 100%);
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 8px;
    cursor: pointer;
    font-weight: bold;
    margin: 10px 0;
    box-shadow: 0 2px 8px rgba(255, 107, 53, 0.3);
    transition: transform 0.2s, box-shadow 0.2s;
  `;
    button.addEventListener('mouseenter', () => {
        button.style.transform = 'translateY(-2px)';
        button.style.boxShadow = '0 4px 12px rgba(255, 107, 53, 0.4)';
    });
    button.addEventListener('mouseleave', () => {
        button.style.transform = 'translateY(0)';
        button.style.boxShadow = '0 2px 8px rgba(255, 107, 53, 0.3)';
    });
    button.addEventListener('click', async () => {
        button.textContent = '⏳ Importing...';
        button.disabled = true;
        try {
            const orderData = extractOrderData();
            await chrome.runtime.sendMessage({
                type: 'AMAZON_ORDER_FOUND',
                data: orderData
            });
            button.textContent = '✅ Saved!';
            setTimeout(() => {
                button.textContent = '🍊 Save to Citrus';
                button.disabled = false;
            }, 2000);
        }
        catch (error) {
            console.error('Error importing order:', error);
            button.textContent = '❌ Error';
            setTimeout(() => {
                button.textContent = '🍊 Save to Citrus';
                button.disabled = false;
            }, 2000);
        }
    });
    orderContainer.insertBefore(button, orderContainer.firstChild);
}
function addBulkImportButton() {
    const header = document.querySelector('.order-history-header, h1');
    if (!header || document.querySelector('.citrus-bulk-import-btn'))
        return;
    const button = document.createElement('button');
    button.className = 'citrus-bulk-import-btn';
    button.textContent = '🍊 Import All to Citrus';
    button.style.cssText = `
    background: linear-gradient(135deg, #FF6B35 0%, #FF8E53 100%);
    color: white;
    border: none;
    padding: 12px 24px;
    border-radius: 8px;
    cursor: pointer;
    font-weight: bold;
    margin: 10px 0;
    box-shadow: 0 2px 8px rgba(255, 107, 53, 0.3);
  `;
    button.addEventListener('click', async () => {
        const orders = document.querySelectorAll('.order');
        button.textContent = `⏳ Importing ${orders.length} orders...`;
        button.disabled = true;
        // Note: Bulk import would require visiting each order page
        // For now, show a message
        alert('Bulk import: Please visit individual order pages and click "Save to Citrus"');
        button.textContent = '🍊 Import All to Citrus';
        button.disabled = false;
    });
    header.appendChild(button);
}
function extractOrderData() {
    const data = {
        source: 'amazon',
        url: window.location.href,
        timestamp: Date.now()
    };
    // Extract order number
    const orderNumber = document.querySelector('.order-info-value, .od-order-number')?.textContent?.trim();
    if (orderNumber) {
        data.orderNumber = orderNumber.replace(/[^0-9-]/g, '');
    }
    // Extract order date
    const orderDate = document.querySelector('.order-date-value, .od-order-date')?.textContent?.trim();
    if (orderDate) {
        data.orderDate = orderDate;
    }
    // Extract total
    const total = document.querySelector('.grand-total-price, .od-grand-total')?.textContent?.trim();
    if (total) {
        data.total = total;
    }
    // Extract items
    const items = [];
    const itemElements = document.querySelectorAll('.item-row, .shipment-item');
    itemElements.forEach(itemEl => {
        const item = {};
        const name = itemEl.querySelector('.product-name, .yohtmlc-product-title')?.textContent?.trim();
        if (name)
            item.name = name;
        const price = itemEl.querySelector('.item-price, .yohtmlc-item-price')?.textContent?.trim();
        if (price)
            item.price = price;
        const quantity = itemEl.querySelector('.item-quantity, .quantity')?.textContent?.trim();
        if (quantity)
            item.quantity = quantity;
        if (Object.keys(item).length > 0) {
            items.push(item);
        }
    });
    if (items.length > 0) {
        data.items = items;
    }
    // Extract seller
    const seller = document.querySelector('.seller-name, .od-seller-name')?.textContent?.trim();
    if (seller) {
        data.seller = seller;
    }
    return data;
}
//# sourceMappingURL=content-amazon.js.map