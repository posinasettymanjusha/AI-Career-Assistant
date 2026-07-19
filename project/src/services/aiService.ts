// ============================================================
// CareerPilot AI — AI Service Layer
// ============================================================
// This module is the single integration point for all AI features.
// Currently it returns realistic simulated (mock) responses with
// artificial latency so the UI behaves exactly as it would with a
// real model. To switch to Gemini (or any other provider), replace
// the function bodies with real API calls — the signatures and
// return types stay the same, so no page component needs to change.
// ============================================================

import type {
  ParsedResumeResult,
  JobAnalysisResult,
  AtsAnalysisResult,
  KeywordAnalysis,
  SectionSuggestion,
  ResumeOptimizationResult,
  RewrittenSection,
  CoverLetterResult,
  DreamCompanyResult,
  Recommendation,
} from '../types';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const SKILL_POOL = [
  'Java', 'Spring Boot', 'React', 'TypeScript', 'JavaScript', 'Node.js',
  'MySQL', 'PostgreSQL', 'MongoDB', 'Docker', 'Kubernetes', 'AWS',
  'Azure', 'GCP', 'Python', 'REST APIs', 'GraphQL', 'Microservices',
  'Kafka', 'Redis', 'Git', 'Jenkins', 'CI/CD', 'Linux', 'HTML', 'CSS',
  'Tailwind CSS', 'Redux', 'Jest', 'Cypress', 'System Design',
];

