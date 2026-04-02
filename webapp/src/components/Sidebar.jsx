import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, MessageSquare, Kanban, Settings, LogOut } from 'lucide-react';
import { useProfileStore } from '../store/profileStore';
import { useAuth } from '../contexts/AuthContext';

const navItems = [
  { path: '/',            label: 'Dashboard',   icon: LayoutDashboard },
  { path: '/qa-library',  label: 'Q&A Library', icon: MessageSquare },
  { path: '/job-tracker', label: 'Job Tracker', icon: Kanban },
  { path: '/settings',    label: 'Settings',    icon: Settings },
];

export default function Sidebar() {
  const { profile, profileCompleteness, getFullName } = useProfileStore();
  const { user, signOut } = useAuth();
  const location = useLocation();

  const initials = [profile.firstName?.[0], profile.lastName?.[0]].filter(Boolean).join('')
    || user?.displayName?.split(' ').map(n => n[0]).join('').slice(0, 2)
    || 'JF';
  const fullName  = getFullName() || user?.displayName || 'Your Name';
  const email     = profile.email || user?.email || 'Add your email';

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
            <polyline points="14 2 14 8 20 8"/>
            <path d="M8 13h8M8 17h5"/>
          </svg>
        </div>
        <span className="sidebar-logo-text">JobFill<span>Pro</span></span>
      </div>

      {/* Navigation */}
      <div className="sidebar-section">
        <p className="sidebar-section-label">Menu</p>
        {navItems.map(({ path, label, icon: Icon }) => {
          const isActive = path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);
          return (
            <NavLink key={path} to={path} className={`sidebar-nav-item${isActive ? ' active' : ''}`}>
              <Icon className="nav-icon" size={17} />
              <span className="nav-label">{label}</span>
            </NavLink>
          );
        })}
      </div>

      {/* Profile Strength */}
      <div style={{ padding: '0 12px 8px' }}>
        <NavLink to="/settings" style={{ textDecoration: 'none', display: 'block' }}>
          <div style={{
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)', padding: '10px 12px',
            transition: 'border-color var(--transition)', cursor: 'pointer',
          }}
            onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-hover)'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>Profile Strength</span>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: profileCompleteness >= 80 ? 'var(--green)' : 'var(--accent)' }}>
                {profileCompleteness}%
              </span>
            </div>
            <div className="progress-bar-track">
              <div className="progress-bar-fill" style={{ width: `${profileCompleteness}%` }} />
            </div>
          </div>
        </NavLink>
      </div>

      {/* Footer — User + Sign Out */}
      <div className="sidebar-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-3)', padding: '8px 8px' }}>
          {user?.photoURL ? (
            <img src={user.photoURL} alt="avatar" style={{ width: 32, height: 32, borderRadius: '50%', flexShrink: 0 }} />
          ) : (
            <div className="sidebar-avatar">{initials}</div>
          )}
          <div className="sidebar-profile-info">
            <div className="sidebar-profile-name">{fullName}</div>
            <div className="sidebar-profile-email">{email}</div>
          </div>
          <button
            onClick={signOut}
            title="Sign out"
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: 'var(--text-muted)', padding: 4, borderRadius: 6,
              transition: 'color var(--transition)', display: 'flex', marginLeft: 'auto',
            }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--red)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
}
