// Popup UI logic
import { getReceipts, getSettings, saveSettings, getAnalytics } from './utils/storage.js';
import { syncAllPending, testConnection } from './utils/api.js';
// Tab switching
document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
        const tabName = tab.getAttribute('data-tab');
        switchTab(tabName);
    });
});
function switchTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelector(`[data-tab="${tabName}"]`)?.classList.add('active');
    // Update tab content
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    document.getElementById(`${tabName}-tab`)?.classList.add('active');
    // Load tab content
    switch (tabName) {
        case 'search':
            loadSearchTab();
            break;
        case 'analytics':
            loadAnalyticsTab();
            break;
        case 'settings':
            loadSettingsTab();
            break;
    }
}
// Search tab
async function loadSearchTab() {
    const searchInput = document.getElementById('search-input');
    const receiptList = document.getElementById('receipt-list');
    searchInput.addEventListener('input', debounce(async () => {
        const query = searchInput.value;
        await displayReceipts(query);
    }, 300));
    await displayReceipts();
}
async function displayReceipts(query) {
    const receiptList = document.getElementById('receipt-list');
    const receipts = await getReceipts(query);
    if (receipts.length === 0) {
        receiptList.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📭</div>
        <div>No receipts found</div>
      </div>
    `;
        return;
    }
    receiptList.innerHTML = receipts.map(receipt => `
    <div class="receipt-item" data-id="${receipt.id}">
      <div class="receipt-title">${escapeHtml(receipt.title || 'Untitled')}</div>
      <div class="receipt-meta">
        <span class="receipt-type ${receipt.type}">${receipt.type}</span>
        <span>${formatDate(receipt.timestamp)}</span>
        <span class="sync-status ${receipt.synced ? 'synced' : 'pending'}"></span>
      </div>
    </div>
  `).join('');
    // Add click handlers
    document.querySelectorAll('.receipt-item').forEach(item => {
        item.addEventListener('click', () => {
            const id = item.getAttribute('data-id');
            if (id)
                viewReceipt(id);
        });
    });
}
function viewReceipt(id) {
    // Open receipt in new tab or show details
    // For now, just log it
    console.log('View receipt:', id);
}
// Analytics tab
async function loadAnalyticsTab() {
    const analytics = await getAnalytics();
    document.getElementById('total-receipts').textContent = analytics.total || '0';
    document.getElementById('recent-receipts').textContent = analytics.recent || '0';
    document.getElementById('synced-receipts').textContent = analytics.synced || '0';
    document.getElementById('pending-receipts').textContent = analytics.pending || '0';
    // Show breakdown by type
    const detailsEl = document.getElementById('analytics-details');
    if (analytics.byType && Object.keys(analytics.byType).length > 0) {
        const byTypeHtml = Object.entries(analytics.byType)
            .map(([type, count]) => `
        <div class="stat-card" style="margin-bottom: 10px;">
          <div class="stat-value">${count}</div>
          <div class="stat-label">${type}</div>
        </div>
      `)
            .join('');
        detailsEl.innerHTML = `
      <div style="margin-top: 20px;">
        <h3 style="margin-bottom: 10px; font-size: 14px; color: #333;">By Type</h3>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          ${byTypeHtml}
        </div>
      </div>
    `;
    }
    // Sync all button
    document.getElementById('sync-all-btn').addEventListener('click', async () => {
        const btn = document.getElementById('sync-all-btn');
        btn.textContent = 'Syncing...';
        btn.disabled = true;
        try {
            await syncAllPending();
            btn.textContent = '✓ Synced!';
            setTimeout(() => {
                btn.textContent = 'Sync All';
                btn.disabled = false;
                loadAnalyticsTab(); // Reload analytics
            }, 2000);
        }
        catch (error) {
            console.error('Sync error:', error);
            btn.textContent = '✗ Error';
            setTimeout(() => {
                btn.textContent = 'Sync All';
                btn.disabled = false;
            }, 2000);
        }
    });
}
// Settings tab
async function loadSettingsTab() {
    const settings = await getSettings();
    document.getElementById('api-endpoint').value = settings.apiEndpoint || '';
    document.getElementById('api-key').value = settings.apiKey || '';
    document.getElementById('auto-sync').checked = settings.autoSync !== false;
    document.getElementById('notifications').checked = settings.notifications !== false;
    // Save settings button
    document.getElementById('save-settings-btn').addEventListener('click', async () => {
        const btn = document.getElementById('save-settings-btn');
        const newSettings = {
            apiEndpoint: document.getElementById('api-endpoint').value,
            apiKey: document.getElementById('api-key').value,
            autoSync: document.getElementById('auto-sync').checked,
            notifications: document.getElementById('notifications').checked
        };
        btn.textContent = 'Saving...';
        btn.disabled = true;
        try {
            await saveSettings(newSettings);
            btn.textContent = '✓ Saved!';
            setTimeout(() => {
                btn.textContent = 'Save Settings';
                btn.disabled = false;
            }, 2000);
        }
        catch (error) {
            console.error('Save error:', error);
            btn.textContent = '✗ Error';
            setTimeout(() => {
                btn.textContent = 'Save Settings';
                btn.disabled = false;
            }, 2000);
        }
    });
    // Test connection button
    document.getElementById('test-connection-btn').addEventListener('click', async () => {
        const btn = document.getElementById('test-connection-btn');
        btn.textContent = 'Testing...';
        btn.disabled = true;
        try {
            const success = await testConnection();
            btn.textContent = success ? '✓ Connected!' : '✗ Failed';
            setTimeout(() => {
                btn.textContent = 'Test';
                btn.disabled = false;
            }, 2000);
        }
        catch (error) {
            console.error('Test error:', error);
            btn.textContent = '✗ Error';
            setTimeout(() => {
                btn.textContent = 'Test';
                btn.disabled = false;
            }, 2000);
        }
    });
}
// Utility functions
function debounce(func, wait) {
    let timeout = null;
    return (...args) => {
        if (timeout)
            clearTimeout(timeout);
        timeout = setTimeout(() => func(...args), wait);
    };
}
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
function formatDate(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    if (days > 0)
        return `${days}d ago`;
    if (hours > 0)
        return `${hours}h ago`;
    if (minutes > 0)
        return `${minutes}m ago`;
    return 'just now';
}
// Initialize
loadSearchTab();
//# sourceMappingURL=popup.js.map