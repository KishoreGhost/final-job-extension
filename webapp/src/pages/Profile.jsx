import { useState } from 'react';
import { Save, User, Globe, MapPin, Link2 } from 'lucide-react';
import { useProfileStore } from '../store/profileStore';

const fieldGroups = [
  {
    title: 'Personal Information',
    icon: User,
    fields: [
      { key: 'firstName',    label: 'First Name',     placeholder: 'John',              required: true },
      { key: 'lastName',     label: 'Last Name',      placeholder: 'Doe',               required: true },
      { key: 'email',        label: 'Email Address',  placeholder: 'john@example.com',  required: true, type: 'email' },
      { key: 'phone',        label: 'Phone Number',   placeholder: '+1 (555) 000-0000', required: true },
    ],
  },
  {
    title: 'Location',
    icon: MapPin,
    fields: [
      { key: 'city',    label: 'City',    placeholder: 'San Francisco' },
      { key: 'state',   label: 'State',   placeholder: 'CA' },
      { key: 'country', label: 'Country', placeholder: 'United States' },
      { key: 'zipCode', label: 'Zip Code',placeholder: '94102' },
    ],
  },
  {
    title: 'Professional',
    icon: Globe,
    fields: [
      { key: 'currentTitle',       label: 'Current Job Title',      placeholder: 'Senior Software Engineer' },
      { key: 'yearsOfExperience',  label: 'Years of Experience',    placeholder: '5', type: 'number' },
      { key: 'desiredRole',        label: 'Desired Role',           placeholder: 'Staff Engineer' },
    ],
  },
  {
    title: 'Online Presence',
    icon: Link2,
    fields: [
      { key: 'linkedin',  label: 'LinkedIn URL',   placeholder: 'https://linkedin.com/in/johndoe' },
      { key: 'github',    label: 'GitHub URL',     placeholder: 'https://github.com/johndoe' },
      { key: 'portfolio', label: 'Portfolio URL',  placeholder: 'https://johndoe.dev' },
      { key: 'website',   label: 'Other Website',  placeholder: 'https://...' },
    ],
  },
];

export default function Profile() {
  const { profile, setField, setMultiple } = useProfileStore();
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="page-scroll animate-fade-in">
      <div className="page-header">
        <div className="page-header-meta">
          <div>
            <h1 className="page-title">Profile</h1>
            <p className="page-subtitle">Your personal details are used to autofill job application forms</p>
          </div>
          <button className="btn btn-primary" onClick={handleSave}>
            <Save size={14} />
            {saved ? 'Saved!' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Professional Summary */}
      <div className="card" style={{ marginBottom: 'var(--sp-5)' }}>
        <h3 className="card-title">Professional Summary</h3>
        <div className="form-group">
          <label className="form-label">Summary / About</label>
          <textarea
            className="form-textarea"
            rows={5}
            placeholder="A passionate software engineer with 5+ years of experience building scalable web applications..."
            value={profile.summary || ''}
            onChange={e => setField('summary', e.target.value)}
          />
          <span className="form-hint">{(profile.summary || '').length}/1000 characters · Used as a fallback for open-ended questions</span>
        </div>
      </div>

      {/* Field Groups */}
      {fieldGroups.map(({ title, icon: Icon, fields }) => (
        <div key={title} className="card" style={{ marginBottom: 'var(--sp-5)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 'var(--sp-5)' }}>
            <div style={{
              width: 32, height: 32, borderRadius: 'var(--radius-md)',
              background: 'var(--accent-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Icon size={16} color="var(--accent)" />
            </div>
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600 }}>{title}</h3>
          </div>
          <div className="form-grid">
            {fields.map(({ key, label, placeholder, required, type = 'text' }) => (
              <div key={key} className="form-group">
                <label className="form-label">
                  {label}
                  {required && <span className="required-star">*</span>}
                </label>
                <input
                  className="form-input"
                  type={type}
                  placeholder={placeholder}
                  value={profile[key] || ''}
                  onChange={e => setField(key, e.target.value)}
                  id={`profile-${key}`}
                />
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Work Preferences */}
      <div className="card" style={{ marginBottom: 'var(--sp-5)' }}>
        <h3 className="card-title">Work Preferences</h3>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Work Type</label>
            <select
              className="form-select"
              value={profile.workType || ''}
              onChange={e => setField('workType', e.target.value)}
            >
              <option value="">Select work type…</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">On-site</option>
              <option value="any">Open to all</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Expected Salary (Min)</label>
            <input
              className="form-input"
              placeholder="$80,000"
              value={profile.desiredSalaryMin || ''}
              onChange={e => setField('desiredSalaryMin', e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Expected Salary (Max)</label>
            <input
              className="form-input"
              placeholder="$120,000"
              value={profile.desiredSalaryMax || ''}
              onChange={e => setField('desiredSalaryMax', e.target.value)}
            />
          </div>
        </div>
        <div className="divider" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-3)' }}>
          <label className="checkbox-group">
            <input
              type="checkbox"
              checked={profile.willingToRelocate || false}
              onChange={e => setField('willingToRelocate', e.target.checked)}
            />
            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Willing to relocate</span>
          </label>
          <label className="checkbox-group">
            <input
              type="checkbox"
              checked={profile.requiresSponsorship || false}
              onChange={e => setField('requiresSponsorship', e.target.checked)}
            />
            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Requires visa sponsorship</span>
          </label>
        </div>
      </div>
    </div>
  );
}
