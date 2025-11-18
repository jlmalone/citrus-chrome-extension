// Background service worker for Citrus Chrome Extension
import { Storage } from '../utils/storage';
import { CitrusAPI } from '../utils/citrus-api';
// Context menu IDs
const MENU_CAPTURE_PAGE = 'citrus_capture_page';
const MENU_CAPTURE_SELECTION = 'citrus_capture_selection';
const MENU_CAPTURE_SCREENSHOT = 'citrus_capture_screenshot';
const MENU_CAPTURE_LINK = 'citrus_capture_link';
// Initialize context menus
chrome.runtime.onInstalled.addListener(() => {
    // Create context menu items
    chrome.contextMenus.create({
        id: MENU_CAPTURE_PAGE,
        title: '🍊 Capture receipt from this page',
        contexts: ['page']
    });
    chrome.contextMenus.create({
        id: MENU_CAPTURE_SELECTION,
        title: '🍊 Capture selected text as receipt',
        contexts: ['selection']
    });
    chrome.contextMenus.create({
        id: MENU_CAPTURE_SCREENSHOT,
        title: '🍊 Capture screenshot as receipt',
        contexts: ['page']
    });
    chrome.contextMenus.create({
        id: MENU_CAPTURE_LINK,
        title: '🍊 Capture link as receipt',
        contexts: ['link']
    });
    console.log('Citrus extension installed');
});
// Handle context menu clicks
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
    if (!tab?.id)
        return;
    switch (info.menuItemId) {
        case MENU_CAPTURE_PAGE:
            await capturePageReceipt(tab);
            break;
        case MENU_CAPTURE_SELECTION:
            await captureSelectionReceipt(info, tab);
            break;
        case MENU_CAPTURE_SCREENSHOT:
            await captureScreenshot(tab);
            break;
        case MENU_CAPTURE_LINK:
            await captureLinkReceipt(info, tab);
            break;
    }
});
// Capture current page as receipt
async function capturePageReceipt(tab) {
    const receipt = {
        id: Storage.generateId(),
        title: tab.title || 'Untitled Page',
        url: tab.url,
        source: 'webpage',
        date: new Date(),
        synced: false
    };
    await Storage.addReceipt(receipt);
    await CitrusAPI.syncReceipt(receipt);
    // Show notification
    chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon48.png',
        title: 'Receipt Captured',
        message: `Saved: ${receipt.title}`
    });
}
// Capture selected text as receipt
async function captureSelectionReceipt(info, tab) {
    const receipt = {
        id: Storage.generateId(),
        title: info.selectionText?.substring(0, 100) || 'Selected Text',
        url: tab.url,
        source: 'webpage',
        date: new Date(),
        metadata: {
            selectedText: info.selectionText
        },
        synced: false
    };
    await Storage.addReceipt(receipt);
    await CitrusAPI.syncReceipt(receipt);
    chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon48.png',
        title: 'Receipt Captured',
        message: `Saved selection from ${tab.title}`
    });
}
// Capture screenshot as receipt
async function captureScreenshot(tab) {
    try {
        const dataUrl = await chrome.tabs.captureVisibleTab({ format: 'png' });
        const receipt = {
            id: Storage.generateId(),
            title: `Screenshot - ${tab.title}`,
            url: tab.url,
            source: 'screenshot',
            date: new Date(),
            imageData: dataUrl,
            synced: false
        };
        await Storage.addReceipt(receipt);
        await CitrusAPI.syncReceipt(receipt);
        chrome.notifications.create({
            type: 'basic',
            iconUrl: 'icons/icon48.png',
            title: 'Screenshot Captured',
            message: `Saved screenshot from ${tab.title}`
        });
    }
    catch (error) {
        console.error('Error capturing screenshot:', error);
        chrome.notifications.create({
            type: 'basic',
            iconUrl: 'icons/icon48.png',
            title: 'Screenshot Failed',
            message: 'Could not capture screenshot'
        });
    }
}
// Capture link as receipt
async function captureLinkReceipt(info, tab) {
    const receipt = {
        id: Storage.generateId(),
        title: info.linkUrl || 'Link',
        url: info.linkUrl,
        source: 'webpage',
        date: new Date(),
        metadata: {
            sourceUrl: tab.url,
            sourceTitle: tab.title
        },
        synced: false
    };
    await Storage.addReceipt(receipt);
    await CitrusAPI.syncReceipt(receipt);
    chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon48.png',
        title: 'Link Captured',
        message: 'Receipt link saved'
    });
}
// Handle messages from content scripts and popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'CAPTURE_RECEIPT') {
        handleCaptureReceipt(message.data).then(sendResponse);
        return true; // Keep channel open for async response
    }
    if (message.type === 'SYNC_ALL') {
        CitrusAPI.syncAll().then(sendResponse);
        return true;
    }
    if (message.type === 'IMPORT_AMAZON_ORDERS') {
        handleAmazonImport(message.data).then(sendResponse);
        return true;
    }
});
async function handleCaptureReceipt(data) {
    const receipt = {
        id: Storage.generateId(),
        title: data.title || 'Receipt',
        amount: data.amount,
        currency: data.currency,
        url: data.url,
        source: data.source || 'webpage',
        date: new Date(),
        merchant: data.merchant,
        category: data.category,
        metadata: data.metadata,
        synced: false
    };
    await Storage.addReceipt(receipt);
    await CitrusAPI.syncReceipt(receipt);
    return { success: true };
}
async function handleAmazonImport(orders) {
    let count = 0;
    for (const order of orders) {
        const receipt = {
            id: Storage.generateId(),
            title: `Amazon Order ${order.orderId}`,
            amount: order.total,
            currency: 'USD',
            source: 'amazon',
            date: new Date(order.date),
            merchant: 'Amazon',
            metadata: {
                orderId: order.orderId,
                items: order.items
            },
            synced: false
        };
        await Storage.addReceipt(receipt);
        await CitrusAPI.syncReceipt(receipt);
        count++;
    }
    return { count };
}
// Auto-sync every 5 minutes
setInterval(async () => {
    const status = await Storage.getSyncStatus();
    if (!status.syncInProgress && status.pendingCount > 0) {
        await CitrusAPI.syncAll();
    }
}, 5 * 60 * 1000);
console.log('Citrus background service worker loaded');
