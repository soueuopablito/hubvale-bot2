import React, { useRef, useEffect } from 'react';
import { MessageCircle, Trash2, RefreshCw, AlertCircle } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Alert } from '../ui/Alert';
import { Alert } from '../ui/Alert';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { useChat } from '../../hooks/useChat';
import { useConnections } from '../../hooks/useConnections';
import { ShortcodeAttributes } from '../../types';

interface ChatWidgetProps {
  attributes?: ShortcodeAttributes;
  className?: string;
}

export const ChatWidget: React.FC<ChatWidgetProps> = ({ 
  attributes = {}, 
  className = '' 
}) => {
  const { activeConnection } = useConnections();
  const { 
    session, 
    isLoading, 
    error, 
    sendMessage, 
    clearChat, 
    retryLastMessage,
    hasMessages,
    isConnected
  } = useChat(activeConnection);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [session.messages]);

  const {
    theme = 'light',
    height = '500px',
    placeholder = 'Type your message...',
    showHistory = true
  } = attributes;

  if (!activeConnection) {
    return (
      <Card className={className}>
        <Alert type="warning" title="No API Connection">
          <div className="space-y-2">
            <p>Please create and activate an API connection to use the chat widget.</p>
            <div className="flex items-center text-sm text-gray-600">
              <AlertCircle className="w-4 h-4 mr-1" />
              Go to Connections tab to set up your first API integration.
            </div>
              Go to Connections tab to set up your first API integration.
            </div>
          </div>
        </Alert>
      </Card>
    );
  }

  return (
    <Card 
      className={`flex flex-col ${className}`} 
      padding="sm"
      style={{ height }}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <MessageCircle className="w-5 h-5 text-blue-600" />
          <div>
            <h3 className="font-semibold text-gray-900">AI Chat</h3>
            <p className="text-xs text-gray-500">{activeConnection.name}</p>
          </div>
        </Alert>
        
        {showHistory && hasMessages && (
          <div className="flex gap-2">
            {error && (
              <Button
                variant="ghost"
                size="sm"
                onClick={retryLastMessage}
                disabled={isLoading}
                title="Retry last message"
              >
                <RefreshCw className="w-4 h-4" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={clearChat}
              disabled={isLoading}
              title="Clear chat"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {session.messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center">
              <MessageCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <div className="space-y-1">
                <p className="text-sm font-medium">Start a conversation!</p>
                <p className="text-xs text-gray-400">
                  Connected to {activeConnection.template.name}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <>
            {session.messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
            
            {isLoading && (
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                  <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
                </div>
                <div className="flex-1">
                  <div className="inline-block px-4 py-2 bg-gray-100 rounded-2xl rounded-bl-md">
                    <p className="text-sm text-gray-600">Thinking...</p>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Error Display */}
      {error && (
        <div className="px-4 pb-2">
          <Alert type="error" className="text-sm">
            {error}
          </Alert>
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t border-gray-200">
        <ChatInput
          onSendMessage={sendMessage}
          disabled={!isConnected}
          loading={isLoading}
          placeholder={placeholder}
        />
      </div>
    </Card>
  );
};
                  Connected to {activeConnection.template.name}