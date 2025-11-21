// Background service worker for Citrus Chrome Extension
import { captureScreenshot, capturePageContent } from './utils/capture.js';
import { syncToCitrus } from './utils/api.js';
import { saveReceipt, getReceipts } from './utils/storage.js';
// Context menu IDs
const MENU_CAPTURE_PAGE = 'citrus-capture-page';
const MENU_CAPTURE_SCREENSHOT = 'citrus-capture-screenshot';
const MENU_CAPTURE_SELECTION = 'citrus-capture-selection';
// Initialize context menus on installation
chrome.runtime.onInstalled.addListener(() => {
    console.log('Citrus Receipt Capture extension installed');
    // Create context menu items
    chrome.contextMenus.create({
        id: MENU_CAPTURE_PAGE,
        title: 'Save Receipt to Citrus',
        contexts: ['page', 'link']
    });
    chrome.contextMenus.create({
        id: MENU_CAPTURE_SCREENSHOT,
        title: 'Capture Screenshot to Citrus',
        contexts: ['page']
    });
    chrome.contextMenus.create({
        id: MENU_CAPTURE_SELECTION,
        title: 'Save Selection to Citrus',
        contexts: ['selection']
    });
});
// Handle context menu clicks
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
    if (!tab?.id)
        return;
    try {
        switch (info.menuItemId) {
            case MENU_CAPTURE_PAGE:
                await handlePageCapture(tab.id, info);
                break;
            case MENU_CAPTURE_SCREENSHOT:
                await handleScreenshotCapture(tab.id);
                break;
            case MENU_CAPTURE_SELECTION:
                await handleSelectionCapture(tab.id, info);
                break;
        }
    }
    catch (error) {
        console.error('Error handling context menu click:', error);
        showNotification('Error', 'Failed to capture receipt. Please try again.');
    }
});
// Handle page capture
async function handlePageCapture(tabId, info) {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.url)
        return;
    const receipt = {
        id: generateId(),
        type: 'page',
        url: tab.url,
        title: tab.title || '',
        timestamp: Date.now(),
        content: await capturePageContent(tabId)
    };
    await saveReceipt(receipt);
    await syncToCitrus(receipt);
    showNotification('Success', 'Receipt saved to Citrus!');
}
// Handle screenshot capture
async function handleScreenshotCapture(tabId) {
    const screenshot = await captureScreenshot(tabId);
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const receipt = {
        id: generateId(),
        type: 'screenshot',
        url: tab?.url || '',
        title: tab?.title || '',
        timestamp: Date.now(),
        screenshot
    };
    await saveReceipt(receipt);
    await syncToCitrus(receipt);
    showNotification('Success', 'Screenshot saved to Citrus!');
}
// Handle selection capture
async function handleSelectionCapture(tabId, info) {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const receipt = {
        id: generateId(),
        type: 'selection',
        url: tab?.url || '',
        title: tab?.title || '',
        timestamp: Date.now(),
        content: info.selectionText || ''
    };
    await saveReceipt(receipt);
    await syncToCitrus(receipt);
    showNotification('Success', 'Selection saved to Citrus!');
}
// Message listener for communication with content scripts and popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    (async () => {
        try {
            switch (message.type) {
                case 'AMAZON_ORDER_FOUND':
                    await handleAmazonOrder(message.data);
                    sendResponse({ success: true });
                    break;
                case 'EMAIL_RECEIPT':
                    await handleEmailReceipt(message.data);
                    sendResponse({ success: true });
                    break;
                case 'GET_RECEIPTS':
                    const receipts = await getReceipts(message.query);
                    sendResponse({ success: true, data: receipts });
                    break;
                default:
                    sendResponse({ success: false, error: 'Unknown message type' });
            }
        }
        catch (error) {
            console.error('Error handling message:', error);
            sendResponse({ success: false, error: String(error) });
        }
    })();
    return true; // Keep message channel open for async response
});
// Handle Amazon order import
async function handleAmazonOrder(orderData) {
    const receipt = {
        id: generateId(),
        type: 'amazon',
        timestamp: Date.now(),
        ...orderData
    };
    await saveReceipt(receipt);
    await syncToCitrus(receipt);
    showNotification('Amazon Order Imported', 'Order saved to Citrus!');
}
// Handle email receipt
async function handleEmailReceipt(emailData) {
    const receipt = {
        id: generateId(),
        type: 'email',
        timestamp: Date.now(),
        ...emailData
    };
    await saveReceipt(receipt);
    await syncToCitrus(receipt);
    showNotification('Email Receipt Saved', 'Receipt forwarded to Citrus!');
}
// Utility functions
function generateId() {
    return `citrus_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}
function showNotification(title, message) {
    chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon48.png',
        title,
        message
    });
}
//# sourceMappingURL=background.js.map