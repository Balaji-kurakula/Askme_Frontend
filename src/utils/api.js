import axios from 'axios';

const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://your-backend-url.com' 
  : 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const sendMessage = async (message, sessionId, options = {}) => {
  try {
    const response = await api.post('/chat', {
      message,
      session_id: sessionId,
      conversation_mode: options.conversation_mode ?? true,
      creativity_level: options.creativity_level ?? 0.7
    });
    return response.data;
  } catch (error) {
    if (error.response?.status === 429) {
      throw new Error('Rate limit exceeded. You can only send 5 messages per session.');
    }
    throw new Error(error.response?.data?.detail || 'Failed to send message');
  }
};

export const exportConversation = async (sessionId) => {
  try {
    const response = await api.get(`/conversation/${sessionId}/export`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Failed to export conversation');
  }
};

export const getAnalytics = async (sessionId) => {
  try {
    const response = await api.get(`/analytics/${sessionId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Failed to get analytics');
  }
};

export const clearConversation = async (sessionId) => {
  try {
    await api.delete(`/conversation/${sessionId}`);
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Failed to clear conversation');
  }
};

export default api;