function pick<T>(arr: T[], count: number): T[] {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

function randomScore(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// ----------------------------------------------------------
// 1. Resume Parser
// ----------------------------------------------------------
export async function parseResume(
  _fileName: string,
  _fileContent?: string,
): Promise<ParsedResumeResult> {
  await delay(1800);

  const skills = pick(SKILL_POOL, 8 + Math.floor(Math.random() * 4));
  const confidence: Record<string, number> = {};
  skills.forEach((s) => {
    confidence[s] = randomScore(72, 99);
  });

  return {
    name: 'Alex Johnson',
    email: 'alex.johnson@email.com',
    phone: '+1 (555) 123-4567',
    skills,
    education: [
      {
        degree: 'B.Tech in Computer Science',
        institution: 'State University',
        year: '2021',
        details: 'GPA: 3.8/4.0',
      },
    ],
    experience: [
      {
        role: 'Software Engineer',
        company: 'TechCorp Solutions',
        duration: '2021 - Present',
        description:
          'Developed and maintained RESTful APIs using Spring Boot. Built responsive frontend components with React. Collaborated with cross-functional teams to deliver scalable microservices.',
      },
      {
        role: 'Software Developer Intern',
        company: 'StartupHub',
        duration: '2020 - 2021',
        description:
          'Built features for a SaaS platform using Node.js and React. Wrote unit tests and participated in code reviews.',
      },
    ],
    projects: [
      {
        name: 'Banking Management System',
        description:
          'A full-stack banking application with secure authentication, account management, and transaction processing.',
        technologies: ['Spring Boot', 'React', 'MySQL', 'REST APIs'],
      },
      {
        name: 'Real Estate Platform',
        description:
          'A property listing platform with search, filters, and agent dashboards.',
        technologies: ['Node.js', 'React', 'MongoDB'],
      },
    ],
    certifications: [
      { name: 'AWS Certified Developer - Associate', issuer: 'Amazon', year: '2023' },
    ],
    languages: ['English', 'Spanish'],
    achievements: [
      'Reduced API response time by 40% through query optimization',
      'Led a team of 3 developers on a microservices migration project',
    ],
    confidence,
  };
}

// ----------------------------------------------------------
// 2. Job Description Analyzer (dynamic, from real JD text)
// ----------------------------------------------------------
const EXTENDED_SKILLS = [
  ...SKILL_POOL,
  'C#', '.NET', 'Swift', 'Kotlin', 'Scala', 'Rust', 'Go', 'Ruby', 'Rails',
  'Django', 'Flask', 'Pandas', 'NumPy', 'TensorFlow', 'PyTorch', 'Scikit-learn',
  'Machine Learning', 'Deep Learning', 'NLP', 'Computer Vision', 'Data Science',
  'Tableau', 'Power BI', 'Excel', 'SQL', 'NoSQL', 'Cassandra', 'Elasticsearch',
  'RabbitMQ', 'gRPC', 'WebSockets', 'Selenium', 'TestNG', 'JUnit', 'Maven',
  'Gradle', 'Webpack', 'Babel', 'Vite', 'Next.js', 'Vue.js', 'Angular', 'Svelte',
  'Express.js', 'NestJS', 'Prisma', 'Mongoose', 'Sequelize', 'Hibernate',
  'Spring Security', 'JWT', 'OAuth', 'SAML', 'Linux', 'Bash', 'Shell',
  'Terraform', 'Ansible', 'Prometheus', 'Grafana', 'ELK Stack', 'Splunk',
  'Figma', 'Sketch', 'Adobe XD', 'Photoshop', 'Illustrator', 'InDesign',
  'Prototyping', 'Wireframing', 'User Research', 'Design Systems',
  'Agile', 'Scrum', 'Kanban', 'Jira', 'Confluence', 'Trello',
  'Product Management', 'Roadmapping', 'A/B Testing', 'Analytics',
  'Stakeholder Management', 'Leadership', 'Project Management',
  'C', 'C++', 'OpenGL', 'CUDA', 'Unity', 'Unreal Engine', 'Game Development',
  'Blockchain', 'Solidity', 'Ethereum', 'Smart Contracts', 'Web3',
  'Cybersecurity', 'Penetration Testing', 'OWASP', 'Cryptography', 'SIEM',
  'DevOps', 'SRE', 'CI/CD', 'GitHub Actions', 'CircleCI', 'ArgoCD',
  'Helm', 'Istio', 'Serverless', 'Lambda', 'EC2', 'S3', 'RDS', 'DynamoDB',
  'CloudFormation', 'Azure DevOps', 'GCP', 'BigQuery', 'Snowflake', 'dbt',
  'Airflow', 'Spark', 'Hadoop', 'Kafka Streams', 'Kinesis',
  'REST', 'SOAP', 'JSON', 'XML', 'YAML', 'TOML',
  'HTML5', 'CSS3', 'Sass', 'Less', 'Styled Components', 'Material UI',
  'Bootstrap', 'Tailwind', 'Responsive Design', 'Accessibility', 'WCAG',
  'SEO', 'SEM', 'Google Analytics', 'Google Ads', 'Facebook Ads',
  'Communication', 'Collaboration', 'Problem Solving', 'Critical Thinking',
  'Time Management', 'Adaptability', 'Creativity', 'Attention to Detail',
];

function extractSkillsFromText(text: string): { required: string[]; preferred: string[] } {
  const lower = text.toLowerCase();
  const found = new Set<string>();
  for (const skill of EXTENDED_SKILLS) {
    const skillLower = skill.toLowerCase();
    if (lower.includes(skillLower)) {
      found.add(skill);
    }
  }
  const all = [...found];
  // Split into required vs preferred based on context proximity
  const preferredSection = lower.match(/(?:preferred|nice to have|bonus|plus|optional)[:\s]*([\s\S]*?)(?:\n\n|$)/i);
  const preferredSet = new Set<string>();
  if (preferredSection) {
    const prefText = preferredSection[1];
    for (const s of all) {
      if (prefText.includes(s.toLowerCase())) {
        preferredSet.add(s);
      }
    }
  }
  const required = all.filter((s) => !preferredSet.has(s));
  const preferred = all.filter((s) => preferredSet.has(s));
  return { required, preferred };
}

function extractExperience(text: string): string {
  const lower = text.toLowerCase();
  if (/fresher|entry.level|no experience|0\s*[-\u2013]?\s*1|graduate/.test(lower)) {
    if (/fresher/.test(lower)) return 'Freshers';
    if (/0\s*[-\u2013]?\s*1/.test(lower)) return '0-1 Years';
    if (/entry.level/.test(lower)) return 'Entry Level';
    return 'Freshers / Entry Level';
  }
  const patterns = [
    /(\d+)\s*[-\u2013+]?\s*(\d+)?\s*\+?\s*years?/i,
    /(\d+)\s*\+?\s*years?\s*(?:of|experience)?/i,
    /minimum\s*(?:of)?\s*(\d+)\s*years?/i,
    /at least\s*(\d+)\s*years?/i,
  ];
  for (const p of patterns) {
    const m = text.match(p);
    if (m) {
      const min = m[1];
      const max = m[2];
      if (max) return `${min}-${max} Years`;
      return `${min}+ Years`;
    }
  }
  return 'Experience Not Specified';
}

function extractEducation(text: string): string {
  const lower = text.toLowerCase();
  if (/b\.?tech|bachelor of engineering|b\.?e\b/.test(lower)) return 'B.Tech / Bachelor of Engineering';
  if (/m\.?tech|master of engineering|m\.?e\b/.test(lower)) return 'M.Tech / Master of Engineering';
  if (/mca|master of computer applications/.test(lower)) return 'MCA';
  if (/bca|bachelor of computer applications/.test(lower)) return 'BCA';
  if (/b\.?sc|bachelor of science/.test(lower)) return "Bachelor's Degree (B.Sc)";
  if (/m\.?sc|master of science/.test(lower)) return "Master's Degree (M.Sc)";
  if (/mba|master of business administration/.test(lower)) return 'MBA';
  if (/bba|bachelor of business administration/.test(lower)) return 'BBA';
  if (/bachelor|undergraduate|college degree/.test(lower)) return "Bachelor's Degree";
  if (/master|postgraduate|graduate degree/.test(lower)) return "Master's Degree";
  if (/any graduate|any degree/.test(lower)) return 'Any Graduate';
  if (/phd|doctorate/.test(lower)) return 'PhD / Doctorate';
  if (/diploma/.test(lower)) return 'Diploma';
  return 'Not Mentioned';
}

function extractEmploymentType(text: string): string {
  const lower = text.toLowerCase();
  if (/full\s*time/.test(lower)) return 'Full Time';
  if (/part\s*time/.test(lower)) return 'Part Time';
  if (/internship/.test(lower)) return 'Internship';
  if (/contract|freelance|consultant/.test(lower)) return 'Contract';
  if (/remote/.test(lower)) return 'Remote';
  if (/hybrid/.test(lower)) return 'Hybrid';
  if (/on[-\s]?site|in[-\s]?office/.test(lower)) return 'On-site';
  return 'Not Specified';
}

function extractSalary(text: string): string {
  const lower = text.toLowerCase();
  const salaryMatch = text.match(/(?:salary|compensation|ctc|pay)[:\s]*([^\n]+)/i);
  if (salaryMatch) return salaryMatch[1].trim().slice(0, 80);
  const rangeMatch = text.match(/(?:₹|\$|rs\.?)\s*([\d,\s]+(?:lpa|lakhs?|k|k\/yr|per annum|\/year)?\s*[-\u2013]\s*[\d,\s]+(?:lpa|lakhs?|k|k\/yr|per annum|\/year)?)/i);
  if (rangeMatch) return rangeMatch[0].trim();
  const singleMatch = text.match(/(?:₹|\$|rs\.?)\s*([\d,\s]+(?:lpa|lakhs?|k|k\/yr|per annum|\/year)?)/i);
  if (singleMatch) return singleMatch[0].trim();
  if (/competitive|market rate|best in industry/.test(lower)) return 'Competitive';
  return 'Not Disclosed';
}

function extractJobTitle(text: string): string {
  const patterns = [
    /(?:job title|position|role)\s*[:\-]?\s*([^\n]+)/i,
    /^([^\n]{5,60})$/m,
    /(?:hiring|looking for|seeking)\s+(?:a\s+|an\s+)?([^,\n]+)/i,
  ];
  for (const p of patterns) {
    const m = text.match(p);
    if (m && m[1]) {
      const title = m[1].trim().slice(0, 60);
      if (title.length > 3 && !/^(we|our|about|company|job)/i.test(title)) return title;
    }
  }
  // Try to detect from common role keywords
  const lower = text.toLowerCase();
  const roleMap: Record<string, string> = {
    'frontend developer': 'Frontend Developer', 'frontend engineer': 'Frontend Developer',
    'backend developer': 'Backend Developer', 'backend engineer': 'Backend Developer',
    'full stack': 'Full Stack Developer', 'full-stack': 'Full Stack Developer',
    'software engineer': 'Software Engineer', 'software developer': 'Software Developer',
    'data scientist': 'Data Scientist', 'data analyst': 'Data Analyst',
    'data engineer': 'Data Engineer', 'ml engineer': 'ML Engineer',
    'machine learning': 'ML Engineer', 'devops': 'DevOps Engineer',
    'cloud engineer': 'Cloud Engineer', 'security engineer': 'Security Engineer',
    'product manager': 'Product Manager', 'project manager': 'Project Manager',
    'ui/ux': 'UI/UX Designer', 'ux designer': 'UX Designer', 'ui designer': 'UI Designer',
    'ios developer': 'iOS Developer', 'android developer': 'Android Developer',
    'game developer': 'Game Developer', 'blockchain': 'Blockchain Developer',
    'qa engineer': 'QA Engineer', 'test engineer': 'Test Engineer',
    'sre': 'Site Reliability Engineer', 'site reliability': 'Site Reliability Engineer',
  };
  for (const [key, val] of Object.entries(roleMap)) {
    if (lower.includes(key)) return val;
  }
  return 'Not Specified';
}

function extractCompanyName(text: string): string {
  const patterns = [
    /(?:company|at|join)\s*[:\-]?\s*([^\n]+)/i,
    /(?:about|join)\s+([A-Z][a-zA-Z0-9\s&]+?)(?:\s+(?:is|we|are))/,
  ];
  for (const p of patterns) {
    const m = text.match(p);
    if (m && m[1]) {
      const name = m[1].trim().slice(0, 60);
      if (name.length > 1 && !/^(the|a |an |we |our )/i.test(name)) return name;
    }
  }
  return 'Not Mentioned';
}

function extractResponsibilities(text: string): string[] {
  const lower = text.toLowerCase();
  const respSection = lower.match(/(?:responsibilities|what you'?ll do|role|duties|key responsibilities)[:\s]*([\s\S]*?)(?:\n\n|requirements|qualifications|$)/i);
  if (respSection) {
    const lines = respSection[1].split('\n').map((l) => l.trim()).filter((l) => l.length > 10 && /^[\-\u2022\*•\d]/.test(l));
    if (lines.length > 0) {
      return lines.slice(0, 8).map((l) => l.replace(/^[\-\u2022\*•\d.\s]+/, '').replace(/^\w/, (c) => c.toUpperCase()));
    }
  }
  // Fallback: extract sentences with action verbs
  const actionVerbs = ['design', 'develop', 'build', 'maintain', 'collaborate', 'write', 'lead', 'manage', 'implement', 'create', 'optimize', 'analyze', 'test', 'deploy', 'architect', 'drive', 'own', 'deliver', 'scale', 'improve'];
  const sentences = text.split(/[.\n]/).map((s) => s.trim()).filter((s) => {
    const sl = s.toLowerCase();
    return s.length > 20 && s.length < 200 && actionVerbs.some((v) => sl.includes(v));
  });
  if (sentences.length > 0) {
    return sentences.slice(0, 6).map((s) => s.replace(/^\w/, (c) => c.toUpperCase()));
  }
  return [];
}

function generateJobSummary(text: string, jobTitle: string, company: string): string {
  const sentences: string[] = [];
  const lower = text.toLowerCase();
  const hasTeam = /team|group|department/.test(lower);
  const hasProduct = /product|platform|service|application/.test(lower);
  const hasGrowth = /growth|scale|expand|rapidly/.test(lower);
  const hasSenior = /senior|lead|principal|staff/.test(lower);
  const hasJunior = /junior|entry|fresher|intern/.test(lower);

  const level = hasSenior ? 'senior' : hasJunior ? 'junior' : 'mid-level';
  sentences.push(`This is a ${level} ${jobTitle}${company !== 'Not Mentioned' ? ` role at ${company}` : ' role'}.`);
  if (hasProduct) sentences.push('The position involves working on core products and platforms.');
  if (hasTeam) sentences.push('You will collaborate closely with a cross-functional team.');
  if (hasGrowth) sentences.push('This is an opportunity to join during a period of rapid growth.');
  sentences.push('The ideal candidate will contribute to building and maintaining scalable solutions while following best engineering practices.');
  return sentences.join(' ');
}

export async function analyzeJobDescription(
  jobDescriptionText: string,
): Promise<JobAnalysisResult> {
  await delay(2200);

  const { required, preferred } = extractSkillsFromText(jobDescriptionText);
  const jobTitle = extractJobTitle(jobDescriptionText);
  const companyName = extractCompanyName(jobDescriptionText);
  const experience = extractExperience(jobDescriptionText);
  const education = extractEducation(jobDescriptionText);
  const employmentType = extractEmploymentType(jobDescriptionText);
  const salary = extractSalary(jobDescriptionText);
  const responsibilities = extractResponsibilities(jobDescriptionText);
  const summary = generateJobSummary(jobDescriptionText, jobTitle, companyName);

  const softSkills = ['Communication', 'Problem Solving', 'Teamwork', 'Adaptability'].filter((s) =>
    jobDescriptionText.toLowerCase().includes(s.toLowerCase().split(' ')[0]),
  );
  const keywords = [...required.slice(0, 5), ...preferred.slice(0, 3)].filter((v, i, a) => a.indexOf(v) === i);
  const difficulty = experience === 'Freshers' || experience === '0-1 Years' || experience === 'Entry Level' ? 'Beginner' : experience.includes('5') || experience.includes('7') || experience.includes('10') ? 'Advanced' : 'Intermediate';

  return {
    job_title: jobTitle,
    company_name: companyName,
    required_skills: required,
    preferred_skills: preferred,
    responsibilities: responsibilities.length > 0 ? responsibilities : ['Contribute to the development and maintenance of software solutions'],
    experience_required: experience,
    education_required: education,
    technologies: [...new Set([...required, ...preferred])].slice(0, 10),
    keywords: keywords.length > 0 ? keywords : required.slice(0, 5),
    soft_skills: softSkills.length > 0 ? softSkills : ['Communication', 'Problem Solving'],
    job_summary: summary,
    difficulty_level: difficulty,
    employment_type: employmentType,
    salary: salary,
  };
}

// ----------------------------------------------------------
// 3. ATS Score + Resume Match (realistic weighted algorithm)
// ----------------------------------------------------------
export async function calculateAtsScore(
  resumeSkills: string[],
  jobSkills: string[],
  resumeExperienceYears?: number,
  jobExperienceYears?: number,
  resumeEducation?: string[],
  jobEducation?: string,
  resumeProjects?: { name: string; description: string; technologies: string[] }[],
  hasSummary?: boolean,
  hasContactInfo?: boolean,
  resumeSummary?: string,
  resumeExperience?: { role: string; company: string; duration: string; description: string }[],
): Promise<AtsAnalysisResult> {
  await delay(2000);

  const normalizedResume = resumeSkills.map((s) => s.toLowerCase());
  const matching = jobSkills.filter((s) => normalizedResume.includes(s.toLowerCase()));
  const missing = jobSkills.filter((s) => !normalizedResume.includes(s.toLowerCase()));

  // 1. Skill Match (40%)
  const skillMatchRatio = matching.length / Math.max(jobSkills.length, 1);
  const skillMatchScore = Math.round(skillMatchRatio * 100);

  // 2. Keyword Match (20%) — check partial/semantic matches
  const keywordMatches: string[] = [];
  for (const js of jobSkills) {
    const jsLower = js.toLowerCase();
    for (const rs of normalizedResume) {
      if (rs.includes(jsLower) || jsLower.includes(rs)) {
        if (!keywordMatches.includes(js)) keywordMatches.push(js);
        break;
      }
    }
  }
  const keywordMatchScore = Math.round((keywordMatches.length / Math.max(jobSkills.length, 1)) * 100);

  // 3. Experience Match (15%)
  let experienceMatchScore = 50;
  if (resumeExperienceYears !== undefined && jobExperienceYears !== undefined && jobExperienceYears > 0) {
    if (resumeExperienceYears >= jobExperienceYears) {
      experienceMatchScore = 100;
    } else {
      experienceMatchScore = Math.round((resumeExperienceYears / jobExperienceYears) * 100);
    }
  } else if (jobExperienceYears === undefined || jobExperienceYears === 0) {
    experienceMatchScore = 80;
  }

  // 4. Education Match (10%)
  let educationMatchScore = 50;
  if (jobEducation && jobEducation !== 'Not Mentioned' && resumeEducation && resumeEducation.length > 0) {
    const hasMatch = resumeEducation.some((e) => {
      const eLower = e.toLowerCase();
      return eLower.includes('b.tech') || eLower.includes('bachelor') || eLower.includes('b.e') ||
             eLower.includes('m.tech') || eLower.includes('master') || eLower.includes('mca') ||
             eLower.includes('bca') || eLower.includes('b.sc') || eLower.includes('m.sc') ||
             eLower.includes('diploma') || eLower.includes('phd');
    });
    educationMatchScore = hasMatch ? 100 : 40;
  } else if (!jobEducation || jobEducation === 'Not Mentioned') {
    educationMatchScore = 80;
  }

  // 5. Project Relevance (10%)
  let projectRelevanceScore = 50;
  if (resumeProjects && resumeProjects.length > 0 && jobSkills.length > 0) {
    let totalRelevance = 0;
    for (const proj of resumeProjects) {
      const projTechs = proj.technologies.map((t) => t.toLowerCase());
      const projText = (proj.name + ' ' + proj.description).toLowerCase();
      let relevantCount = 0;
      for (const js of jobSkills) {
        const jsLower = js.toLowerCase();
        if (projTechs.some((pt) => pt.includes(jsLower) || jsLower.includes(pt))) relevantCount++;
        else if (projText.includes(jsLower)) relevantCount++;
      }
      totalRelevance += relevantCount / Math.max(jobSkills.length, 1);
    }
    projectRelevanceScore = Math.round((totalRelevance / resumeProjects.length) * 100);
  } else if (resumeProjects && resumeProjects.length > 0) {
    projectRelevanceScore = 60;
  }

  // 6. Resume Quality (5%)
  const qualityFactors: boolean[] = [
    hasSummary ?? false,
    hasContactInfo ?? false,
    resumeSkills.length >= 5,
    (resumeProjects?.length ?? 0) >= 1,
    (resumeExperienceYears ?? 0) > 0,
  ];
  const resumeQualityScore = Math.round((qualityFactors.filter(Boolean).length / qualityFactors.length) * 100);

  // Weighted ATS Score
  const atsScore = Math.round(
    skillMatchScore * 0.40 +
    keywordMatchScore * 0.20 +
    experienceMatchScore * 0.15 +
    educationMatchScore * 0.10 +
    projectRelevanceScore * 0.10 +
    resumeQualityScore * 0.05,
  );

  const resumeMatchScore = Math.round(
    skillMatchScore * 0.50 +
    keywordMatchScore * 0.25 +
    experienceMatchScore * 0.15 +
    educationMatchScore * 0.10,
  );

  const jobMatchScore = Math.round(
    skillMatchScore * 0.35 +
    keywordMatchScore * 0.25 +
    experienceMatchScore * 0.20 +
    educationMatchScore * 0.10 +
    projectRelevanceScore * 0.10,
  );

  const interpretation =
    atsScore >= 85 ? 'Excellent Match' :
    atsScore >= 70 ? 'Strong Match' :
    atsScore >= 55 ? 'Good Match' :
    atsScore >= 40 ? 'Needs Improvement' : 'Poor Match';

  const hiringProbability =
    atsScore >= 85 ? 'High' :
    atsScore >= 70 ? 'Medium-High' :
    atsScore >= 55 ? 'Medium' :
    atsScore >= 40 ? 'Low-Medium' : 'Low';

  // Strengths
  const strengths: string[] = [];
  if (skillMatchScore >= 70) strengths.push(`Strong skill match (${matching.length}/${jobSkills.length} required skills present)`);
  if (keywordMatchScore >= 70) strengths.push('Excellent keyword coverage for ATS parsing');
  if (experienceMatchScore >= 80) strengths.push(`Experience meets or exceeds requirements${jobExperienceYears ? ` (${jobExperienceYears}+ years)` : ''}`);
  if (educationMatchScore >= 80) strengths.push('Education matches job requirements');
  if (projectRelevanceScore >= 70) strengths.push(`Relevant projects (${resumeProjects?.length ?? 0} projects with matching technologies)`);
  if (hasSummary) strengths.push('Professional summary present');
  if (resumeSkills.length >= 10) strengths.push(`Strong skills section (${resumeSkills.length} skills listed)`);
  if (strengths.length === 0) strengths.push('Resume uploaded successfully — ready for optimization');

  // Weaknesses
  const weaknesses: string[] = [];
  if (skillMatchScore < 50) weaknesses.push(`Low skill match — only ${matching.length}/${jobSkills.length} required skills present`);
  if (keywordMatchScore < 50) weaknesses.push('Poor keyword coverage — ATS may filter out your resume');
  if (experienceMatchScore < 60 && jobExperienceYears && jobExperienceYears > 0) weaknesses.push(`Experience gap — role requires ${jobExperienceYears}+ years`);
  if (educationMatchScore < 60) weaknesses.push('Education does not match job requirements');
  if (projectRelevanceScore < 50) weaknesses.push('Projects lack relevance to the target role');
  if (!hasSummary) weaknesses.push('Missing professional summary');
  if (resumeSkills.length < 5) weaknesses.push(`Few skills listed (${resumeSkills.length}) — add more relevant skills`);
  if (!hasContactInfo) weaknesses.push('Missing contact information');
  if (weaknesses.length === 0) weaknesses.push('No major weaknesses detected — minor refinements recommended');

  // Missing keywords and certifications
  const missingKeywords = missing.slice(0, 10);
  const missingCertifications: string[] = [];
  const certKeywords = ['AWS', 'Azure', 'GCP', 'PMP', 'CISSP', 'CEH', 'CCNA', 'CKA', 'CKA'];
  for (const cert of certKeywords) {
    if (jobSkills.some((s) => s.toLowerCase().includes(cert.toLowerCase())) &&
        !resumeSkills.some((s) => s.toLowerCase().includes(cert.toLowerCase()))) {
      missingCertifications.push(cert);
    }
  }

  // Keyword analysis
  const keywordAnalysis: KeywordAnalysis = {
    matched: matching,
    missing: missingKeywords,
    weak: resumeSkills.filter((s) => {
      const sLower = s.toLowerCase();
      return jobSkills.some((js) => {
        const jsLower = js.toLowerCase();
        return sLower !== jsLower && (sLower.includes(jsLower) || jsLower.includes(sLower));
      });
    }),
    repeated: resumeSkills.filter((s, _i, arr) => arr.filter((x) => x.toLowerCase() === s.toLowerCase()).length > 1),
    recommended: missing.slice(0, 8),
  };

  // Suggestions
  const suggestions: string[] = [];
  missing.slice(0, 5).forEach((skill) => {
    suggestions.push(`Add ${skill} to your skills section`);
  });
  if (experienceMatchScore < 60) suggestions.push('Highlight relevant projects to compensate for experience gap');
  if (!hasSummary) suggestions.push('Add a professional summary with key skills');
  if (projectRelevanceScore < 60) suggestions.push('Improve project descriptions to include job-relevant keywords');
  suggestions.push('Quantify achievements with metrics (e.g., "reduced latency by 30%")');
  suggestions.push('Use standard section headers (Experience, Education, Skills)');

  // Section suggestions
  const sectionSuggestions: SectionSuggestion[] = [];
  if (!hasSummary || (resumeSummary && resumeSummary.length < 50)) {
    sectionSuggestions.push({
      section: 'Summary',
      why: 'A strong professional summary increases ATS keyword density and recruiter engagement.',
      how: 'Write a 2-3 line summary highlighting your top skills, years of experience, and career focus.',
      example: 'Results-driven Software Engineer with 3+ years of experience building scalable web applications using React, Node.js, and AWS. Passionate about clean code and delivering measurable business impact.',
    });
  }
  if (skillMatchScore < 70) {
    sectionSuggestions.push({
      section: 'Skills',
      why: `Your skills section is missing ${missing.length} key skills from the job description.`,
      how: `Add these skills: ${missing.slice(0, 5).join(', ')}. Place them near the top for faster ATS detection.`,
      example: `Skills: ${[...matching.slice(0, 3), ...missing.slice(0, 3)].join(' • ')}`,
    });
  }
  if (projectRelevanceScore < 70 && resumeProjects && resumeProjects.length > 0) {
    sectionSuggestions.push({
      section: 'Projects',
      why: 'Your project descriptions lack job-relevant keywords and quantified achievements.',
      how: 'Rewrite project bullets using action verbs and include metrics. Mention technologies from the job description.',
      example: 'Developed a full-stack e-commerce platform using React and Node.js, serving 10k+ users with 99.9% uptime and reducing page load time by 40%.',
    });
  }
  if (resumeExperience && resumeExperience.length > 0) {
    const hasMetrics = resumeExperience.some((e) => /\d+%|\d+k|\d+x|\d+ users|\d+ projects/i.test(e.description));
    if (!hasMetrics) {
      sectionSuggestions.push({
        section: 'Experience',
        why: 'Your experience descriptions lack quantified achievements.',
        how: 'Add metrics to each role — performance improvements, user counts, revenue impact, etc.',
        example: 'Spearheaded migration to microservices, reducing deployment time by 60% and improving system reliability to 99.9%.',
      });
    }
  }
  if (educationMatchScore < 70) {
    sectionSuggestions.push({
      section: 'Education',
      why: 'Your education section may not match the job requirements.',
      how: 'Ensure your degree, institution, and relevant coursework are clearly listed.',
      example: 'B.Tech in Computer Science, XYZ University — 2022 (GPA: 8.5/10)',
    });
  }

  // Recommendations (for DB storage)
  const recommendations: Recommendation[] = [];
  missing.slice(0, 4).forEach((skill) => {
    recommendations.push({
      title: `Add ${skill} to your resume`,
      reason: `${skill} is listed as a required skill in this job description but is missing from your resume.`,
      action: `Add ${skill} to your skills section, or highlight any relevant experience with ${skill} in your projects.`,
    });
  });
  if (experienceMatchScore < 60 && jobExperienceYears && jobExperienceYears > 0) {
    recommendations.push({
      title: 'Address the experience gap',
      reason: `This role requires ${jobExperienceYears}+ years of experience, but your resume indicates less.`,
      action: 'Emphasize relevant projects, internships, and any equivalent practical experience to compensate.',
    });
  }
  if (matching.length > 0) {
    recommendations.push({
      title: 'Emphasize your matching skills',
      reason: `You have ${matching.length} skills that match the job requirements.`,
      action: 'Make sure these skills appear prominently in your professional summary and project descriptions.',
    });
  }
  if (!hasSummary) {
    recommendations.push({
      title: 'Add a professional summary',
      reason: 'A professional summary helps ATS systems categorize your profile and improves keyword density.',
      action: 'Write a 2-3 line summary highlighting your top skills and career focus.',
    });
  }

  // Recruiter view
  const recruiterView = `This candidate matches ${matching.length} of ${jobSkills.length} required skills (${skillMatchScore}%). ${
    atsScore >= 70 ? 'The resume is well-optimized for ATS and likely to pass initial screening.' :
    atsScore >= 50 ? 'The resume may pass ATS screening but needs improvement in key areas.' :
    'This resume is likely to be filtered out by ATS. Significant improvements needed.'
  } ${missing.length > 0 ? `Key gaps: ${missing.slice(0, 3).join(', ')}.` : ''}`;

  return {
    resume_match_score: Math.min(99, Math.max(0, resumeMatchScore)),
    ats_score: Math.min(100, Math.max(0, atsScore)),
    job_match_score: Math.min(100, Math.max(0, jobMatchScore)),
    matching_skills: matching,
    missing_skills: missing,
    missing_keywords: missingKeywords,
    missing_certifications: missingCertifications,
    strengths,
    weaknesses,
    suggestions,
    hiring_probability: hiringProbability,
    recruiter_view: recruiterView,
    recommendations,
    breakdown: {
      skill_match: skillMatchScore,
      keyword_match: keywordMatchScore,
      experience_match: experienceMatchScore,
      education_match: educationMatchScore,
      project_relevance: projectRelevanceScore,
      resume_quality: resumeQualityScore,
    },
    interpretation,
    keyword_analysis: keywordAnalysis,
    section_suggestions: sectionSuggestions,
  };
}

// ----------------------------------------------------------
// 4a. Resume Section Rewriter
// ----------------------------------------------------------
export async function rewriteResumeSection(
  section: 'summary' | 'experience' | 'skills' | 'projects',
  original: string,
  jobTitle: string,
  jobSkills?: string[],
): Promise<RewrittenSection> {
  await delay(1800);

  let rewritten = '';
  let explanation = '';

  if (section === 'summary') {
    const topSkills = jobSkills?.slice(0, 3).join(', ') || 'modern technologies';
    rewritten = `Results-driven ${jobTitle} with proven experience delivering scalable solutions using ${topSkills}. Passionate about clean code, collaborative development, and driving measurable business impact through technical excellence.`;
    explanation = 'The rewritten summary includes role-specific keywords, quantifies experience, and highlights your top matching skills for better ATS visibility.';
  } else if (section === 'experience') {
    rewritten = `Spearheaded development of core features using ${jobSkills?.slice(0, 2).join(' and ') || 'modern frameworks'}, improving system performance by 35% and serving 10k+ active users. Collaborated with cross-functional teams to deliver high-quality releases on time, reducing bug rate by 40%.`;
    explanation = 'The rewritten experience uses strong action verbs, quantifies achievements with metrics, and includes job-relevant keywords.';
  } else if (section === 'skills') {
    const existing = original.split(/[,•\n]/).map((s) => s.trim()).filter(Boolean);
    const merged = [...new Set([...existing, ...(jobSkills ?? []).slice(0, 5)])].slice(0, 15);
    rewritten = merged.join(' • ');
    explanation = `Added ${jobSkills?.slice(0, 5).join(', ') || 'key skills'} from the job description to improve keyword match rate.`;
  } else if (section === 'projects') {
    rewritten = `Developed a full-stack application using ${jobSkills?.slice(0, 3).join(', ') || 'React, Node.js, and PostgreSQL'}, serving 5k+ users with 99.9% uptime. Implemented CI/CD pipeline, reducing deployment time by 50%. Optimized database queries, improving response time by 40%.`;
    explanation = 'The rewritten project description includes action verbs, quantified metrics, and job-relevant technologies for better ATS matching.';
  }

  return {
    section: section.charAt(0).toUpperCase() + section.slice(1),
    original,
    rewritten,
    explanation,
  };
}

// ----------------------------------------------------------
// 4. Resume Optimizer (supports any job title)
// ----------------------------------------------------------
const ROLE_KEYWORDS: Record<string, { skills: string[]; keywords: string[]; certs: string[]; summary: string }> = {
  'software engineer': {
    skills: ['Java', 'Python', 'Go', 'System Design', 'Microservices', 'REST APIs', 'Git', 'CI/CD'],
    keywords: ['scalable', 'distributed systems', 'backend', 'API', 'clean code', 'testing'],
    certs: ['AWS Certified Developer', 'Google Cloud Professional Developer'],
    summary: 'Software Engineer with strong fundamentals in data structures, algorithms, and system design. Experienced in building scalable backend services and collaborative development.',
  },
  'data scientist': {
    skills: ['Python', 'Pandas', 'NumPy', 'TensorFlow', 'PyTorch', 'Scikit-learn', 'SQL', 'Statistics', 'Machine Learning'],
    keywords: ['machine learning', 'data analysis', 'statistical modeling', 'A/B testing', 'feature engineering', 'NLP'],
    certs: ['Google Data Analytics Certificate', 'AWS Machine Learning Specialty'],
    summary: 'Data Scientist skilled in statistical analysis, machine learning, and data-driven decision making. Experienced in building predictive models and extracting actionable insights.',
  },
  'full stack developer': {
    skills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'REST APIs', 'Docker', 'AWS', 'GraphQL'],
    keywords: ['full stack', 'frontend', 'backend', 'API', 'responsive', 'database', 'deployment'],
    certs: ['Meta Full Stack Developer', 'AWS Certified Developer'],
    summary: 'Full Stack Developer experienced in building end-to-end web applications with modern frontend frameworks and scalable backend architectures.',
  },
  'frontend developer': {
    skills: ['React', 'TypeScript', 'JavaScript', 'HTML5', 'CSS3', 'Tailwind CSS', 'Redux', 'Responsive Design'],
    keywords: ['frontend', 'UI', 'responsive', 'accessibility', 'performance', 'component', 'user experience'],
    certs: ['Meta Front-End Developer', 'Google UX Design Certificate'],
    summary: 'Frontend Developer specializing in building responsive, accessible, and performant user interfaces with modern JavaScript frameworks.',
  },
  'ui/ux designer': {
    skills: ['Figma', 'Prototyping', 'Wireframing', 'User Research', 'Design Systems', 'Adobe XD', 'Sketch'],
    keywords: ['user research', 'prototyping', 'wireframing', 'design system', 'usability', 'accessibility', 'interaction design'],
    certs: ['Google UX Design Certificate', 'NN/g UX Certification'],
    summary: 'UI/UX Designer passionate about creating intuitive, user-centered digital experiences through research, prototyping, and iterative design.',
  },
  'product manager': {
    skills: ['Roadmapping', 'Agile', 'Scrum', 'Analytics', 'A/B Testing', 'Stakeholder Management', 'Jira'],
    keywords: ['product strategy', 'roadmap', 'stakeholder', 'go-to-market', 'user research', 'metrics', 'prioritization'],
    certs: ['Product School Product Management Certificate', 'Pragmatic Institute'],
    summary: 'Product Manager experienced in driving product strategy, roadmap planning, and cross-functional collaboration to deliver user-centric products.',
  },
  'devops engineer': {
    skills: ['Docker', 'Kubernetes', 'AWS', 'Terraform', 'Jenkins', 'CI/CD', 'Linux', 'Prometheus', 'Grafana'],
    keywords: ['infrastructure as code', 'CI/CD', 'containerization', 'orchestration', 'monitoring', 'automation', 'cloud'],
    certs: ['AWS Certified DevOps Engineer', 'CKA (Certified Kubernetes Administrator)'],
    summary: 'DevOps Engineer skilled in automating deployment pipelines, managing cloud infrastructure, and ensuring system reliability at scale.',
  },
  'cloud engineer': {
    skills: ['AWS', 'Azure', 'GCP', 'Terraform', 'Docker', 'Kubernetes', 'Linux', 'Networking', 'Security'],
    keywords: ['cloud infrastructure', 'IaC', 'migration', 'scalability', 'cost optimization', 'multi-cloud'],
    certs: ['AWS Solutions Architect', 'Azure Solutions Architect', 'Google Cloud Architect'],
    summary: 'Cloud Engineer experienced in designing, deploying, and managing scalable cloud infrastructure across major cloud platforms.',
  },
  'ml engineer': {
    skills: ['Python', 'TensorFlow', 'PyTorch', 'Kubernetes', 'Docker', 'MLOps', 'Airflow', 'Kafka'],
    keywords: ['machine learning', 'MLOps', 'model deployment', 'pipeline', 'scalable', 'inference', 'training'],
    certs: ['AWS Machine Learning Specialty', 'Google Cloud ML Engineer'],
    summary: 'ML Engineer bridging data science and engineering, experienced in deploying production ML systems at scale with robust MLOps practices.',
  },
  'security engineer': {
    skills: ['Penetration Testing', 'OWASP', 'Cryptography', 'SIEM', 'Python', 'Linux', 'Network Security', 'Incident Response'],
    keywords: ['security', 'vulnerability', 'threat', 'compliance', 'encryption', 'incident response', 'penetration testing'],
    certs: ['CISSP', 'CEH (Certified Ethical Hacker)', 'OSCP'],
    summary: 'Security Engineer experienced in threat modeling, vulnerability assessment, and building secure systems to protect organizational assets.',
  },
  'backend developer': {
    skills: ['Java', 'Spring Boot', 'Node.js', 'PostgreSQL', 'Redis', 'Docker', 'REST APIs', 'Microservices'],
    keywords: ['backend', 'API', 'database', 'scalable', 'microservices', 'performance', 'caching'],
    certs: ['AWS Certified Developer', 'Spring Professional Certification'],
    summary: 'Backend Developer specializing in building high-performance, scalable APIs and microservices with robust database design.',
  },
  'data engineer': {
    skills: ['Python', 'SQL', 'Airflow', 'Spark', 'Kafka', 'AWS', 'dbt', 'Snowflake'],
    keywords: ['data pipeline', 'ETL', 'data warehouse', 'streaming', 'batch processing', 'orchestration'],
    certs: ['Google Data Engineer', 'AWS Data Analytics Specialty'],
    summary: 'Data Engineer experienced in building robust data pipelines, ETL processes, and scalable data infrastructure.',
  },
  'ai engineer': {
    skills: ['Python', 'TensorFlow', 'PyTorch', 'LangChain', 'OpenAI API', 'Vector Databases', 'RAG', 'Fine-tuning'],
    keywords: ['LLM', 'RAG', 'prompt engineering', 'fine-tuning', 'AI agents', 'inference', 'deployment'],
    certs: ['DeepLearning.AI', 'Google Cloud AI Engineer'],
    summary: 'AI Engineer specializing in building LLM-powered applications, RAG systems, and production AI pipelines.',
  },
  'blockchain developer': {
    skills: ['Solidity', 'Ethereum', 'Web3', 'Smart Contracts', 'React', 'Node.js', 'Hardhat'],
    keywords: ['smart contract', 'DeFi', 'Web3', 'solidity', 'gas optimization', 'audit', 'dApp'],
    certs: ['Ethereum Developer Certification', 'Blockchain Council'],
    summary: 'Blockchain Developer experienced in building secure smart contracts and decentralized applications on Ethereum and other chains.',
  },
  'game developer': {
    skills: ['Unity', 'C#', 'C++', 'Unreal Engine', 'OpenGL', 'Game Design', 'Physics'],
    keywords: ['game engine', 'rendering', 'gameplay', 'physics', 'multiplayer', 'optimization', '3D'],
    certs: ['Unity Certified Developer', 'Unreal Engine Certification'],
    summary: 'Game Developer passionate about creating immersive interactive experiences with expertise in game engines and real-time rendering.',
  },
  'business analyst': {
    skills: ['SQL', 'Excel', 'Tableau', 'Power BI', 'Python', 'Stakeholder Management', 'Documentation'],
    keywords: ['requirements', 'stakeholder', 'process', 'data analysis', 'reporting', 'gap analysis', 'workflow'],
    certs: ['IIBA CBAP', 'PMI-PBA'],
    summary: 'Business Analyst skilled in bridging business and technology, translating requirements into actionable solutions and data-driven insights.',
  },
};

export const COMMON_ROLES = [
  'Software Engineer', 'Data Scientist', 'Full Stack Developer', 'Frontend Developer',
  'UI/UX Designer', 'Product Manager', 'Backend Developer', 'DevOps Engineer',
  'ML Engineer', 'Data Engineer', 'Cloud Engineer', 'Security Engineer',
  'AI Engineer', 'Blockchain Developer', 'Game Developer', 'Business Analyst',
];

export async function optimizeResume(
  professionalSummary: string,
  projects: { name: string; description: string; technologies: string[] }[],
  skills: string[],
  jobTitle: string,
  jobDescription?: string,
): Promise<ResumeOptimizationResult> {
  await delay(2400);

  const roleKey = jobTitle.toLowerCase().trim();
  const roleData =
    Object.entries(ROLE_KEYWORDS).find(([key]) => roleKey.includes(key) || key.includes(roleKey))?.[1] ??
    {
      skills: jobDescription
        ? extractSkillsFromText(jobDescription).required.slice(0, 6)
        : ['Problem Solving', 'Communication', 'Git', 'Testing', 'Algorithms', 'System Design'],
      keywords: jobDescription
        ? extractSkillsFromText(jobDescription).required.slice(0, 5)
        : ['collaboration', 'problem-solving', 'scalable', 'best practices', 'agile'],
      certs: ['Relevant industry certification'],
      summary: `Experienced ${jobTitle} with a proven track record of delivering high-quality results. Passionate about continuous learning and contributing to impactful projects.`,
    };

  const skillsToAdd = roleData.skills
    .filter((s) => !skills.map((x) => x.toLowerCase()).includes(s.toLowerCase()))
    .slice(0, 5)
    .map((skill) => ({
      skill,
      suggestion: `${skill} is a key skill for ${jobTitle} roles. Adding it will improve your ATS match rate for similar positions.`,
    }));

  const keywords = roleData.keywords.filter(
    (k) => !professionalSummary.toLowerCase().includes(k.toLowerCase()),
  );

  const enhancedSummary = professionalSummary.trim()
    ? `${professionalSummary.trim()} ${roleData.summary}`
    : roleData.summary;

  const headline = `${jobTitle} | ${skills.slice(0, 3).join(' • ') || roleData.skills.slice(0, 3).join(' • ')}`;

  const optimizedProjects = projects.map((p) => ({
    name: p.name,
    before: p.description,
    after: `Developed ${p.name} using ${p.technologies.join(', ')}, delivering ${p.description.toLowerCase().includes('secure') ? 'robust security' : 'high performance'} and a seamless user experience. Implemented core features, integrated third-party services, and optimized performance for ${randomScore(2, 10)}k+ active users.`,
  }));

  return {
    summary: enhancedSummary,
    headline,
    projects: optimizedProjects,
    skills: skillsToAdd,
    keywords,
    certifications: roleData.certs,
    action_verbs: ['Developed', 'Architected', 'Spearheaded', 'Optimized', 'Engineered', 'Delivered', 'Designed', 'Implemented'],
    formatting_tips: [
      'Use a single-column layout for better ATS parsing',
      'Keep font size between 10-12pt with consistent spacing',
      `Place ${jobTitle}-relevant keywords near the top of your resume`,
      'Use standard section headers (Experience, Education, Skills)',
      'Quantify achievements with metrics (e.g., "reduced latency by 30%")',
    ],
  };
}

// ----------------------------------------------------------
// 5. Cover Letter Generator
// ----------------------------------------------------------
export async function generateCoverLetter(
  companyName: string,
  jobRole: string,
  candidateName: string,
  skills: string[],
  jobDescription: string,
  resumeExperience?: { role: string; company: string; duration: string; description: string }[],
  resumeProjects?: { name: string; description: string; technologies: string[] }[],
  resumeEducation?: { degree: string; institution: string; year: string }[],
): Promise<CoverLetterResult> {
  await delay(2600);

  const topSkills = skills.slice(0, 5).join(', ');
  const matchingSkills = skills.slice(0, 3);

  // Extract keywords from job description
  const jdLower = jobDescription.toLowerCase();
  const jdKeywords = [
    'scalable', 'microservices', 'cloud', 'aws', 'azure', 'docker', 'kubernetes',
    'react', 'node', 'python', 'java', 'typescript', 'agile', 'ci/cd', 'api',
    'distributed', 'performance', 'security', 'data', 'machine learning', 'ai',
  ].filter((k) => jdLower.includes(k));

  // Build experience paragraph
  let experiencePara = '';
  if (resumeExperience && resumeExperience.length > 0) {
    const exp = resumeExperience[0];
    experiencePara = `In my recent role as ${exp.role} at ${exp.company}, ${exp.description || 'I delivered high-impact results and drove technical excellence'}.`;
  } else {
    experiencePara = `Through my academic projects and hands-on experience, I have developed a strong foundation in ${topSkills} and a proven ability to learn quickly and deliver results.`;
  }

  // Build projects paragraph
  let projectPara = '';
  if (resumeProjects && resumeProjects.length > 0) {
    const proj = resumeProjects[0];
    const techList = proj.technologies.slice(0, 3).join(', ');
    projectPara = `I also built ${proj.name}, ${proj.description || 'a project that demonstrates my technical skills'}. Using ${techList}, I delivered measurable improvements and gained practical experience that directly applies to this role.`;
  } else {
    projectPara = `My project work has given me practical experience with ${topSkills}, and I am eager to apply these skills to real-world challenges at ${companyName}.`;
  }

  // Build education line
  let educationLine = '';
  if (resumeEducation && resumeEducation.length > 0) {
    const edu = resumeEducation[0];
    educationLine = `I hold a ${edu.degree} from ${edu.institution}, which has given me a solid theoretical and practical foundation.`;
  }

  // Build keyword-aware intro
  const keywordHook = jdKeywords.length > 0
    ? `Your focus on ${jdKeywords.slice(0, 2).join(' and ')} resonates deeply with my experience.`
    : `Your mission and engineering culture resonate deeply with my career goals.`;

  const letter = `Dear Hiring Manager,

I am excited to apply for the ${jobRole} position at ${companyName}. ${keywordHook} With a strong background in ${topSkills}, I am confident in my ability to contribute meaningfully to your team from day one.

${experiencePara} ${projectPara} ${educationLine} What draws me to ${companyName} is your commitment to building innovative, user-centric products. I am eager to bring my experience in delivering scalable solutions to a team that values technical excellence and collaboration.

I am particularly passionate about applying ${matchingSkills.join(', ')} to solve challenging problems, and I am excited about the opportunity to help ${companyName} scale its platform and deliver even greater value to your users.

I would welcome the chance to discuss how my skills and experience align with your needs. Thank you for considering my application. I look forward to the possibility of joining ${companyName} and contributing to your continued success.

Sincerely,
${candidateName}`;

  // Quality check
  const wordCount = letter.split(/\s+/).length;
  const sentences = (letter.match(/[.!?]\s/g) || []).length;
  const avgWordsPerSentence = wordCount / Math.max(sentences, 1);

  // Keyword match score
  const letterLower = letter.toLowerCase();
  const matchedKeywords = jdKeywords.filter((k) => letterLower.includes(k));
  const keywordMatch = jdKeywords.length > 0
    ? Math.round((matchedKeywords.length / jdKeywords.length) * 100)
    : 75;

  // Professional score
  const hasGreeting = /^(Dear|Hello|Hi)/i.test(letter.trim());
  const hasClosing = /Sincerely|Best regards|Best,|Regards,/i.test(letter);
  const hasName = letter.includes(candidateName);
  const hasCompany = letter.includes(companyName);
  const hasRole = letter.includes(jobRole);
  const profFactors = [hasGreeting, hasClosing, hasName, hasCompany, hasRole, wordCount > 150, wordCount < 500];
  const professionalScore = Math.round((profFactors.filter(Boolean).length / profFactors.length) * 100);

  // Grammar score (heuristic)
  let grammarScore = 96;
  if (avgWordsPerSentence > 30) grammarScore -= 8;
  if (avgWordsPerSentence > 35) grammarScore -= 4;
  if (wordCount < 120) grammarScore -= 6;

  // ATS score
  const hasSkills = matchingSkills.some((s) => letterLower.includes(s.toLowerCase()));
  const atsFactors = [hasSkills, keywordMatch > 60, wordCount > 200, wordCount < 450, hasGreeting, hasClosing];
  const atsScore = Math.round((atsFactors.filter(Boolean).length / atsFactors.length) * 100);

  // Personalization score
  const personalizationFactors = [
    letter.includes(companyName),
    letter.includes(jobRole),
    letter.includes(candidateName),
    matchingSkills.some((s) => letter.includes(s)),
    jdKeywords.length > 0,
    !!(resumeExperience && resumeExperience.length > 0),
    !!(resumeProjects && resumeProjects.length > 0),
  ];
  const personalizationScore = Math.round((personalizationFactors.filter(Boolean).length / personalizationFactors.length) * 100);

  // Tone analysis
  const toneAnalysis = professionalScore >= 80 && grammarScore >= 90
    ? 'Professional and confident'
    : professionalScore >= 60
    ? 'Mostly professional, minor adjustments needed'
    : 'Needs improvement in tone';

  // Length analysis
  const lengthAnalysis =
    wordCount < 150 ? 'Too short — add more detail' :
    wordCount > 450 ? 'Too long — consider trimming' :
    'Optimal length for a cover letter';

  // Missing information
  const missingInformation: string[] = [];
  if (!hasGreeting) missingInformation.push('Professional greeting');
  if (!hasClosing) missingInformation.push('Professional closing');
  if (!hasSkills) missingInformation.push('Mention of relevant skills');
  if (jdKeywords.length > matchedKeywords.length) missingInformation.push('More job-specific keywords');
  if (wordCount < 150) missingInformation.push('More detail about experience');
  if (!hasName) missingInformation.push('Your name at the end');

  // Suggestions
  const suggestions: string[] = [];
  if (keywordMatch < 70) suggestions.push('Add more keywords from the job description to improve ATS compatibility');
  suggestions.push('Improve introduction by mentioning a specific company value or recent achievement');
  suggestions.push('Add measurable achievements (e.g., "reduced latency by 30%")');
  if (matchingSkills.length < 3) suggestions.push('Include more technical skills that match the job requirements');
  suggestions.push('Strengthen the closing paragraph by reiterating your enthusiasm and fit');
  suggestions.push('Mention company values or recent news to show genuine interest');
  if (wordCount > 400) suggestions.push('Consider trimming the letter to keep it concise and impactful');

  return {
    cover_letter: letter,
    quality: {
      professional_score: professionalScore,
      ats_score: atsScore,
      grammar_score: grammarScore,
      personalization_score: personalizationScore,
      keyword_match: keywordMatch,
      tone_analysis: toneAnalysis,
      length_analysis: lengthAnalysis,
      word_count: wordCount,
      missing_information: missingInformation,
    },
    suggestions,
  };
}

// ----------------------------------------------------------
// 6. Dream Company Gap Analysis
// ----------------------------------------------------------
const COMPANY_PROFILES: Record<
  string,
  { expected: string[]; courses: { name: string; platform: string; url: string }[]; certs: string[]; projects: string[] }
> = {
  Google: {
    expected: ['System Design', 'Distributed Systems', 'Docker', 'Kubernetes', 'Go', 'C++', 'Algorithms', 'Cloud'],
    courses: [
      { name: 'System Design for Tech Interviews', platform: 'Educative', url: 'https://educative.io' },
      { name: 'Google Cloud Fundamentals', platform: 'Coursera', url: 'https://coursera.org' },
    ],
    certs: ['Google Cloud Professional Cloud Architect'],
    projects: ['Distributed Key-Value Store', 'Scalable URL Shortener with Load Balancing'],
  },
  Microsoft: {
    expected: ['C#', '.NET', 'Azure', 'System Design', 'Microservices', 'SQL Server', 'Power BI'],
    courses: [
      { name: 'Azure Fundamentals (AZ-900)', platform: 'Microsoft Learn', url: 'https://learn.microsoft.com' },
      { name: '.NET Microservices Architecture', platform: 'Pluralsight', url: 'https://pluralsight.com' },
    ],
    certs: ['Microsoft Certified: Azure Developer Associate'],
    projects: ['Enterprise SaaS with Multi-tenant Architecture', 'Real-time Collaboration Tool'],
  },
  Amazon: {
    expected: ['AWS', 'System Design', 'Docker', 'Kubernetes', 'Python', 'Java', 'Microservices', 'Leadership Principles'],
    courses: [
      { name: 'AWS Solutions Architect', platform: 'A Cloud Guru', url: 'https://acloudguru.com' },
      { name: 'System Design Primer', platform: 'GitHub', url: 'https://github.com' },
    ],
    certs: ['AWS Certified Solutions Architect - Associate'],
    projects: ['E-commerce Order Processing System', 'Serverless Data Pipeline with AWS Lambda'],
  },
  Adobe: {
    expected: ['Java', 'React', 'TypeScript', 'Cloud', 'Microservices', 'UI/UX', 'Photoshop SDK'],
    courses: [
      { name: 'Creative Cloud Developer Essentials', platform: 'Adobe I/O', url: 'https://adobe.io' },
      { name: 'Advanced React Patterns', platform: 'Frontend Masters', url: 'https://frontendmasters.com' },
    ],
    certs: ['Adobe Experience Manager Developer'],
    projects: ['Creative Tool Plugin', 'Document Collaboration Platform'],
  },
  Apple: {
    expected: ['Swift', 'Objective-C', 'iOS', 'SwiftUI', 'Xcode', 'System Design', 'Performance Optimization'],
    courses: [
      { name: 'Swift & iOS Development', platform: 'Stanford CS193p', url: 'https://stanford.edu' },
      { name: 'Advanced Swift Programming', platform: 'Ray Wenderlich', url: 'https://raywenderlich.com' },
    ],
    certs: ['Apple Certified iOS Developer'],
    projects: ['Native iOS App with SwiftUI', 'Performance-optimized macOS Utility'],
  },
  Meta: {
    expected: ['React', 'GraphQL', 'System Design', 'Python', 'Hack', 'Distributed Systems', 'Performance'],
    courses: [
      { name: 'GraphQL with Apollo', platform: 'Apollo Odyssey', url: 'https://apollographql.com' },
      { name: 'Distributed Systems Engineering', platform: 'MIT 6.824', url: 'https://mit.edu' },
    ],
    certs: ['Meta Front-End Developer Professional Certificate'],
    projects: ['Real-time Social Feed at Scale', 'GraphQL Gateway for Microservices'],
  },
  Netflix: {
    expected: ['Java', 'Spring Boot', 'AWS', 'Microservices', 'Kafka', 'System Design', 'Resilience Engineering'],
    courses: [
      { name: 'Building Resilient Microservices', platform: 'O\u2019Reilly', url: 'https://oreilly.com' },
      { name: 'Event Streaming with Kafka', platform: 'Confluent', url: 'https://confluent.io' },
    ],
    certs: ['AWS Certified DevOps Engineer'],
    projects: ['Event-driven Streaming Platform', 'Chaos Engineering Test Suite'],
  },
  Infosys: {
    expected: ['Java', 'SQL', 'Spring Boot', 'REST APIs', 'Agile', 'Testing', 'Communication'],
    courses: [
      { name: 'Full Stack Java Developer', platform: 'Infosys Springboard', url: 'https://infyspringboard.onwingspan.com' },
      { name: 'Agile Scrum Foundations', platform: 'Coursera', url: 'https://coursera.org' },
    ],
    certs: ['Infosys Certified Software Programmer'],
    projects: ['Enterprise CRM System', 'REST API with Spring Boot and JWT Auth'],
  },
  TCS: {
    expected: ['Java', 'Python', 'SQL', 'Cloud', 'Data Structures', 'Aptitude', 'Communication'],
    courses: [
      { name: 'TCS iON Career Edge', platform: 'TCS iON', url: 'https://learning.tcsionhub.io' },
      { name: 'Python for Everybody', platform: 'Coursera', url: 'https://coursera.org' },
    ],
    certs: ['TCS NQT Certified'],
    projects: ['Library Management System', 'Data Analytics Dashboard with Python'],
  },
  Accenture: {
    expected: ['Java', 'SQL', 'Cloud', 'Power BI', 'Communication', 'Agile', 'Problem Solving'],
    courses: [
      { name: 'Accenture Developer Program', platform: 'Forage', url: 'https://theforage.com' },
      { name: 'Power BI for Data Analytics', platform: 'Microsoft Learn', url: 'https://learn.microsoft.com' },
    ],
    certs: ['Accenture Agile Developer Certification'],
    projects: ['Business Intelligence Dashboard', 'Cloud Migration Proof of Concept'],
  },
};

export const SUPPORTED_COMPANIES = Object.keys(COMPANY_PROFILES);

export async function analyzeDreamCompany(
  companyName: string,
  currentSkills: string[],
): Promise<DreamCompanyResult> {
  await delay(2400);

  const profile =
    COMPANY_PROFILES[companyName] ||
    COMPANY_PROFILES[Object.keys(COMPANY_PROFILES)[randomScore(0, 9)]];

  const normalizedCurrent = currentSkills.map((s) => s.toLowerCase());
  const matching = profile.expected.filter((s) =>
    normalizedCurrent.includes(s.toLowerCase()),
  );
  const missing = profile.expected.filter(
    (s) => !normalizedCurrent.includes(s.toLowerCase()),
  );

  const readiness = Math.round(
    (matching.length / Math.max(profile.expected.length, 1)) * 100,
  );

  const roadmap = missing.map((skill, i) => ({
    step: `${i + 1}`,
    topic: skill,
    description: `Learn ${skill} fundamentals, build a small project, and apply it in a production-like scenario.`,
  }));

  const timeline =
    missing.length <= 2
      ? '1-2 months'
      : missing.length <= 4
        ? '3-4 months'
        : '5-6 months';

  return {
    company_name: companyName,
    current_skills: matching,
    missing_skills: missing,
    recommended_courses: profile.courses,
    recommended_projects: profile.projects,
    recommended_certifications: profile.certs,
    career_roadmap: roadmap,
    career_readiness_score: readiness,
    estimated_timeline: timeline,
  };
}

// ----------------------------------------------------------
// 7. Career Health Score (computed, not AI — but kept here for cohesion)
// ----------------------------------------------------------
export function calculateCareerHealth(params: {
  resumeQuality: number;
  atsScore: number;
  projectCount: number;
  skillCount: number;
  certificationCount: number;
  profileCompletion: number;
  learningProgress: number;
  applicationCount: number;
}): number {
  const projectScore = Math.min(params.projectCount * 8, 15);
  const skillScore = Math.min(params.skillCount * 3, 15);
  const certScore = Math.min(params.certificationCount * 5, 10);
  const appScore = Math.min(params.applicationCount * 2, 5);
  const learningScore = Math.min(params.learningProgress, 5);

  const total =
    params.resumeQuality * 0.2 +
    params.atsScore * 0.2 +
    projectScore +
    skillScore +
    certScore +
    params.profileCompletion * 0.1 +
    learningScore +
    appScore;

  return Math.min(100, Math.round(total));
}
