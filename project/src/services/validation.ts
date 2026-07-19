import type { ValidationResult } from '../types';

const GIBBERISH_PATTERNS = [
  /^(asdf|qwer|zxcv|1234|aaaa|bbbb|cccc|xxxx|zzzz|test|hello|hi|hey|lol|ok|okay|none|n\/a|na|nothing|lorem|ipsum)/i,
  /^(\W+$|[\d\W]+$)/,
  /^(.)\1{4,}$/i,
];

const ROLE_KEYWORDS = [
  'engineer', 'developer', 'manager', 'analyst', 'designer', 'architect',
  'consultant', 'specialist', 'administrator', 'scientist', 'lead',
  'intern', 'internship', 'senior', 'junior', 'full stack', 'frontend',
  'backend', 'software', 'data', 'cloud', 'devops', 'security', 'product',
  'project', 'business', 'ui', 'ux', 'qa', 'test', 'network', 'system',
  'blockchain', 'ai', 'ml', 'machine learning', 'prompt', 'generative',
];

const RESPONSIBILITY_KEYWORDS = [
  'responsib', 'require', 'duties', 'role', 'will', 'must', 'should',
  'develop', 'design', 'build', 'manage', 'lead', 'create', 'implement',
  'maintain', 'collaborate', 'analyze', 'test', 'deploy', 'optimize',
  'responsible for', 'what you', 'key responsibilities',
];

const SKILL_HINTS = [
  'skill', 'technolog', 'tool', 'framework', 'language', 'platform',
  'java', 'python', 'react', 'node', 'aws', 'docker', 'sql', 'git',
  'javascript', 'typescript', 'html', 'css', 'kubernetes', 'spring',
];

const MIN_LENGTH = 100;
const MIN_WORDS = 20;

export function validateJobDescription(text: string): ValidationResult {
  const trimmed = text.trim();
  const details: string[] = [];

  if (!trimmed) {
    return { valid: false, message: 'Job description is empty. Please paste a job description to analyze.', details: ['Empty input'] };
  }

  if (trimmed.length < MIN_LENGTH) {
    details.push(`Too short (${trimmed.length} chars, minimum ${MIN_LENGTH})`);
  }

  const words = trimmed.split(/\s+/).filter((w) => w.length > 0);
  if (words.length < MIN_WORDS) {
    details.push(`Too few words (${words.length}, minimum ${MIN_WORDS})`);
  }

  for (const pattern of GIBBERISH_PATTERNS) {
    if (pattern.test(trimmed)) {
      return {
        valid: false,
        message: 'Invalid Job Description. Please enter a valid job description containing skills, responsibilities, qualifications, or job requirements.',
        details: ['Input appears to be gibberish or random text'],
      };
    }
  }

  const lower = trimmed.toLowerCase();

  const hasRole = ROLE_KEYWORDS.some((k) => lower.includes(k));
  const hasResponsibility = RESPONSIBILITY_KEYWORDS.some((k) => lower.includes(k));
  const hasSkill = SKILL_HINTS.some((k) => lower.includes(k));

  if (!hasRole) details.push('No role or job title detected');
  if (!hasResponsibility) details.push('No responsibilities or duties detected');
  if (!hasSkill) details.push('No skills or technologies detected');

  if (!hasRole || !hasResponsibility || !hasSkill) {
    return {
      valid: false,
      message: 'Invalid Job Description. Please enter a valid job description containing skills, responsibilities, qualifications, or job requirements.',
      details,
    };
  }

  const sentenceCount = (trimmed.match(/[.!?]\s/g) || []).length;
  if (sentenceCount < 2 && words.length < 40) {
    details.push('Text does not contain real sentences');
    return {
      valid: false,
      message: 'Invalid Job Description. The text does not appear to be a real job description.',
      details,
    };
  }

  return { valid: true, message: 'Job description looks valid.', details: [] };
}

