#!/bin/bash
# Quick deployment script for AI Invoice Processor

set -e

echo "=== AI Invoice Processor Deployment ==="

# Check if ollama is installed
if ! command -v ollama &> /dev/null; then
    echo "Installing Ollama..."
    curl -fsSL https://ollama.com/install.sh | sh
fi

# Pull recommended model
echo "Pulling Gemma 2B model (lightweight for your hardware)..."
ollama pull gemma:2b

# Start ollama service in background
echo "Starting Ollama service..."
nohup ollama serve > /tmp/ollama.log 2>&1 &

# Wait for service
sleep 3

# Verify
if curl -s http://localhost:11434/api/version; then
    echo "✓ Ollama is running"
else
    echo "✗ Ollama failed to start"
    exit 1
fi

echo ""
echo "=== Next Steps ==="
echo "1. Deploy SuiteApp files in NetSuite (Customization > Scripting)"
echo "2. Create script records for each JS file"
echo "3. Deploy Suitelet to menu"
echo "4. Configure LLM parameter with your endpoint"
echo ""
echo "SuiteApp files located at: ~/SuiteApps/AIInvoiceProcessor"