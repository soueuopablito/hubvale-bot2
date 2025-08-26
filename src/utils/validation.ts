import { ApiSettings } from '../types';

export const validateApiKey = (apiKey: string): { isValid: boolean; error?: string } => {
  if (!apiKey || apiKey.trim().length === 0) {
    return { isValid: false, error: 'API key is required' };
  }
  
  if (apiKey.length < 3) {
    return { isValid: false, error: 'API key must be at least 3 characters long' };
  }
  
  return { isValid: true };
};

export const validateEndpoint = (endpoint: string): { isValid: boolean; error?: string } => {
  if (!endpoint || endpoint.trim().length === 0) {
    return { isValid: false, error: 'API endpoint is required' };
  }
  
  try {
    const url = new URL(endpoint);
    if (!['http:', 'https:'].includes(url.protocol)) {
      return { isValid: false, error: 'Endpoint must use HTTP or HTTPS protocol' };
    }
    return { isValid: true };
  } catch {
    return { isValid: false, error: 'Invalid URL format' };
  }
};

export const validateApiName = (name: string): { isValid: boolean; error?: string } => {
  if (!name || name.trim().length === 0) {
    return { isValid: false, error: 'API name is required' };
  }
  
  if (name.length < 2) {
    return { isValid: false, error: 'API name must be at least 2 characters long' };
  }
  
  if (name.length > 50) {
    return { isValid: false, error: 'API name must be less than 50 characters' };
  }
  
  return { isValid: true };
};

export const validateHeaders = (headers: Record<string, string>): { isValid: boolean; error?: string } => {
  try {
    for (const [key, value] of Object.entries(headers)) {
      if (!key.trim()) {
        return { isValid: false, error: 'Header names cannot be empty' };
      }
      if (typeof value !== 'string') {
        return { isValid: false, error: 'Header values must be strings' };
      }
    }
    return { isValid: true };
  } catch {
    return { isValid: false, error: 'Invalid headers format' };
  }
};

export const sanitizeApiSettings = (settings: Partial<ApiSettings>): ApiSettings => {
  return {
    name: (settings.name || '').trim(),
    apiKey: (settings.apiKey || '').trim(),
    endpoint: (settings.endpoint || '').trim(),
    timeout: Math.max(1000, Math.min(60000, settings.timeout || 10000)),
    maxRetries: Math.max(0, Math.min(10, settings.maxRetries || 3)),
    headers: settings.headers || {},
    authType: settings.authType || 'bearer',
    customAuth: settings.customAuth?.trim() || ''
  };
};

export const validateSettings = (settings: ApiSettings): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  const nameValidation = validateApiName(settings.name);
  if (!nameValidation.isValid) {
    errors.push(nameValidation.error!);
  }
  
  const apiKeyValidation = validateApiKey(settings.apiKey);
  if (!apiKeyValidation.isValid) {
    errors.push(apiKeyValidation.error!);
  }
  
  const endpointValidation = validateEndpoint(settings.endpoint);
  if (!endpointValidation.isValid) {
    errors.push(endpointValidation.error!);
  }
  
  const headersValidation = validateHeaders(settings.headers);
  if (!headersValidation.isValid) {
    errors.push(headersValidation.error!);
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};