import { useState, useEffect, useCallback } from 'react';
import { ApiConnection, ApiTemplate, ApiSettings } from '../types';
import { saveConnections, loadConnections, clearConnections } from '../utils/storage';
import { validateSettings, sanitizeApiSettings } from '../utils/validation';
import { logger } from '../utils/logger';
import { API_TEMPLATES } from '../data/apiTemplates';

export const useConnections = () => {
  const [connections, setConnections] = useState<ApiConnection[]>([]);
  const [activeConnection, setActiveConnection] = useState<ApiConnection | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  // Load connections on mount
  useEffect(() => {
    const loadStoredConnections = async () => {
      try {
        setIsLoading(true);
        const stored = loadConnections();
        setConnections(stored);
        
        // Set first active connection as default
        const active = stored.find(conn => conn.isActive) || stored[0];
        if (active) {
          setActiveConnection(active);
        }
        
        logger.info('Connections loaded successfully', { count: stored.length });
      } catch (error) {
        logger.error('Failed to load connections', error);
        setErrors(['Failed to load saved connections']);
      } finally {
        setIsLoading(false);
      }
    };

    loadStoredConnections();
  }, []);

  // Create new connection
  const createConnection = useCallback(async (
    name: string, 
    template: ApiTemplate, 
    settings: Partial<ApiSettings>
  ): Promise<boolean> => {
    try {
      setIsSaving(true);
      setErrors([]);

      const sanitizedSettings = sanitizeApiSettings({
        ...settings,
        name,
        endpoint: settings.endpoint || template.endpoint,
        headers: { ...template.headers, ...settings.headers },
        authType: settings.authType || template.authType
      });

      const validation = validateSettings(sanitizedSettings);
      if (!validation.isValid) {
        setErrors(validation.errors);
        return false;
      }

      const newConnection: ApiConnection = {
        id: crypto.randomUUID(),
        name,
        template,
        settings: sanitizedSettings,
        isActive: connections.length === 0, // First connection is active by default
        createdAt: new Date()
      };

      const updatedConnections = [...connections, newConnection];
      setConnections(updatedConnections);
      saveConnections(updatedConnections);

      if (newConnection.isActive) {
        setActiveConnection(newConnection);
      }

      logger.info('Connection created successfully', { name, templateId: template.id });
      return true;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create connection';
      setErrors([errorMessage]);
      logger.error('Failed to create connection', error);
      return false;
    } finally {
      setIsSaving(false);
    }
  }, [connections]);

  // Update existing connection
  const updateConnection = useCallback(async (
    id: string, 
    updates: Partial<ApiSettings>
  ): Promise<boolean> => {
    try {
      setIsSaving(true);
      setErrors([]);

      const connection = connections.find(conn => conn.id === id);
      if (!connection) {
        setErrors(['Connection not found']);
        return false;
      }

      const sanitizedSettings = sanitizeApiSettings({
        ...connection.settings,
        ...updates
      });

      const validation = validateSettings(sanitizedSettings);
      if (!validation.isValid) {
        setErrors(validation.errors);
        return false;
      }

      const updatedConnection = {
        ...connection,
        settings: sanitizedSettings
      };

      const updatedConnections = connections.map(conn => 
        conn.id === id ? updatedConnection : conn
      );

      setConnections(updatedConnections);
      saveConnections(updatedConnections);

      if (activeConnection?.id === id) {
        setActiveConnection(updatedConnection);
      }

      logger.info('Connection updated successfully', { id, name: connection.name });
      return true;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update connection';
      setErrors([errorMessage]);
      logger.error('Failed to update connection', error);
      return false;
    } finally {
      setIsSaving(false);
    }
  }, [connections, activeConnection]);

  // Delete connection
  const deleteConnection = useCallback((id: string) => {
    try {
      const updatedConnections = connections.filter(conn => conn.id !== id);
      setConnections(updatedConnections);
      saveConnections(updatedConnections);

      if (activeConnection?.id === id) {
        setActiveConnection(updatedConnections[0] || null);
      }

      logger.info('Connection deleted successfully', { id });
    } catch (error) {
      logger.error('Failed to delete connection', error);
      setErrors(['Failed to delete connection']);
    }
  }, [connections, activeConnection]);

  // Set active connection
  const setActive = useCallback((id: string) => {
    try {
      const updatedConnections = connections.map(conn => ({
        ...conn,
        isActive: conn.id === id
      }));

      setConnections(updatedConnections);
      saveConnections(updatedConnections);

      const newActive = updatedConnections.find(conn => conn.id === id);
      setActiveConnection(newActive || null);

      logger.info('Active connection changed', { id });
    } catch (error) {
      logger.error('Failed to set active connection', error);
      setErrors(['Failed to set active connection']);
    }
  }, [connections]);

  // Clear all connections
  const clearAllConnections = useCallback(() => {
    try {
      clearConnections();
      setConnections([]);
      setActiveConnection(null);
      setErrors([]);
      logger.info('All connections cleared');
    } catch (error) {
      logger.error('Failed to clear connections', error);
      setErrors(['Failed to clear connections']);
    }
  }, []);

  // Get available templates
  const getAvailableTemplates = useCallback(() => {
    return API_TEMPLATES;
  }, []);

  return {
    connections,
    activeConnection,
    isLoading,
    isSaving,
    errors,
    createConnection,
    updateConnection,
    deleteConnection,
    setActive,
    clearAllConnections,
    getAvailableTemplates,
    hasConnections: connections.length > 0,
    hasActiveConnection: activeConnection !== null
  };
};