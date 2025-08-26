import React, { useState } from 'react';
import { Plus, Save, X, TestTube } from 'lucide-react';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Alert } from '../ui/Alert';
import { Modal } from '../ui/Modal';
import { ApiTemplate, ApiSettings } from '../../types';
import { GenericAPI } from '../../services/api';

interface ConnectionFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string, template: ApiTemplate, settings: Partial<ApiSettings>) => Promise<boolean>;
  templates: ApiTemplate[];
  editConnection?: {
    id: string;
    name: string;
    template: ApiTemplate;
    settings: ApiSettings;
  };
}

export const ConnectionForm: React.FC<ConnectionFormProps> = ({
  isOpen,
  onClose,
  onSave,
  templates,
  editConnection
}) => {
  const [selectedTemplate, setSelectedTemplate] = useState<ApiTemplate | null>(
    editConnection?.template || templates[0] || null
  );
  const [formData, setFormData] = useState<Partial<ApiSettings>>({
    name: editConnection?.name || '',
    apiKey: editConnection?.settings.apiKey || '',
    endpoint: editConnection?.settings.endpoint || '',
    timeout: editConnection?.settings.timeout || 10000,
    maxRetries: editConnection?.settings.maxRetries || 3,
    headers: editConnection?.settings.headers || {},
    authType: editConnection?.settings.authType || 'bearer',
    customAuth: editConnection?.settings.customAuth || ''
  });
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [isTesting, setIsTesting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [customHeaders, setCustomHeaders] = useState<string>(
    JSON.stringify(formData.headers || {}, null, 2)
  );

  const handleTemplateChange = (templateId: string) => {
    const template = templates.find(t => t.id === templateId);
    if (template) {
      setSelectedTemplate(template);
      setFormData(prev => ({
        ...prev,
        endpoint: template.endpoint,
        authType: template.authType,
        headers: template.headers
      }));
      setCustomHeaders(JSON.stringify(template.headers, null, 2));
    }
  };

  const handleInputChange = (field: keyof ApiSettings, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    setTestResult(null);
  };

  const handleHeadersChange = (value: string) => {
    setCustomHeaders(value);
    try {
      const parsed = JSON.parse(value);
      setFormData(prev => ({
        ...prev,
        headers: parsed
      }));
    } catch {
      // Invalid JSON, keep the string for editing
    }
  };

  const handleTest = async () => {
    if (!selectedTemplate || !formData.apiKey || !formData.endpoint) {
      setTestResult({
        success: false,
        message: 'Please fill in all required fields before testing'
      });
      return;
    }

    setIsTesting(true);
    try {
      const settings: ApiSettings = {
        name: formData.name || 'Test',
        apiKey: formData.apiKey,
        endpoint: formData.endpoint,
        timeout: formData.timeout || 10000,
        maxRetries: formData.maxRetries || 3,
        headers: formData.headers || {},
        authType: formData.authType || 'bearer',
        customAuth: formData.customAuth || ''
      };

      const api = new GenericAPI(settings, selectedTemplate);
      const result = await api.testConnection();

      setTestResult({
        success: result.success,
        message: result.success
          ? 'Connection successful! API is working correctly.'
          : result.error || 'Connection failed'
      });
    } catch (error) {
      setTestResult({
        success: false,
        message: error instanceof Error ? error.message : 'Test failed'
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleSave = async () => {
    if (!selectedTemplate || !formData.name || !formData.apiKey || !formData.endpoint) {
      setTestResult({
        success: false,
        message: 'Please fill in all required fields'
      });
      return;
    }

    setIsSaving(true);
    try {
      const success = await onSave(formData.name, selectedTemplate, formData);
      if (success) {
        onClose();
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => {
    setTestResult(null);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={editConnection ? 'Edit API Connection' : 'New API Connection'}
      size="lg"
    >
      <div className="space-y-6">
        {/* Template Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            API Provider Template
          </label>
          <select
            value={selectedTemplate?.id || ''}
            onChange={(e) => handleTemplateChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {templates.map((template) => (
              <option key={template.id} value={template.id}>
                {template.name} - {template.description}
              </option>
            ))}
          </select>
        </div>

        {selectedTemplate && (
          <>
            {/* Basic Settings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Connection Name"
                value={formData.name || ''}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="My API Connection"
                required
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Authentication Type
                </label>
                <select
                  value={formData.authType || 'bearer'}
                  onChange={(e) => handleInputChange('authType', e.target.value as any)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="bearer">Bearer Token</option>
                  <option value="api-key">API Key Header</option>
                  <option value="basic">Basic Auth</option>
                  <option value="custom">Custom Header</option>
                </select>
              </div>
            </div>

            <Input
              label="API Key"
              type="password"
              value={formData.apiKey || ''}
              onChange={(e) => handleInputChange('apiKey', e.target.value)}
              placeholder="Enter your API key"
              required
            />

            <Input
              label="API Endpoint"
              type="url"
              value={formData.endpoint || ''}
              onChange={(e) => handleInputChange('endpoint', e.target.value)}
              placeholder="https://api.example.com/v1/chat"
              required
            />

            {formData.authType === 'custom' && (
              <Input
                label="Custom Auth Header"
                value={formData.customAuth || ''}
                onChange={(e) => handleInputChange('customAuth', e.target.value)}
                placeholder="X-Custom-Auth: your-value"
                helperText="Format: HeaderName: HeaderValue"
              />
            )}

            {/* Advanced Settings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Timeout (ms)"
                type="number"
                min="1000"
                max="60000"
                step="1000"
                value={formData.timeout || 10000}
                onChange={(e) => handleInputChange('timeout', parseInt(e.target.value) || 10000)}
              />

              <Input
                label="Max Retries"
                type="number"
                min="0"
                max="10"
                value={formData.maxRetries || 3}
                onChange={(e) => handleInputChange('maxRetries', parseInt(e.target.value) || 3)}
              />
            </div>

            {/* Custom Headers */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Custom Headers (JSON)
              </label>
              <textarea
                value={customHeaders}
                onChange={(e) => handleHeadersChange(e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                placeholder='{"Content-Type": "application/json"}'
              />
            </div>

            {/* Template Info */}
            <Card padding="sm" className="bg-blue-50 border-blue-200">
              <h4 className="font-medium text-blue-900 mb-2">Template Configuration</h4>
              <div className="text-sm text-blue-800 space-y-1">
                <p><strong>Request Format:</strong> {selectedTemplate.requestFormat.messageField}</p>
                <p><strong>Response Format:</strong> {selectedTemplate.responseFormat.messageField}</p>
                {selectedTemplate.requestFormat.sessionField && (
                  <p><strong>Session Field:</strong> {selectedTemplate.requestFormat.sessionField}</p>
                )}
              </div>
            </Card>

            {/* Test Result */}
            {testResult && (
              <Alert
                type={testResult.success ? 'success' : 'error'}
                title={testResult.success ? 'Test Successful' : 'Test Failed'}
              >
                {testResult.message}
              </Alert>
            )}

            {/* Actions */}
            <div className="flex justify-between pt-4 border-t border-gray-200">
              <Button
                variant="secondary"
                onClick={handleTest}
                loading={isTesting}
                disabled={!formData.apiKey || !formData.endpoint}
              >
                <TestTube className="w-4 h-4 mr-2" />
                Test Connection
              </Button>

              <div className="flex gap-3">
                <Button variant="ghost" onClick={handleClose}>
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
                <Button
                  onClick={handleSave}
                  loading={isSaving}
                  disabled={!formData.name || !formData.apiKey || !formData.endpoint}
                >
                  <Save className="w-4 h-4 mr-2" />
                  {editConnection ? 'Update' : 'Create'} Connection
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
};