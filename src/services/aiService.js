import axios from 'axios';
import BASE_URL from '../components/BASE_URL';

/**
 * AI Service to handle goal suggestions and insights
 */
const aiService = {
  /**
   * Get goal suggestions based on a user idea or title
   * @param {string} prompt - The goal idea or title
   * @returns {Promise<Object>} - Suggested title, frequency, and steps
   */
  getGoalSuggestion: async (prompt) => {
    try {
      const response = await axios.post(`${BASE_URL}/ai/suggest-goal`, { text: prompt });
      if (response.data && response.data.success) {
        return response.data.data;
      }
      throw new Error(response.data?.message || 'Failed to get suggestion');
    } catch (error) {
      console.error('AI Suggestion Error:', error);
      throw error;
    }
  },

  /**
   * Get AI-generated insights based on progress data
   * @param {Array} progressData - User's goal progress data
   * @returns {Promise<Array>} - List of insights (strings)
   */
  getGoalInsights: async (progressData) => {
    try {
      // Ensure we send an array for the history, even if empty
      const history = Array.isArray(progressData) ? progressData : [];
      
      const payload = { 
        progressData: history
      };
      
      const response = await axios.post(`${BASE_URL}/ai/insight`, payload);
      if (response.data && response.data.success) {
        return response.data.data.insights || [];
      }
      throw new Error(response.data?.message || 'Failed to get insights');
    } catch (error) {
      console.error('AI Insights Error:', error);
      throw error;
    }
  }
};

export default aiService;
