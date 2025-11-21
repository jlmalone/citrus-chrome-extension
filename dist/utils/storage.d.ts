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
export declare function saveReceipt(receipt: Receipt): Promise<void>;
export declare function getReceipts(query?: string): Promise<Receipt[]>;
export declare function getReceipt(id: string): Promise<Receipt | null>;
export declare function updateReceipt(id: string, updates: Partial<Receipt>): Promise<void>;
export declare function deleteReceipt(id: string): Promise<void>;
export declare function getSettings(): Promise<any>;
export declare function saveSettings(settings: any): Promise<void>;
export declare function getAnalytics(): Promise<any>;
//# sourceMappingURL=storage.d.ts.map