const RESUME_SECTION_HINTS = [
  'education', 'experience', 'project', 'skill', 'certification',
  'achievement', 'work', 'employment', 'summary', 'objective',
  'contact', 'email', 'phone', 'degree', 'university', 'college',
];

const RESUME_SKILL_HINTS = [
  'java', 'python', 'react', 'node', 'sql', 'javascript', 'typescript',
  'html', 'css', 'aws', 'docker', 'git', 'spring', 'angular', 'vue',
  'c++', 'c#', '.net', 'ruby', 'go', 'rust', 'swift', 'kotlin',
];

export function validateResumeText(text: string): ValidationResult {
  const trimmed = text.trim();
  const details: string[] = [];

  if (!trimmed) {
    return { valid: false, message: 'Resume is empty. Please upload a proper resume containing education, experience, projects, or skills.', details: ['No text extracted'] };
  }

  if (trimmed.length < 50) {
    return { valid: false, message: 'Resume is too short. Please upload a proper resume containing education, experience, projects, or skills.', details: [`Too short (${trimmed.length} chars)`] };
  }

  for (const pattern of GIBBERISH_PATTERNS) {
    if (pattern.test(trimmed)) {
      return {
        valid: false,
        message: 'Invalid Resume. Please upload a proper resume containing education, experience, projects, or skills.',
        details: ['Content appears to be random text'],
      };
    }
  }

  const lower = trimmed.toLowerCase();
  const sectionMatches = RESUME_SECTION_HINTS.filter((h) => lower.includes(h));
  const skillMatches = RESUME_SKILL_HINTS.filter((h) => lower.includes(h));

  if (sectionMatches.length === 0 && skillMatches.length === 0) {
    return {
      valid: false,
      message: 'Invalid Resume. No resume sections (education, experience, projects, or skills) were detected.',
      details: ['No recognizable resume sections found'],
    };
  }

  if (sectionMatches.length < 2 && skillMatches.length < 2) {
    details.push(`Only ${sectionMatches.length} section(s) and ${skillMatches.length} skill(s) detected`);
    return {
      valid: false,
      message: 'Invalid Resume. The document does not contain enough resume sections. Please upload a proper resume with education, experience, projects, or skills.',
      details,
    };
  }

  return { valid: true, message: 'Resume looks valid.', details: [] };
}

export function validateResumeFile(file: File): ValidationResult {
  if (!file) {
    return { valid: false, message: 'No file selected. Please upload a resume file.', details: [] };
  }

  const maxSize = 10 * 1024 * 1024;
  if (file.size > maxSize) {
    return { valid: false, message: 'File is too large. Maximum size is 10MB.', details: [`File size: ${(file.size / 1024 / 1024).toFixed(1)}MB`] };
  }

  if (file.size < 100) {
    return { valid: false, message: 'File appears to be empty or corrupted. Please upload a valid resume.', details: [`File size: ${file.size} bytes`] };
  }

  const allowedTypes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
    'text/rtf',
    'application/msword',
  ];
  const allowedExtensions = ['.pdf', '.doc', '.docx', '.txt', '.rtf'];
  const ext = '.' + (file.name.split('.').pop() || '').toLowerCase();

  if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(ext)) {
    return { valid: false, message: 'Unsupported file type. Please upload a PDF, DOC, DOCX, or TXT file.', details: [`File type: ${file.type || ext}`] };
  }

  return { valid: true, message: 'File is valid.', details: [] };
}

// ----------------------------------------------------------
// Cover Letter Input Validation
// ----------------------------------------------------------
const COMPANY_GIBBERISH = [
  /^[\d\W]+$/,
  /^(.)\1{2,}$/i,
  /^(asdf|qwer|zxcv|test|hello|hi|hey|lol|none|n\/a|na|nothing|company|company name)/i,
];

