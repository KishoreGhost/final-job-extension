/**
 * Rule Engine — Tier 1 matching
 * Exact/near-exact field name → profile key mapping.
 * Returns { value, confidence } where confidence >= 0.9 means use immediately.
 */

// Map of normalized field patterns → profile key
const FIELD_RULES = [
  // Identity
  { patterns: ['first.?name', 'given.?name', 'fname'],       key: 'firstName' },
  { patterns: ['last.?name', 'family.?name', 'surname', 'lname'], key: 'lastName' },
  { patterns: ['full.?name', 'your.?name', 'name'],           key: '_fullName' },
  { patterns: ['email', 'e.?mail', 'email.?address'],         key: 'email' },
  { patterns: ['phone', 'mobile', 'telephone', 'cell'],       key: 'phone' },

  // Location
  { patterns: ['city'],                                        key: 'city' },
  { patterns: ['state', 'province', 'region'],                key: 'state' },
  { patterns: ['country'],                                     key: 'country' },
  { patterns: ['zip', 'postal', 'postcode'],                  key: 'zipCode' },
  { patterns: ['address', 'location', 'street'],              key: '_address' },

  // Professional
  { patterns: ['title', 'job.?title', 'current.?title', 'position'], key: 'currentTitle' },
  { patterns: ['years.?(of.?)?exp', 'experience.?years'],    key: 'yearsOfExperience' },
  { patterns: ['linkedin', 'linked.?in'],                    key: 'linkedin' },
  { patterns: ['github'],                                     key: 'github' },
  { patterns: ['portfolio', 'website', 'personal.?site'],    key: 'portfolio' },
  { patterns: ['summary', 'about', 'bio', 'cover'],          key: 'summary' },

  // Compensation
  { patterns: ['salary', 'compensation', 'pay', 'expected.?salary', 'desired.?salary'], key: '_salary' },

  // Work preferences
  { patterns: ['relocat'],                                    key: '_relocate' },
  { patterns: ['sponsor', 'visa', 'authoriz', 'work.?auth'], key: '_visa' },
  { patterns: ['remote', 'work.?type', 'hybrid'],           key: 'workType' },
];

/**
 * Normalize a string: lowercase, remove special chars, collapse spaces
 */
function normalize(str) {
  return (str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Try to match a field label/name against rule patterns.
 * @param {object} field - { label, name, placeholder, id, type }
 * @param {object} profile
 * @param {Array}  qaPairs
 * @returns {{ value: string|null, confidence: number, source: string }}
 */
export function ruleEngineMatch(field, profile, qaPairs = []) {
  const searchText = [field.label, field.name, field.placeholder, field.id]
    .filter(Boolean).join(' ').toLowerCase();

  const norm = normalize(searchText);

  for (const rule of FIELD_RULES) {
    for (const pattern of rule.patterns) {
      const regex = new RegExp(pattern, 'i');
      if (regex.test(searchText)) {
        const value = resolveKey(rule.key, profile, qaPairs, field);
        if (value !== null && value !== undefined && value !== '') {
          return { value: String(value), confidence: 0.95, source: 'rule', key: rule.key };
        }
      }
    }
  }

  return { value: null, confidence: 0, source: 'rule' };
}

function resolveKey(key, profile, qaPairs, field) {
  switch (key) {
    case '_fullName':
      return [profile.firstName, profile.lastName].filter(Boolean).join(' ') || null;
    case '_address':
      return [profile.city, profile.state, profile.country].filter(Boolean).join(', ') || null;
    case '_salary':
      if (profile.desiredSalaryMin && profile.desiredSalaryMax) {
        return `${profile.desiredSalaryMin} - ${profile.desiredSalaryMax}`;
      }
      return profile.desiredSalaryMin || profile.desiredSalaryMax || null;
    case '_relocate':
      // Boolean fields — look for checkboxes
      if (field.type === 'checkbox' || field.type === 'radio') {
        return profile.willingToRelocate ? 'yes' : 'no';
      }
      return profile.willingToRelocate ? 'Yes, I am willing to relocate' : 'No, I prefer not to relocate';
    case '_visa':
      const visaQA = qaPairs.find(p => /sponsor|visa|authoriz/i.test(p.question));
      if (visaQA) return visaQA.answer;
      return profile.requiresSponsorship
        ? 'Yes, I require visa sponsorship'
        : 'No, I do not require visa sponsorship';
    default:
      return profile[key] ?? null;
  }
}
