import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useProfileStore } from '../store/profileStore';
import { useJobStore } from '../store/jobStore';
import { useQAStore } from '../store/qaStore';
import {
  User, Briefcase, MessageSquare, Zap, ArrowRight,
  TrendingUp, CheckCircle, Clock, Target, FileText, GraduationCap
} from 'lucide-react';

const completionSteps = [
  { label: 'Personal Info', path: '/profile', icon: User, field: 'email' },
  { label: 'Upload Resume', path: '/resume', icon: FileText, field: 'resumeFileName' },
  { label: 'Work Experience', path: '/experience', icon: Briefcase, field: 'parsedExperience' },
  { label: 'Education', path: '/education', icon: GraduationCap, field: 'parsedEducation' },
  { label: 'Skills', path: '/skills', icon: Zap, field: 'parsedSkills' },
  { label: 'Q&A Library', path: '/qa-library', icon: MessageSquare, field: null },
];

export default function Dashboard() {
  const { profile, profileCompleteness } = useProfileStore();
  const { jobs, loadJobs, getStats } = useJobStore();
  const { pairs, loadPairs } = useQAStore();

  useEffect(() => {
    loadJobs();
    loadPairs();
  }, []);

  const stats = getStats();
  const firstName = profile.firstName || 'there';

  const statCards = [
    { label: 'Applications', value: stats.applied, icon: Briefcase, color: 'var(--accent)', bg: 'var(--accent-muted)' },
    { label: 'Interviews', value: stats.interviews, icon: Target, color: 'var(--teal)', bg: 'var(--teal-muted)' },
    { label: 'Offers', value: stats.offers, icon: CheckCircle, color: 'var(--green)', bg: 'rgba(52,211,153,0.12)' },
    { label: 'Q&A Answers', value: pairs.length, icon: MessageSquare, color: 'var(--purple)', bg: 'rgba(167,139,250,0.12)' },
  ];

  return (
    <div className="page-scroll animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <div className="page-header-meta">
          <div>
            <h1 className="page-title">Welcome back, {firstName} 👋</h1>
            <p className="page-subtitle">Your job application copilot is ready. Let's get you hired.</p>
          </div>
          <Link to="/job-tracker" className="btn btn-primary">
            <Briefcase size={15} /> Track Application
          </Link>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid-cols-4" style={{ marginBottom: 'var(--sp-6)' }}>
        {statCards.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="stat-card">
            <div className="stat-icon" style={{ background: bg }}>
              <Icon size={20} color={color} />
            </div>
            <div>
              <div className="stat-value">{value}</div>
              <div className="stat-label">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Profile Completeness + Checklist */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-5)', marginBottom: 'var(--sp-6)' }}>
        {/* Completeness Card */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-4)', marginBottom: 'var(--sp-5)' }}>
            <ProfileRing pct={profileCompleteness} />
            <div>
              <h3 style={{ color: 'var(--text-primary)', marginBottom: 4 }}>Profile Strength</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                {profileCompleteness < 50 ? 'Complete your profile to improve autofill accuracy.' :
                 profileCompleteness < 80 ? 'Almost there! A few more sections left.' :
                 'Great! Your profile is well-equipped for autofill.'}
              </p>
            </div>
          </div>
          <div className="progress-bar-track" style={{ marginBottom: 'var(--sp-2)' }}>
            <div className="progress-bar-fill" style={{ width: `${profileCompleteness}%` }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            <span>Profile completeness</span>
            <span style={{ fontWeight: 700, color: profileCompleteness >= 80 ? 'var(--green)' : 'var(--accent)' }}>
              {profileCompleteness}%
            </span>
          </div>
        </div>

        {/* Setup Checklist */}
        <div className="card">
          <h3 style={{ marginBottom: 'var(--sp-4)' }}>Setup Checklist</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {completionSteps.map(({ label, path, icon: Icon, field }) => {
              let done = false;
              if (field === null) done = pairs.length > 0;
              else if (Array.isArray(profile[field])) done = profile[field]?.length > 0;
              else done = Boolean(profile[field]);

              return (
                <Link
                  key={label}
                  to={path}
                  style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 8px', borderRadius: 'var(--radius-md)', textDecoration: 'none', transition: 'background var(--transition)' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <div style={{
                    width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
                    background: done ? 'var(--green)' : 'var(--bg-elevated)',
                    border: `2px solid ${done ? 'var(--green)' : 'var(--border)'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    {done && <CheckCircle size={12} color="white" strokeWidth={3} />}
                  </div>
                  <Icon size={14} color={done ? 'var(--text-muted)' : 'var(--accent)'} />
                  <span style={{
                    fontSize: '0.875rem',
                    color: done ? 'var(--text-muted)' : 'var(--text-primary)',
                    textDecoration: done ? 'line-through' : 'none',
                    flex: 1,
                  }}>
                    {label}
                  </span>
                  {!done && <ArrowRight size={13} color="var(--text-muted)" />}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-5)' }}>
        {/* Recent Jobs */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--sp-4)' }}>
            <h3>Recent Applications</h3>
            <Link to="/job-tracker" className="btn btn-ghost btn-sm">View all <ArrowRight size={13} /></Link>
          </div>
          {jobs.length === 0 ? (
            <div className="empty-state" style={{ padding: '24px' }}>
              <div className="empty-state-icon" style={{ width: 40, height: 40, marginBottom: 8 }}>
                <Briefcase size={20} color="var(--text-muted)" />
              </div>
              <p className="empty-state-text" style={{ fontSize: '0.8125rem' }}>No applications yet</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {jobs.slice(0, 4).map(job => (
                <div key={job.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: 8, background: 'var(--bg-elevated)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent)', flexShrink: 0,
                  }}>
                    {job.company?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>{job.company}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{job.role}</div>
                  </div>
                  <StatusBadge status={job.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Q&A */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--sp-4)' }}>
            <h3>Q&A Library</h3>
            <Link to="/qa-library" className="btn btn-ghost btn-sm">Manage <ArrowRight size={13} /></Link>
          </div>
          {pairs.length === 0 ? (
            <div className="empty-state" style={{ padding: '24px' }}>
              <div className="empty-state-icon" style={{ width: 40, height: 40, marginBottom: 8 }}>
                <MessageSquare size={20} color="var(--text-muted)" />
              </div>
              <p className="empty-state-text" style={{ fontSize: '0.8125rem' }}>No Q&A pairs yet</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {pairs.slice(0, 3).map(pair => (
                <div key={pair.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 3 }}>
                    {pair.question.length > 55 ? pair.question.slice(0, 55) + '…' : pair.question}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {pair.answer.length > 80 ? pair.answer.slice(0, 80) + '…' : pair.answer}
                  </div>
                </div>
              ))}
              <Link to="/qa-library" style={{ fontSize: '0.8125rem', color: 'var(--accent)', textDecoration: 'none', fontWeight: 500 }}>
                + {Math.max(0, pairs.length - 3)} more answers →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ProfileRing({ pct }) {
  const r = 40;
  const circ = 2 * Math.PI * r;
  const fill = (pct / 100) * circ;
  return (
    <svg width="100" height="100" viewBox="0 0 100 100" style={{ flexShrink: 0 }}>
      <circle cx="50" cy="50" r={r} fill="none" stroke="var(--bg-elevated)" strokeWidth="8" />
      <circle cx="50" cy="50" r={r} fill="none"
        stroke={pct >= 80 ? 'var(--green)' : 'var(--accent)'}
        strokeWidth="8" strokeLinecap="round"
        strokeDasharray={`${fill} ${circ - fill}`}
        strokeDashoffset={circ / 4}
        style={{ transition: 'stroke-dasharray 0.5s ease' }} />
      <text x="50" y="55" textAnchor="middle" fontSize="16" fontWeight="800" fill="var(--text-primary)">{pct}%</text>
    </svg>
  );
}

function StatusBadge({ status }) {
  const map = {
    saved:     { label: 'Saved',     cls: 'badge-muted' },
    applied:   { label: 'Applied',   cls: 'badge-accent' },
    interview: { label: 'Interview', cls: 'badge-teal' },
    offer:     { label: 'Offer',     cls: 'badge-green' },
    rejected:  { label: 'Rejected',  cls: 'badge-red' },
  };
  const m = map[status] || map.saved;
  return <span className={`badge ${m.cls}`}>{m.label}</span>;
}
