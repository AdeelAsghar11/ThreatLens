import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { username, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <nav style={{
      background: 'var(--surface)',
      borderBottom: '1px solid var(--green)',
      boxShadow: '0 1px 16px rgba(57,255,20,0.15)',
      height: '48px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 1.25rem',
      position: 'sticky',
      top: 0,
      zIndex: 50,
    }}>

      {/* Left: pulsing dot + MALVIS logo */}
      <Link to="/scanner" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
        <span className="pulse-green-dot" />
        <span className="font-display" style={{
          fontSize: '1.1rem',
          fontWeight: 900,
          color: 'var(--bright)',
          letterSpacing: '0.18em',
          textShadow: '0 0 12px rgba(57,255,20,0.2)',
        }}>
          MALVIS
        </span>
      </Link>

      {/* Right: amber username + red EXIT */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        <span style={{
          color: 'var(--amber)',
          fontSize: '0.72rem',
          letterSpacing: '0.06em',
          textShadow: '0 0 8px rgba(255,160,0,0.3)',
        }}>
          <span style={{ color: 'var(--border)', marginRight: '4px' }}>ops://</span>
          {username}
        </span>

        <button
          onClick={handleLogout}
          style={{
            background: 'transparent',
            border: '1px solid var(--red)',
            color: 'var(--red)',
            fontSize: '0.68rem',
            fontWeight: 700,
            padding: '4px 12px',
            cursor: 'pointer',
            letterSpacing: '0.14em',
            transition: 'background 0.15s, box-shadow 0.15s',
            textShadow: '0 0 6px rgba(255,23,68,0.4)',
            boxShadow: '0 0 8px rgba(255,23,68,0.1)',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'rgba(255,23,68,0.12)';
            e.currentTarget.style.boxShadow = '0 0 14px rgba(255,23,68,0.3)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.boxShadow = '0 0 8px rgba(255,23,68,0.1)';
          }}
        >
          [ EXIT ]
        </button>
      </div>
    </nav>
  );
}
