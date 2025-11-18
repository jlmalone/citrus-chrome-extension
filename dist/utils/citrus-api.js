// Citrus API client for syncing receipts
import { Storage } from './storage';
export class CitrusAPI {
    static async getConfig() {
        return await Storage.getConfig();
    }
    static async syncReceipt(receipt) {
        try {
            const config = await this.getConfig();
            if (!config.apiKey) {
                console.warn('Citrus API key not configured');
                return false;
            }
            const response = await fetch(`${config.endpoint}/receipts`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${config.apiKey}`
                },
                body: JSON.stringify({
                    id: receipt.id,
                    title: receipt.title,
                    amount: receipt.amount,
                    currency: receipt.currency || 'USD',
                    date: receipt.date,
                    source: receipt.source,
                    url: receipt.url,
                    merchant: receipt.merchant,
                    category: receipt.category,
                    metadata: receipt.metadata,
                    imageData: receipt.imageData
                })
            });
            if (response.ok) {
                await Storage.updateReceipt(receipt.id, { synced: true });
                return true;
            }
            else {
                console.error('Failed to sync receipt:', response.statusText);
                return false;
            }
        }
        catch (error) {
            console.error('Error syncing receipt:', error);
            return false;
        }
    }
    static async syncAll() {
        const receipts = await Storage.getReceipts();
        const unsyncedReceipts = receipts.filter(r => !r.synced);
        let success = 0;
        let failed = 0;
        await Storage.setSyncStatus({
            pendingCount: unsyncedReceipts.length,
            syncInProgress: true
        });
        for (const receipt of unsyncedReceipts) {
            const synced = await this.syncReceipt(receipt);
            if (synced) {
                success++;
            }
            else {
                failed++;
            }
        }
        await Storage.setSyncStatus({
            lastSyncTime: Date.now(),
            pendingCount: failed,
            syncInProgress: false
        });
        return { success, failed };
    }
    static async testConnection() {
        try {
            const config = await this.getConfig();
            if (!config.apiKey) {
                return false;
            }
            const response = await fetch(`${config.endpoint}/health`, {
                headers: {
                    'Authorization': `Bearer ${config.apiKey}`
                }
            });
            return response.ok;
        }
        catch (error) {
            console.error('Error testing connection:', error);
            return false;
        }
    }
}
