/**
 * @NApiVersion 2.1
 * Invoice Parser Module - Uses LLM to extract structured data from PDF base64
 */
define(['./llm_service', 'N/log'], (llmService, log) => {
    /**
     * Processes invoice PDF and extracts structured data
     * @param {String} pdfBase64 - Base64 encoded PDF content
     * @returns {Object} Structured invoice data
     */
    const processInvoice = (pdfBase64) => {
        const prompt = `Extract the following fields from this invoice PDF and return ONLY valid JSON:
- vendor_name
- invoice_number
- invoice_date (YYYY-MM-DD format)
- due_date (YYYY-MM-DD format, if present)
- total_amount
- line_items (array of objects with: description, quantity, amount)
- tax_amount (if present)
- currency (default USD)

PDF Base64 (truncated for token limits): ${pdfBase64.substring(0, 10000)}

Return JSON only, no additional text.`;
        
        try {
            const response = llmService.callLLM(prompt);
            
            // Validate response structure
            const requiredFields = ['vendor_name', 'invoice_number', 'invoice_date', 'total_amount'];
            for (const field of requiredFields) {
                if (!response[field]) {
                    throw new Error(`Missing required field: ${field}`);
                }
            }
            
            return {
                vendor_name: response.vendor_name,
                invoice_number: response.invoice_number,
                invoice_date: response.invoice_date,
                due_date: response.due_date,
                total_amount: response.total_amount,
                line_items: response.line_items || [],
                tax_amount: response.tax_amount || 0,
                currency: response.currency || 'USD'
            };
            
        } catch (error) {
            log.error('Invoice Parser Error', error.message);
            throw error;
        }
    };
    
    return {
        processInvoice: processInvoice
    };
});