// Citrus API sync utilities
import { getSettings, updateReceipt } from './storage.js';
export async function syncToCitrus(receipt) {
    try {
        const settings = await getSettings();
        if (!settings.autoSync) {
            console.log('Auto-sync disabled, skipping sync');
            return;
        }
        if (!settings.apiKey) {
            console.warn('No API key configured, skipping sync');
            return;
        }
        const endpoint = settings.apiEndpoint || 'https://api.citrus.example.com';
        const url = `${endpoint}/receipts`;
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${settings.apiKey}`,
                'X-Citrus-Extension': 'chrome-v1.0.0'
            },
            body: JSON.stringify({
                receipt: {
                    externalId: receipt.id,
                    type: receipt.type,
                    url: receipt.url,
                    title: receipt.title,
                    timestamp: receipt.timestamp,
                    content: receipt.content,
                    screenshot: receipt.screenshot
                }
            })
        });
        if (!response.ok) {
            throw new Error(`API error: ${response.status} ${response.statusText}`);
        }
        const data = await response.json();
        console.log('Synced to Citrus:', data);
        // Mark as synced
        await updateReceipt(receipt.id, { synced: true });
    }
    catch (error) {
        console.error('Error syncing to Citrus:', error);
        // Don't throw - we want to save locally even if sync fails
    }
}
export async function syncAllPending() {
    try {
        const { getReceipts } = await import('./storage.js');
        const receipts = await getReceipts();
        const pending = receipts.filter(r => !r.synced);
        console.log(`Syncing ${pending.length} pending receipts...`);
        for (const receipt of pending) {
            await syncToCitrus(receipt);
            // Add small delay to avoid rate limiting
            await new Promise(resolve => setTimeout(resolve, 100));
        }
        console.log('Sync complete');
    }
    catch (error) {
        console.error('Error syncing pending receipts:', error);
        throw error;
    }
}
export async function testConnection() {
    try {
        const settings = await getSettings();
        if (!settings.apiKey) {
            return false;
        }
        const endpoint = settings.apiEndpoint || 'https://api.citrus.example.com';
        const url = `${endpoint}/health`;
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${settings.apiKey}`
            }
        });
        return response.ok;
    }
    catch (error) {
        console.error('Error testing connection:', error);
        return false;
    }
}
//# sourceMappingURL=api.js.map