export interface ApiSettings {
  name: string;
  apiKey: string;
  endpoint: string;
  timeout: number;
  maxRetries: number;
  headers: Record<string, string>;
  authType: 'bearer' | 'api-key' | 'basic' | 'custom';
  customAuth?: string;
}

export interface ChatMessage {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
}

export interface ChatSession {
  id: string;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ApiError {
  code: string;
  message: string;
  details?: any;
}

export interface ChatResponse {
  success: boolean;
  data?: {
    message: string;
    sessionId?: string;
  };
  error?: ApiError;
}

export interface ShortcodeAttributes {
  apiName?: string;
  theme?: 'light' | 'dark';
  height?: string;
  placeholder?: string;
  showHistory?: boolean;
}

export interface ApiTemplate {
  id: string;
  name: string;
  description: string;
  endpoint: string;
  authType: 'bearer' | 'api-key' | 'basic' | 'custom';
  headers: Record<string, string>;
  requestFormat: {
    messageField: string;
    sessionField?: string;
    additionalFields?: Record<string, any>;
  };
  responseFormat: {
    messageField: string;
    sessionField?: string;
    errorField?: string;
  };
  testEndpoint?: string;
}

export interface ApiConnection {
  id: string;
  name: string;
  template: ApiTemplate;
  settings: ApiSettings;
  isActive: boolean;
  createdAt: Date;
  lastTested?: Date;
  testStatus?: 'success' | 'failed' | 'pending';
}
export interface ApiTemplate {
  id: string;
  name: string;
  description: string;
  endpoint: string;
  authType: 'bearer' | 'api-key' | 'basic' | 'custom';
  headers: Record<string, string>;
  requestFormat: {
    messageField: string;
    sessionField?: string;
    additionalFields?: Record<string, any>;
  };
  responseFormat: {
    messageField: string;
    sessionField?: string;
    errorField?: string;
  };
  testEndpoint?: string;
}

export interface ApiConnection {
  id: string;
  name: string;
  template: ApiTemplate;
  settings: ApiSettings;
  isActive: boolean;
  createdAt: Date;
  lastTested?: Date;
  testStatus?: 'success' | 'failed' | 'pending';
}