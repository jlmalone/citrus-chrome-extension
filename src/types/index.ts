// Type definitions for Citrus Chrome Extension

export interface Receipt {
  id: string;
  title: string;
  amount?: number;
  currency?: string;
  date: Date;
  source: 'webpage' | 'screenshot' | 'email' | 'amazon';
  url?: string;
  imageData?: string;
  merchant?: string;
  category?: string;
  metadata?: Record<string, any>;
  synced: boolean;
}

export interface AmazonOrder {
  orderId: string;
  date: Date;
  total: number;
  items: AmazonItem[];
}

export interface AmazonItem {
  name: string;
  price: number;
  quantity: number;
}

export interface CaptureContext {
  url: string;
  title: string;
  selectedText?: string;
  timestamp: number;
}

export interface CitrusApiConfig {
  apiKey?: string;
  endpoint: string;
}

export interface AnalyticsData {
  totalReceipts: number;
  receiptsBySource: Record<string, number>;
  totalAmount: number;
  recentReceipts: Receipt[];
}

export interface SyncStatus {
  lastSyncTime?: number;
  pendingCount: number;
  syncInProgress: boolean;
}
