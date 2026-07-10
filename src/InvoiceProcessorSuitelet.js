/**
 * @NApiVersion 2.1
 * @NScriptType Suitelet
 */
define(['N/ui/serverWidget', 'N/https', 'N/file'], (serverWidget, https, file) => {
    const onRequest = (context) => {
        if (context.request.method === 'GET') {
            const form = serverWidget.createForm({
                title: 'AI Invoice Processor'
            });
            
            form.addField({
                id: 'custpage_file',
                type: serverWidget.FieldType.FILE,
                label: 'Upload Invoice PDF',
                source: 'FILE'
            }).isMandatory = true;
            
            form.addField({
                id: 'custpage_vendor_name',
                type: serverWidget.FieldType.TEXT,
                label: 'Vendor Name (Optional - for verification)'
            });
            
            form.addSubmitButton({
                label: 'Process Invoice'
            });
            
            context.response.writePage(form);
        } else {
            const uploadedFile = context.request.files.custpage_file;
            
            // Save file temporarily
            const fileId = file.create({
                name: uploadedFile.name,
                fileType: file.Type.PDF,
                contents: uploadedFile.getContents()
            }).save();
            
            // Call RESTlet
            const restletUrl = 'https://youraccount.suitetalk.api.netsuite.com/services/rest/record/v1/scriptdeployment';
            
            const response = https.post({
                url: restletUrl,
                body: JSON.stringify({ fileId: fileId })
            });
            
            const result = JSON.parse(response.body);
            
            const form = serverWidget.createForm({
                title: 'AI Invoice Processor - Result'
            });
            
            if (result.success) {
                form.addPageLink({
                    type: serverWidget.FormPageLinkType.CROSSLINK,
                    title: 'View Created Vendor Bill',
                    url: `https://youraccount.app.netsuite.com/app/accounting/transactions/vendor.nl?id=${result.vendorBillId}`
                });
                
                form.addField({
                    id: 'custpage_result',
                    type: serverWidget.FieldType.INLINEHTML,
                    label: 'Processing Result'
                }).defaultValue = `<p>Vendor Bill Created: ${result.vendorBillId}</p>
                <pre>${JSON.stringify(result.parsedData, null, 2)}</pre>`;
            } else {
                form.addField({
                    id: 'custpage_error',
                    type: serverWidget.FieldType.INLINEHTML,
                    label: 'Error'
                }).defaultValue = `<p style="color:red;">Error: ${result.error}</p>`;
            }
            
            context.response.writePage(form);
        }
    };
    
    return {
        onRequest: onRequest
    };
});