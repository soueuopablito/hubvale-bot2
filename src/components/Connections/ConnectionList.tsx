import React, { useState } from 'react';
import { Plus, Settings, Trash2, TestTube, CheckCircle, XCircle, Clock } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Alert } from '../ui/Alert';
import { ConnectionForm } from './ConnectionForm';
import { useConnections } from '../../hooks/useConnections';
import { GenericAPI } from '../../services/api';
import { ApiConnection } from '../../types';

export const ConnectionList: React.FC = () => {
  const {
    connections,
    activeConnection,
    isLoading,
    errors,
    createConnection,
    updateConnection,
    deleteConnection,
    setActive,
    getAvailableTemplates
  } = useConnections();

  const [showForm, setShowForm] = useState(false);
  const [editingConnection, setEditingConnection] = useState<ApiConnection | null>(null);
  const [testingConnections, setTestingConnections] = useState<Set<string>>(new Set());

  const handleCreateConnection = async (name: string, template: any, settings: any) => {
    const success = await createConnection(name, template, settings);
    if (success) {
      setShowForm(false);
    }
    return success;
  };

  const handleEditConnection = (connection: ApiConnection) => {
    setEditingConnection(connection);
    setShowForm(true);
  };

  const handleUpdateConnection = async (name: string, template: any, settings: any) => {
    if (!editingConnection) return false;
    
    const success = await updateConnection(editingConnection.id, settings);
    if (success) {
      setShowForm(false);
      setEditingConnection(null);
    }
    return success;
  };

  const handleTestConnection = async (connection: ApiConnection) => {
    setTestingConnections(prev => new Set(prev).add(connection.id));
    
    try {
      const api = new GenericAPI(connection.settings, connection.template);
      const result = await api.testConnection();
      
      // Update connection test status (in a real app, this would update the backend)
      console.log(`Test result for ${connection.name}:`, result);
    } catch (error) {
      console.error(`Test failed for ${connection.name}:`, error);
    } finally {
      setTestingConnections(prev => {
        const newSet = new Set(prev);
        newSet.delete(connection.id);
        return newSet;
      });
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingConnection(null);
  };

  if (isLoading) {
    return (
      <Card>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">Loading connections...</span>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">API Connections</h2>
          <p className="text-gray-600">Manage your API integrations</p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="w-4 h-4 mr-2" />
          New Connection
        </Button>
      </div>

      {errors.length > 0 && (
        <Alert type="error" title="Connection Errors">
          <ul className="list-disc list-inside space-y-1">
            {errors.map((error, index) => (
              <li key={index}>{error}</li>
            ))}
          </ul>
        </Alert>
      )}

      {connections.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <Plus className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No API Connections</h3>
            <p className="text-gray-600 mb-6">
              Create your first API connection to start using the chat widget
            </p>
            <Button onClick={() => setShowForm(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Connection
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {connections.map((connection) => (
            <Card key={connection.id} className={`relative ${
              connection.isActive ? 'ring-2 ring-blue-500 bg-blue-50' : ''
            }`}>
              {connection.isActive && (
                <div className="absolute top-3 right-3">
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    Active
                  </span>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{connection.name}</h3>
                  <p className="text-sm text-gray-600">{connection.template.description}</p>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Provider:</span>
                    <span className="font-medium">{connection.template.name}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Auth Type:</span>
                    <span className="font-medium capitalize">{connection.settings.authType}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Status:</span>
                    <div className="flex items-center">
                      {testingConnections.has(connection.id) ? (
                        <>
                          <Clock className="w-4 h-4 text-yellow-500 mr-1 animate-spin" />
                          <span className="text-yellow-600">Testing...</span>
                        </>
                      ) : connection.testStatus === 'success' ? (
                        <>
                          <CheckCircle className="w-4 h-4 text-green-500 mr-1" />
                          <span className="text-green-600">Connected</span>
                        </>
                      ) : connection.testStatus === 'failed' ? (
                        <>
                          <XCircle className="w-4 h-4 text-red-500 mr-1" />
                          <span className="text-red-600">Failed</span>
                        </>
                      ) : (
                        <>
                          <Clock className="w-4 h-4 text-gray-400 mr-1" />
                          <span className="text-gray-500">Not tested</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-200">
                  {!connection.isActive && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setActive(connection.id)}
                    >
                      Set Active
                    </Button>
                  )}
                  
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleTestConnection(connection)}
                    disabled={testingConnections.has(connection.id)}
                  >
                    <TestTube className="w-3 h-3 mr-1" />
                    Test
                  </Button>

                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleEditConnection(connection)}
                  >
                    <Settings className="w-3 h-3 mr-1" />
                    Edit
                  </Button>

                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => deleteConnection(connection.id)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-3 h-3 mr-1" />
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConnectionForm
        isOpen={showForm}
        onClose={handleCloseForm}
        onSave={editingConnection ? handleUpdateConnection : handleCreateConnection}
        templates={getAvailableTemplates()}
        editConnection={editingConnection ? {
          id: editingConnection.id,
          name: editingConnection.name,
          template: editingConnection.template,
          settings: editingConnection.settings
        } : undefined}
      />
    </div>
  );
};