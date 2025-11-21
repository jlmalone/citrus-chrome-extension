// Storage utilities for local receipt management

export interface Receipt {
  id: string;
  type: 'page' | 'screenshot' | 'selection' | 'amazon' | 'email';
  url?: string;
  title?: string;
  timestamp: number;
  content?: any;
  screenshot?: string;
  synced?: boolean;
}

const STORAGE_KEY = 'citrus_receipts';
const SETTINGS_KEY = 'citrus_settings';

export async function saveReceipt(receipt: Receipt): Promise<void> {
  try {
    const receipts = await getReceipts();
    receipts.push(receipt);

    await chrome.storage.local.set({
      [STORAGE_KEY]: receipts
    });

    console.log('Receipt saved:', receipt.id);
  } catch (error) {
    console.error('Error saving receipt:', error);
    throw new Error('Failed to save receipt');
  }
}

export async function getReceipts(query?: string): Promise<Receipt[]> {
  try {
    const result = await chrome.storage.local.get(STORAGE_KEY);
    let receipts: Receipt[] = result[STORAGE_KEY] || [];

    // Filter by query if provided
    if (query && query.trim()) {
      const lowerQuery = query.toLowerCase();
      receipts = receipts.filter(r =>
        r.title?.toLowerCase().includes(lowerQuery) ||
        r.url?.toLowerCase().includes(lowerQuery) ||
        (typeof r.content === 'string' && r.content.toLowerCase().includes(lowerQuery))
      );
    }

    // Sort by timestamp, newest first
    receipts.sort((a, b) => b.timestamp - a.timestamp);

    return receipts;
  } catch (error) {
    console.error('Error getting receipts:', error);
    return [];
  }
}

export async function getReceipt(id: string): Promise<Receipt | null> {
  try {
    const receipts = await getReceipts();
    return receipts.find(r => r.id === id) || null;
  } catch (error) {
    console.error('Error getting receipt:', error);
    return null;
  }
}

export async function updateReceipt(id: string, updates: Partial<Receipt>): Promise<void> {
  try {
    const receipts = await getReceipts();
    const index = receipts.findIndex(r => r.id === id);

    if (index !== -1) {
      receipts[index] = { ...receipts[index], ...updates };
      await chrome.storage.local.set({
        [STORAGE_KEY]: receipts
      });
    }
  } catch (error) {
    console.error('Error updating receipt:', error);
    throw new Error('Failed to update receipt');
  }
}

export async function deleteReceipt(id: string): Promise<void> {
  try {
    const receipts = await getReceipts();
    const filtered = receipts.filter(r => r.id !== id);

    await chrome.storage.local.set({
      [STORAGE_KEY]: filtered
    });
  } catch (error) {
    console.error('Error deleting receipt:', error);
    throw new Error('Failed to delete receipt');
  }
}

export async function getSettings(): Promise<any> {
  try {
    const result = await chrome.storage.local.get(SETTINGS_KEY);
    return result[SETTINGS_KEY] || {
      apiEndpoint: 'https://api.citrus.example.com',
      apiKey: '',
      autoSync: true,
      notifications: true
    };
  } catch (error) {
    console.error('Error getting settings:', error);
    return {};
  }
}

export async function saveSettings(settings: any): Promise<void> {
  try {
    await chrome.storage.local.set({
      [SETTINGS_KEY]: settings
    });
  } catch (error) {
    console.error('Error saving settings:', error);
    throw new Error('Failed to save settings');
  }
}

export async function getAnalytics(): Promise<any> {
  try {
    const receipts = await getReceipts();

    // Calculate basic analytics
    const total = receipts.length;
    const byType = receipts.reduce((acc, r) => {
      acc[r.type] = (acc[r.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const synced = receipts.filter(r => r.synced).length;
    const pending = total - synced;

    // Calculate receipts by day for last 7 days
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);

    const recent = receipts.filter(r => r.timestamp >= last7Days.getTime());

    return {
      total,
      byType,
      synced,
      pending,
      recent: recent.length,
      last7Days: groupByDay(recent)
    };
  } catch (error) {
    console.error('Error getting analytics:', error);
    return {};
  }
}

function groupByDay(receipts: Receipt[]): Record<string, number> {
  const grouped: Record<string, number> = {};

  receipts.forEach(r => {
    const date = new Date(r.timestamp);
    const day = date.toISOString().split('T')[0];
    grouped[day] = (grouped[day] || 0) + 1;
  });

  return grouped;
}
