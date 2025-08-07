import React from 'react';

const FeaturePanel = ({ 
  conversationMode, 
  setConversationMode, 
  creativityLevel, 
  setCreativityLevel,
  onClose 
}) => {
  return (
    <div className="feature-panel">
      <div className="panel-header">
        <h3>🎛️ Features</h3>
        <button onClick={onClose} className="close-btn">✕</button>
      </div>

      <div className="feature-section">
        <h4>💭 Conversation Mode</h4>
        <label className="switch">
          <input
            type="checkbox"
            checked={conversationMode}
            onChange={(e) => setConversationMode(e.target.checked)}
          />
          <span className="slider">
            <span className="slider-text">
              {conversationMode ? 'Context ON' : 'Context OFF'}
            </span>
          </span>
        </label>
        <p className="feature-description">
          When enabled, AI remembers previous messages in the conversation.
        </p>
      </div>

      <div className="feature-section">
        <h4>🎨 Creativity Level</h4>
        <input
          type="range"
          min="0.1"
          max="2.0"
          step="0.1"
          value={creativityLevel}
          onChange={(e) => setCreativityLevel(parseFloat(e.target.value))}
          className="creativity-slider"
        />
        <div className="slider-labels">
          <span>Conservative (0.1)</span>
          <span className="current-value">{creativityLevel}</span>
          <span>Creative (2.0)</span>
        </div>
        <p className="feature-description">
          Higher values make responses more creative and unpredictable.
        </p>
      </div>

      <div className="feature-section">
        <h4>📚 Quick Tips</h4>
        <ul className="tips-list">
          <li>💡 Use conversation mode for follow-up questions</li>
          <li>🎭 Increase creativity for storytelling</li>
          <li>📊 Check analytics to see your usage patterns</li>
          <li>💾 Export conversations for later reference</li>
        </ul>
      </div>
    </div>
  );
};

export default FeaturePanel;
