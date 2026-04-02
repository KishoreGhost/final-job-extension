import { useState, useRef } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle, Eye, RefreshCw, X } from 'lucide-react';
import { useProfileStore } from '../store/profileStore';
import { parseResume } from '../utils/resumeParser';

export default function Resume() {
  const { profile, setField, mergeFromResume } = useProfileStore();
  const [parsing, setParsing] = useState(false);
  const [error, setError] = useState('');
  const [parsed, setParsed] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview] = useState(false);
  const fileRef = useRef();

  const handleFile = async (file) => {
    if (!file) return;
    setError('');
    setParsing(true);
    try {
      const result = await parseResume(file);
      setParsed(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setParsing(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const acceptParsed = () => {
    mergeFromResume(parsed);
    setParsed(null);
  };

  return (
    <div className="page-scroll animate-fade-in">
      <div className="page-header">
        <div className="page-header-meta">
          <div>
            <h1 className="page-title">Resume</h1>
            <p className="page-subtitle">Upload your resume to auto-populate your profile fields</p>
          </div>
          {profile.resumeFileName && (
            <span className="badge badge-green">
              <CheckCircle size={11} /> Uploaded
            </span>
          )}
        </div>
      </div>

      {/* Upload Form */}
      {!parsed && (
        <div
          className={`drop-zone${dragOver ? ' drag-over' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
        >
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,.docx,.doc"
            style={{ display: 'none' }}
            onChange={e => handleFile(e.target.files[0])}
          />
          <div className="drop-zone-icon">
            {parsing ? (
              <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite' }} />
            ) : (
              <Upload size={24} />
            )}
          </div>
          {parsing ? (
            <>
              <h3 style={{ color: 'var(--text-primary)', marginBottom: 8 }}>Parsing resume…</h3>
              <p className="text-sm text-muted">Extracting your information locally. No data is sent externally.</p>
            </>
          ) : (
            <>
              <h3 style={{ color: 'var(--text-primary)', marginBottom: 8 }}>
                Drop your resume here or click to browse
              </h3>
              <p className="text-sm text-muted" style={{ marginBottom: 'var(--sp-4)' }}>
                Supports PDF and DOCX · Parsed 100% on-device · No data leaves your browser
              </p>
              <span className="btn btn-secondary btn-sm" onClick={(e) => e.stopPropagation()}>
                <FileText size={13} /> Select File
              </span>
            </>
          )}
        </div>
      )}

      {error && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8, padding: '12px 16px',
          background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.2)',
          borderRadius: 'var(--radius-md)', marginTop: 'var(--sp-4)', color: 'var(--red)',
          fontSize: '0.875rem',
        }}>
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {/* Currently uploaded */}
      {profile.resumeFileName && !parsed && (
        <div className="card" style={{ marginTop: 'var(--sp-5)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 44, height: 44, background: 'var(--accent-muted)', borderRadius: 'var(--radius-md)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <FileText size={20} color="var(--accent)" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.9375rem' }}>
                {profile.resumeFileName}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Uploaded and parsed · Click drop zone to re-upload
              </div>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => setPreview(!preview)}>
              <Eye size={14} /> {preview ? 'Hide' : 'Preview'}
            </button>
          </div>
          {preview && profile.resumeText && (
            <div style={{
              marginTop: 'var(--sp-4)', padding: 'var(--sp-4)',
              background: 'var(--bg-input)', borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border)', maxHeight: 300, overflowY: 'auto',
              fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.7,
              whiteSpace: 'pre-wrap',
            }}>
              {profile.resumeText.slice(0, 2000)}{profile.resumeText.length > 2000 ? '\n…[truncated]' : ''}
            </div>
          )}
        </div>
      )}

      {/* Parsed Preview */}
      {parsed && (
        <div className="card animate-slide-up" style={{ marginTop: 'var(--sp-5)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--sp-5)' }}>
            <div>
              <h3 style={{ marginBottom: 4 }}>✨ Resume Parsed Successfully</h3>
              <p className="text-sm text-muted">Review the extracted data below, then import to your profile.</p>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => setParsed(null)}>
              <X size={14} />
            </button>
          </div>

          <div className="form-grid" style={{ marginBottom: 'var(--sp-4)' }}>
            {[
              { label: 'Name', value: `${parsed.firstName || ''} ${parsed.lastName || ''}`.trim() },
              { label: 'Email', value: parsed.email },
              { label: 'Phone', value: parsed.phone },
              { label: 'LinkedIn', value: parsed.linkedin },
              { label: 'GitHub', value: parsed.github },
              { label: 'Title', value: parsed.currentTitle },
            ].map(({ label, value }) => value ? (
              <div key={label} className="form-group">
                <label className="form-label">{label}</label>
                <input className="form-input" readOnly value={value} style={{ cursor: 'default', opacity: 0.8 }} />
              </div>
            ) : null)}
          </div>

          {parsed.skills?.length > 0 && (
            <>
              <div className="divider" />
              <h4 style={{ marginBottom: 'var(--sp-3)', fontSize: '0.9rem' }}>Skills Detected ({parsed.skills.length})</h4>
              <div className="tags-container" style={{ marginBottom: 'var(--sp-4)' }}>
                {parsed.skills.slice(0, 20).map(s => (
                  <span key={s} className="tag">{s}</span>
                ))}
                {parsed.skills.length > 20 && (
                  <span className="text-muted text-xs">+{parsed.skills.length - 20} more</span>
                )}
              </div>
            </>
          )}

          {parsed.experience?.length > 0 && (
            <>
              <div className="divider" />
              <h4 style={{ marginBottom: 'var(--sp-3)', fontSize: '0.9rem' }}>Experience ({parsed.experience.length} roles)</h4>
              {parsed.experience.slice(0, 3).map((exp, i) => (
                <div key={i} style={{
                  padding: '10px 12px', background: 'var(--bg-input)',
                  borderRadius: 'var(--radius-md)', marginBottom: 6,
                  border: '1px solid var(--border)',
                }}>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>{exp.company}</div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                    {exp.role} {exp.duration ? `· ${exp.duration}` : ''}
                  </div>
                </div>
              ))}
            </>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--sp-3)', marginTop: 'var(--sp-6)' }}>
            <button className="btn btn-secondary" onClick={() => setParsed(null)}>Discard</button>
            <button className="btn btn-primary" onClick={acceptParsed}>
              <CheckCircle size={14} /> Import to Profile
            </button>
          </div>
        </div>
      )}

      {/* Tips */}
      {!parsed && (
        <div style={{ marginTop: 'var(--sp-6)', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--sp-4)' }}>
          {[
            { icon: '🔒', title: '100% Private', text: 'Your resume is parsed entirely in your browser. Nothing is uploaded to any server.' },
            { icon: '⚡', title: 'Instant Autofill', text: 'Once imported, your details power the Chrome Extension for one-click form filling.' },
            { icon: '✏️', title: 'Always Editable', text: 'Review and edit all extracted information before saving to your profile.' },
          ].map(({ icon, title, text }) => (
            <div key={title} className="card" style={{ textAlign: 'center', padding: 'var(--sp-5)' }}>
              <div style={{ fontSize: '1.5rem', marginBottom: 'var(--sp-2)' }}>{icon}</div>
              <h4 style={{ marginBottom: 6 }}>{title}</h4>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{text}</p>
            </div>
          ))}
        </div>
      )}

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
