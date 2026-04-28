import { Link, useLocation } from 'react-router-dom';

const NAV = [
  { path: '/scanner',   icon: '[S]', label: 'SCAN' },
  { path: '/history',   icon: '[H]', label: 'LOG'  },
  { path: '/dashboard', icon: '[D]', label: 'DASH' },
];

export default function Sidebar() {
  const { pathname } = useLocation();

  return (
    <div style={{
      position: 'fixed',
      top: '48px',
      left: 0,
      width: '56px',
      height: 'calc(100vh - 48px)',
      background: 'var(--surface)',
      borderRight: '1px solid var(--green)',
      boxShadow: '2px 0 20px rgba(57,255,20,0.08)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      paddingTop: '1.25rem',
      gap: '4px',
      zIndex: 40,
    }}>
      {NAV.map(({ path, icon, label }) => {
        const active = pathname === path;
        return (
          <Link
            key={path}
            to={path}
            title={label}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              width: '42px',
              height: '44px',
              textDecoration: 'none',
              background: active ? 'rgba(57,255,20,0.06)' : 'transparent',
              borderLeft: `2px solid ${active ? 'var(--green)' : 'transparent'}`,
              gap: '4px',
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => {
              if (!active) {
                e.currentTarget.querySelector('.sb-icon').style.color = 'var(--amber)';
                e.currentTarget.querySelector('.sb-label').style.color = 'var(--amber)';
              }
            }}
            onMouseLeave={e => {
              if (!active) {
                e.currentTarget.querySelector('.sb-icon').style.color = 'var(--border)';
                e.currentTarget.querySelector('.sb-label').style.color = 'var(--border)';
              }
            }}
          >
            <span className="sb-icon" style={{
              fontSize: '0.68rem',
              fontWeight: 700,
              color: active ? 'var(--green)' : 'var(--border)',
              textShadow: active ? '0 0 8px rgba(57,255,20,0.6)' : 'none',
              lineHeight: 1,
              transition: 'color 0.15s',
            }}>
              {icon}
            </span>
            <span className="sb-label" style={{
              fontSize: '0.48rem',
              color: active ? 'var(--green)' : 'var(--border)',
              letterSpacing: '0.1em',
              lineHeight: 1,
              transition: 'color 0.15s',
            }}>
              {label}
            </span>
          </Link>
        );
      })}

      <div style={{ flex: 1 }} />
      <div style={{ width: '20px', height: '1px', background: 'rgba(57,255,20,0.2)', marginBottom: '1rem' }} />
    </div>
  );
}
