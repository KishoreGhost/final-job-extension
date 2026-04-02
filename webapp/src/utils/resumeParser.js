/**
 * Resume parser — supports PDF (via PDF.js) and DOCX (via Mammoth)
 * Returns a structured JSON profile from raw resume file
 */

// --- PDF Parsing ---
export async function parsePDF(file) {
  const pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

  let fullText = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    fullText += textContent.items.map(item => item.str).join(' ') + '\n';
  }
  return fullText;
}

// --- DOCX Parsing ---
export async function parseDOCX(file) {
  const mammoth = (await import('mammoth')).default || (await import('mammoth'));
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value;
}

// --- Main orchestrator ---
export async function parseResume(file) {
  let rawText = '';

  try {
    if (file.name.endsWith('.pdf')) {
      rawText = await parsePDF(file);
    } else if (file.name.endsWith('.docx') || file.name.endsWith('.doc')) {
      rawText = await parseDOCX(file);
    } else {
      throw new Error('Unsupported file type. Please upload a PDF or DOCX file.');
    }
  } catch (err) {
    throw new Error(`Failed to parse resume: ${err.message}`);
  }

  return {
    ...extractStructured(rawText),
    rawText,
    fileName: file.name,
    fileSize: file.size,
    parsedAt: new Date().toISOString(),
  };
}

// --- Structured extraction using regex heuristics ---
function extractStructured(text) {
  const lines = text.split(/\n/).map(l => l.trim()).filter(Boolean);

  return {
    firstName:    extractFirstName(lines),
    lastName:     extractLastName(lines),
    email:        extractPattern(text, /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/),
    phone:        extractPattern(text, /(?:\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})/),
    linkedin:     extractPattern(text, /linkedin\.com\/in\/([a-zA-Z0-9\-]+)/),
    github:       extractPattern(text, /github\.com\/([a-zA-Z0-9\-]+)/),
    portfolio:    extractPattern(text, /https?:\/\/(?!linkedin|github)[a-zA-Z0-9\-\.]+\.[a-zA-Z]{2,}(?:\/[^\s]*)*/),
    currentTitle: extractCurrentTitle(lines),
    summary:      extractSection(text, ['summary', 'objective', 'profile', 'about']),
    skills:       extractSkills(text),
    experience:   extractExperience(text),
    education:    extractEducation(text),
  };
}

function extractPattern(text, regex) {
  const match = text.match(regex);
  return match ? match[0] : '';
}

function extractFirstName(lines) {
  // Usually first line — take first word if it looks like a name
  for (const line of lines.slice(0, 5)) {
    if (/^[A-Z][a-z]+(?: [A-Z][a-z]+)*$/.test(line)) {
      return line.split(' ')[0];
    }
  }
  return '';
}

function extractLastName(lines) {
  for (const line of lines.slice(0, 5)) {
    if (/^[A-Z][a-z]+(?: [A-Z][a-z]+)+$/.test(line)) {
      const parts = line.split(' ');
      return parts[parts.length - 1];
    }
  }
  return '';
}

function extractCurrentTitle(lines) {
  const titleKeywords = /(engineer|developer|designer|manager|analyst|scientist|lead|architect|consultant|specialist|director|coordinator|intern)/i;
  for (const line of lines.slice(0, 10)) {
    if (titleKeywords.test(line) && line.length < 80) {
      return line;
    }
  }
  return '';
}

function extractSection(text, sectionNames) {
  const lower = text.toLowerCase();
  for (const name of sectionNames) {
    const idx = lower.indexOf(name);
    if (idx === -1) continue;
    // Extract up to 500 chars after heading
    const chunk = text.substring(idx, idx + 600);
    const lines = chunk.split('\n').slice(1, 6).join(' ').trim();
    if (lines.length > 20) return lines.substring(0, 500);
  }
  return '';
}

function extractSkills(text) {
  const skillsSection = extractSection(text, ['skills', 'technologies', 'tech stack', 'tools', 'expertise']);
  if (!skillsSection) return [];

  // Split by common delimiters
  const raw = skillsSection.replace(/skills?:?\s*/i, '');
  const skills = raw
    .split(/[,•·|·\n\/\\]/)
    .map(s => s.replace(/[^\w\s\+\#\.]/g, '').trim())
    .filter(s => s.length > 1 && s.length < 40);

  return [...new Set(skills)].slice(0, 40);
}

function extractExperience(text) {
  const experiences = [];
  const lower = text.toLowerCase();

  // Find experience section
  const startIdx = findSectionStart(lower, ['experience', 'employment', 'work history', 'professional history']);
  if (startIdx === -1) return experiences;

  const endIdx = findNextSectionStart(lower, startIdx + 20, ['education', 'skills', 'projects', 'certifications', 'awards']);
  const section = text.substring(startIdx, endIdx === -1 ? startIdx + 2000 : endIdx);

  // Extract date patterns as delimiters for individual roles
  const datePattern = /(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*\d{4}|(?:20\d{2})/gi;
  const blocks = section.split(/\n(?=[A-Z])/).slice(0, 8);

  for (const block of blocks) {
    if (block.length < 20) continue;
    const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
    if (!lines.length) continue;

    const dateMatch = block.match(/(\w+ \d{4}|\d{4})\s*[-–—]\s*(\w+ \d{4}|present|current|now)/i);

    experiences.push({
      company: lines[0] || '',
      role: lines[1] || '',
      duration: dateMatch ? dateMatch[0] : '',
      startDate: dateMatch ? dateMatch[1] : '',
      endDate: dateMatch ? dateMatch[2] : '',
      description: lines.slice(2).join(' ').substring(0, 300),
      current: /present|current|now/i.test(block),
    });
  }

  return experiences.slice(0, 6);
}

function extractEducation(text) {
  const education = [];
  const lower = text.toLowerCase();

  const startIdx = findSectionStart(lower, ['education', 'academic', 'university', 'degree']);
  if (startIdx === -1) return education;

  const endIdx = findNextSectionStart(lower, startIdx + 20, ['experience', 'skills', 'projects', 'certifications']);
  const section = text.substring(startIdx, endIdx === -1 ? startIdx + 1000 : endIdx);

  const blocks = section.split(/\n(?=[A-Z])/).slice(0, 5);
  for (const block of blocks) {
    if (block.length < 10) continue;
    const lines = block.split('\n').map(l => l.trim()).filter(Boolean);

    const degreeMatch = block.match(/bachelor|master|phd|doctorate|associate|b\.s|m\.s|b\.e|m\.e|mba|b\.tech|m\.tech/i);
    const yearMatch = block.match(/\d{4}/g);

    if (lines.length) {
      education.push({
        institution: lines[0] || '',
        degree: degreeMatch ? degreeMatch[0] : (lines[1] || ''),
        field: '',
        startYear: yearMatch ? yearMatch[0] : '',
        endYear: yearMatch ? yearMatch[yearMatch.length - 1] : '',
        gpa: (block.match(/gpa:?\s*([\d.]+)/i) || [])[1] || '',
      });
    }
  }

  return education.slice(0, 4);
}

function findSectionStart(text, keywords) {
  for (const kw of keywords) {
    const idx = text.indexOf(kw);
    if (idx !== -1) return idx;
  }
  return -1;
}

function findNextSectionStart(text, fromIdx, keywords) {
  let earliest = -1;
  for (const kw of keywords) {
    const idx = text.indexOf(kw, fromIdx);
    if (idx !== -1 && (earliest === -1 || idx < earliest)) {
      earliest = idx;
    }
  }
  return earliest;
}
