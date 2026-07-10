/**
 * @NApiVersion 2.1
 * @NScriptType RESTlet
 * @NModuleScope SameAccount
 */
define(['N/https', 'N/record', 'N/search', './llm_service', './invoice_parser'], (https, record, search, llmService, invoiceParser) => {
    /**
     * Processes uploaded PDF invoice and creates vendor bill
     * @param {Object} request - Contains fileId of the PDF attachment
     * @returns {Object} Result with vendorBillId and parsed data
     */
    const post = (request) => {
        try {
            const { fileId } = request;
            
            if (!fileId) {
                throw new Error('fileId is required');
            }

            // Download PDF from NetSuite file cabinet
            const fileResponse = https.get({
                url: `https://system.netsuite.com/app/documents/document.nl?id=${fileId}`
            });
            
            // Convert PDF to base64 for LLM processing
            const pdfBase64 = fileResponse.body;
            
            // Process with LLM
            const parsedInvoice = invoiceParser.processInvoice(pdfBase64);
            
            // Create vendor bill
            const vendorBill = record.create({
                type: record.Type.VENDOR_BILL,
                isDynamic: true
            });
            
            vendorBill.setValue({
                fieldId: 'entity',
                value: _findVendorId(parsedInvoice.vendor_name)
            });
            
            vendorBill.setValue({
                fieldId: 'trandate',
                value: new Date(parsedInvoice.invoice_date)
            });
            
            vendorBill.setValue({
                fieldId: 'duedate',
                value: new Date(parsedInvoice.due_date || parsedInvoice.invoice_date)
            });
            
            vendorBill.setValue({
                fieldId: 'memo',
                value: `AI Processed - Original File ID: ${fileId}`
            });
            
            // Add line items
            parsedInvoice.line_items.forEach((item, index) => {
                if (index > 0) vendorBill.selectNewLine({ sublistId: 'item' });
                
                vendorBill.setCurrentSublistValue({
                    sublistId: 'item',
                    fieldId: 'item',
                    value: _findItemId(item.description)
                });
                
                vendorBill.setCurrentSublistValue({
                    sublistId: 'item',
                    fieldId: 'rate',
                    value: parseFloat(item.amount)
                });
                
                vendorBill.setCurrentSublistValue({
                    sublistId: 'item',
                    fieldId: 'quantity',
                    value: parseFloat(item.quantity || 1)
                });
                
                vendorBill.commitLine({ sublistId: 'item' });
            });
            
            const vendorBillId = vendorBill.save();
            
            return {
                success: true,
                vendorBillId: vendorBillId,
                parsedData: parsedInvoice
            };
            
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    };
    
    const _findVendorId = (vendorName) => {
        const vendorSearch = search.create({
            type: search.Type.VENDOR,
            filters: [['entityid', 'contains', vendorName]],
            columns: ['internalid']
        });
        
        const result = vendorSearch.run().getRange({ start: 0, end: 1 })[0];
        return result ? result.id : null;
    };
    
    const _findItemId = (description) => {
        const itemSearch = search.create({
            type: search.Type.NON_INVENTORY_ITEM,
            filters: [['description', 'contains', description]],
            columns: ['internalid']
        });
        
        const result = itemSearch.run().getRange({ start: 0, end: 1 })[0];
        return result ? result.id : null;
    };
    
    return {
        post: post
    };
});