import React, { useState } from 'react';

const MessageBubble = ({ message, isUser, timestamp, type, tokenCount, conversationCount }) => {
  const [showDetails, setShowDetails] = useState(false);

  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getMessageTypeClass = () => {
    switch (type) {
      case 'welcome': return 'welcome-message';
      case 'system': return 'system-message';
      case 'error': return 'error-message';
      default: return '';
    }
  };

  return (
    <div className={`message-wrapper ${isUser ? 'user-message' : 'ai-message'} ${getMessageTypeClass()}`}>
      <div className="message-bubble" onClick={() => setShowDetails(!showDetails)}>
        <div className="message-content">
          {message}
        </div>
        
        <div className="message-footer">
          <span className="message-time">{formatTime(timestamp)}</span>
          
          {!isUser && tokenCount && (
            <span className="token-count" title="Estimated tokens">
              📝 {tokenCount}
            </span>
          )}
          
          {!isUser && conversationCount && (
            <span className="conversation-count" title="Message count in conversation">
              💬 {conversationCount}
            </span>
          )}
        </div>

        {/* Message details panel */}
        {showDetails && (
          <div className="message-details">
            <div className="detail-item">
              <strong>Time:</strong> {timestamp.toLocaleString()}
            </div>
            {!isUser && tokenCount && (
              <div className="detail-item">
                <strong>Tokens:</strong> {tokenCount}
              </div>
            )}
            <div className="detail-item">
              <strong>Characters:</strong> {message.length}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;
