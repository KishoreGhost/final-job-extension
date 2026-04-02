import { useState, useEffect, useRef } from 'react';
import { Plus, X, Zap, ChevronDown } from 'lucide-react';
import db from '../utils/db';

const CATEGORIES = ['All', 'Programming Languages', 'Frameworks', 'Databases', 'Tools', 'Cloud', 'Soft Skills', 'Other'];
const PROFICIENCY = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
const PROFICIENCY_COLORS = ['var(--text-muted)', 'var(--amber)', 'var(--teal)', 'var(--green)'];

const SUGGESTED_SKILLS = [
  'JavaScript', 'TypeScript', 'Python', 'Java', 'Go', 'Rust', 'C++', 'C#',
  'React', 'Next.js', 'Vue', 'Angular', 'Node.js', 'Express', 'FastAPI', 'Django',
  'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Elasticsearch',
  'AWS', 'GCP', 'Azure', 'Docker', 'Kubernetes', 'Terraform',
  'Git', 'GitHub', 'CI/CD', 'REST APIs', 'GraphQL', 'gRPC',
  'Machine Learning', 'TensorFlow', 'PyTorch', 'Data Analysis',
  'Agile', 'Scrum', 'Leadership', 'Communication', 'Problem Solving',
];

export default function Skills() {
  const [skills, setSkills] = useState([]);
  const [input, setInput] = useState('');
  const [category, setCategory] = useState('Other');
  const [proficiency, setProficiency] = useState(2); // 0-3
  const [activeFilter, setActiveFilter] = useState('All');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef();

  useEffect(() => {
    db.skills.toArray().then(setSkills);
  }, []);

  const suggestions = SUGGESTED_SKILLS.filter(s =>
    input.length > 0 &&
    s.toLowerCase().includes(input.toLowerCase()) &&
    !skills.some(sk => sk.name.toLowerCase() === s.toLowerCase())
  );

  const addSkill = async (name = input) => {
    if (!name.trim()) return;
    if (skills.some(s => s.name.toLowerCase() === name.toLowerCase())) return;
    const id = await db.skills.add({
      name: name.trim(),
      category,
      proficiency,
      createdAt: new Date().toISOString(),
    });
    const skill = await db.skills.get(id);
    setSkills(prev => [...prev, skill]);
    setInput('');
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const removeSkill = async (id) => {
    await db.skills.delete(id);
    setSkills(prev => prev.filter(s => s.id !== id));
  };

  const updateProficiency = async (id, newLevel) => {
    await db.skills.update(id, { proficiency: newLevel });
    setSkills(prev => prev.map(s => s.id === id ? { ...s, proficiency: newLevel } : s));
  };

  const filtered = activeFilter === 'All' ? skills : skills.filter(s => s.category === activeFilter);

  const grouped = filtered.reduce((acc, skill) => {
    const cat = skill.category || 'Other';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(skill);
    return acc;
  }, {});

  return (
    <div className="page-scroll animate-fade-in">
      <div className="page-header">
        <div className="page-header-meta">
          <div>
            <h1 className="page-title">Skills</h1>
            <p className="page-subtitle">Your skills help match and fill skills-related form fields</p>
          </div>
          <span className="badge badge-accent"><Zap size={11} /> {skills.length} Skills</span>
        </div>
      </div>

      {/* Add Skill */}
      <div className="card" style={{ marginBottom: 'var(--sp-5)' }}>
        <h3 style={{ marginBottom: 'var(--sp-4)' }}>Add a Skill</h3>
        <div style={{ display: 'flex', gap: 'var(--sp-3)', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div className="form-group" style={{ flex: '2 1 200px', position: 'relative' }}>
            <label className="form-label">Skill Name</label>
            <input
              ref={inputRef}
              className="form-input"
              placeholder="e.g. TypeScript, React, AWS…"
              value={input}
              onChange={e => { setInput(e.target.value); setShowSuggestions(true); }}
              onKeyDown={e => { if (e.key === 'Enter') addSkill(); if (e.key === 'Escape') setShowSuggestions(false); }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
            />
            {showSuggestions && suggestions.length > 0 && (
              <div style={{
                position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 20, marginTop: 4,
                background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)', overflow: 'hidden',
                boxShadow: 'var(--shadow-lg)',
              }}>
                {suggestions.slice(0, 6).map(s => (
                  <button key={s} onMouseDown={() => addSkill(s)}
                    style={{
                      display: 'block', width: '100%', padding: '8px 12px', textAlign: 'left',
                      background: 'none', border: 'none', color: 'var(--text-secondary)',
                      fontSize: '0.875rem', cursor: 'pointer',
                    }}
                    onMouseEnter={e => e.target.style.background = 'var(--bg-card)'}
                    onMouseLeave={e => e.target.style.background = 'none'}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="form-group" style={{ flex: '1 1 140px' }}>
            <label className="form-label">Category</label>
            <select className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
              {CATEGORIES.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ flex: '1 1 140px' }}>
            <label className="form-label">Proficiency</label>
            <select className="form-select" value={proficiency} onChange={e => setProficiency(Number(e.target.value))}>
              {PROFICIENCY.map((p, i) => <option key={p} value={i}>{p}</option>)}
            </select>
          </div>
          <button className="btn btn-primary" onClick={() => addSkill()} style={{ alignSelf: 'flex-end', marginBottom: '1px' }}>
            <Plus size={15} /> Add
          </button>
        </div>

        {/* Quick add chips */}
        <div style={{ marginTop: 'var(--sp-4)' }}>
          <p className="form-hint" style={{ marginBottom: 'var(--sp-2)' }}>Quick add popular skills:</p>
          <div className="tags-container">
            {SUGGESTED_SKILLS.filter(s => !skills.some(sk => sk.name === s)).slice(0, 12).map(s => (
              <button key={s} className="tag" onClick={() => addSkill(s)}
                style={{ cursor: 'pointer', background: 'none', border: '1px dashed var(--border)' }}>
                <Plus size={10} /> {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 'var(--sp-5)', flexWrap: 'wrap' }}>
        {CATEGORIES.map(cat => (
          <button key={cat}
            className={`btn btn-sm ${activeFilter === cat ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveFilter(cat)}>
            {cat}
            <span style={{ opacity: 0.6, fontSize: '0.75rem' }}>
              {cat === 'All' ? skills.length : skills.filter(s => s.category === cat).length}
            </span>
          </button>
        ))}
      </div>

      {/* Skills Grid by Category */}
      {Object.entries(grouped).length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon"><Zap size={28} /></div>
            <h4 className="empty-state-title">No skills added yet</h4>
            <p className="empty-state-text">Add your technical and soft skills above</p>
          </div>
        </div>
      ) : (
        Object.entries(grouped).map(([cat, catSkills]) => (
          <div key={cat} style={{ marginBottom: 'var(--sp-5)' }}>
            <h4 style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', fontWeight: 600,
              textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 'var(--sp-3)' }}>
              {cat} · {catSkills.length}
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-2)' }}>
              {catSkills.map(skill => (
                <div key={skill.id} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 14px', background: 'var(--bg-card)',
                  border: '1px solid var(--border)', borderRadius: 'var(--radius-md)',
                  transition: 'all var(--transition)',
                }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-hover)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                >
                  <span style={{ flex: 1, fontWeight: 500, color: 'var(--text-primary)', fontSize: '0.875rem' }}>
                    {skill.name}
                  </span>
                  {/* Proficiency dots */}
                  <div className="proficiency-dots">
                    {[0, 1, 2, 3].map(level => (
                      <div key={level}
                        className={`proficiency-dot ${level <= skill.proficiency ? 'filled' : ''}`}
                        style={level <= skill.proficiency ? { background: PROFICIENCY_COLORS[skill.proficiency], borderColor: PROFICIENCY_COLORS[skill.proficiency] } : {}}
                        onClick={() => updateProficiency(skill.id, level)}
                        title={PROFICIENCY[level]}
                      />
                    ))}
                  </div>
                  <span style={{ fontSize: '0.75rem', color: PROFICIENCY_COLORS[skill.proficiency], minWidth: 80, textAlign: 'right' }}>
                    {PROFICIENCY[skill.proficiency]}
                  </span>
                  <button className="btn btn-ghost btn-icon btn-sm" onClick={() => removeSkill(skill.id)}>
                    <X size={13} color="var(--text-muted)" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
