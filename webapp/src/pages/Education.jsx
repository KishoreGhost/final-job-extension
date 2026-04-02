import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Save, X, GraduationCap } from 'lucide-react';
import db from '../utils/db';

const emptyEdu = {
  institution: '', degree: '', field: '', startYear: '', endYear: '',
  gpa: '', honors: '', description: '', current: false,
};

export default function Education() {
  const [educations, setEducations] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ ...emptyEdu });

  useEffect(() => {
    db.education.toArray().then(list => setEducations(list.sort((a, b) => (b.endYear || '9999').localeCompare(a.endYear || '9999'))));
  }, []);

  const openNew = () => { setForm({ ...emptyEdu }); setEditing('new'); };
  const openEdit = (edu) => { setForm({ ...edu }); setEditing(edu.id); };
  const cancelEdit = () => { setEditing(null); setForm({ ...emptyEdu }); };

  const save = async () => {
    if (!form.institution) return;
    if (editing === 'new') {
      const id = await db.education.add({ ...form });
      const record = await db.education.get(id);
      setEducations(prev => [record, ...prev]);
    } else {
      const { id, ...rest } = form;
      await db.education.update(editing, rest);
      setEducations(prev => prev.map(e => e.id === editing ? { ...e, ...rest } : e));
    }
    cancelEdit();
  };

  const remove = async (id) => {
    await db.education.delete(id);
    setEducations(prev => prev.filter(e => e.id !== id));
  };

  const degreeTypes = ['High School Diploma', "Associate's", "Bachelor's", "Master's", 'MBA', 'PhD', 'Doctorate', 'Certificate', 'Bootcamp', 'Other'];

  return (
    <div className="page-scroll animate-fade-in">
      <div className="page-header">
        <div className="page-header-meta">
          <div>
            <h1 className="page-title">Education</h1>
            <p className="page-subtitle">Your academic background helps fill education-related form fields</p>
          </div>
          <button className="btn btn-primary" onClick={openNew}><Plus size={15} /> Add Education</button>
        </div>
      </div>

      {editing && (
        <div className="card animate-slide-up" style={{ marginBottom: 'var(--sp-5)', border: '1px solid var(--accent-muted)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--sp-5)' }}>
            <h3>{editing === 'new' ? 'Add Education' : 'Edit Education'}</h3>
            <button className="btn btn-ghost btn-icon" onClick={cancelEdit}><X size={16} /></button>
          </div>
          <div className="form-grid-2" style={{ marginBottom: 'var(--sp-4)' }}>
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label className="form-label">Institution <span className="required-star">*</span></label>
              <input className="form-input" placeholder="University of California, Berkeley"
                value={form.institution} onChange={e => setForm(f => ({ ...f, institution: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Degree</label>
              <select className="form-select" value={form.degree}
                onChange={e => setForm(f => ({ ...f, degree: e.target.value }))}>
                <option value="">Select degree type…</option>
                {degreeTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Field of Study</label>
              <input className="form-input" placeholder="Computer Science"
                value={form.field} onChange={e => setForm(f => ({ ...f, field: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Start Year</label>
              <input className="form-input" type="number" placeholder="2018" min="1950" max="2030"
                value={form.startYear} onChange={e => setForm(f => ({ ...f, startYear: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">End Year</label>
              <input className="form-input" type="number" placeholder="2022" min="1950" max="2030"
                value={form.endYear} disabled={form.current}
                onChange={e => setForm(f => ({ ...f, endYear: e.target.value }))} />
              <label className="checkbox-group" style={{ marginTop: 6 }}>
                <input type="checkbox" checked={form.current}
                  onChange={e => setForm(f => ({ ...f, current: e.target.checked }))} />
                <span className="form-hint">Currently enrolled</span>
              </label>
            </div>
            <div className="form-group">
              <label className="form-label">GPA</label>
              <input className="form-input" placeholder="3.8 / 4.0"
                value={form.gpa} onChange={e => setForm(f => ({ ...f, gpa: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Honors / Awards</label>
              <input className="form-input" placeholder="Magna Cum Laude"
                value={form.honors} onChange={e => setForm(f => ({ ...f, honors: e.target.value }))} />
            </div>
          </div>
          <div className="form-group" style={{ marginBottom: 'var(--sp-5)' }}>
            <label className="form-label">Additional Notes</label>
            <textarea className="form-textarea" rows={3} placeholder="Relevant coursework, thesis title, activities..."
              value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--sp-3)' }}>
            <button className="btn btn-secondary" onClick={cancelEdit}>Cancel</button>
            <button className="btn btn-primary" onClick={save}><Save size={14} /> Save</button>
          </div>
        </div>
      )}

      {educations.length === 0 && !editing ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon"><GraduationCap size={28} /></div>
            <h4 className="empty-state-title">No education added yet</h4>
            <p className="empty-state-text">Add your academic background to auto-fill education fields</p>
            <button className="btn btn-primary" onClick={openNew}><Plus size={14} /> Add Education</button>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-3)' }}>
          {educations.map((edu) => (
            <div key={edu.id} className="card" style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
              <div style={{
                width: 44, height: 44, background: 'rgba(167,139,250,0.12)', borderRadius: 'var(--radius-md)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>
                <GraduationCap size={20} color="var(--purple)" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.9375rem' }}>{edu.institution}</span>
                  {edu.current && <span className="badge badge-accent">Enrolled</span>}
                </div>
                {(edu.degree || edu.field) && (
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: 2 }}>
                    {[edu.degree, edu.field].filter(Boolean).join(' in ')}
                  </div>
                )}
                <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: 2 }}>
                  {[edu.startYear && `${edu.startYear}`, edu.current ? 'Present' : edu.endYear].filter(Boolean).join(' – ')}
                  {edu.gpa ? ` · GPA: ${edu.gpa}` : ''}
                  {edu.honors ? ` · ${edu.honors}` : ''}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 4 }}>
                <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(edu)}><Edit2 size={15} /></button>
                <button className="btn btn-ghost btn-icon btn-sm" onClick={() => remove(edu.id)}>
                  <Trash2 size={15} color="var(--red)" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
