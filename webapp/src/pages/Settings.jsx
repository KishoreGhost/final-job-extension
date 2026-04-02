import { useState, useEffect, useRef } from 'react';
import {
  User, Briefcase, GraduationCap, Zap, FileText, Download,
  Plus, X, Save, Trash2, Edit2, ChevronDown, ChevronUp,
  CheckCircle, Upload, RefreshCw, AlertCircle,
} from 'lucide-react';
import { useProfileStore } from '../store/profileStore';
import { useQAStore } from '../store/qaStore';
import { exportToExtensionFormat, downloadExport, importFromFile } from '../utils/exportImport';
import { parseResume } from '../utils/resumeParser';
import db from '../utils/db';
import { useAuth } from '../contexts/AuthContext';

const TABS = [
  { id: 'profile',    label: 'Profile',     icon: User },
  { id: 'experience', label: 'Experience',  icon: Briefcase },
  { id: 'education',  label: 'Education',   icon: GraduationCap },
  { id: 'skills',     label: 'Skills',      icon: Zap },
  { id: 'resume',     label: 'Resume',      icon: FileText },
  { id: 'export',     label: 'Export & Sync', icon: Download },
];

// ─── Skill constants ────────────────────────────────────────────
const SKILL_CATEGORIES = ['Programming Languages','Frameworks','Databases','Tools','Cloud','Soft Skills','Other'];
const PROFICIENCY      = ['Beginner','Intermediate','Advanced','Expert'];
const PROF_COLORS      = ['var(--text-muted)','var(--amber)','var(--teal)','var(--green)'];
const SUGGESTED_SKILLS = ['JavaScript','TypeScript','Python','Java','Go','React','Next.js','Node.js','AWS','GCP','Docker','Kubernetes','PostgreSQL','MongoDB','Redis','Git','GraphQL','REST APIs','Machine Learning','Leadership'];

export default function Settings() {
  const [activeTab, setActiveTab] = useState('profile');
  const [toast, setToast]         = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div className="page-scroll animate-fade-in">
      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed', top: 20, right: 20, zIndex: 200,
          display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px',
          background: toast.type === 'error' ? 'rgba(248,113,113,0.15)' : 'rgba(52,211,153,0.15)',
          border: `1px solid ${toast.type === 'error' ? 'var(--red)' : 'var(--green)'}`,
          borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-lg)', maxWidth: 340,
          animation: 'slideInLeft 0.3s ease',
        }}>
          {toast.type === 'error' ? <AlertCircle size={16} color="var(--red)" /> : <CheckCircle size={16} color="var(--green)" />}
          <span style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>{toast.msg}</span>
          <button onClick={() => setToast(null)} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={14} /></button>
        </div>
      )}

      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Manage your profile, experience, skills, and extension sync</p>
      </div>

      {/* Tab Bar */}
      <div style={{
        display: 'flex', gap: 4, marginBottom: 'var(--sp-6)',
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)', padding: 4, flexWrap: 'wrap',
      }}>
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setActiveTab(id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 7, padding: '8px 14px',
              borderRadius: 'var(--radius-md)', border: 'none', cursor: 'pointer',
              fontFamily: 'var(--font)', fontSize: '0.875rem', fontWeight: 500,
              transition: 'all var(--transition)',
              background: activeTab === id ? 'var(--accent)' : 'transparent',
              color: activeTab === id ? 'white' : 'var(--text-secondary)',
            }}>
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'profile'    && <ProfileTab    showToast={showToast} />}
      {activeTab === 'experience' && <ExperienceTab showToast={showToast} />}
      {activeTab === 'education'  && <EducationTab  showToast={showToast} />}
      {activeTab === 'skills'     && <SkillsTab     showToast={showToast} />}
      {activeTab === 'resume'     && <ResumeTab     showToast={showToast} />}
      {activeTab === 'export'     && <ExportTab     showToast={showToast} />}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// PROFILE TAB
