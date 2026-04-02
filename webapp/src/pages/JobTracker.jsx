import { useState, useEffect } from 'react';
import { Plus, X, Trash2, Edit2, Save, ExternalLink, Kanban } from 'lucide-react';
import { useJobStore, STATUSES } from '../store/jobStore';

const STATUS_META = {
  saved:     { label: 'Saved',     color: 'var(--text-muted)', accent: '#475569', dot: '#475569' },
  applied:   { label: 'Applied',   color: 'var(--accent)',     accent: '#6366F1', dot: '#6366F1' },
  interview: { label: 'Interview', color: 'var(--teal)',       accent: '#14B8A6', dot: '#14B8A6' },
  offer:     { label: 'Offer',     color: 'var(--green)',      accent: '#34D399', dot: '#34D399' },
  rejected:  { label: 'Rejected',  color: 'var(--red)',        accent: '#F87171', dot: '#F87171' },
};

const emptyJob = { company: '', role: '', location: '', salary: '', url: '', status: 'saved', notes: '' };

export default function JobTracker() {
  const { jobs, loadJobs, addJob, updateJob, moveJob, deleteJob, getByStatus } = useJobStore();
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ ...emptyJob });
  const [dragId, setDragId] = useState(null);
  const [dragOver, setDragOver] = useState(null);

  useEffect(() => { loadJobs(); }, []);

  const openNew = (status = 'saved') => {
    setForm({ ...emptyJob, status });
    setEditingId(null);
    setShowModal(true);
  };

  const openEdit = (job) => {
    setForm({ ...job });
    setEditingId(job.id);
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setEditingId(null); setForm({ ...emptyJob }); };

  const handleSave = async () => {
    if (!form.company || !form.role) return;
    if (editingId) {
      await updateJob(editingId, form);
    } else {
      await addJob(form);
    }
    closeModal();
  };

  // Drag & drop
  const handleDragStart = (e, id) => { setDragId(id); e.dataTransfer.effectAllowed = 'move'; };
  const handleDragOver = (e, status) => { e.preventDefault(); setDragOver(status); };
  const handleDrop = async (e, status) => {
    e.preventDefault();
    if (dragId) await moveJob(dragId, status);
    setDragId(null);
    setDragOver(null);
  };

  return (
    <div className="page-scroll animate-fade-in" style={{ paddingBottom: 'var(--sp-8)' }}>
      {/* Header */}
      <div className="page-header">
        <div className="page-header-meta">
          <div>
            <h1 className="page-title">Job Tracker</h1>
            <p className="page-subtitle">Track every application through your pipeline. Drag cards to update status.</p>
          </div>
          <button className="btn btn-primary" onClick={() => openNew()}><Plus size={15} /> Add Job</button>
        </div>
      </div>

      {/* Stats bar */}
      <div style={{ display: 'flex', gap: 'var(--sp-3)', marginBottom: 'var(--sp-6)', flexWrap: 'wrap' }}>
        {STATUSES.map(status => {
          const m = STATUS_META[status];
          const count = getByStatus(status).length;
          return (
            <div key={status} style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '6px 14px',
              background: 'var(--bg-card)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-full)', fontSize: '0.8125rem',
            }}>
              <div style={{ width: 7, height: 7, borderRadius: '50%', background: m.dot }} />
              <span style={{ color: 'var(--text-muted)' }}>{m.label}</span>
              <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{count}</span>
            </div>
          );
        })}
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
          <Kanban size={14} /> {jobs.length} total applications
        </div>
      </div>

      {/* Kanban Board */}
      <div className="kanban-board">
        {STATUSES.map(status => {
          const m = STATUS_META[status];
          const colJobs = getByStatus(status);
          const isOver = dragOver === status;
          return (
            <div
              key={status}
              className="kanban-column"
              style={{ border: `1px solid ${isOver ? m.accent : 'var(--border)'}`, transition: 'border-color 0.15s' }}
              onDragOver={e => handleDragOver(e, status)}
              onDrop={e => handleDrop(e, status)}
              onDragLeave={() => setDragOver(null)}
            >
              <div className="kanban-col-header">
                <div className="kanban-col-title">
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: m.dot }} />
                  <span style={{ color: m.color }}>{m.label}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className="kanban-col-count">{colJobs.length}</span>
                  <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openNew(status)}>
                    <Plus size={13} />
                  </button>
                </div>
              </div>
              <div className="kanban-col-body" style={{ background: isOver ? `${m.accent}08` : 'transparent' }}>
                {colJobs.map(job => (
                  <div
                    key={job.id}
                    className="kanban-card"
                    draggable
                    onDragStart={e => handleDragStart(e, job.id)}
                    style={{ opacity: dragId === job.id ? 0.5 : 1 }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                      <div>
                        <div className="kanban-card-company">{job.company}</div>
                        <div className="kanban-card-role">{job.role}</div>
                      </div>
                      <div style={{ display: 'flex', gap: 2 }}>
                        <button className="btn btn-ghost btn-icon btn-sm" style={{ padding: 3 }} onClick={() => openEdit(job)}>
                          <Edit2 size={12} />
                        </button>
                        <button className="btn btn-ghost btn-icon btn-sm" style={{ padding: 3 }} onClick={() => deleteJob(job.id)}>
                          <Trash2 size={12} color="var(--red)" />
                        </button>
                      </div>
                    </div>
                    <div className="kanban-card-meta">
                      {job.location && (
                        <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>{job.location}</span>
                      )}
                      {job.salary && (
                        <span className="badge badge-green" style={{ fontSize: '0.6375rem', padding: '1px 6px' }}>{job.salary}</span>
                      )}
                      {job.url && (
                        <a href={job.url} target="_blank" rel="noopener noreferrer"
                          style={{ marginLeft: 'auto' }} onClick={e => e.stopPropagation()}>
                          <ExternalLink size={11} color="var(--text-muted)" />
                        </a>
                      )}
                    </div>
                    {job.notes && (
                      <div style={{
                        fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 6,
                        padding: '6px 8px', background: 'var(--bg-base)', borderRadius: 6,
                        borderLeft: `3px solid ${m.dot}`,
                      }}>
                        {job.notes.slice(0, 80)}{job.notes.length > 80 ? '…' : ''}
                      </div>
                    )}
                  </div>
                ))}
                {colJobs.length === 0 && (
                  <div style={{
                    padding: '20px 12px', textAlign: 'center', color: 'var(--text-muted)',
                    fontSize: '0.8125rem', border: '2px dashed var(--border)', borderRadius: 8,
                  }}>
                    Drop here or <button className="btn btn-ghost btn-sm" style={{ padding: '2px 6px', fontSize: '0.75rem' }} onClick={() => openNew(status)}>+ add</button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && closeModal()}>
          <div className="modal animate-slide-up">
            <div className="modal-header">
              <h3 className="modal-title">{editingId ? 'Edit Application' : 'Add Job Application'}</h3>
              <button className="modal-close" onClick={closeModal}><X size={15} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Company <span className="required-star">*</span></label>
                  <input className="form-input" placeholder="Google" value={form.company}
                    onChange={e => setForm(f => ({ ...f, company: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Role <span className="required-star">*</span></label>
                  <input className="form-input" placeholder="Software Engineer" value={form.role}
                    onChange={e => setForm(f => ({ ...f, role: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Location</label>
                  <input className="form-input" placeholder="Remote / San Francisco" value={form.location}
                    onChange={e => setForm(f => ({ ...f, location: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Salary Range</label>
                  <input className="form-input" placeholder="$120k–$160k" value={form.salary}
                    onChange={e => setForm(f => ({ ...f, salary: e.target.value }))} />
                </div>
                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label className="form-label">Job URL</label>
                  <input className="form-input" placeholder="https://careers.google.com/..." value={form.url}
                    onChange={e => setForm(f => ({ ...f, url: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="form-select" value={form.status}
                    onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                    {STATUSES.map(s => <option key={s} value={s}>{STATUS_META[s].label}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Notes</label>
                <textarea className="form-textarea" rows={3}
                  placeholder="Referral from John · Applied via LinkedIn · Follow-up on Friday…"
                  value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave}>
                <Save size={14} /> {editingId ? 'Update' : 'Add Application'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
