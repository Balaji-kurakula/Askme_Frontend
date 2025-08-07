import React, { useState, forwardRef } from 'react';

const InputBox = forwardRef(({ onSendMessage, isLoading, remainingRequests, placeholder }, ref) => {
  const [message, setMessage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const emojis = ['😊', '🤔', '😄', '👍', '❤️', '🎉', '🚀', '💡', '🌟', '🔥'];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim() && !isLoading && remainingRequests > 0) {
      onSendMessage(message.trim());
      setMessage('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const addEmoji = (emoji) => {
    setMessage(prev => prev + emoji);
    setShowEmojiPicker(false);
    ref?.current?.focus();
  };

  const suggestedQuestions = [
    "What's the weather like?",
    "Tell me a joke",
    "How does AI work?",
    "Write a short poem",
    "Explain quantum computing"
  ];

  return (
    <div className="input-container">
      {/* Suggested questions */}
      <div className="suggested-questions">
        {suggestedQuestions.map((question, index) => (
          <button
            key={index}
            className="suggested-question"
            onClick={() => onSendMessage(question)}
            disabled={isLoading || remainingRequests <= 0}
          >
            {question}
          </button>
        ))}
      </div>

      <div className="input-wrapper">
        <div className="input-controls">
          {/* Emoji picker */}
          <div className="emoji-picker-container">
            <button
              type="button"
              className="emoji-btn"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            >
              😀
            </button>
            
            {showEmojiPicker && (
              <div className="emoji-picker">
                {emojis.map((emoji, index) => (
                  <button
                    key={index}
                    className="emoji-option"
                    onClick={() => addEmoji(emoji)}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Text input */}
          <textarea
            ref={ref}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={placeholder}
            disabled={isLoading || remainingRequests <= 0}
            className="message-input"
            rows="1"
            style={{
              resize: 'none',
              minHeight: '40px',
              maxHeight: '120px',
              overflowY: message.split('\n').length > 3 ? 'scroll' : 'hidden'
            }}
          />

          {/* Send button */}
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={!message.trim() || isLoading || remainingRequests <= 0}
            className="send-button"
            title="Send message (Enter)"
          >
            {isLoading ? '⏳' : '🚀'}
          </button>
        </div>

        {/* Character count */}
        <div className="input-info">
          <span className="char-count">{message.length}/1000</span>
          <span className="requests-left">Requests left: {remainingRequests}</span>
        </div>
      </div>
    </div>
  );
});

InputBox.displayName = 'InputBox';

export default InputBox;
