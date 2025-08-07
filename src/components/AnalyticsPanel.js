import React from 'react';

const AnalyticsPanel = ({ analytics, onClose }) => {
  return (
    <div className="analytics-panel">
      <div className="panel-header">
        <h3>📊 Session Analytics</h3>
        <button onClick={onClose} className="close-btn">✕</button>
      </div>

      <div className="analytics-content">
        <div className="stat-card">
          <div className="stat-number">{analytics.total_queries}</div>
          <div className="stat-label">Total Queries</div>
        </div>

        <div className="stat-card">
          <div className="stat-number">{analytics.average_response_time}s</div>
          <div className="stat-label">Avg Response Time</div>
        </div>

        <div className="stat-card">
          <div className="stat-number">
            {new Date(analytics.session_start_time).toLocaleTimeString()}
          </div>
          <div className="stat-label">Session Started</div>
        </div>

        <div className="analytics-section">
          <h4>🏷️ Common Topics</h4>
          {analytics.most_common_topics.length > 0 ? (
            <ul>
              {analytics.most_common_topics.map((topic, index) => (
                <li key={index}>{topic}</li>
              ))}
            </ul>
          ) : (
            <p>No topics identified yet</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPanel;
