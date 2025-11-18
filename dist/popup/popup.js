// Popup UI logic for Citrus Chrome Extension
import { Storage } from '../utils/storage';
import { CitrusAPI } from '../utils/citrus-api';
// Tab management
const tabs = document.querySelectorAll('.tab');
const tabContents = document.querySelectorAll('.tab-content');
tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const targetTab = tab.getAttribute('data-tab');
        tabs.forEach(t => t.classList.remove('active'));
        tabContents.forEach(tc => tc.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById(`${targetTab}-tab`)?.classList.add('active');
        if (targetTab === 'analytics') {
            loadAnalytics();
        }
    });
});
// Search functionality
const searchInput = document.getElementById('searchInput');
let allReceipts = [];
searchInput?.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    filterReceipts(query);
});
function filterReceipts(query) {
    const filtered = allReceipts.filter(receipt => receipt.title.toLowerCase().includes(query) ||
        receipt.merchant?.toLowerCase().includes(query) ||
        receipt.url?.toLowerCase().includes(query));
    displayReceipts(filtered);
}
// Load and display receipts
async function loadReceipts() {
    allReceipts = await Storage.getReceipts();
    displayReceipts(allReceipts);
    updateSyncStatus();
}
function displayReceipts(receipts) {
    const receiptsList = document.getElementById('receiptsList');
    if (!receiptsList)
        return;
    if (receipts.length === 0) {
        receiptsList.innerHTML = '<p class="empty-state">No receipts found</p>';
        return;
    }
    receiptsList.innerHTML = receipts.map(receipt => `
    <div class="receipt-card" data-id="${receipt.id}">
      <div class="receipt-header">
        <div class="receipt-title">${escapeHtml(receipt.title)}</div>
        ${receipt.amount ? `<div class="receipt-amount">$${receipt.amount.toFixed(2)}</div>` : ''}
      </div>
      <div class="receipt-meta">
        <span class="receipt-source ${receipt.source}">${receipt.source}</span>
        <span class="receipt-date">${formatDate(receipt.date)}</span>
        ${receipt.merchant ? `<span>📍 ${escapeHtml(receipt.merchant)}</span>` : ''}
        ${receipt.synced ? '<span>✅ Synced</span>' : '<span>⏳ Pending</span>'}
      </div>
    </div>
  `).join('');
    // Add click handlers
    receiptsList.querySelectorAll('.receipt-card').forEach(card => {
        card.addEventListener('click', () => {
            const receiptId = card.getAttribute('data-id');
            const receipt = receipts.find(r => r.id === receiptId);
            if (receipt) {
                showReceiptDetails(receipt);
            }
        });
    });
}
function showReceiptDetails(receipt) {
    const details = `
Receipt: ${receipt.title}
Amount: ${receipt.amount ? '$' + receipt.amount.toFixed(2) : 'N/A'}
Date: ${formatDate(receipt.date)}
Source: ${receipt.source}
${receipt.merchant ? 'Merchant: ' + receipt.merchant : ''}
${receipt.url ? 'URL: ' + receipt.url : ''}
${receipt.synced ? 'Status: Synced ✅' : 'Status: Pending sync ⏳'}
  `.trim();
    alert(details);
}
// Quick actions
document.getElementById('capturePageBtn')?.addEventListener('click', async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab.id) {
        chrome.tabs.sendMessage(tab.id, { type: 'GET_PAGE_INFO' }, async (response) => {
            if (response) {
                await chrome.runtime.sendMessage({
                    type: 'CAPTURE_RECEIPT',
                    data: {
                        title: response.title,
                        url: response.url,
                        source: 'webpage'
                    }
                });
                await loadReceipts();
            }
        });
    }
});
document.getElementById('captureScreenBtn')?.addEventListener('click', async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab.id) {
        const dataUrl = await chrome.tabs.captureVisibleTab({ format: 'png' });
        await chrome.runtime.sendMessage({
            type: 'CAPTURE_RECEIPT',
            data: {
                title: `Screenshot - ${tab.title}`,
                url: tab.url,
                source: 'screenshot',
                imageData: dataUrl
            }
        });
        await loadReceipts();
    }
});
// Analytics
async function loadAnalytics() {
    const analytics = await Storage.getAnalytics();
    // Update stats
    const totalReceiptsEl = document.getElementById('totalReceipts');
    const totalAmountEl = document.getElementById('totalAmount');
    if (totalReceiptsEl)
        totalReceiptsEl.textContent = analytics.totalReceipts.toString();
    if (totalAmountEl)
        totalAmountEl.textContent = `$${analytics.totalAmount.toFixed(2)}`;
    // Update chart
    const chartEl = document.getElementById('sourceChart');
    if (chartEl) {
        const maxCount = Math.max(...Object.values(analytics.receiptsBySource));
        chartEl.innerHTML = Object.entries(analytics.receiptsBySource)
            .map(([source, count]) => {
            const width = maxCount > 0 ? (count / maxCount) * 100 : 0;
            return `
          <div class="chart-bar">
            <div class="chart-label">${source}</div>
            <div class="chart-fill" style="width: ${width}%">${count}</div>
          </div>
        `;
        })
            .join('');
    }
    // Update recent receipts
    const recentEl = document.getElementById('recentReceipts');
    if (recentEl) {
        recentEl.innerHTML = analytics.recentReceipts.length > 0
            ? analytics.recentReceipts.map(receipt => `
          <div class="receipt-card" style="margin-bottom: 8px;">
            <div class="receipt-header">
              <div class="receipt-title">${escapeHtml(receipt.title)}</div>
              ${receipt.amount ? `<div class="receipt-amount">$${receipt.amount.toFixed(2)}</div>` : ''}
            </div>
          </div>
        `).join('')
            : '<p class="empty-state">No recent receipts</p>';
    }
}
// Settings
async function loadSettings() {
    const config = await Storage.getConfig();
    const apiKeyInput = document.getElementById('apiKey');
    const apiEndpointInput = document.getElementById('apiEndpoint');
    if (apiKeyInput)
        apiKeyInput.value = config.apiKey || '';
    if (apiEndpointInput)
        apiEndpointInput.value = config.endpoint;
    // Update last sync time
    const syncStatus = await Storage.getSyncStatus();
    const lastSyncEl = document.getElementById('lastSync');
    if (lastSyncEl && syncStatus.lastSyncTime) {
        lastSyncEl.textContent = `Last synced: ${formatDate(new Date(syncStatus.lastSyncTime))}`;
    }
}
document.getElementById('saveSettingsBtn')?.addEventListener('click', async () => {
    const apiKeyInput = document.getElementById('apiKey');
    const apiEndpointInput = document.getElementById('apiEndpoint');
    const config = {
        apiKey: apiKeyInput.value,
        endpoint: apiEndpointInput.value || 'https://api.citrus.app/v1'
    };
    await Storage.setConfig(config);
    alert('Settings saved!');
});
document.getElementById('testConnectionBtn')?.addEventListener('click', async () => {
    const button = document.getElementById('testConnectionBtn');
    button.disabled = true;
    button.textContent = '⏳ Testing...';
    const connected = await CitrusAPI.testConnection();
    button.disabled = false;
    button.textContent = '🔌 Test Connection';
    if (connected) {
        alert('✅ Connection successful!');
    }
    else {
        alert('❌ Connection failed. Check your API key and endpoint.');
    }
});
document.getElementById('syncNowBtn')?.addEventListener('click', async () => {
    const button = document.getElementById('syncNowBtn');
    button.disabled = true;
    button.textContent = '⏳ Syncing...';
    const result = await chrome.runtime.sendMessage({ type: 'SYNC_ALL' });
    button.disabled = false;
    button.textContent = '🔄 Sync Now';
    if (result) {
        alert(`Sync complete!\n✅ Success: ${result.success}\n❌ Failed: ${result.failed}`);
        await loadReceipts();
        await loadSettings();
    }
});
document.getElementById('copyEmailBtn')?.addEventListener('click', () => {
    const email = 'receipts@citrus.app';
    navigator.clipboard.writeText(email);
    alert(`Copied ${email} to clipboard!`);
});
document.getElementById('clearDataBtn')?.addEventListener('click', async () => {
    if (confirm('Are you sure you want to clear all data? This cannot be undone!')) {
        await chrome.storage.local.clear();
        await loadReceipts();
        alert('All data cleared!');
    }
});
// Sync status
async function updateSyncStatus() {
    const status = await Storage.getSyncStatus();
    const badge = document.getElementById('syncBadge');
    if (!badge)
        return;
    if (status.syncInProgress) {
        badge.textContent = '🔄 Syncing';
        badge.className = 'syncing';
    }
    else if (status.pendingCount > 0) {
        badge.textContent = `${status.pendingCount} pending`;
        badge.className = '';
    }
    else {
        badge.textContent = '✅ Synced';
        badge.className = '';
    }
}
// Utility functions
function formatDate(date) {
    const d = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffMins < 1)
        return 'Just now';
    if (diffMins < 60)
        return `${diffMins}m ago`;
    if (diffHours < 24)
        return `${diffHours}h ago`;
    if (diffDays < 7)
        return `${diffDays}d ago`;
    return d.toLocaleDateString();
}
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
// Initialize
loadReceipts();
loadSettings();
setInterval(updateSyncStatus, 5000);
