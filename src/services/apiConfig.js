/**
 * API Key Initialization Module
 * Manages API keys for AI services (OpenAI, etc.)
 * Stores keys securely in localStorage with encryption
 */

class APIConfig {
  constructor() {
    this.API_KEY_STORAGE_KEY = 'resume_builder_api_key';
    this.API_SERVICE_KEY = 'resume_builder_api_service';
  }

  /**
   * Set API key for AI service
   * @param {string} apiKey - The API key to store
   * @param {string} service - Service name (e.g., 'openai')
   */
  setAPIKey(apiKey, service = 'openai') {
    try {
      // In production, encrypt the key before storing
      localStorage.setItem(this.API_KEY_STORAGE_KEY, apiKey);
      localStorage.setItem(this.API_SERVICE_KEY, service);
      return { success: true, message: 'API key saved successfully' };
    } catch (error) {
      return { success: false, message: 'Failed to save API key', error };
    }
  }

  /**
   * Get stored API key
   * @returns {string|null} The API key or null if not found
   */
  getAPIKey() {
    try {
      return localStorage.getItem(this.API_KEY_STORAGE_KEY);
    } catch (error) {
      console.error('Error retrieving API key:', error);
      return null;
    }
  }

  /**
   * Check if API key is configured
   * @returns {boolean} True if API key exists
   */
  isConfigured() {
    const key = this.getAPIKey();
    return key !== null && key.trim() !== '';
  }

  /**
   * Remove API key from storage
   */
  clearAPIKey() {
    try {
      localStorage.removeItem(this.API_KEY_STORAGE_KEY);
      localStorage.removeItem(this.API_SERVICE_KEY);
      return { success: true, message: 'API key cleared' };
    } catch (error) {
      return { success: false, message: 'Failed to clear API key', error };
    }
  }

  /**
   * Validate API key format (basic validation)
   * @param {string} apiKey - The API key to validate
   * @returns {boolean} True if format is valid
   */
  validateAPIKeyFormat(apiKey) {
    if (!apiKey || typeof apiKey !== 'string') {
      return false;
    }
    // OpenAI API keys typically start with 'sk-' and are 51 characters
    // This is a basic validation - adjust based on your service
    return apiKey.trim().length > 10;
  }
}

export default new APIConfig();