// ═══════════════════════════════════════════════════════════════
function ProfileTab({ showToast }) {
  const { profile, setField, setMultiple } = useProfileStore();

  const save = () => showToast('Profile saved!');

  const field = (key, label, placeholder, opts = {}) => (
    <div key={key} className="form-group">
      <label className="form-label">{label}{opts.required && <span className="required-star">*</span>}</label>
      {opts.textarea ? (
        <textarea className="form-textarea" rows={4} placeholder={placeholder}
          value={profile[key] || ''} onChange={e => setField(key, e.target.value)} />
      ) : (
        <input className="form-input" type={opts.type || 'text'} placeholder={placeholder}
          value={profile[key] || ''} onChange={e => setField(key, e.target.value)} />
      )}
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-5)' }}>
      {/* Personal */}
      <div className="card">
        <h3 className="card-title">Personal Information</h3>
        <div className="form-grid">
          {field('firstName',   'First Name',    'John',                { required: true })}
          {field('lastName',    'Last Name',      'Doe',                 { required: true })}
          {field('email',       'Email',          'john@example.com',    { type: 'email', required: true })}
          {field('phone',       'Phone',          '+1 (555) 000-0000')}
          {field('city',        'City',           'San Francisco')}
          {field('state',       'State',          'CA')}
          {field('country',     'Country',        'United States')}
          {field('zipCode',     'Zip Code',       '94102')}
        </div>
      </div>

      {/* Professional */}
      <div className="card">
        <h3 className="card-title">Professional</h3>
        <div className="form-grid">
          {field('currentTitle',       'Current Job Title',   'Senior Software Engineer')}
          {field('yearsOfExperience',  'Years of Experience', '5', { type: 'number' })}
          {field('desiredRole',        'Desired Role',        'Staff Engineer')}
          {field('linkedin',           'LinkedIn URL',        'https://linkedin.com/in/you')}
          {field('github',             'GitHub URL',          'https://github.com/you')}
          {field('portfolio',          'Portfolio URL',       'https://yoursite.com')}
        </div>
        <div className="form-group" style={{ marginTop: 'var(--sp-4)' }}>
          <label className="form-label">Professional Summary</label>
          <textarea className="form-textarea" rows={4}
            placeholder="A brief intro — used for 'tell me about yourself' autofill..."
            value={profile.summary || ''} onChange={e => setField('summary', e.target.value)} />
          <span className="form-hint">{(profile.summary || '').length} characters</span>
        </div>
      </div>

      {/* Work Preferences */}
      <div className="card">
        <h3 className="card-title">Work Preferences</h3>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Work Type</label>
            <select className="form-select" value={profile.workType || ''} onChange={e => setField('workType', e.target.value)}>
              <option value="">Select…</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">On-site</option>
              <option value="any">Open to all</option>
            </select>
          </div>
          {field('desiredSalaryMin', 'Min Salary', '$80,000')}
          {field('desiredSalaryMax', 'Max Salary', '$130,000')}
        </div>
        <div style={{ marginTop: 'var(--sp-4)', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <label className="checkbox-group">
            <input type="checkbox" checked={profile.willingToRelocate || false} onChange={e => setField('willingToRelocate', e.target.checked)} />
            <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Willing to relocate</span>
          </label>
          <label className="checkbox-group">
            <input type="checkbox" checked={profile.requiresSponsorship || false} onChange={e => setField('requiresSponsorship', e.target.checked)} />
            <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Requires visa sponsorship</span>
          </label>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button className="btn btn-primary" onClick={save}><Save size={14} /> Save Profile</button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// EXPERIENCE TAB
// ═══════════════════════════════════════════════════════════════
const emptyExp = { company: '', role: '', location: '', startDate: '', endDate: '', current: false, description: '', employmentType: 'full-time' };

function ExperienceTab({ showToast }) {
  const [list, setList]       = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm]       = useState({ ...emptyExp });
  const [expanded, setExpanded] = useState({});

  useEffect(() => { db.experience.orderBy('startDate').reverse().toArray().then(setList); }, []);

  const openNew  = () => { setForm({ ...emptyExp }); setEditing('new'); };
  const openEdit = (e) => { setForm({ ...e }); setEditing(e.id); };
  const cancel   = () => { setEditing(null); setForm({ ...emptyExp }); };

  const save = async () => {
    if (!form.company || !form.role) return;
    if (editing === 'new') {
      const id = await db.experience.add({ ...form });
      setList(prev => [{ ...form, id }, ...prev]);
    } else {
      const { id, ...rest } = form;
      await db.experience.update(editing, rest);
      setList(prev => prev.map(e => e.id === editing ? { ...e, ...rest } : e));
    }
    cancel();
    showToast('Experience saved!');
  };

  const del = async (id) => {
    await db.experience.delete(id);
    setList(prev => prev.filter(e => e.id !== id));
    showToast('Entry deleted.');
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--sp-5)' }}>
        <div>
          <h3 style={{ marginBottom: 2 }}>Work Experience</h3>
          <p className="text-sm text-muted">{list.length} entries</p>
        </div>
        <button className="btn btn-primary" onClick={openNew}><Plus size={15} /> Add</button>
      </div>

      {editing && (
        <div className="card animate-slide-up" style={{ marginBottom: 'var(--sp-4)', border: '1px solid var(--accent-muted)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--sp-4)' }}>
            <h4>{editing === 'new' ? 'Add Experience' : 'Edit Experience'}</h4>
            <button className="btn btn-ghost btn-icon btn-sm" onClick={cancel}><X size={15} /></button>
          </div>
          <div className="form-grid-2" style={{ marginBottom: 'var(--sp-3)' }}>
            {[
              ['company','Company *','Google'],['role','Title *','Software Engineer'],
              ['location','Location','Mountain View, CA'],['employmentType','Type',''],
            ].map(([key, label, ph]) => key === 'employmentType' ? (
              <div key={key} className="form-group">
                <label className="form-label">{label}</label>
                <select className="form-select" value={form.employmentType} onChange={e => setForm(f => ({ ...f, employmentType: e.target.value }))}>
                  {['full-time','part-time','contract','internship','freelance'].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            ) : (
              <div key={key} className="form-group">
                <label className="form-label">{label}</label>
                <input className="form-input" placeholder={ph} value={form[key] || ''} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} />
              </div>
            ))}
            <div className="form-group">
              <label className="form-label">Start Date</label>
              <input className="form-input" type="month" value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">End Date</label>
              <input className="form-input" type="month" value={form.endDate} disabled={form.current} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} />
              <label className="checkbox-group" style={{ marginTop: 6 }}>
                <input type="checkbox" checked={form.current} onChange={e => setForm(f => ({ ...f, current: e.target.checked, endDate: '' }))} />
                <span className="form-hint">Currently working here</span>
              </label>
            </div>
          </div>
          <div className="form-group" style={{ marginBottom: 'var(--sp-4)' }}>
            <label className="form-label">Description</label>
            <textarea className="form-textarea" rows={4} placeholder="• Led development of...&#10;• Improved performance by..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--sp-3)' }}>
            <button className="btn btn-secondary" onClick={cancel}>Cancel</button>
            <button className="btn btn-primary" onClick={save}><Save size={14} /> Save</button>
          </div>
        </div>
      )}

      {list.length === 0 && !editing ? (
        <div className="card"><div className="empty-state">
          <div className="empty-state-icon"><Briefcase size={28} /></div>
          <h4 className="empty-state-title">No experience yet</h4>
          <p className="empty-state-text">Add your work history to improve autofill accuracy</p>
          <button className="btn btn-primary" onClick={openNew}><Plus size={14} /> Add First Role</button>
        </div></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-3)' }}>
          {list.map(exp => (
            <div key={exp.id} className="card">
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <div style={{ width: 40, height: 40, background: 'var(--accent-muted)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'var(--accent)', flexShrink: 0 }}>
                  {exp.company?.[0]?.toUpperCase() || '?'}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{exp.company}</span>
                    {exp.current && <span className="badge badge-green">Current</span>}
                  </div>
                  <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>{exp.role}{exp.location ? ` · ${exp.location}` : ''}</div>
                  <div className="text-xs text-muted">{exp.startDate} – {exp.current ? 'Present' : exp.endDate || '—'}</div>
                  {expanded[exp.id] && exp.description && (
                    <div style={{ marginTop: 10, fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.7, whiteSpace: 'pre-wrap', paddingTop: 10, borderTop: '1px solid var(--border)' }}>{exp.description}</div>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setExpanded(p => ({ ...p, [exp.id]: !p[exp.id] }))}>{expanded[exp.id] ? <ChevronUp size={15}/> : <ChevronDown size={15}/>}</button>
                  <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(exp)}><Edit2 size={15}/></button>
                  <button className="btn btn-ghost btn-icon btn-sm" onClick={() => del(exp.id)}><Trash2 size={15} color="var(--red)"/></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// EDUCATION TAB
// ═══════════════════════════════════════════════════════════════
const emptyEdu = { institution: '', degree: '', field: '', startYear: '', endYear: '', gpa: '', honors: '', current: false };

function EducationTab({ showToast }) {
  const [list, setList]       = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm]       = useState({ ...emptyEdu });

  useEffect(() => { db.education.toArray().then(list => setList(list.sort((a, b) => (b.endYear || '9999').localeCompare(a.endYear || '9999')))); }, []);

  const cancel = () => { setEditing(null); setForm({ ...emptyEdu }); };
  const save = async () => {
    if (!form.institution) return;
    if (editing === 'new') {
      const id = await db.education.add({ ...form });
      setList(prev => [{ ...form, id }, ...prev]);
    } else {
      const { id, ...rest } = form;
      await db.education.update(editing, rest);
      setList(prev => prev.map(e => e.id === editing ? { ...e, ...rest } : e));
    }
    cancel(); showToast('Education saved!');
  };
  const del = async (id) => { await db.education.delete(id); setList(prev => prev.filter(e => e.id !== id)); showToast('Deleted.'); };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--sp-5)' }}>
        <div><h3 style={{ marginBottom: 2 }}>Education</h3><p className="text-sm text-muted">{list.length} entries</p></div>
        <button className="btn btn-primary" onClick={() => { setForm({ ...emptyEdu }); setEditing('new'); }}><Plus size={15} /> Add</button>
      </div>

      {editing && (
        <div className="card animate-slide-up" style={{ marginBottom: 'var(--sp-4)', border: '1px solid var(--accent-muted)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--sp-4)' }}>
            <h4>{editing === 'new' ? 'Add Education' : 'Edit Education'}</h4>
            <button className="btn btn-ghost btn-icon btn-sm" onClick={cancel}><X size={15} /></button>
          </div>
          <div className="form-grid-2" style={{ marginBottom: 'var(--sp-3)' }}>
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label className="form-label">Institution *</label>
              <input className="form-input" placeholder="MIT" value={form.institution} onChange={e => setForm(f => ({ ...f, institution: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Degree</label>
              <select className="form-select" value={form.degree} onChange={e => setForm(f => ({ ...f, degree: e.target.value }))}>
                <option value="">Select…</option>
                {["Bachelor's","Master's","PhD","MBA","Associate's","Certificate","Bootcamp","Other"].map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Field of Study</label>
              <input className="form-input" placeholder="Computer Science" value={form.field} onChange={e => setForm(f => ({ ...f, field: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Start Year</label>
              <input className="form-input" type="number" placeholder="2018" value={form.startYear} onChange={e => setForm(f => ({ ...f, startYear: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">End Year</label>
              <input className="form-input" type="number" placeholder="2022" value={form.endYear} disabled={form.current} onChange={e => setForm(f => ({ ...f, endYear: e.target.value }))} />
              <label className="checkbox-group" style={{ marginTop: 6 }}>
                <input type="checkbox" checked={form.current} onChange={e => setForm(f => ({ ...f, current: e.target.checked }))} />
                <span className="form-hint">Currently enrolled</span>
              </label>
            </div>
            <div className="form-group">
              <label className="form-label">GPA</label>
              <input className="form-input" placeholder="3.8 / 4.0" value={form.gpa} onChange={e => setForm(f => ({ ...f, gpa: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Honors</label>
              <input className="form-input" placeholder="Magna Cum Laude" value={form.honors} onChange={e => setForm(f => ({ ...f, honors: e.target.value }))} />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--sp-3)' }}>
            <button className="btn btn-secondary" onClick={cancel}>Cancel</button>
            <button className="btn btn-primary" onClick={save}><Save size={14} /> Save</button>
          </div>
        </div>
      )}

      {list.length === 0 && !editing ? (
        <div className="card"><div className="empty-state">
          <div className="empty-state-icon"><GraduationCap size={28} /></div>
          <h4 className="empty-state-title">No education yet</h4>
          <p className="empty-state-text">Add your academic background</p>
          <button className="btn btn-primary" onClick={() => { setForm({ ...emptyEdu }); setEditing('new'); }}><Plus size={14} /> Add Education</button>
        </div></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-3)' }}>
          {list.map(edu => (
            <div key={edu.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 44, height: 44, background: 'rgba(167,139,250,0.12)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <GraduationCap size={20} color="var(--purple)" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{edu.institution}</div>
                <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>{[edu.degree, edu.field].filter(Boolean).join(' in ')}</div>
                <div className="text-xs text-muted">{edu.startYear} – {edu.current ? 'Present' : edu.endYear}{edu.gpa ? ` · GPA: ${edu.gpa}` : ''}</div>
              </div>
              <div style={{ display: 'flex', gap: 4 }}>
                <button className="btn btn-ghost btn-icon btn-sm" onClick={() => { setForm({ ...edu }); setEditing(edu.id); }}><Edit2 size={15}/></button>
                <button className="btn btn-ghost btn-icon btn-sm" onClick={() => del(edu.id)}><Trash2 size={15} color="var(--red)"/></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// SKILLS TAB
// ═══════════════════════════════════════════════════════════════
function SkillsTab({ showToast }) {
  const [skills, setSkills]     = useState([]);
  const [input, setInput]       = useState('');
  const [category, setCategory] = useState('Other');
  const [proficiency, setProf]  = useState(2);
  const [filter, setFilter]     = useState('All');
  const [showSug, setShowSug]   = useState(false);
  const inputRef = useRef();

  useEffect(() => { db.skills.toArray().then(setSkills); }, []);

  const suggestions = SUGGESTED_SKILLS.filter(s =>
    input.length > 0 && s.toLowerCase().includes(input.toLowerCase()) && !skills.some(sk => sk.name.toLowerCase() === s.toLowerCase())
  );

  const addSkill = async (name = input) => {
    if (!name.trim() || skills.some(s => s.name.toLowerCase() === name.toLowerCase())) return;
    const id = await db.skills.add({ name: name.trim(), category, proficiency, createdAt: new Date().toISOString() });
    setSkills(prev => [...prev, { name: name.trim(), category, proficiency, id }]);
    setInput(''); setShowSug(false); inputRef.current?.focus();
    showToast(`"${name.trim()}" added`);
  };

  const remove = async (id) => { await db.skills.delete(id); setSkills(prev => prev.filter(s => s.id !== id)); };
  const updateProf = async (id, lv) => { await db.skills.update(id, { proficiency: lv }); setSkills(prev => prev.map(s => s.id === id ? { ...s, proficiency: lv } : s)); };

  const filtered = filter === 'All' ? skills : skills.filter(s => s.category === filter);

  return (
    <div>
      {/* Add Row */}
      <div className="card" style={{ marginBottom: 'var(--sp-5)' }}>
        <h3 style={{ marginBottom: 'var(--sp-4)' }}>Add Skill</h3>
        <div style={{ display: 'flex', gap: 'var(--sp-3)', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div className="form-group" style={{ flex: '2 1 180px', position: 'relative' }}>
            <label className="form-label">Skill Name</label>
            <input ref={inputRef} className="form-input" placeholder="e.g. TypeScript…"
              value={input} onChange={e => { setInput(e.target.value); setShowSug(true); }}
              onKeyDown={e => { if (e.key === 'Enter') addSkill(); if (e.key === 'Escape') setShowSug(false); }}
              onBlur={() => setTimeout(() => setShowSug(false), 150)} onFocus={() => setShowSug(true)} />
            {showSug && suggestions.length > 0 && (
              <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 20, marginTop: 4, background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', overflow: 'hidden', boxShadow: 'var(--shadow-lg)' }}>
                {suggestions.slice(0, 6).map(s => (
                  <button key={s} onMouseDown={() => addSkill(s)} style={{ display: 'block', width: '100%', padding: '8px 12px', textAlign: 'left', background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: '0.875rem', cursor: 'pointer' }}
                    onMouseEnter={e => e.target.style.background = 'var(--bg-card)'}
                    onMouseLeave={e => e.target.style.background = 'none'}>{s}</button>
                ))}
              </div>
            )}
          </div>
          <div className="form-group" style={{ flex: '1 1 130px' }}>
            <label className="form-label">Category</label>
            <select className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
              {SKILL_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ flex: '1 1 120px' }}>
            <label className="form-label">Proficiency</label>
            <select className="form-select" value={proficiency} onChange={e => setProf(Number(e.target.value))}>
              {PROFICIENCY.map((p,i) => <option key={p} value={i}>{p}</option>)}
            </select>
          </div>
          <button className="btn btn-primary" onClick={() => addSkill()} style={{ alignSelf: 'flex-end', marginBottom: 1 }}>
            <Plus size={15} /> Add
          </button>
        </div>

        {/* Quick add chips */}
        <div style={{ marginTop: 'var(--sp-3)' }}>
          <p className="form-hint" style={{ marginBottom: 6 }}>Quick add:</p>
          <div className="tags-container">
            {SUGGESTED_SKILLS.filter(s => !skills.some(sk => sk.name === s)).slice(0, 10).map(s => (
              <button key={s} className="tag" onClick={() => addSkill(s)} style={{ cursor: 'pointer', border: '1px dashed var(--border)' }}>
                <Plus size={10} /> {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 'var(--sp-4)', flexWrap: 'wrap' }}>
        {['All', ...SKILL_CATEGORIES].map(cat => (
          <button key={cat} className={`btn btn-sm ${filter === cat ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilter(cat)}>
            {cat} <span style={{ opacity: 0.7 }}>{cat === 'All' ? skills.length : skills.filter(s => s.category === cat).length}</span>
          </button>
        ))}
      </div>

      {/* Skills List */}
      {filtered.length === 0 ? (
        <div className="card"><div className="empty-state"><div className="empty-state-icon"><Zap size={28} /></div><h4 className="empty-state-title">No skills yet</h4></div></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {filtered.map(skill => (
            <div key={skill.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
              <span style={{ flex: 1, fontWeight: 500, color: 'var(--text-primary)', fontSize: '0.875rem' }}>{skill.name}</span>
              <span className="text-xs text-muted">{skill.category}</span>
              <div className="proficiency-dots">
                {[0,1,2,3].map(lv => (
                  <div key={lv} className={`proficiency-dot${lv <= skill.proficiency ? ' filled' : ''}`}
                    style={lv <= skill.proficiency ? { background: PROF_COLORS[skill.proficiency], borderColor: PROF_COLORS[skill.proficiency] } : {}}
                    onClick={() => updateProf(skill.id, lv)} title={PROFICIENCY[lv]} />
                ))}
              </div>
              <span style={{ fontSize: '0.75rem', color: PROF_COLORS[skill.proficiency], minWidth: 75, textAlign: 'right' }}>{PROFICIENCY[skill.proficiency]}</span>
              <button className="btn btn-ghost btn-icon btn-sm" onClick={() => remove(skill.id)}><X size={13} color="var(--text-muted)"/></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// RESUME TAB
// ═══════════════════════════════════════════════════════════════
function ResumeTab({ showToast }) {
  const { profile, mergeFromResume, setField } = useProfileStore();
  const [parsing, setParsing]   = useState(false);
  const [parsed, setParsed]     = useState(null);
  const [error, setError]       = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview]   = useState(false);
  const fileRef = useRef();

  const handleFile = async (file) => {
    if (!file) return;
    setError(''); setParsing(true);
    try {
      const result = await parseResume(file);
      setParsed(result);
    } catch (e) { setError(e.message); }
    finally { setParsing(false); }
  };

  const accept = () => { mergeFromResume(parsed); setParsed(null); showToast('Resume imported to profile!'); };

  return (
    <div>
      <div style={{ marginBottom: 'var(--sp-5)' }}>
        <h3 style={{ marginBottom: 4 }}>Resume Upload</h3>
        <p className="text-sm text-muted">Parsed on-device — nothing is sent to any server</p>
      </div>

      {!parsed && (
        <div className={`drop-zone${dragOver ? ' drag-over' : ''}`} style={{ marginBottom: 'var(--sp-5)' }}
          onDragOver={e => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
          onClick={() => fileRef.current?.click()}>
          <input ref={fileRef} type="file" accept=".pdf,.docx,.doc" style={{ display: 'none' }} onChange={e => handleFile(e.target.files[0])} />
          <div className="drop-zone-icon">
            {parsing ? <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite' }} /> : <Upload size={24} />}
          </div>
          {parsing ? <p className="text-sm text-muted">Parsing…</p> : (
            <>
              <p style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>Drop PDF or DOCX</p>
              <p className="text-sm text-muted">or click to browse</p>
            </>
          )}
        </div>
      )}

      {error && <div className="form-error" style={{ marginBottom: 'var(--sp-4)' }}>{error}</div>}

      {profile.resumeFileName && !parsed && (
        <div className="card" style={{ marginBottom: 'var(--sp-4)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 44, height: 44, background: 'var(--accent-muted)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FileText size={20} color="var(--accent)" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{profile.resumeFileName}</div>
              <div className="text-xs text-muted">Current resume · Click drop zone above to re-upload</div>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => setPreview(!preview)}>
              {preview ? 'Hide' : 'Preview'}
            </button>
          </div>
          {preview && profile.resumeText && (
            <div style={{ marginTop: 'var(--sp-4)', padding: 'var(--sp-4)', background: 'var(--bg-input)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', maxHeight: 280, overflowY: 'auto', fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
              {profile.resumeText.slice(0, 2000)}{profile.resumeText.length > 2000 ? '\n…' : ''}
            </div>
          )}
        </div>
      )}

      {parsed && (
        <div className="card animate-slide-up">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 'var(--sp-4)' }}>
            <CheckCircle size={18} color="var(--green)" />
            <div>
              <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>✨ Parsed: {parsed.fileName}</div>
              <div className="text-xs text-muted">Review below, then import</div>
            </div>
            <button style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }} onClick={() => setParsed(null)}><X size={16}/></button>
          </div>
          <div className="form-grid">
            {[['Name', `${parsed.firstName||''} ${parsed.lastName||''}`.trim()], ['Email', parsed.email], ['Phone', parsed.phone], ['Title', parsed.currentTitle]].filter(([,v]) => v).map(([l, v]) => (
              <div key={l} className="form-group"><label className="form-label">{l}</label><input className="form-input" readOnly value={v} style={{ opacity: 0.8 }} /></div>
            ))}
          </div>
          {parsed.skills?.length > 0 && (
            <div style={{ marginTop: 'var(--sp-4)' }}>
              <div className="form-hint" style={{ marginBottom: 6 }}>{parsed.skills.length} skills detected:</div>
              <div className="tags-container">{parsed.skills.slice(0, 20).map(s => <span key={s} className="tag">{s}</span>)}</div>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--sp-3)', marginTop: 'var(--sp-5)' }}>
            <button className="btn btn-secondary" onClick={() => setParsed(null)}>Discard</button>
            <button className="btn btn-primary" onClick={accept}><CheckCircle size={14} /> Import to Profile</button>
          </div>
        </div>
      )}
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// EXPORT TAB
// ═══════════════════════════════════════════════════════════════
function ExportTab({ showToast }) {
  const { resetProfile } = useProfileStore();
  const { signOut } = useAuth();
  const [exporting, setExporting] = useState(false);
  const [showDanger, setShowDanger] = useState(false);

  const doExport = async () => {
    setExporting(true);
    try {
      const data = await exportToExtensionFormat();
      downloadExport(data, `jobfill-profile-${new Date().toISOString().slice(0,10)}.json`);
      showToast('Profile exported!');
    } catch (e) { showToast(e.message, 'error'); }
    finally { setExporting(false); }
  };

  const doImport = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    try { await importFromFile(file); showToast('Data imported!'); }
    catch (e) { showToast(e.message, 'error'); }
    e.target.value = '';
  };

  const clearAll = async () => {
    if (!confirm('Delete ALL your data? This cannot be undone.')) return;
    await Promise.all([db.profile.clear(), db.experience.clear(), db.education.clear(), db.skills.clear(), db.qa_pairs.clear(), db.jobs.clear()]);
    resetProfile();
    ['jobfill-profile','jobfill-qa-meta','jobfill-jobs-meta','jf_onboarded'].forEach(k => localStorage.removeItem(k));
    showToast('All data cleared.');
    setShowDanger(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-5)' }}>
      {/* Chrome Extension Sync */}
      <div className="card">
        <h3 style={{ marginBottom: 'var(--sp-2)' }}>Chrome Extension Sync</h3>
        <p className="text-sm text-muted" style={{ marginBottom: 'var(--sp-4)' }}>Export your profile and import it into the JobFill Pro Chrome Extension to enable autofill.</p>
        <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 'var(--sp-4)', marginBottom: 'var(--sp-4)' }}>
          {['Export your profile as JSON', 'Open the Chrome Extension popup', 'Click Options → Import Profile → select the file', 'Autofill is now active on job portals'].map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: i < 3 ? 10 : 0 }}>
              <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--accent-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6875rem', fontWeight: 700, color: 'var(--accent)', flexShrink: 0 }}>{i+1}</div>
              <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{s}</span>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 'var(--sp-3)', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={doExport} disabled={exporting}>
            <Download size={14} /> {exporting ? 'Exporting…' : 'Export Profile JSON'}
          </button>
          <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
            <Upload size={14} /> Import JSON
            <input type="file" accept=".json" style={{ display: 'none' }} onChange={doImport} />
          </label>
        </div>
      </div>

      {/* About */}
      <div className="card">
        <h3 style={{ marginBottom: 'var(--sp-4)' }}>About JobFill Pro</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0 }}>
          {[['Version','1.0.0'],['AI Engine','Rule + Fuzzy + Semantic'],['Storage','IndexedDB (Local)'],['Paid APIs','None — Free forever'],['Offline Mode','Fully supported'],['Data Policy','100% on-device']].map(([k,v]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
              <span className="text-sm text-muted">{k}</span>
              <span className="text-sm font-medium">{v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Danger Zone */}
      <div className="card" style={{ border: '1px solid rgba(248,113,113,0.2)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div><h3 style={{ color: 'var(--red)', marginBottom: 2 }}>Danger Zone</h3><p className="text-sm text-muted">Irreversible actions</p></div>
          <button className="btn btn-ghost btn-sm" onClick={() => setShowDanger(!showDanger)}>{showDanger ? 'Hide' : 'Show'}</button>
        </div>
        {showDanger && (
          <div style={{ marginTop: 'var(--sp-4)', padding: 'var(--sp-4)', background: 'rgba(248,113,113,0.06)', border: '1px solid rgba(248,113,113,0.15)', borderRadius: 'var(--radius-md)' }}>
            <p className="text-sm" style={{ color: 'var(--text-secondary)', marginBottom: 'var(--sp-4)' }}>
              Permanently deletes all your data — profile, experience, education, skills, Q&A pairs, and job applications.
            </p>
            <div style={{ display: 'flex', gap: 'var(--sp-3)' }}>
              <button className="btn btn-danger" onClick={clearAll}><Trash2 size={14} /> Delete All Data</button>
              <button className="btn btn-secondary" onClick={() => { signOut(); }}>Sign Out</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
