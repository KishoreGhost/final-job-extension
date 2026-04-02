import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const defaultProfile = {
  // Personal
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  location: '',
  city: '',
  state: '',
  country: '',
  zipCode: '',
  // Online presence
  linkedin: '',
  github: '',
  portfolio: '',
  website: '',
  // Professional
  currentTitle: '',
  summary: '',
  yearsOfExperience: '',
  // Resume
  resumeFileName: '',
  resumeText: '',
  // Preferences
  desiredRole: '',
  desiredSalaryMin: '',
  desiredSalaryMax: '',
  workType: '', // remote, hybrid, onsite
  willingToRelocate: false,
  requiresSponsorship: false,
  // Social
  twitter: '',
  // Parsed data (from resume upload)
  parsedSkills: [],
  parsedExperience: [],
  parsedEducation: [],
};

export const useProfileStore = create(
  persist(
    (set, get) => ({
      profile: { ...defaultProfile },
      profileCompleteness: 0,

      setField: (key, value) => {
        set(state => {
          const updated = { ...state.profile, [key]: value };
          return { profile: updated, profileCompleteness: calcCompleteness(updated) };
        });
      },

      setMultiple: (fields) => {
        set(state => {
          const updated = { ...state.profile, ...fields };
          return { profile: updated, profileCompleteness: calcCompleteness(updated) };
        });
      },

      mergeFromResume: (parsed) => {
        set(state => {
          const updated = {
            ...state.profile,
            firstName: parsed.firstName || state.profile.firstName,
            lastName:  parsed.lastName  || state.profile.lastName,
            email:     parsed.email     || state.profile.email,
            phone:     parsed.phone     || state.profile.phone,
            linkedin:  parsed.linkedin  || state.profile.linkedin,
            github:    parsed.github    || state.profile.github,
            summary:   parsed.summary   || state.profile.summary,
            currentTitle: parsed.currentTitle || state.profile.currentTitle,
            parsedSkills: parsed.skills || state.profile.parsedSkills,
            parsedExperience: parsed.experience || state.profile.parsedExperience,
            parsedEducation: parsed.education || state.profile.parsedEducation,
            resumeText: parsed.rawText || state.profile.resumeText,
            resumeFileName: parsed.fileName || state.profile.resumeFileName,
          };
          return { profile: updated, profileCompleteness: calcCompleteness(updated) };
        });
      },

      resetProfile: () => set({ profile: { ...defaultProfile }, profileCompleteness: 0 }),

      getFullName: () => {
        const { firstName, lastName } = get().profile;
        return [firstName, lastName].filter(Boolean).join(' ');
      },
    }),
    {
      name: 'jobfill-profile',
      partialize: (state) => ({ profile: state.profile }),
    }
  )
);

function calcCompleteness(profile) {
  const keyFields = [
    'firstName', 'lastName', 'email', 'phone', 'location',
    'currentTitle', 'summary', 'linkedin', 'yearsOfExperience',
  ];
  const filled = keyFields.filter(k => profile[k] && String(profile[k]).trim().length > 0);
  return Math.round((filled.length / keyFields.length) * 100);
}
