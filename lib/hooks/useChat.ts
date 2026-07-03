import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

interface Session {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export function useChat() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [activeSession, setActiveSession] = useState<Session | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [currentResponse, setCurrentResponse] = useState('');

  // Fetch sessions on mount
  useEffect(() => {
    if (user) {
      fetchSessions();
    }
  }, [user]);

  const fetchSessions = async () => {
    try {
      const response = await fetch(`/api/ai-coach/sessions?userId=${user?.id}`);
      const data = await response.json();
      setSessions(data.sessions || []);
      
      // Set most recent session as active if none selected
      if (data.sessions && data.sessions.length > 0 && !activeSession) {
        setActiveSession(data.sessions[0]);
      }
    } catch (error) {
      console.error('Error fetching sessions:', error);
    }
  };

  const createSession = async (firstMessage: string) => {
    try {
      setLoading(true);
      const response = await fetch('/api/ai-coach/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user?.id, firstMessage }),
      });
      const data = await response.json();
      
      const newSession = data.session;
      setSessions([newSession, ...sessions]);
      setActiveSession(newSession);
      setMessages([]);
      
      return newSession;
    } catch (error) {
      console.error('Error creating session:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const loadSession = async (sessionId: string) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/ai-coach/sessions/${sessionId}/messages?userId=${user?.id}`);
      const data = await response.json();
      setMessages(data.messages || []);
      setActiveSession(sessions.find(s => s.id === sessionId) || null);
    } catch (error) {
      console.error('Error loading session:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (message: string) => {
    if (!message.trim() || streaming) return;

    // Create session if none exists
    let session = activeSession;
    if (!session) {
      session = await createSession(message);
    }

    if (!session) {
      console.error('Failed to create session');
      return;
    }

    // Add user message to UI immediately
    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: message,
      created_at: new Date().toISOString(),
    };
    setMessages([...messages, userMessage]);
    setCurrentResponse('');
    setStreaming(true);

    try {
      const response = await fetch('/api/ai-coach/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: session.id,
          message,
          userId: user?.id,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      // Stream response
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          const chunk = decoder.decode(value);
          setCurrentResponse(prev => prev + chunk);
        }
      }

      // Add AI message to messages
      const aiMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: currentResponse,
        created_at: new Date().toISOString(),
      };
      setMessages(prev => [...prev, aiMessage]);
      setCurrentResponse('');

      // Refresh sessions to update order
      await fetchSessions();

    } catch (error) {
      console.error('Error sending message:', error);
      setCurrentResponse('');
    } finally {
      setStreaming(false);
    }
  };

  const startNewChat = () => {
    setActiveSession(null);
    setMessages([]);
    setCurrentResponse('');
  };

  return {
    sessions,
    activeSession,
    messages,
    loading,
    streaming,
    currentResponse,
    sendMessage,
    loadSession,
    startNewChat,
  };
}