export function validateCompanyName(name: string): ValidationResult {
  const trimmed = name.trim();
  if (!trimmed) {
    return { valid: false, message: 'Please enter a valid company name.', details: ['Company name is empty'] };
  }
  if (trimmed.length < 2) {
    return { valid: false, message: 'Please enter a valid company name.', details: ['Too short'] };
  }
  for (const pattern of COMPANY_GIBBERISH) {
    if (pattern.test(trimmed)) {
      return { valid: false, message: 'Please enter a valid company name.', details: ['Appears to be invalid'] };
    }
  }
  const letterCount = (trimmed.match(/[a-zA-Z]/g) || []).length;
  if (letterCount < 2) {
    return { valid: false, message: 'Please enter a valid company name.', details: ['Must contain letters'] };
  }
  return { valid: true, message: 'Company name is valid.', details: [] };
}

const JOB_TITLE_GIBBERISH = [
  /^(asdf|qwer|zxcv|test|testing|hello|hi|hey|lol|none|n\/a|na|nothing)/i,
  /^[\d\W]+$/,
  /^(.)\1{2,}$/i,
];

const VALID_TITLE_KEYWORDS = [
  'engineer', 'developer', 'manager', 'analyst', 'designer', 'architect',
  'consultant', 'specialist', 'administrator', 'scientist', 'lead', 'head',
  'intern', 'internship', 'senior', 'junior', 'full', 'frontend', 'backend',
  'software', 'data', 'cloud', 'devops', 'security', 'product', 'project',
  'business', 'ui', 'ux', 'qa', 'test', 'network', 'system', 'blockchain',
  'ai', 'ml', 'machine', 'learning', 'prompt', 'generative', 'fullstack',
  'full stack', 'officer', 'coordinator', 'executive', 'assistant', 'associate',
  'director', 'vp', 'vice president', 'ceo', 'cto', 'cfo', 'coo', 'cio',
];

export function validateJobTitle(title: string): ValidationResult {
  const trimmed = title.trim();
  if (!trimmed) {
    return { valid: false, message: 'Please enter a valid job title.', details: ['Job title is empty'] };
  }
  if (trimmed.length < 2) {
    return { valid: false, message: 'Please enter a valid job title.', details: ['Too short'] };
  }
  for (const pattern of JOB_TITLE_GIBBERISH) {
    if (pattern.test(trimmed)) {
      return { valid: false, message: 'Please enter a valid job title.', details: ['Appears to be invalid'] };
    }
  }
  const lower = trimmed.toLowerCase();
  const hasValidKeyword = VALID_TITLE_KEYWORDS.some((k) => lower.includes(k));
  const letterCount = (trimmed.match(/[a-zA-Z]/g) || []).length;
  if (letterCount < 2) {
    return { valid: false, message: 'Please enter a valid job title.', details: ['Must contain letters'] };
  }
  if (!hasValidKeyword && trimmed.length < 4) {
    return { valid: false, message: 'Please enter a valid job title.', details: ['No recognized job title keyword'] };
  }
  return { valid: true, message: 'Job title is valid.', details: [] };
}

const NAME_GIBBERISH = [
  /^[\d\W]+$/,
  /^(.)\1{2,}$/i,
  /^(asdf|qwer|zxcv|test|hello|hi|hey|lol|none|n\/a|na|nothing|name)/i,
];

export function validateApplicantName(name: string): ValidationResult {
  const trimmed = name.trim();
  if (!trimmed) {
    return { valid: false, message: 'Please enter your name.', details: ['Name is empty'] };
  }
  if (trimmed.length < 2) {
    return { valid: false, message: 'Please enter your name.', details: ['Too short'] };
  }
  for (const pattern of NAME_GIBBERISH) {
    if (pattern.test(trimmed)) {
      return { valid: false, message: 'Please enter your name.', details: ['Appears to be invalid'] };
    }
  }
  const letterCount = (trimmed.match(/[a-zA-Z]/g) || []).length;
  if (letterCount < 2) {
    return { valid: false, message: 'Please enter your name.', details: ['Must contain letters'] };
  }
  return { valid: true, message: 'Name is valid.', details: [] };
}
