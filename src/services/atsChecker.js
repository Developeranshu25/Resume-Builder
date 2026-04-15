/**
 * ATS (Applicant Tracking System) Check Module
 * Analyzes resume content for ATS compatibility
 */

class ATSChecker {
  constructor() {
    // Common ATS-friendly keywords
    this.atsKeywords = [
      'leadership', 'management', 'communication', 'problem solving',
      'teamwork', 'analytical', 'strategic', 'innovative', 'results-driven',
      'collaboration', 'project management', 'data analysis', 'customer service'
    ];

    // ATS-unfriendly elements
    this.unfriendlyElements = {
      tables: 'Tables may not parse correctly in ATS systems',
      images: 'Images and graphics are not readable by ATS',
      headersFooters: 'Headers and footers may be ignored',
      columns: 'Multi-column layouts can confuse ATS parsers',
      specialCharacters: 'Special characters (except basic punctuation) may cause issues',
      fonts: 'Uncommon fonts may not be recognized'
    };
  }

  /**
   * Perform comprehensive ATS check on resume
   * @param {object} resumeData - Complete resume data object
   * @returns {object} ATS analysis results
   */
  checkATSCompatibility(resumeData) {
    const checks = {
      score: 0,
      maxScore: 100,
      issues: [],
      suggestions: [],
      strengths: [],
      keywordMatch: 0,
      keywordTotal: this.atsKeywords.length
    };

    // Check 1: Keyword presence
    const resumeText = this.extractText(resumeData);
    const foundKeywords = this.atsKeywords.filter(keyword =>
      resumeText.toLowerCase().includes(keyword.toLowerCase())
    );
    checks.keywordMatch = foundKeywords.length;
    checks.score += (foundKeywords.length / this.atsKeywords.length) * 30;

    if (foundKeywords.length < 5) {
      checks.issues.push({
        type: 'keyword',
        severity: 'medium',
        message: `Only ${foundKeywords.length} common ATS keywords found. Consider adding more relevant keywords.`,
        suggestion: 'Add industry-specific keywords and action verbs'
      });
    } else {
      checks.strengths.push('Good keyword optimization');
    }

    // Check 2: Contact information completeness
    const contactInfo = this.checkContactInfo(resumeData.personalData);
    checks.score += contactInfo.score;
    checks.issues.push(...contactInfo.issues);
    checks.strengths.push(...contactInfo.strengths);

    // Check 3: Section completeness
    const sections = this.checkSections(resumeData);
    checks.score += sections.score;
    checks.issues.push(...sections.issues);
    checks.strengths.push(...sections.strengths);

    // Check 4: Content length and formatting
    const formatting = this.checkFormatting(resumeData);
    checks.score += formatting.score;
    checks.issues.push(...formatting.issues);
    checks.suggestions.push(...formatting.suggestions);

    // Check 5: File format recommendations
    checks.suggestions.push({
      type: 'format',
      message: 'For best ATS compatibility, export as PDF with standard fonts (Arial, Calibri, Times New Roman)',
      priority: 'high'
    });

    // Calculate final score
    checks.score = Math.min(Math.round(checks.score), 100);
    checks.grade = this.getGrade(checks.score);

    return checks;
  }

  /**
   * Extract all text from resume data
   * @param {object} resumeData - Resume data
   * @returns {string} Combined text
   */
  extractText(resumeData) {
    let text = '';

    if (resumeData.personalData) {
      text += `${resumeData.personalData.name || ''} `;
      text += `${resumeData.personalData.summary || ''} `;
      text += `${resumeData.personalData.skill || ''} `;
    }

    if (resumeData.workData) {
      Object.values(resumeData.workData.workTitles || {}).forEach(title => {
        text += `${title} `;
      });
      Object.values(resumeData.workData.workDesc || {}).forEach(desc => {
        text += `${desc} `;
      });
    }

    if (resumeData.projectData) {
      Object.values(resumeData.projectData.projectTitles || {}).forEach(title => {
        text += `${title} `;
      });
      Object.values(resumeData.projectData.projectDesc || {}).forEach(desc => {
        text += `${desc} `;
      });
    }

    if (resumeData.educationData) {
      Object.values(resumeData.educationData.educationTitles || {}).forEach(title => {
        text += `${title} `;
      });
    }

    return text;
  }

  /**
   * Check contact information completeness
   * @param {object} personalData - Personal data object
   * @returns {object} Check results
   */
  checkContactInfo(personalData) {
    const result = { score: 0, issues: [], strengths: [] };
    const required = ['name', 'email', 'phone'];
    const optional = ['address', 'profile'];

    required.forEach(field => {
      if (personalData && personalData[field] && personalData[field].trim() !== '') {
        result.score += 5;
        result.strengths.push(`${field.charAt(0).toUpperCase() + field.slice(1)} is provided`);
      } else {
        result.issues.push({
          type: 'contact',
          severity: 'high',
          message: `Missing ${field} - Required for ATS systems`,
          suggestion: `Add your ${field}`
        });
      }
    });

    optional.forEach(field => {
      if (personalData && personalData[field] && personalData[field].trim() !== '') {
        result.score += 2;
      }
    });

    return result;
  }

