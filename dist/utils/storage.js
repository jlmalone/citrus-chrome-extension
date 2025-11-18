// Storage utilities for managing receipts and settings
export class Storage {
    static async getReceipts() {
        const result = await chrome.storage.local.get(this.RECEIPTS_KEY);
        return result[this.RECEIPTS_KEY] || [];
    }
    static async addReceipt(receipt) {
        const receipts = await this.getReceipts();
        receipts.unshift(receipt);
        await chrome.storage.local.set({ [this.RECEIPTS_KEY]: receipts });
    }
    static async updateReceipt(receiptId, updates) {
        const receipts = await this.getReceipts();
        const index = receipts.findIndex(r => r.id === receiptId);
        if (index !== -1) {
            receipts[index] = { ...receipts[index], ...updates };
            await chrome.storage.local.set({ [this.RECEIPTS_KEY]: receipts });
        }
    }
    static async deleteReceipt(receiptId) {
        const receipts = await this.getReceipts();
        const filtered = receipts.filter(r => r.id !== receiptId);
        await chrome.storage.local.set({ [this.RECEIPTS_KEY]: filtered });
    }
    static async getConfig() {
        const result = await chrome.storage.local.get(this.CONFIG_KEY);
        return result[this.CONFIG_KEY] || {
            endpoint: 'https://api.citrus.app/v1'
        };
    }
    static async setConfig(config) {
        await chrome.storage.local.set({ [this.CONFIG_KEY]: config });
    }
    static async getSyncStatus() {
        const result = await chrome.storage.local.get(this.SYNC_STATUS_KEY);
        return result[this.SYNC_STATUS_KEY] || {
            pendingCount: 0,
            syncInProgress: false
        };
    }
    static async setSyncStatus(status) {
        await chrome.storage.local.set({ [this.SYNC_STATUS_KEY]: status });
    }
    static async getAnalytics() {
        const receipts = await this.getReceipts();
        const receiptsBySource = {};
        let totalAmount = 0;
        receipts.forEach(receipt => {
            receiptsBySource[receipt.source] = (receiptsBySource[receipt.source] || 0) + 1;
            if (receipt.amount) {
                totalAmount += receipt.amount;
            }
        });
        return {
            totalReceipts: receipts.length,
            receiptsBySource,
            totalAmount,
            recentReceipts: receipts.slice(0, 10)
        };
    }
    static generateId() {
        return `receipt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
}
Storage.RECEIPTS_KEY = 'citrus_receipts';
Storage.CONFIG_KEY = 'citrus_config';
Storage.SYNC_STATUS_KEY = 'citrus_sync_status';
