import { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, X, Save, MessageSquare, Tag, ChevronDown, ChevronUp } from 'lucide-react';
import { useQAStore } from '../store/qaStore';

const CATEGORIES = ['all', 'behavioral', 'general', 'eligibility', 'compensation', 'logistics', 'custom'];

const CATEGORY_META = {
  behavioral:  { label: 'Behavioral',   color: 'var(--accent)',  bg: 'var(--accent-muted)' },
  general:     { label: 'General',      color: 'var(--teal)',    bg: 'var(--teal-muted)' },
  eligibility: { label: 'Eligibility',  color: 'var(--green)',   bg: 'rgba(52,211,153,0.12)' },
  compensation:{ label: 'Compensation', color: 'var(--amber)',   bg: 'rgba(251,191,36,0.12)' },
  logistics:   { label: 'Logistics',    color: 'var(--purple)',  bg: 'rgba(167,139,250,0.12)' },
  custom:      { label: 'Custom',       color: 'var(--text-muted)', bg: 'var(--bg-elevated)' },
};

const defaultForm = { question: '', answer: '', category: 'custom', keywords: '' };

export default function QALibrary() {
  const {
    pairs, loading, loadPairs, addPair, updatePair, deletePair,
    searchQuery, setSearch, activeCategory, setCategory, getFiltered,
  } = useQAStore();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ ...defaultForm });
  const [expanded, setExpanded] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadPairs(); }, []);

  const filtered = getFiltered();

  const openNew = () => { setForm({ ...defaultForm }); setEditingId(null); setShowForm(true); };
  const openEdit = (pair) => {
    setForm({ ...pair, keywords: (pair.keywords || []).join(', ') });
    setEditingId(pair.id);
    setShowForm(true);
  };
  const closeForm = () => { setShowForm(false); setEditingId(null); setForm({ ...defaultForm }); };

  const handleSave = async () => {
    if (!form.question.trim() || !form.answer.trim()) return;
    setSaving(true);
    try {
      const keywords = form.keywords.split(',').map(k => k.trim()).filter(Boolean);
      if (editingId) {
        await updatePair(editingId, { question: form.question, answer: form.answer, category: form.category, keywords });
      } else {
        await addPair(form.question, form.answer, form.category, keywords);
      }
      closeForm();
    } finally {
      setSaving(false);
    }
  };

  const toggleExpand = (id) => setExpanded(prev => ({ ...prev, [id]: !prev[id] }));

  const catMeta = (cat) => CATEGORY_META[cat] || CATEGORY_META.custom;

  return (
    <div className="page-scroll animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <div className="page-header-meta">
          <div>
            <h1 className="page-title">Q&A Library</h1>
            <p className="page-subtitle">Pre-write answers for behavioral, eligibility, and compensation questions</p>
          </div>
          <button className="btn btn-primary" onClick={openNew}>
            <Plus size={15} /> Add Answer
          </button>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && closeForm()}>
          <div className="modal animate-slide-up">
            <div className="modal-header">
              <h3 className="modal-title">{editingId ? 'Edit Answer' : 'Add New Answer'}</h3>
              <button className="modal-close" onClick={closeForm}><X size={15} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
              <div className="form-group">
                <label className="form-label">Category</label>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {CATEGORIES.filter(c => c !== 'all').map(cat => {
                    const m = catMeta(cat);
                    return (
                      <button key={cat}
                        className="btn btn-sm"
                        style={{
                          background: form.category === cat ? m.bg : 'var(--bg-elevated)',
                          color: form.category === cat ? m.color : 'var(--text-muted)',
                          border: `1px solid ${form.category === cat ? m.color : 'var(--border)'}`,
                          opacity: 1,
                        }}
                        onClick={() => setForm(f => ({ ...f, category: cat }))}>
                        {m.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Question <span className="required-star">*</span></label>
                <input className="form-input" placeholder="Why do you want to work here?"
                  value={form.question} onChange={e => setForm(f => ({ ...f, question: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Answer <span className="required-star">*</span></label>
                <textarea className="form-textarea" rows={6}
                  placeholder="I am drawn to this company because…"
                  value={form.answer} onChange={e => setForm(f => ({ ...f, answer: e.target.value }))} />
                <span className="form-hint">{form.answer.length} characters</span>
              </div>
              <div className="form-group">
                <label className="form-label">Keywords <span className="form-hint">(comma-separated, auto-extracted if empty)</span></label>
                <input className="form-input" placeholder="company, culture, mission, values"
                  value={form.keywords} onChange={e => setForm(f => ({ ...f, keywords: e.target.value }))} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={closeForm}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                <Save size={14} /> {saving ? 'Saving…' : 'Save Answer'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search + Filter */}
      <div style={{ display: 'flex', gap: 'var(--sp-3)', marginBottom: 'var(--sp-5)', alignItems: 'center', flexWrap: 'wrap' }}>
        <div className="search-bar" style={{ flex: 1, minWidth: 200 }}>
          <Search size={15} className="search-icon" />
          <input
            className="search-input"
            placeholder="Search questions or answers…"
            value={searchQuery}
            onChange={e => setSearch(e.target.value)}
          />
          {searchQuery && (
            <button onClick={() => setSearch('')}
              style={{ position: 'absolute', right: 8, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
              <X size={14} />
            </button>
          )}
        </div>
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {CATEGORIES.map(cat => {
            const m = catMeta(cat);
            const count = cat === 'all' ? pairs.length : pairs.filter(p => p.category === cat).length;
            return (
              <button key={cat}
                className="btn btn-sm"
                style={{
                  background: activeCategory === cat ? (cat === 'all' ? 'var(--accent-muted)' : m.bg) : 'var(--bg-elevated)',
                  color: activeCategory === cat ? (cat === 'all' ? 'var(--accent)' : m.color) : 'var(--text-muted)',
                  border: `1px solid ${activeCategory === cat ? (cat === 'all' ? 'var(--accent)' : m.color) : 'var(--border)'}`,
                }}
                onClick={() => setCategory(cat)}>
                {cat === 'all' ? 'All' : m.label} <span style={{ opacity: 0.7 }}>{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results count */}
      {searchQuery && (
        <p className="text-sm text-muted" style={{ marginBottom: 'var(--sp-3)' }}>
          {filtered.length} result{filtered.length !== 1 ? 's' : ''} for "{searchQuery}"
        </p>
      )}

      {/* Q&A List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>Loading…</div>
      ) : filtered.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon"><MessageSquare size={28} /></div>
            <h4 className="empty-state-title">{searchQuery ? 'No results found' : 'No Q&A pairs yet'}</h4>
            <p className="empty-state-text">{searchQuery ? 'Try a different search term' : 'Build your answer library for faster autofill'}</p>
            {!searchQuery && <button className="btn btn-primary" onClick={openNew}><Plus size={14} /> Add First Answer</button>}
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-3)' }}>
          {filtered.map(pair => {
            const m = catMeta(pair.category);
            const isExpanded = expanded[pair.id];
            return (
              <div key={pair.id} className="qa-card">
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--sp-3)' }}>
                  <div style={{
                    width: 6, minHeight: 40, borderRadius: 3,
                    background: m.color, alignSelf: 'stretch', flexShrink: 0, marginTop: 2,
                  }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="qa-question">{pair.question}</div>
                    <div className="qa-answer" style={isExpanded ? { WebkitLineClamp: 'unset' } : {}}>
                      {pair.answer}
                    </div>
                    <div className="qa-meta">
                      <span className="badge" style={{ background: m.bg, color: m.color }}>{m.label}</span>
                      {(pair.keywords || []).slice(0, 3).map(kw => (
                        <span key={kw} className="badge badge-muted"><Tag size={9} /> {kw}</span>
                      ))}
                      {pair.usedCount > 0 && (
                        <span className="badge badge-green" style={{ marginLeft: 'auto' }}>
                          Used {pair.usedCount}×
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                    <button className="btn btn-ghost btn-icon btn-sm" onClick={() => toggleExpand(pair.id)}>
                      {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                    <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(pair)}>
                      <Edit2 size={14} />
                    </button>
                    <button className="btn btn-ghost btn-icon btn-sm" onClick={() => deletePair(pair.id)}>
                      <Trash2 size={14} color="var(--red)" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
