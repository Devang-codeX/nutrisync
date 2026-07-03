'use client';

import { useState, useRef, useEffect } from 'react';
import { useChat } from '@/lib/hooks/useChat';
import { useAISuggestions } from '@/lib/hooks/useAISuggestions';
import { Send, Plus, MessageSquare, Loader2 } from 'lucide-react';

export default function AICoachPage() {
  const {
    sessions,
    activeSession,
    messages,
    loading,
    streaming,
    currentResponse,
    sendMessage,
    loadSession,
    startNewChat,
  } = useChat();

  const { suggestions } = useAISuggestions();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, currentResponse]);

  const handleSend = () => {
    if (input.trim() && !streaming) {
      sendMessage(input);
      setInput('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInput(suggestion);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="h-screen flex overflow-hidden bg-gray-50">
      {/* Left Panel - Sessions List (Desktop only) */}
      <div className="hidden md:flex flex-col w-64 bg-white border-r border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <button
            onClick={startNewChat}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-nutrisync-green-400 text-nutrisync-green-900 rounded-lg hover:bg-nutrisync-green-700 hover:text-white transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Chat
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="p-4 space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 bg-gray-100 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : sessions.length > 0 ? (
            <div className="p-2 space-y-1">
              {sessions.map((session) => (
                <button
                  key={session.id}
                  onClick={() => loadSession(session.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                    activeSession?.id === session.id
                      ? 'bg-nutrisync-green-50 text-nutrisync-green-900'
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  <div className="font-medium text-sm truncate">{session.title}</div>
                  <div className="text-xs text-gray-500">{formatDate(session.updated_at)}</div>
                </button>
              ))}
            </div>
          ) : (
            <div className="p-4 text-center text-gray-500 text-sm">
              No chat history yet
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full">
        {/* Mobile Header */}
        <div className="md:hidden flex items-center justify-between p-4 bg-white border-b border-gray-200">
          <button
            onClick={startNewChat}
            className="flex items-center gap-2 text-nutrisync-green-600"
          >
            <Plus className="w-5 h-5" />
            <span className="font-medium">New Chat</span>
          </button>
          <MessageSquare className="w-5 h-5 text-gray-400" />
        </div>

        {/* Messages List */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="max-w-3xl mx-auto space-y-4">
            {messages.length === 0 && !streaming && (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-nutrisync-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MessageSquare className="w-8 h-8 text-nutrisync-green-600" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                  AI Wellness Coach
                </h2>
                <p className="text-gray-600 mb-6">
                  Your personal wellness assistant. Ask me anything about nutrition, fitness, or mental health.
                </p>
                
                {/* Suggestion Chips */}
                {suggestions.length > 0 && (
                  <div className="flex flex-wrap justify-center gap-2">
                    {suggestions.map((suggestion, index) => (
                      <button
                        key={index}
                        onClick={() => handleSuggestionClick(suggestion)}
                        className="px-4 py-2 bg-white border border-gray-300 rounded-full text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                    message.role === 'user'
                      ? 'bg-nutrisync-green-400 text-nutrisync-green-900'
                      : 'bg-gray-50 text-gray-900'
                  }`}
                >
                  {message.role === 'assistant' && (
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 bg-nutrisync-green-400 rounded-full flex items-center justify-center">
                        <span className="text-xs font-bold text-nutrisync-green-900">N</span>
                      </div>
                      <span className="text-xs font-medium text-gray-600">NutriSync</span>
                    </div>
                  )}
                  <div className="whitespace-pre-wrap text-sm leading-relaxed">
                    {message.content}
                  </div>
                </div>
              </div>
            ))}

            {/* Streaming Response */}
            {streaming && currentResponse && (
              <div className="flex justify-start">
                <div className="max-w-[80%] rounded-2xl px-4 py-3 bg-gray-50 text-gray-900">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-6 h-6 bg-nutrisync-green-400 rounded-full flex items-center justify-center">
                      <span className="text-xs font-bold text-nutrisync-green-900">N</span>
                    </div>
                    <span className="text-xs font-medium text-gray-600">NutriSync</span>
                  </div>
                  <div className="whitespace-pre-wrap text-sm leading-relaxed">
                    {currentResponse}
                    <span className="inline-flex gap-1 ml-1">
                      <span className="w-1 h-1 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1 h-1 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1 h-1 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-gray-200">
          <div className="max-w-3xl mx-auto">
            {/* Suggestion Chips (show only when chat is empty) */}
            {messages.length === 0 && !streaming && (
              <div className="flex flex-wrap gap-2 mb-3">
                {['Plan my meals 🥗', "I'm stressed 😮‍💨", 'Review my week 📊', 'Book a consultation 📅'].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-full text-sm text-gray-700 transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask your wellness coach..."
                disabled={streaming}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-nutrisync-green-400 disabled:opacity-50"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || streaming}
                className="px-4 py-3 bg-nutrisync-green-400 text-nutrisync-green-900 rounded-lg hover:bg-nutrisync-green-700 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {streaming ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
