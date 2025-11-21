// Email receipt parser
export function parseEmailReceipt(emailContent) {
    const lines = emailContent.split('\n');
    const receipt = {
        from: '',
        subject: '',
        date: '',
        body: emailContent
    };
    // Parse email headers
    for (const line of lines) {
        if (line.toLowerCase().startsWith('from:')) {
            receipt.from = line.substring(5).trim();
        }
        else if (line.toLowerCase().startsWith('subject:')) {
            receipt.subject = line.substring(8).trim();
        }
        else if (line.toLowerCase().startsWith('date:')) {
            receipt.date = line.substring(5).trim();
        }
    }
    // Extract merchant from email address or subject
    receipt.merchant = extractMerchant(receipt.from, receipt.subject);
    // Extract order number
    receipt.orderNumber = extractOrderNumber(emailContent);
    // Extract total/price
    receipt.total = extractTotal(emailContent);
    // Extract items
    receipt.items = extractItems(emailContent);
    return receipt;
}
function extractMerchant(from, subject) {
    // Try to get merchant from email domain
    const emailMatch = from.match(/@([^.]+)\./);
    if (emailMatch) {
        const domain = emailMatch[1];
        // Capitalize first letter
        return domain.charAt(0).toUpperCase() + domain.slice(1);
    }
    // Try to get from subject
    const subjectMatch = subject.match(/^([^-:|]+)/);
    if (subjectMatch) {
        return subjectMatch[1].trim();
    }
    return 'Unknown';
}
function extractOrderNumber(content) {
    const patterns = [
        /order\s*#?\s*:?\s*([A-Z0-9-]+)/i,
        /order\s+number\s*:?\s*([A-Z0-9-]+)/i,
        /confirmation\s*#?\s*:?\s*([A-Z0-9-]+)/i,
        /transaction\s*#?\s*:?\s*([A-Z0-9-]+)/i,
        /invoice\s*#?\s*:?\s*([A-Z0-9-]+)/i
    ];
    for (const pattern of patterns) {
        const match = content.match(pattern);
        if (match) {
            return match[1].trim();
        }
    }
    return undefined;
}
function extractTotal(content) {
    const patterns = [
        /total\s*:?\s*([\$£€]\s*[\d,]+\.?\d*)/i,
        /amount\s*:?\s*([\$£€]\s*[\d,]+\.?\d*)/i,
        /grand\s+total\s*:?\s*([\$£€]\s*[\d,]+\.?\d*)/i,
        /([\$£€]\s*[\d,]+\.?\d*)\s*total/i
    ];
    for (const pattern of patterns) {
        const match = content.match(pattern);
        if (match) {
            return match[1].trim();
        }
    }
    return undefined;
}
function extractItems(content) {
    const items = [];
    // Look for itemized lists
    const lines = content.split('\n');
    let inItemSection = false;
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        // Detect item section headers
        if (/items?|products?|purchased|order\s+details/i.test(line)) {
            inItemSection = true;
            continue;
        }
        // Exit item section on common end markers
        if (/subtotal|shipping|tax|total/i.test(line) && inItemSection) {
            break;
        }
        if (inItemSection) {
            // Try to parse item line (name + price)
            const itemMatch = line.match(/^(.+?)\s+([\$£€]\s*[\d,]+\.?\d*)$/);
            if (itemMatch) {
                items.push({
                    name: itemMatch[1].trim(),
                    price: itemMatch[2].trim()
                });
            }
        }
    }
    return items.length > 0 ? items : undefined;
}
export function detectReceiptEmail(emailContent) {
    const receiptKeywords = [
        'receipt',
        'order confirmation',
        'purchase confirmation',
        'invoice',
        'payment confirmation',
        'order number',
        'transaction',
        'thank you for your order',
        'order summary'
    ];
    const lowerContent = emailContent.toLowerCase();
    return receiptKeywords.some(keyword => lowerContent.includes(keyword));
}
//# sourceMappingURL=email-parser.js.map