import { ApiTemplate } from '../types';

export const API_TEMPLATES: ApiTemplate[] = [
  {
    id: 'openai',
    name: 'OpenAI GPT',
    description: 'OpenAI GPT models (GPT-3.5, GPT-4, etc.)',
    endpoint: 'https://api.openai.com/v1/chat/completions',
    authType: 'bearer',
    headers: {
      'Content-Type': 'application/json'
    },
    requestFormat: {
      messageField: 'messages',
      additionalFields: {
        model: 'gpt-3.5-turbo',
        max_tokens: 1000,
        temperature: 0.7
      }
    },
    responseFormat: {
      messageField: 'choices[0].message.content'
    },
    testEndpoint: 'https://api.openai.com/v1/models'
  },
  {
    id: 'anthropic',
    name: 'Anthropic Claude',
    description: 'Anthropic Claude AI models',
    endpoint: 'https://api.anthropic.com/v1/messages',
    authType: 'api-key',
    headers: {
      'Content-Type': 'application/json',
      'anthropic-version': '2023-06-01'
    },
    requestFormat: {
      messageField: 'messages',
      additionalFields: {
        model: 'claude-3-sonnet-20240229',
        max_tokens: 1000
      }
    },
    responseFormat: {
      messageField: 'content[0].text'
    }
  },
  {
    id: 'google-palm',
    name: 'Google PaLM',
    description: 'Google PaLM API for text generation',
    endpoint: 'https://generativelanguage.googleapis.com/v1beta/models/text-bison-001:generateText',
    authType: 'api-key',
    headers: {
      'Content-Type': 'application/json'
    },
    requestFormat: {
      messageField: 'prompt.text',
      additionalFields: {
        temperature: 0.7,
        candidateCount: 1
      }
    },
    responseFormat: {
      messageField: 'candidates[0].output'
    }
  },
  {
    id: 'huggingface',
    name: 'Hugging Face',
    description: 'Hugging Face Inference API',
    endpoint: 'https://api-inference.huggingface.co/models/microsoft/DialoGPT-medium',
    authType: 'bearer',
    headers: {
      'Content-Type': 'application/json'
    },
    requestFormat: {
      messageField: 'inputs'
    },
    responseFormat: {
      messageField: '[0].generated_text'
    }
  },
  {
    id: 'cohere',
    name: 'Cohere',
    description: 'Cohere AI language models',
    endpoint: 'https://api.cohere.ai/v1/generate',
    authType: 'bearer',
    headers: {
      'Content-Type': 'application/json'
    },
    requestFormat: {
      messageField: 'prompt',
      additionalFields: {
        model: 'command',
        max_tokens: 1000,
        temperature: 0.7
      }
    },
    responseFormat: {
      messageField: 'generations[0].text'
    }
  },
  {
    id: 'gptbots',
    name: 'GPTBots.ai',
    description: 'GPTBots.ai API integration',
    endpoint: 'https://api.gptbots.ai/v1/chat',
    authType: 'bearer',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'Generic-API-Integration/1.0'
    },
    requestFormat: {
      messageField: 'message',
      sessionField: 'sessionId'
    },
    responseFormat: {
      messageField: 'response',
      sessionField: 'sessionId'
    },
    testEndpoint: 'https://api.gptbots.ai/v1/health'
  },
  {
    id: 'custom',
    name: 'Custom API',
    description: 'Configure your own custom API integration',
    endpoint: '',
    authType: 'bearer',
    headers: {
      'Content-Type': 'application/json'
    },
    requestFormat: {
      messageField: 'message'
    },
    responseFormat: {
      messageField: 'response'
    }
  }
];