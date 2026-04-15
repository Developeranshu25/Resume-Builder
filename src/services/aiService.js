/**
 * AI-Based Resume Content Generation Module
 * Uses OpenAI API to generate professional resume content
 */

import apiConfig from './apiConfig';

class AIService {
  constructor() {
    this.baseURL = 'https://api.openai.com/v1/chat/completions';
    this.model = 'gpt-3.5-turbo'; // Can be upgraded to gpt-4 for better results
  }

  /**
   * Generate resume content using AI
   * @param {string} section - Section to generate (summary, work, project, etc.)
   * @param {object} userInput - User's input data
   * @param {string} jobDescription - Optional job description for targeted content
   * @returns {Promise<object>} Generated content
   */
  async generateResumeContent(section, userInput, jobDescription = '') {
    if (!apiConfig.isConfigured()) {
      throw new Error('API key not configured. Please set your API key first.');
    }

    const apiKey = apiConfig.getAPIKey();
    const prompt = this.buildPrompt(section, userInput, jobDescription);

    try {
      const response = await fetch(this.baseURL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            {
              role: 'system',
              content: 'You are a professional resume writing assistant. Generate concise, impactful, and ATS-friendly resume content.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.7,
          max_tokens: 500
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Failed to generate content');
      }

      const data = await response.json();
      return {
        success: true,
        content: data.choices[0].message.content.trim(),
        usage: data.usage
      };
    } catch (error) {
      console.error('AI Service Error:', error);
      return {
        success: false,
        error: error.message,
        content: null
      };
    }
  }

  /**
   * Build prompt for AI based on section and user input
   * @param {string} section - Section type
   * @param {object} userInput - User input data
   * @param {string} jobDescription - Job description
   * @returns {string} Formatted prompt
   */
  buildPrompt(section, userInput, jobDescription) {
    const prompts = {
      summary: `Write a professional resume summary (2-3 sentences) for a ${userInput.profile || 'professional'} with experience in ${userInput.skills || 'various technologies'}. ${jobDescription ? `Tailor it for this job: ${jobDescription.substring(0, 200)}` : ''}`,
      
      workExperience: `Write a professional work experience bullet point for: ${userInput.title || 'Job Title'} at ${userInput.company || 'Company'}. Responsibilities: ${userInput.responsibilities || 'general duties'}. ${jobDescription ? `Align with job requirements: ${jobDescription.substring(0, 200)}` : ''}. Use action verbs and quantify achievements.`,
      
      project: `Write a professional project description for: ${userInput.title || 'Project Title'}. Technologies: ${userInput.technologies || 'various'}. Description: ${userInput.description || 'project details'}. Format as 2-3 bullet points with action verbs.`,
      
      skills: `Based on the job description: ${jobDescription || 'general software development'}, suggest 8-10 relevant technical skills in a comma-separated format. Include both hard and soft skills.`,
      
      education: `Write a professional education entry for: ${userInput.degree || 'Degree'} from ${userInput.institution || 'Institution'} (${userInput.year || 'Year'}). ${userInput.achievements ? `Notable achievements: ${userInput.achievements}` : ''}. Keep it concise and professional.`
    };

    return prompts[section] || `Generate professional resume content for: ${JSON.stringify(userInput)}`;
  }

  /**
   * Generate multiple resume sections at once
   * @param {object} resumeData - Complete resume data object
   * @param {string} jobDescription - Optional job description
   * @returns {Promise<object>} Generated resume sections
   */
  async generateCompleteResume(resumeData, jobDescription = '') {
    const results = {};

    // Generate summary
    if (resumeData.personalData) {
      try {
        const summaryResult = await this.generateResumeContent(
          'summary',
          resumeData.personalData,
          jobDescription
        );
        results.summary = summaryResult;
      } catch (error) {
        results.summary = { success: false, error: error.message };
      }
    }

    // Generate work experience
    if (resumeData.workData && Object.keys(resumeData.workData.workTitles).length > 0) {
      try {
        const workEntries = Object.entries(resumeData.workData.workTitles).map(([key, title]) => ({
          title,
          description: resumeData.workData.workDesc[key] || ''
        }));

        results.workExperience = await Promise.all(
          workEntries.map(entry =>
            this.generateResumeContent('workExperience', entry, jobDescription)
          )
        );
      } catch (error) {
        results.workExperience = { success: false, error: error.message };
      }
    }

    return results;
  }

  /**
   * Enhance existing resume content with AI
   * @param {string} existingContent - Current resume content
   * @param {string} jobDescription - Target job description
   * @returns {Promise<object>} Enhanced content
   */
  async enhanceContent(existingContent, jobDescription = '') {
    if (!apiConfig.isConfigured()) {
      throw new Error('API key not configured');
    }

    const apiKey = apiConfig.getAPIKey();
    const prompt = `Improve and optimize this resume content to be more ATS-friendly and impactful. Original content: "${existingContent}". ${jobDescription ? `Target job: ${jobDescription.substring(0, 300)}` : ''}. Make it professional, concise, and keyword-rich.`;

    try {
      const response = await fetch(this.baseURL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            {
              role: 'system',
              content: 'You are a professional resume optimizer. Enhance content while maintaining authenticity.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.6,
          max_tokens: 400
        })
      });

      if (!response.ok) {
        throw new Error('Failed to enhance content');
      }

      const data = await response.json();
      return {
        success: true,
        enhancedContent: data.choices[0].message.content.trim()
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
}

export default new AIService();

