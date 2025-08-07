import React, { useState, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { sendMessage, exportConversation, getAnalytics } from '../utils/api';
import MessageBubble from './MessageBubble';
import InputBox from './InputBox';
import FeaturePanel from './FeaturePanel';
import AnalyticsPanel from './AnalyticsPanel';

// LocalStorage keys
const STORAGE_KEYS = {
  RECENT_QUESTIONS: 'askme_recent_questions',
  SESSION_ID: 'askme_session_id',
  REQUEST_COUNT: 'askme_request_count',
  DARK_MODE: 'askme_dark_mode',
  CONVERSATION_HISTORY: 'askme_conversation_history'
};

const ChatInterface = () => {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState('');
  const [remainingRequests, setRemainingRequests] = useState(5);
  const [recentQuestions, setRecentQuestions] = useState([]);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showFeatures, setShowFeatures] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [conversationMode, setConversationMode] = useState(true);
  const [creativityLevel, setCreativityLevel] = useState(0.7);
  const [isTyping, setIsTyping] = useState(false);
  const [analytics, setAnalytics] = useState(null);
  
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  useEffect(() => {
    initializeSession();
    loadUserPreferences();
    loadConversationHistory();
    
    // Load recent questions from localStorage
    const stored = localStorage.getItem(STORAGE_KEYS.RECENT_QUESTIONS);
    if (stored) {
      setRecentQuestions(JSON.parse(stored));
    }

    // Add welcome message
    setMessages([{
      id: uuidv4(),
      text: "🤖 Hello! I'm your enhanced AI assistant with conversation memory, analytics, and much more! Ask me anything!",
      isUser: false,
      timestamp: new Date(),
      type: 'welcome'
    }]);
  }, []);

  const initializeSession = () => {
    let storedSessionId = sessionStorage.getItem(STORAGE_KEYS.SESSION_ID);
    if (!storedSessionId) {
      storedSessionId = uuidv4();
      sessionStorage.setItem(STORAGE_KEYS.SESSION_ID, storedSessionId);
    }
    setSessionId(storedSessionId);

    // Load request count
    const savedCount = sessionStorage.getItem(STORAGE_KEYS.REQUEST_COUNT);
    if (savedCount) {
      setRemainingRequests(5 - parseInt(savedCount));
    }
  };

  const loadUserPreferences = () => {
    const darkMode = localStorage.getItem(STORAGE_KEYS.DARK_MODE) === 'true';
    setIsDarkMode(darkMode);
    
    if (darkMode) {
      document.body.classList.add('dark-mode');
    }
  };

  const loadConversationHistory = () => {
    const history = localStorage.getItem(STORAGE_KEYS.CONVERSATION_HISTORY);
    if (history) {
      const parsed = JSON.parse(history);
      if (parsed.sessionId === sessionId && parsed.messages) {
        setMessages(prev => [...prev, ...parsed.messages]);
      }
    }
  };

  const saveConversationHistory = (newMessages) => {
    const history = {
      sessionId: sessionId,
      messages: newMessages.slice(-20), // Keep last 20 messages
      lastUpdated: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEYS.CONVERSATION_HISTORY, JSON.stringify(history));
  };

  const saveQuestionToRecent = (question) => {
    const updated = [question, ...recentQuestions.filter(q => q !== question)].slice(0, 3);
    setRecentQuestions(updated);
    localStorage.setItem(STORAGE_KEYS.RECENT_QUESTIONS, JSON.stringify(updated));
  };

  const updateRequestCount = () => {
    const currentCount = parseInt(sessionStorage.getItem(STORAGE_KEYS.REQUEST_COUNT) || '0');
    const newCount = currentCount + 1;
    sessionStorage.setItem(STORAGE_KEYS.REQUEST_COUNT, newCount.toString());
    setRemainingRequests(5 - newCount);
  };

  const toggleDarkMode = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    localStorage.setItem(STORAGE_KEYS.DARK_MODE, newMode.toString());
    
    if (newMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  };

  const handleSendMessage = async (messageText) => {
    if (!messageText.trim() || isLoading || remainingRequests <= 0) {
      return;
    }

    const userMessage = {
      id: uuidv4(),
      text: messageText,
      isUser: true,
      timestamp: new Date(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsLoading(true);
    setIsTyping(true);

    try {
      const response = await sendMessage(messageText, sessionId, {
        conversation_mode: conversationMode,
        creativity_level: creativityLevel
      });
      
      setTimeout(() => {
        setIsTyping(false);
        
        const aiMessage = {
          id: response.message_id || uuidv4(),
          text: response.response,
          isUser: false,
          timestamp: new Date(),
          tokenCount: response.estimated_tokens,
          conversationCount: response.conversation_count
        };

        const finalMessages = [...updatedMessages, aiMessage];
        setMessages(finalMessages);
        saveConversationHistory(finalMessages);
        setRemainingRequests(response.remaining_requests);
        saveQuestionToRecent(messageText);
        updateRequestCount();
      }, 1000 + Math.random() * 2000); // Simulate typing delay
      
    } catch (error) {
      setIsTyping(false);
      const errorMessage = {
        id: uuidv4(),
        text: `❌ Error: ${error.message}`,
        isUser: false,
        timestamp: new Date(),
        type: 'error'
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuestionClick = (question) => {
    if (!isLoading && remainingRequests > 0) {
      handleSendMessage(question);
      inputRef.current?.focus();
    }
  };

  const handleExportConversation = async () => {
    try {
      const exportData = await exportConversation(sessionId);
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `askme-conversation-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const handleLoadAnalytics = async () => {
    try {
      const analyticsData = await getAnalytics(sessionId);
      setAnalytics(analyticsData);
      setShowAnalytics(true);
    } catch (error) {
      console.error('Analytics failed:', error);
    }
  };

  const clearConversation = () => {
    if (window.confirm('Are you sure you want to clear the conversation?')) {
      setMessages([{
        id: uuidv4(),
        text: "🔄 Conversation cleared! How can I help you?",
        isUser: false,
        timestamp: new Date(),
        type: 'system'
      }]);
      localStorage.removeItem(STORAGE_KEYS.CONVERSATION_HISTORY);
    }
  };

  return (
    <div className={`chat-app ${isDarkMode ? 'dark-mode' : ''}`}>
      {/* Header with enhanced controls */}
      <div className="chat-header">
        <div className="header-left">
          <h1>🤖 AskMe Bot Enhanced</h1>
          <span className="session-info">Session: {remainingRequests}/5 requests</span>
        </div>
        
        <div className="header-controls">
          <button 
            onClick={toggleDarkMode} 
            className="control-btn"
            title="Toggle dark mode"
          >
            {isDarkMode ? '🌞' : '🌙'}
          </button>
          
          <button 
            onClick={() => setShowFeatures(!showFeatures)} 
            className="control-btn"
            title="Features panel"
          >
            ⚙️
          </button>
          
          <button 
            onClick={handleLoadAnalytics} 
            className="control-btn"
            title="View analytics"
          >
            📊
          </button>
          
          <button 
            onClick={handleExportConversation} 
            className="control-btn"
            title="Export conversation"
          >
            💾
          </button>
          
          <button 
            onClick={clearConversation} 
            className="control-btn danger"
            title="Clear conversation"
          >
            🗑️
          </button>
        </div>
      </div>

      <div className="chat-body">
        {/* Side panels */}
        {showFeatures && (
          <FeaturePanel 
            conversationMode={conversationMode}
            setConversationMode={setConversationMode}
            creativityLevel={creativityLevel}
            setCreativityLevel={setCreativityLevel}
            onClose={() => setShowFeatures(false)}
          />
        )}

        {showAnalytics && analytics && (
          <AnalyticsPanel 
            analytics={analytics}
            onClose={() => setShowAnalytics(false)}
          />
        )}

        {/* Main chat area */}
        <div className="chat-main">
          {/* Recent questions */}
          {recentQuestions.length > 0 && (
            <div className="recent-questions">
              <p className="recent-title">💡 Recent questions:</p>
              <div className="questions-list">
                {recentQuestions.map((question, index) => (
                  <button
                    key={index}
                    onClick={() => handleQuestionClick(question)}
                    disabled={isLoading || remainingRequests <= 0}
                    className="recent-question-btn"
                    title={question}
                  >
                    {question.length > 40 ? `${question.substring(0, 40)}...` : question}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Rate limit warning */}
          {remainingRequests <= 1 && remainingRequests > 0 && (
            <div className="warning-banner">
              ⚠️ Only {remainingRequests} request remaining in this session!
            </div>
          )}
          
          {remainingRequests === 0 && (
            <div className="error-banner">
              🚫 Rate limit reached. Please refresh the page or wait an hour for a new session.
            </div>
          )}

          {/* Messages */}
          <div className="messages-container">
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message.text}
                isUser={message.isUser}
                timestamp={message.timestamp}
                type={message.type}
                tokenCount={message.tokenCount}
                conversationCount={message.conversationCount}
              />
            ))}
            
            {/* Typing indicator */}
            {isTyping && (
              <div className="typing-indicator">
                <div className="typing-bubble">
                  <div className="typing-animation">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                  <span className="typing-text">AI is thinking...</span>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Input area */}
          <InputBox
            ref={inputRef}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            remainingRequests={remainingRequests}
            placeholder={
              remainingRequests === 0 
                ? "Rate limit reached - refresh page for new session" 
                : "Type your message... (Enhanced AI with memory)"
            }
          />
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
