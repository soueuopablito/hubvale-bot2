import { ApiSettings, ApiConnection } from '../types';

const STORAGE_KEY = 'generic_api_settings';
const CONNECTIONS_KEY = 'api_connections';
const CONNECTIONS_KEY = 'api_connections';
const ENCRYPTION_KEY = 'generic_api_secure_key';

/**
 * Simple encryption for demo purposes
 * In production, use more secure encryption methods
 */
const encrypt = (text: string): string => {
  return btoa(text);
};

const decrypt = (encryptedText: string): string => {
  try {
    return atob(encryptedText);
  } catch {
    return '';
  }
};

export const saveSettings = (settings: ApiSettings): void => {
  try {
    const encryptedSettings = {
      ...settings,
      apiKey: encrypt(settings.apiKey)
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(encryptedSettings));
  } catch (error) {
    console.error('Failed to save settings:', error);
    throw new Error('Failed to save settings');
  }
};

export const loadSettings = (): ApiSettings | null => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    
    const parsed = JSON.parse(stored);
    return {
      ...parsed,
      apiKey: decrypt(parsed.apiKey)
    };
  } catch (error) {
    console.error('Failed to load settings:', error);
    return null;
  }
};

export const clearSettings = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};

export const saveConnections = (connections: ApiConnection[]): void => {
  try {
    const encryptedConnections = connections.map(conn => ({
      ...conn,
      settings: {
        ...conn.settings,
        apiKey: encrypt(conn.settings.apiKey)
      }
    }));
    localStorage.setItem(CONNECTIONS_KEY, JSON.stringify(encryptedConnections));
  } catch (error) {
    console.error('Failed to save connections:', error);
    throw new Error('Failed to save connections');
  }
};

export const loadConnections = (): ApiConnection[] => {
  try {
    const stored = localStorage.getItem(CONNECTIONS_KEY);
    if (!stored) return [];
    
    const parsed = JSON.parse(stored);
    return parsed.map((conn: any) => ({
      ...conn,
      settings: {
        ...conn.settings,
        apiKey: decrypt(conn.settings.apiKey)
      },
      createdAt: new Date(conn.createdAt),
      lastTested: conn.lastTested ? new Date(conn.lastTested) : undefined
    }));
  } catch (error) {
    console.error('Failed to load connections:', error);
    return [];
  }
};

export const clearConnections = (): void => {
  localStorage.removeItem(CONNECTIONS_KEY);
};
export const saveConnections = (connections: ApiConnection[]): void => {
  try {
    const encryptedConnections = connections.map(conn => ({
      ...conn,
      settings: {
        ...conn.settings,
        apiKey: encrypt(conn.settings.apiKey)
      }
    }));
    localStorage.setItem(CONNECTIONS_KEY, JSON.stringify(encryptedConnections));
  } catch (error) {
    console.error('Failed to save connections:', error);
    throw new Error('Failed to save connections');
  }
};

export const loadConnections = (): ApiConnection[] => {
  try {
    const stored = localStorage.getItem(CONNECTIONS_KEY);
    if (!stored) return [];
    
    const parsed = JSON.parse(stored);
    return parsed.map((conn: any) => ({
      ...conn,
      settings: {
        ...conn.settings,
        apiKey: decrypt(conn.settings.apiKey)
      },
      createdAt: new Date(conn.createdAt),
      lastTested: conn.lastTested ? new Date(conn.lastTested) : undefined
    }));
  } catch (error) {
    console.error('Failed to load connections:', error);
    return [];
  }
};

export const clearConnections = (): void => {
  localStorage.removeItem(CONNECTIONS_KEY);
};