/**
 * @NApiVersion 2.1
 * LLM Service Module - Integrates with Ollama or OpenAI
 */
define(['N/https', 'N/log', 'N/runtime'], (https, log, runtime) => {
    const config = runtime.getCurrentScript().getParameter({
        name: 'custscript_llm_config'
    }) || {};
    
    /**
     * Calls LLM to process invoice data
     * @param {String} prompt - The prompt to send to LLM
     * @param {String} model - Model to use (default: gemma:2b or configured model)
     * @returns {Object} Parsed JSON response
     */
    const callLLM = (prompt, model) => {
        const endpoint = config.ollamaUrl || 'http://localhost:11434/api/generate';
        const modelName = model || config.model || 'gemma:2b';
        
        const requestBody = {
            model: modelName,
            prompt: prompt,
            stream: false,
            format: 'json'
        };
        
        try {
            const response = https.post({
                url: endpoint,
                body: JSON.stringify(requestBody),
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            const result = JSON.parse(response.body);
            
            if (result.error) {
                throw new Error(result.error);
            }
            
            return JSON.parse(result.response);
            
        } catch (error) {
            log.error('LLM Service Error', error.message);
            throw error;
        }
    };
    
    return {
        callLLM: callLLM
    };
});