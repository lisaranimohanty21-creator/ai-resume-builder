// Resume data extraction service


// Note: pdf-parse is a Node.js library and doesn't work in browser
// We'll use a hybrid approach: try client-side extraction first, fallback to API
export class ResumeExtractor {
  static async extractFromFile(file) {
    try {
      let text = '';
      
      if (file.type === 'application/pdf') {
        text = await this.extractFromPDF(file);
      } else if (file.type.includes('document') || file.name.endsWith('.docx')) {
        text = await this.extractFromWord(file);
      } else {
        throw new Error('Unsupported file type. Please upload PDF or Word document.');
      }
      
      return this.parseResumeText(text);
    } catch (error) {
      console.error('Resume extraction error:', error);
      throw new Error('Failed to extract resume data: ' + error.message);
    }
  }
  
  static async extractFromPDF(file) {
    // Try server-side extraction first (more reliable with pdf-parse)
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('/api/extract-pdf', {
        method: 'POST',
        body: formData
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.text && data.text.trim()) {
          console.log(`Extracted ${data.pages} pages from PDF using server-side parser`);
          return data.text;
        }
      }
    } catch (apiError) {
      console.warn('Server-side PDF extraction failed, falling back to client-side:', apiError);
    }
    
    // Fallback: Client-side extraction with improved patterns
    try {
      const arrayBuffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      
      // Try to extract text from PDF stream objects
      const text = new TextDecoder().decode(uint8Array);
      
      // Look for text between BT (Begin Text) and ET (End Text) operators
      const textBlocks = [];
      const btPattern = /BT\s+(.*?)\s+ET/gs;
      let match;
      
      while ((match = btPattern.exec(text)) !== null) {
        const block = match[1];
        // Extract text from Tj and TJ operators
        const tjPattern = /\((.*?)\)\s*Tj/g;
        const tjMatch = block.match(tjPattern);
        if (tjMatch) {
          tjMatch.forEach(tj => {
            const content = tj.match(/\((.*?)\)/);
            if (content && content[1]) {
              textBlocks.push(content[1]);
            }
          });
        }
      }
      
      // If BT/ET extraction yielded results, use it
      if (textBlocks.length > 0) {
        return textBlocks.join('\n').replace(/\\[rn]/g, '\n').trim();
      }
      
      // Fallback: Extract readable ASCII text
      const asciiText = text.replace(/[^\x20-\x7E\n]/g, '');
      const textMatches = asciiText.match(/[A-Za-z0-9\s@.\-()]+/g) || [];
      return textMatches.filter(match => match.length > 10).join('\n');
    } catch (error) {
      console.error('PDF extraction error:', error);
      return '';
    }
  }
  
  static async extractFromWord(file) {
    // Always use backend API for DOCX extraction
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await fetch('/api/extract-docx', {
        method: 'POST',
        body: formData
      });
      if (response.ok) {
        const data = await response.json();
        return data.text || '';
      } else {
        throw new Error('Failed to extract DOCX text via API.');
      }
    } catch (error) {
      console.error('DOCX extraction error:', error);
      return '';
    }
  }
  
  static parseResumeText(text) {
    console.log('Parsing resume text:', text.substring(0, 200) + '...');
    
    const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    const fullText = text.toLowerCase();
    
    return {
      personalInfo: this.extractPersonalInfo(lines, fullText),
      summary: this.extractSummary(lines, fullText),
      experience: this.extractExperience(lines, fullText),
      education: this.extractEducation(lines, fullText),
      skills: this.extractSkills(lines, fullText),
      projects: this.extractProjects(lines, fullText),
      certifications: this.extractCertifications(lines, fullText)
    };
  }
  
  static extractPersonalInfo(lines, fullText) {
    const personalInfo = {
      name: '',
      email: '',
      phone: '',
      location: '',
      linkedin: '',
      github: ''
    };
    
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
    const emailMatch = fullText.match(emailRegex);
    if (emailMatch) {
      personalInfo.email = emailMatch[0];
    }
    
    const phoneRegex = /(\+?1?[-.\s]?)?(\(?[0-9]{3}\)?[-.\s]?[0-9]{3}[-.\s]?[0-9]{4})/;
    const phoneMatch = fullText.match(phoneRegex);
    if (phoneMatch) {
      personalInfo.phone = phoneMatch[0];
    }
    
    for (let i = 0; i < Math.min(10, lines.length); i++) {
      const line = lines[i];
      if (
        !line.includes('@') &&
        !line.match(/\d/) &&
        line.length > 2 &&
        line.length < 50 &&
        /^[A-Za-z ,.'-]+$/.test(line) &&
        line.split(' ').length >= 2 &&
        line.split(' ').length <= 5
      ) {
        personalInfo.name = line;
        break;
      }
    }
    
    return personalInfo;
  }
  
  static extractSummary(lines) {
    const summaryKeywords = ['summary', 'profile', 'objective', 'about'];
    let summaryIndex = -1;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].toLowerCase();
      if (summaryKeywords.some(keyword => line.includes(keyword))) {
        summaryIndex = i;
        break;
      }
    }
    
    if (summaryIndex !== -1) {
      let summaryText = '';
      for (let i = summaryIndex + 1; i < lines.length; i++) {
        const line = lines[i];
        if (this.isSectionHeader(line)) break;
        summaryText += line + ' ';
        if (summaryText.length > 500) break;
      }
      return summaryText.trim();
    }
    
    return '';
  }
  
  static extractExperience(lines) {
    const experienceKeywords = ['experience', 'employment', 'work history'];
    const experiences = [];
    let experienceIndex = -1;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].toLowerCase();
      if (experienceKeywords.some(keyword => line.includes(keyword))) {
        experienceIndex = i;
        break;
      }
    }
    
    if (experienceIndex === -1) {
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (this.looksLikeJobTitle(line)) {
          const exp = this.parseJobTitle(line);
          if (exp.role || exp.company) {
            experiences.push(exp);
          }
        }
      }
      return this.cleanExperiences(experiences);
    }
    
    let currentExp = null;
    for (let i = experienceIndex + 1; i < lines.length; i++) {
      const line = lines[i];
      
      if (this.isSectionHeader(line) && 
          !line.toLowerCase().includes('experience')) break;
      
      if (this.looksLikeJobTitle(line)) {
        if (currentExp && (currentExp.role || currentExp.company)) {
          experiences.push(currentExp);
        }
        currentExp = this.parseJobTitle(line);
      } else if (currentExp && line.trim() !== '') {
        if (!currentExp.bullets) currentExp.bullets = [];
        if (line.length > 10 && line.length < 200) {
          currentExp.bullets.push(line.trim());
        }
      }
    }
    
    if (currentExp && (currentExp.role || currentExp.company)) {
      experiences.push(currentExp);
    }
    
    return this.cleanExperiences(experiences);
  }
  
  static cleanExperiences(experiences) {
    return experiences.filter(exp => 
      exp && (exp.role?.trim() || exp.company?.trim())
    ).map(exp => ({
      role: exp.role?.trim() || 'Unknown Position',
      company: exp.company?.trim() || 'Unknown Company',
      start: exp.start || '',
      end: exp.end || '',
      bullets: exp.bullets || []
    }));
  }
  
  static extractEducation(lines) {
    const educationKeywords = ['education', 'academic', 'university', 'college'];
    const education = [];
    let educationIndex = -1;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].toLowerCase();
      if (educationKeywords.some(keyword => line.includes(keyword))) {
        educationIndex = i;
        break;
      }
    }
    
    if (educationIndex === -1) return education;
    
    for (let i = educationIndex + 1; i < lines.length; i++) {
      const line = lines[i];
      if (this.isSectionHeader(line)) break;
      
      if (this.looksLikeEducation(line)) {
        education.push(this.parseEducation(line));
      }
    }
    
    return education;
  }
  
  static extractSkills(lines) {
    const skillsKeywords = ['skills', 'competencies', 'technologies'];
    const skills = [];
    let skillsIndex = -1;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].toLowerCase();
      if (skillsKeywords.some(keyword => line.includes(keyword))) {
        skillsIndex = i;
        break;
      }
    }
    
    if (skillsIndex === -1) return skills;
    
    for (let i = skillsIndex + 1; i < lines.length; i++) {
      const line = lines[i];
      if (this.isSectionHeader(line)) break;
      
      const skillsInLine = line.split(/[-,•·\n]/).map(s => s.trim()).filter(s => s.length > 1);
      skills.push(...skillsInLine);
    }
    
    return [...new Set(skills)];
  }
  
  static extractProjects() {
    // TODO: Implement project extraction
    const projects = [];
    return projects;
  }
  
  static extractCertifications() {
    // TODO: Implement certification extraction
    const certifications = [];
    return certifications;
  }
  
  static isSectionHeader(line) {
    const sectionHeaders = [
      'experience', 'education', 'skills', 'projects', 'certifications',
      'summary', 'objective', 'profile', 'contact', 'about'
    ];
    
    const lowerLine = line.toLowerCase();
    return sectionHeaders.some(header => lowerLine.includes(header)) && 
           line.length < 50 && 
           !line.includes('@');
  }
  
  static looksLikeJobTitle(line) {
    if (!line || line.length < 5 || line.length > 150) return false;
    if (line.includes('@') || line.includes('http')) return false;
    
    const jobTitlePatterns = [
      /\b(developer|engineer|manager|analyst|designer|consultant|director|specialist)\b/i,
      /\b(at|@)\s+[A-Za-z]/i,
      /\d{4}[-–]\d{4}|\d{4}[-–]present/i,
      /\b(inc|llc|corp|company|ltd)\b/i
    ];
    
    return jobTitlePatterns.some(pattern => pattern.test(line)) && 
           /[A-Za-z]/.test(line) &&
           line.split(' ').length >= 2;
  }
  
  static looksLikeEducation(line) {
    const educationPatterns = [
      /\b(bachelor|master|phd|degree|university|college)\b/i,
      /\b(b\.?s\.?|m\.?s\.?|b\.?a\.?|m\.?a\.?|ph\.?d\.?)\b/i,
      /\d{4}/
    ];
    
    return educationPatterns.some(pattern => pattern.test(line)) && line.length < 150;
  }
  
  static parseJobTitle(line) {
    const dateRegex = /(\d{1,2}\/\d{4}|\d{4}|\w+\s+\d{4})/g;
    const dates = line.match(dateRegex);
    
    let cleanLine = line.replace(dateRegex, '').trim();
    
    const atMatch = cleanLine.match(/(.+?)\s+(?:at|@)\s+(.+)/i);
    
    if (atMatch) {
      return {
        role: atMatch[1].trim(),
        company: atMatch[2].trim(),
        start: dates && dates[0] ? dates[0] : '',
        end: dates && dates[1] ? dates[1] : '',
        bullets: []
      };
    }
    
    const parts = cleanLine.split(/[-–,]/);
    return {
      role: parts[0].trim(),
      company: parts[1] ? parts[1].trim() : '',
      start: dates && dates[0] ? dates[0] : '',
      end: dates && dates[1] ? dates[1] : '',
      bullets: []
    };
  }

  static parseEducation(line) {
    const yearRegex = /\b(19|20)\d{2}\b/;
    const year = line.match(yearRegex);
    
    let cleanLine = line.replace(yearRegex, '').trim();
    
    const degreePattern = /\b(bachelor|master|phd|b\.?s\.?|m\.?s\.?|b\.?a\.?|m\.?a\.?|ph\.?d\.?)\b.*/i;
    const degreeMatch = cleanLine.match(degreePattern);
    
    if (degreeMatch) {
      const remaining = cleanLine.replace(degreeMatch[0], '').trim();
      return {
        degree: degreeMatch[0].trim(),
        school: remaining || 'Unknown School',
        year: year ? year[0] : ''
      };
    }
    
    return {
      degree: cleanLine,
      school: '',
      year: year ? year[0] : ''
    };
  }

  static validateAndCleanResumeData(resumeData) {
    console.log('Validating and cleaning resume data...');
    
    // Ensure we have a valid object
    if (!resumeData || typeof resumeData !== 'object') {
      resumeData = {};
    }
    
    // Ensure personalInfo exists and has the correct structure
    if (!resumeData.personalInfo || typeof resumeData.personalInfo !== 'object') {
      resumeData.personalInfo = {};
    }
    
    // Ensure all required personalInfo fields exist
    const requiredPersonalFields = ['name', 'email', 'phone', 'linkedin', 'github'];
    requiredPersonalFields.forEach(field => {
      if (typeof resumeData.personalInfo[field] === 'undefined') {
        resumeData.personalInfo[field] = '';
      }
    });
    
    // Ensure summary is a string
    if (typeof resumeData.summary !== 'string') {
      resumeData.summary = '';
    }
    
    // Ensure experience is an array with the correct structure
    if (!Array.isArray(resumeData.experience)) {
      resumeData.experience = [];
    } else {
      resumeData.experience = resumeData.experience.map(exp => ({
        role: exp?.role || '',
        company: exp?.company || '',
        start: exp?.start || '',
        end: exp?.end || '',
        bullets: Array.isArray(exp?.bullets) ? exp.bullets : []
      }));
    }
    
    // Ensure education is an array with the correct structure
    if (!Array.isArray(resumeData.education)) {
      resumeData.education = [];
    } else {
      resumeData.education = resumeData.education.map(edu => ({
        school: edu?.school || '',
        degree: edu?.degree || '',
        year: edu?.year || ''
      }));
    }
    
    // Ensure skills is an array
    if (!Array.isArray(resumeData.skills)) {
      resumeData.skills = [];
    }
    
    // Ensure projects is an array
    if (!Array.isArray(resumeData.projects)) {
      resumeData.projects = [];
    }
    
    // Ensure certifications is an array
    if (!Array.isArray(resumeData.certifications)) {
      resumeData.certifications = [];
    }
    
    // Ensure customSections is an array
    if (!Array.isArray(resumeData.customSections)) {
      resumeData.customSections = [];
    }
    
    console.log('Resume data validated and cleaned:', resumeData);
    return resumeData;
  }

  static logExtractedData(data, source) {
    console.log(`============ RESUME EXTRACTION DEBUG (${source}) ============`);
    
    // Log personal info
    console.log('PERSONAL INFO:', data.personalInfo);
    
    // Log summary
    console.log('SUMMARY:', data.summary ? data.summary.substring(0, 50) + '...' : 'none');
    
    // Log experience
    console.log('EXPERIENCE:', Array.isArray(data.experience) 
      ? `${data.experience.length} items` 
      : 'invalid');
    
    if (Array.isArray(data.experience) && data.experience.length > 0) {
      console.log('FIRST EXPERIENCE:', data.experience[0]);
    }
    
    // Log education
    console.log('EDUCATION:', Array.isArray(data.education) 
      ? `${data.education.length} items` 
      : 'invalid');
    
    // Log skills
    console.log('SKILLS:', Array.isArray(data.skills) 
      ? `${data.skills.length} items` 
      : 'invalid');
    
    console.log('============ END DEBUG ============');
  }
}
