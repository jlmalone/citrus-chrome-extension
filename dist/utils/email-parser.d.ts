export interface EmailReceipt {
    from: string;
    subject: string;
    date: string;
    body: string;
    merchant?: string;
    total?: string;
    orderNumber?: string;
    items?: any[];
}
export declare function parseEmailReceipt(emailContent: string): EmailReceipt;
export declare function detectReceiptEmail(emailContent: string): boolean;
//# sourceMappingURL=email-parser.d.ts.map