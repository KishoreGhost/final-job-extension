import { useState, useRef } from 'react';
import { useProfileStore } from '../store/profileStore';
import { useQAStore } from '../store/qaStore';
import { parseResume } from '../utils/resumeParser';
import { Upload, CheckCircle, ArrowRight, ArrowLeft, RefreshCw, X } from 'lucide-react';

const STEPS = [
  { id: 1, label: 'Personal Info',  emoji: '👤' },
  { id: 2, label: 'Resume',         emoji: '📄' },
  { id: 3, label: 'Preferences',    emoji: '🎯' },
  { id: 4, label: 'Quick Q&A',      emoji: '💬' },
];

export default function Onboarding({ onComplete }) {
  const [step, setStep] = useState(1);
  const { profile, setField, setMultiple, mergeFromResume } = useProfileStore();
  const { addPair } = useQAStore();

  // Step 1
  const [firstName, setFirstName]   = useState(profile.firstName || '');
  const [lastName, setLastName]     = useState(profile.lastName || '');
  const [phone, setPhone]           = useState(profile.phone || '');
  const [location, setLocation]     = useState(profile.location || '');
  const [title, setTitle]           = useState(profile.currentTitle || '');
  const [summary, setSummary]       = useState(profile.summary || '');

  // Step 2 (Resume)
  const [parsing, setParsing]         = useState(false);
  const [parsed, setParsed]           = useState(null);
  const [parseError, setParseError]   = useState('');
  const [dragOver, setDragOver]       = useState(false);
  const fileRef = useRef();

  // Step 3 (Preferences)
  const [workType, setWorkType]               = useState(profile.workType || '');
  const [salaryMin, setSalaryMin]             = useState(profile.desiredSalaryMin || '');
  const [salaryMax, setSalaryMax]             = useState(profile.desiredSalaryMax || '');
  const [relocation, setRelocation]           = useState(profile.willingToRelocate || false);
  const [sponsorship, setSponsorship]         = useState(profile.requiresSponsorship || false);

  // Step 4 (Quick Q&A)
  const [visaAnswer, setVisaAnswer]     = useState(sponsorship ? 'Yes, I require sponsorship.' : 'No, I do not require visa sponsorship.');
  const [salaryAnswer, setSalaryAnswer] = useState('');
  const [aboutAnswer, setAboutAnswer]   = useState(summary || '');

  const next = () => setStep(s => s + 1);
  const back = () => setStep(s => s - 1);

  // ── File Handling ─────────────────────────────────────────────
  const handleFile = async (file) => {
    if (!file) return;
    setParseError('');
    setParsing(true);
    try {
      const result = await parseResume(file);
      setParsed(result);
      // Auto-fill step 1 fields from parsed resume if empty
      if (!firstName && result.firstName) setFirstName(result.firstName);
      if (!lastName && result.lastName)   setLastName(result.lastName);
      if (!phone && result.phone)         setPhone(result.phone);
      if (!title && result.currentTitle)  setTitle(result.currentTitle);
      if (!summary && result.summary)     setSummary(result.summary);
    } catch (err) {
      setParseError(err.message);
    } finally {
      setParsing(false);
    }
  };

  // ── Step saves ─────────────────────────────────────────────────
  const saveStep1 = () => {
    setMultiple({ firstName, lastName, phone, location, currentTitle: title, summary });
  };

  const saveStep2 = () => {
    if (parsed) mergeFromResume(parsed);
  };

  const saveStep3 = () => {
    setMultiple({ workType, desiredSalaryMin: salaryMin, desiredSalaryMax: salaryMax, willingToRelocate: relocation, requiresSponsorship: sponsorship });
  };

  const saveAndFinish = async () => {
    saveStep3();

    const pairs = [
      { q: 'Do you require sponsorship for employment visa status?', a: visaAnswer, cat: 'eligibility' },
      { q: 'What is your expected salary?', a: salaryAnswer || `I am looking for a salary between ${salaryMin || '$X'} and ${salaryMax || '$Y'} depending on the role and benefits.`, cat: 'compensation' },
      { q: 'Tell me about yourself', a: aboutAnswer || summary, cat: 'general' },
    ];
    for (const p of pairs) {
      if (p.a.trim()) await addPair(p.q, p.a, p.cat);
    }

    localStorage.setItem('jf_onboarded', 'true');
    onComplete();
  };

  const handleNext = () => {
    if (step === 1) saveStep1();
    if (step === 2) saveStep2();
    if (step === 3) { saveStep3(); next(); return; }
    next();
  };

  const progress = ((step - 1) / STEPS.length) * 100;

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg-base)', padding: 'var(--sp-6)',
      backgroundImage: 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(99,102,241,0.12), transparent)',
    }}>
      <div style={{ width: '100%', maxWidth: 560 }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 'var(--sp-8)' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 'var(--sp-3)' }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'linear-gradient(135deg, var(--accent), var(--purple))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 20px rgba(99,102,241,0.3)',
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
                <polyline points="14 2 14 8 20 8"/>
                <path d="M8 13h8M8 17h5"/>
              </svg>
            </div>
            <span style={{ fontWeight: 800, fontSize: '1.125rem', letterSpacing: '-0.01em' }}>
              JobFill<span style={{ color: 'var(--accent)' }}>Pro</span>
            </span>
          </div>
          <h2 style={{ fontSize: '1.375rem', fontWeight: 700, letterSpacing: '-0.02em', marginBottom: 6 }}>
            Let's set up your profile
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9375rem' }}>
            Takes about 2 minutes · You can edit everything later
          </p>
        </div>

        {/* Progress bar */}
        <div style={{ marginBottom: 'var(--sp-6)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--sp-3)', gap: 8 }}>
            {STEPS.map(s => (
              <div key={s.id} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%',
                  background: step > s.id ? 'var(--green)' : step === s.id ? 'var(--accent)' : 'var(--bg-elevated)',
                  border: `2px solid ${step > s.id ? 'var(--green)' : step === s.id ? 'var(--accent)' : 'var(--border)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: step > s.id ? '0.875rem' : '0.875rem',
                  transition: 'all 0.3s ease',
                }}>
                  {step > s.id ? '✓' : s.emoji}
                </div>
                <span style={{ fontSize: '0.6875rem', color: step >= s.id ? 'var(--text-secondary)' : 'var(--text-muted)', fontWeight: step === s.id ? 600 : 400 }}>
                  {s.label}
                </span>
              </div>
            ))}
          </div>
          <div style={{ height: 4, background: 'var(--bg-elevated)', borderRadius: 9999, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${progress}%`, background: 'linear-gradient(90deg, var(--accent), var(--purple))', borderRadius: 9999, transition: 'width 0.4s ease' }} />
          </div>
        </div>

        {/* Card */}
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-xl)', padding: 'var(--sp-8)',
          boxShadow: 'var(--shadow-lg)',
        }}>

          {/* ── STEP 1: Personal Info ─────────────────────────── */}
          {step === 1 && (
            <div className="animate-fade-in">
              <h3 style={{ marginBottom: 4 }}>Personal Information</h3>
              <p className="text-sm text-muted" style={{ marginBottom: 'var(--sp-6)' }}>We'll use this to autofill your details on job applications</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-3)' }}>
                  <div className="form-group">
                    <label className="form-label">First Name <span className="required-star">*</span></label>
                    <input className="form-input" placeholder="John" value={firstName} onChange={e => setFirstName(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Last Name <span className="required-star">*</span></label>
                    <input className="form-input" placeholder="Doe" value={lastName} onChange={e => setLastName(e.target.value)} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input className="form-input" placeholder="+1 (555) 000-0000" value={phone} onChange={e => setPhone(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Current Location</label>
                  <input className="form-input" placeholder="San Francisco, CA" value={location} onChange={e => setLocation(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Current Job Title</label>
                  <input className="form-input" placeholder="Senior Software Engineer" value={title} onChange={e => setTitle(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Professional Summary <span className="form-hint">(optional)</span></label>
                  <textarea className="form-textarea" rows={3}
                    placeholder="A brief intro about yourself — used for 'Tell me about yourself' questions..."
                    value={summary} onChange={e => setSummary(e.target.value)} />
                </div>
              </div>
            </div>
          )}

          {/* ── STEP 2: Resume ───────────────────────────────── */}
          {step === 2 && (
            <div className="animate-fade-in">
              <h3 style={{ marginBottom: 4 }}>Upload Your Resume</h3>
              <p className="text-sm text-muted" style={{ marginBottom: 'var(--sp-5)' }}>
                Parsed instantly on-device — no data sent anywhere
              </p>

              {!parsed ? (
                <div
                  className={`drop-zone${dragOver ? ' drag-over' : ''}`}
                  onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
                  onClick={() => fileRef.current?.click()}
                >
                  <input ref={fileRef} type="file" accept=".pdf,.docx,.doc" style={{ display: 'none' }}
                    onChange={e => handleFile(e.target.files[0])} />
                  <div className="drop-zone-icon">
                    {parsing ? <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite' }} /> : <Upload size={24} />}
                  </div>
                  {parsing ? (
                    <p className="text-sm text-muted">Parsing your resume…</p>
                  ) : (
                    <>
                      <p style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>Drop PDF or DOCX here</p>
                      <p className="text-sm text-muted">or click to browse</p>
                    </>
                  )}
                </div>
              ) : (
                <div style={{
                  background: 'var(--bg-elevated)', border: '1px solid var(--green)',
                  borderRadius: 'var(--radius-lg)', padding: 'var(--sp-5)',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 'var(--sp-4)' }}>
                    <CheckCircle size={20} color="var(--green)" />
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{parsed.fileName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Parsed successfully</div>
                    </div>
                    <button style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                      onClick={() => setParsed(null)}><X size={16} /></button>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {[
                      parsed.firstName && `Name: ${parsed.firstName} ${parsed.lastName}`,
                      parsed.email && `Email: ${parsed.email}`,
                      parsed.phone && `Phone: ${parsed.phone}`,
                      parsed.skills?.length && `${parsed.skills.length} skills detected`,
                      parsed.experience?.length && `${parsed.experience.length} roles found`,
                    ].filter(Boolean).map(info => (
                      <span key={info} className="badge badge-teal">{info}</span>
                    ))}
                  </div>
                </div>
              )}

              {parseError && (
                <div className="form-error" style={{ marginTop: 10 }}>{parseError}</div>
              )}
            </div>
          )}

          {/* ── STEP 3: Work Preferences ─────────────────────── */}
          {step === 3 && (
            <div className="animate-fade-in">
              <h3 style={{ marginBottom: 4 }}>What Are You Looking For?</h3>
              <p className="text-sm text-muted" style={{ marginBottom: 'var(--sp-6)' }}>
                Used for work-preference and compensation questions
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-5)' }}>
                {/* Work type */}
                <div className="form-group">
                  <label className="form-label">Work Type Preference</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginTop: 6 }}>
                    {[
                      { val: 'remote', label: '🏠 Remote' },
                      { val: 'hybrid', label: '🔀 Hybrid' },
                      { val: 'onsite', label: '🏢 On-site' },
                      { val: 'any',    label: '✨ Open' },
                    ].map(({ val, label }) => (
                      <button key={val}
                        onClick={() => setWorkType(val)}
                        style={{
                          padding: '10px 8px', borderRadius: 'var(--radius-md)', border: `2px solid ${workType === val ? 'var(--accent)' : 'var(--border)'}`,
                          background: workType === val ? 'var(--accent-muted)' : 'var(--bg-elevated)',
                          color: workType === val ? 'var(--accent)' : 'var(--text-secondary)',
                          fontFamily: 'var(--font)', fontSize: '0.8125rem', fontWeight: 600, cursor: 'pointer',
                          transition: 'all var(--transition)', textAlign: 'center',
                        }}>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Salary */}
                <div>
                  <label className="form-label" style={{ marginBottom: 8, display: 'block' }}>Expected Salary Range</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-3)' }}>
                    <div className="form-group">
                      <input className="form-input" placeholder="Min e.g. $80,000" value={salaryMin} onChange={e => setSalaryMin(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <input className="form-input" placeholder="Max e.g. $130,000" value={salaryMax} onChange={e => setSalaryMax(e.target.value)} />
                    </div>
                  </div>
                </div>

                {/* Checkboxes */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <label className="checkbox-group">
                    <input type="checkbox" checked={relocation} onChange={e => setRelocation(e.target.checked)} />
                    <span style={{ fontSize: '0.9375rem', color: 'var(--text-secondary)' }}>I'm willing to relocate</span>
                  </label>
                  <label className="checkbox-group">
                    <input type="checkbox" checked={sponsorship} onChange={e => {
                      setSponsorship(e.target.checked);
                      setVisaAnswer(e.target.checked ? 'Yes, I require visa sponsorship.' : 'No, I do not require visa sponsorship.');
                    }} />
                    <span style={{ fontSize: '0.9375rem', color: 'var(--text-secondary)' }}>I require visa/work authorization sponsorship</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* ── STEP 4: Quick Q&A ──────────────────────────────── */}
          {step === 4 && (
            <div className="animate-fade-in">
              <h3 style={{ marginBottom: 4 }}>Pre-fill Common Questions</h3>
              <p className="text-sm text-muted" style={{ marginBottom: 'var(--sp-6)' }}>
                These answers will autofill matching fields across job portals. Edit anytime in Q&A Library.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-5)' }}>
                <div className="form-group">
                  <label className="form-label">Do you require visa sponsorship?</label>
                  <input className="form-input" value={visaAnswer} onChange={e => setVisaAnswer(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">What is your expected salary?</label>
                  <input className="form-input"
                    placeholder={salaryMin || salaryMax ? `Between ${salaryMin} and ${salaryMax}` : 'I am flexible on compensation...'}
                    value={salaryAnswer} onChange={e => setSalaryAnswer(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Tell me about yourself</label>
                  <textarea className="form-textarea" rows={4}
                    placeholder="I am a passionate professional with experience in..."
                    value={aboutAnswer} onChange={e => setAboutAnswer(e.target.value)} />
                </div>
              </div>

              <div style={{
                marginTop: 'var(--sp-5)', background: 'var(--accent-muted)', border: '1px solid rgba(99,102,241,0.2)',
                borderRadius: 'var(--radius-md)', padding: '12px 14px',
                fontSize: '0.8125rem', color: 'var(--accent)',
              }}>
                🎉 You can add more answers in the Q&A Library after onboarding.
              </div>
            </div>
          )}

          {/* Navigation */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'var(--sp-8)' }}>
            <div>
              {step > 1 && (
                <button className="btn btn-secondary" onClick={back}>
                  <ArrowLeft size={15} /> Back
                </button>
              )}
            </div>
            <div style={{ display: 'flex', gap: 'var(--sp-3)', alignItems: 'center' }}>
              {step === 2 && (
                <button className="btn btn-ghost" onClick={() => { next(); }}>
                  Skip for now
                </button>
              )}
              {step < 4 ? (
                <button className="btn btn-primary" onClick={handleNext}
                  disabled={step === 1 && !firstName.trim()}>
                  Continue <ArrowRight size={15} />
                </button>
              ) : (
                <button className="btn btn-primary" onClick={saveAndFinish} style={{ minWidth: 140, justifyContent: 'center' }}>
                  <CheckCircle size={15} /> Go to Dashboard
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
