// Storage utilities for managing receipts and settings

import { Receipt, CitrusApiConfig, AnalyticsData, SyncStatus } from '../types';

export class Storage {
  private static readonly RECEIPTS_KEY = 'citrus_receipts';
  private static readonly CONFIG_KEY = 'citrus_config';
  private static readonly SYNC_STATUS_KEY = 'citrus_sync_status';

  static async getReceipts(): Promise<Receipt[]> {
    const result = await chrome.storage.local.get(this.RECEIPTS_KEY);
    return result[this.RECEIPTS_KEY] || [];
  }

  static async addReceipt(receipt: Receipt): Promise<void> {
    const receipts = await this.getReceipts();
    receipts.unshift(receipt);
    await chrome.storage.local.set({ [this.RECEIPTS_KEY]: receipts });
  }

  static async updateReceipt(receiptId: string, updates: Partial<Receipt>): Promise<void> {
    const receipts = await this.getReceipts();
    const index = receipts.findIndex(r => r.id === receiptId);
    if (index !== -1) {
      receipts[index] = { ...receipts[index], ...updates };
      await chrome.storage.local.set({ [this.RECEIPTS_KEY]: receipts });
    }
  }

  static async deleteReceipt(receiptId: string): Promise<void> {
    const receipts = await this.getReceipts();
    const filtered = receipts.filter(r => r.id !== receiptId);
    await chrome.storage.local.set({ [this.RECEIPTS_KEY]: filtered });
  }

  static async getConfig(): Promise<CitrusApiConfig> {
    const result = await chrome.storage.local.get(this.CONFIG_KEY);
    return result[this.CONFIG_KEY] || {
      endpoint: 'https://api.citrus.app/v1'
    };
  }

  static async setConfig(config: CitrusApiConfig): Promise<void> {
    await chrome.storage.local.set({ [this.CONFIG_KEY]: config });
  }

  static async getSyncStatus(): Promise<SyncStatus> {
    const result = await chrome.storage.local.get(this.SYNC_STATUS_KEY);
    return result[this.SYNC_STATUS_KEY] || {
      pendingCount: 0,
      syncInProgress: false
    };
  }

  static async setSyncStatus(status: SyncStatus): Promise<void> {
    await chrome.storage.local.set({ [this.SYNC_STATUS_KEY]: status });
  }

  static async getAnalytics(): Promise<AnalyticsData> {
    const receipts = await this.getReceipts();

    const receiptsBySource: Record<string, number> = {};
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

  static generateId(): string {
    return `receipt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
