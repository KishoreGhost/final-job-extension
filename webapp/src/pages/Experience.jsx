import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, ChevronDown, ChevronUp, Save, X, Briefcase } from 'lucide-react';
import db from '../utils/db';

const emptyExp = {
  company: '', role: '', location: '', startDate: '', endDate: '',
  current: false, description: '', employmentType: 'full-time',
};

export default function Experience() {
  const [experiences, setExperiences] = useState([]);
  const [editing, setEditing] = useState(null); // null | 'new' | id
  const [form, setForm] = useState({ ...emptyExp });
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    db.experience.orderBy('startDate').reverse().toArray().then(setExperiences);
  }, []);

  const openNew = () => { setForm({ ...emptyExp }); setEditing('new'); };
  const openEdit = (exp) => { setForm({ ...exp }); setEditing(exp.id); };
  const cancelEdit = () => { setEditing(null); setForm({ ...emptyExp }); };

  const saveExp = async () => {
    if (!form.company || !form.role) return;
    if (editing === 'new') {
      const id = await db.experience.add({ ...form });
      const newExp = await db.experience.get(id);
      setExperiences(prev => [newExp, ...prev]);
    } else {
      const { id, ...rest } = form;
      await db.experience.update(editing, rest);
      setExperiences(prev => prev.map(e => e.id === editing ? { ...e, ...rest } : e));
    }
    cancelEdit();
  };

  const deleteExp = async (id) => {
    await db.experience.delete(id);
    setExperiences(prev => prev.filter(e => e.id !== id));
  };

  const toggleExpand = (id) => setExpanded(prev => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="page-scroll animate-fade-in">
      <div className="page-header">
        <div className="page-header-meta">
          <div>
            <h1 className="page-title">Work Experience</h1>
            <p className="page-subtitle">Add your professional experience to strengthen autofill context</p>
          </div>
          <button className="btn btn-primary" onClick={openNew}>
            <Plus size={15} /> Add Experience
          </button>
        </div>
      </div>

      {/* Add/Edit Form */}
      {editing && (
        <div className="card animate-slide-up" style={{ marginBottom: 'var(--sp-5)', border: '1px solid var(--accent-muted)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--sp-5)' }}>
            <h3>{editing === 'new' ? 'Add Experience' : 'Edit Experience'}</h3>
            <button className="btn btn-ghost btn-icon" onClick={cancelEdit}><X size={16} /></button>
          </div>
          <div className="form-grid-2" style={{ marginBottom: 'var(--sp-4)' }}>
            <div className="form-group">
              <label className="form-label">Company <span className="required-star">*</span></label>
              <input className="form-input" placeholder="Google" value={form.company}
                onChange={e => setForm(f => ({ ...f, company: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Job Title <span className="required-star">*</span></label>
              <input className="form-input" placeholder="Software Engineer" value={form.role}
                onChange={e => setForm(f => ({ ...f, role: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Location</label>
              <input className="form-input" placeholder="Mountain View, CA" value={form.location}
                onChange={e => setForm(f => ({ ...f, location: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Employment Type</label>
              <select className="form-select" value={form.employmentType}
                onChange={e => setForm(f => ({ ...f, employmentType: e.target.value }))}>
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
                <option value="freelance">Freelance</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Start Date</label>
              <input className="form-input" type="month" value={form.startDate}
                onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">End Date</label>
              <input className="form-input" type="month" value={form.endDate}
                disabled={form.current}
                onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} />
              <label className="checkbox-group" style={{ marginTop: 6 }}>
                <input type="checkbox" checked={form.current}
                  onChange={e => setForm(f => ({ ...f, current: e.target.checked, endDate: e.target.checked ? '' : f.endDate }))} />
                <span className="form-hint">I currently work here</span>
              </label>
            </div>
          </div>
          <div className="form-group" style={{ marginBottom: 'var(--sp-5)' }}>
            <label className="form-label">Description / Responsibilities</label>
            <textarea className="form-textarea" rows={5}
              placeholder="• Led development of microservices architecture&#10;• Improved API response times by 40%&#10;• Collaborated with cross-functional teams..."
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            <span className="form-hint">Use bullet points for better readability</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--sp-3)' }}>
            <button className="btn btn-secondary" onClick={cancelEdit}>Cancel</button>
            <button className="btn btn-primary" onClick={saveExp}>
              <Save size={14} /> Save
            </button>
          </div>
        </div>
      )}

      {/* Experience List */}
      {experiences.length === 0 && !editing ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon"><Briefcase size={28} /></div>
            <h4 className="empty-state-title">No experience added yet</h4>
            <p className="empty-state-text">Add your work history to improve autofill accuracy for job applications</p>
            <button className="btn btn-primary" onClick={openNew}><Plus size={14} /> Add Your First Role</button>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-3)' }}>
          {experiences.map((exp) => (
            <div key={exp.id} className="card" style={{ transition: 'all var(--transition)' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <div style={{
                  width: 40, height: 40, background: 'var(--accent-muted)', borderRadius: 'var(--radius-md)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  fontSize: '1rem', fontWeight: 700, color: 'var(--accent)',
                }}>
                  {exp.company?.[0]?.toUpperCase() || '?'}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.9375rem' }}>{exp.company}</span>
                    {exp.current && <span className="badge badge-green">Current</span>}
                    {exp.employmentType && <span className="badge badge-muted">{exp.employmentType}</span>}
                  </div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: 2 }}>
                    {exp.role}
                    {exp.location ? ` · ${exp.location}` : ''}
                  </div>
                  {(exp.startDate || exp.endDate) && (
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: 2 }}>
                      {exp.startDate} – {exp.current ? 'Present' : exp.endDate || 'N/A'}
                    </div>
                  )}
                  {expanded[exp.id] && exp.description && (
                    <div style={{
                      marginTop: 12, fontSize: '0.875rem', color: 'var(--text-secondary)',
                      lineHeight: 1.7, whiteSpace: 'pre-wrap',
                      borderTop: '1px solid var(--border)', paddingTop: 12,
                    }}>
                      {exp.description}
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                  <button className="btn btn-ghost btn-icon btn-sm" onClick={() => toggleExpand(exp.id)}>
                    {expanded[exp.id] ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>
                  <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(exp)}>
                    <Edit2 size={15} />
                  </button>
                  <button className="btn btn-ghost btn-icon btn-sm" onClick={() => deleteExp(exp.id)}>
                    <Trash2 size={15} color="var(--red)" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
