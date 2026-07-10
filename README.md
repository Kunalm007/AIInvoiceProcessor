# AI Invoice Processor - NetSuite SuiteApp

## Overview
Automated PDF invoice processing that uses LLM to extract data and create vendor bills in NetSuite. Eliminates manual data entry for accounts payable teams.

## Features
- PDF upload via Suitelet UI
- LLM-powered data extraction (vendor, line items, amounts, dates)
- Automatic vendor bill creation
- Works with Ollama or OpenAI models

## Requirements
- NetSuite Account (2023.2 or later recommended)
- SuiteScript 2.1 enabled
- RESTlets and Suitelets permissions
- LLM service endpoint (Ollama default: http://localhost:11434)

## Installation

### 1. Deploy Ollama LLM Service
```bash
# Install Ollama
curl -fsSL https://ollama.com/install.sh | sh

# Pull a lightweight model (recommended)
ollama pull gemma:2b

# Start the service
ollama serve
```

### 2. Verify Ollama is Running
```bash
curl http://localhost:11434/api/version
# Expected: {"version":"0.30.11"...}
```

### 3. Deploy SuiteApp in NetSuite

#### Option A: SDF Deployment
```bash
# Install SDF CLI
npm install -g @oracle/sdf-cli

# Authenticate
sdf account:connect

# Deploy
sdf deploy -p ~/SuiteApps/AIInvoiceProcessor
```

#### Option B: Manual Upload
1. Go to **Customization > Scripting > Scripts**
2. Upload each `.js` file
3. Create script records:
   - Script ID: `customscript_ai_invoice_processor_restlet` (RESTlet)
   - Script ID: `customscript_ai_invoice_processor_suitelet` (Suitelet)
4. Deploy RESTlet as a RESTlet script
5. Deploy Suitelet to a menu (Recommended: Transactions > AI Invoice Processor)

### 4. Configure LLM Settings (Script Parameter)
In your NetSuite script record, add parameter:
- **ID**: `custscript_llm_config`
- **Type**: JSON
- **Default Value**:
```json
{
  "ollamaUrl": "http://127.0.0.1:11434/v1/chat/completions",
  "model": "gemma:2b"  // Use gemma:2b for CPU, qwen3:4b will timeout on i3-7020U
}
```

Note: If using SuiteCloud+ with restricted network access, you'll need to either:
1. Whitelist your local machine IP in NetSuite
2. Or use a public Ollama endpoint
3. Or switch to OpenAI by changing the URL

## Usage

### Via Suitelet
1. Navigate to **Transactions > AI Invoice Processor**
2. Upload PDF invoice
3. Click "Process Invoice"
4. System will:
   - Extract vendor, dates, amounts, line items
   - Create vendor bill
   - Return confirmation with link to view

### Via RESTlet (Programmatic)
```javascript
// POST request to RESTlet endpoint
{
  "fileId": 12345  // NetSuite file ID of PDF
}

// Response:
{
  "success": true,
  "vendorBillId": 67890,
  "parsedData": {
    "vendor_name": "ABC Supplies",
    "invoice_number": "INV-2024-001",
    ...
  }
}
```

## Architecture
```
Suitelet UI → RESTlet → File Download → LLM Service → Invoice Parser → Vendor Bill
```

### Files
- `InvoiceProcessorSuitelet.js` - User interface for PDF upload
- `InvoiceProcessorRestlet.js` - Main processing RESTlet
- `llm_service.js` - LLM API integration
- `invoice_parser.js` - Invoice data extraction logic

## Performance (Local Ollama)
- **Gemma:2b**: ~8-12 tokens/sec on i3-7020U
- **Processing time**: 5-10 seconds per invoice
- **Accuracy**: 85-95% for standard invoices

## Troubleshooting

### LLM Service Not Responding
- Check if `ollama serve` is running
- Verify port 11434 is accessible
- Check NetSuite network restrictions

### "No vendor found"
- Ensure vendor exists in NetSuite with matching name
- System creates vendor bill but may need manual entity selection

### File Upload Issues
- Check file size limits (NetSuite: 10MB default)
- Ensure PDF is text-searchable (OCR if scanned)

## Customization Points

### Adding New LLM Models
Edit `llm_service.js`:
```javascript
const response = llmService.callLLM(prompt, "your-model:latest");
```

### Extending Data Extraction
Modify `invoice_parser.js` prompt to extract additional fields like:
- Purchase order numbers
- Department allocations
- Custom segment values

## Support
For issues or customization requests, contact:
- Email: support@yourcompany.com
- NetSuite Community: #ai-invoice-processor

## License
Proprietary - Your Company Name

---
**Time to value**: ~30 minutes setup
**Target ROI**: 10-20 hours saved per week per customer
**Pricing Model**: $3K initial license + $1K/month support