  /**
   * Check resume sections completeness
   * @param {object} resumeData - Resume data
   * @returns {object} Check results
   */
  checkSections(resumeData) {
    const result = { score: 0, issues: [], strengths: [] };
    let sectionsPresent = 0;
    const totalSections = 5;

    // Check for summary
    if (resumeData.personalData?.summary && resumeData.personalData.summary.trim() !== '') {
      sectionsPresent++;
      result.strengths.push('Professional summary included');
    } else {
      result.issues.push({
        type: 'section',
        severity: 'medium',
        message: 'Missing professional summary',
        suggestion: 'Add a 2-3 sentence professional summary'
      });
    }

    // Check for work experience
    if (resumeData.workData && Object.keys(resumeData.workData.workTitles || {}).length > 0) {
      sectionsPresent++;
      result.strengths.push('Work experience included');
    } else {
      result.issues.push({
        type: 'section',
        severity: 'high',
        message: 'Missing work experience section',
        suggestion: 'Add at least one work experience entry'
      });
    }

    // Check for education
    if (resumeData.educationData && Object.keys(resumeData.educationData.educationTitles || {}).length > 0) {
      sectionsPresent++;
      result.strengths.push('Education section included');
    } else {
      result.issues.push({
        type: 'section',
        severity: 'medium',
        message: 'Missing education section',
        suggestion: 'Add your educational background'
      });
    }

    // Check for skills
    if (resumeData.personalData?.skill && resumeData.personalData.skill.trim() !== '') {
      sectionsPresent++;
      result.strengths.push('Skills section included');
    } else {
      result.issues.push({
        type: 'section',
        severity: 'high',
        message: 'Missing skills section',
        suggestion: 'Add relevant technical and soft skills'
      });
    }

    result.score = (sectionsPresent / totalSections) * 20;
    return result;
  }

  /**
   * Check formatting and content quality
   * @param {object} resumeData - Resume data
   * @returns {object} Check results
   */
  checkFormatting(resumeData) {
    const result = { score: 0, issues: [], suggestions: [] };
    const text = this.extractText(resumeData);

    // Check content length
    const wordCount = text.split(/\s+/).filter(word => word.length > 0).length;
    if (wordCount < 200) {
      result.issues.push({
        type: 'content',
        severity: 'medium',
        message: 'Resume content is too brief',
        suggestion: 'Add more detailed descriptions and achievements'
      });
    } else if (wordCount > 1000) {
      result.issues.push({
        type: 'content',
        severity: 'low',
        message: 'Resume may be too long for ATS systems',
        suggestion: 'Keep resume to 1-2 pages, focus on most relevant information'
      });
    } else {
      result.score += 10;
      result.suggestions.push({
        type: 'format',
        message: 'Good content length for ATS systems',
        priority: 'info'
      });
    }

    // Check for action verbs
    const actionVerbs = ['managed', 'developed', 'created', 'implemented', 'led', 'improved', 'achieved', 'designed'];
    const hasActionVerbs = actionVerbs.some(verb => text.toLowerCase().includes(verb));
    if (hasActionVerbs) {
      result.score += 10;
      result.suggestions.push({
        type: 'content',
        message: 'Good use of action verbs',
        priority: 'info'
      });
    } else {
      result.issues.push({
        type: 'content',
        severity: 'medium',
        message: 'Consider using more action verbs',
        suggestion: 'Start bullet points with action verbs (e.g., "Developed", "Managed", "Created")'
      });
    }

    return result;
  }

  /**
   * Get grade based on score
   * @param {number} score - ATS score
   * @returns {string} Grade
   */
  getGrade(score) {
    if (score >= 90) return 'A+';
    if (score >= 80) return 'A';
    if (score >= 70) return 'B';
    if (score >= 60) return 'C';
    if (score >= 50) return 'D';
    return 'F';
  }

  /**
   * Compare resume against job description
   * @param {object} resumeData - Resume data
   * @param {string} jobDescription - Job description text
   * @returns {object} Match analysis
   */
  matchJobDescription(resumeData, jobDescription) {
    const resumeText = this.extractText(resumeData);
    const jobText = jobDescription.toLowerCase();
    const jobWords = jobText.split(/\s+/).filter(word => word.length > 3);

    const matchedKeywords = jobWords.filter(word =>
      resumeText.toLowerCase().includes(word.toLowerCase())
    );

    const matchPercentage = (matchedKeywords.length / jobWords.length) * 100;

    return {
      matchPercentage: Math.round(matchPercentage),
      matchedKeywords: matchedKeywords.slice(0, 10),
      missingKeywords: jobWords
        .filter(word => !resumeText.toLowerCase().includes(word.toLowerCase()))
        .slice(0, 10),
      suggestion: matchPercentage < 50
        ? 'Consider adding more keywords from the job description to improve ATS match'
        : 'Good keyword alignment with job description'
    };
  }
}

export default new ATSChecker();

