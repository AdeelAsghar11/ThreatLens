import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const BOOT = [
  { text: '> MALVIS v1.0.0 initializing...', dim: true,  delay: '0s' },
  { text: '> Loading threat database.............. [OK]', dim: false, delay: '0.3s' },
  { text: '> Starting ML inference engine......... [OK]', dim: false, delay: '0.6s' },
  { text: '> Authentication module active.', dim: false, delay: '0.9s' },
];

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/api/auth/login', { username, password });
      login(data.token, data.username, data.user_id);
      navigate('/scanner');
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  const inputStyle = {
    width: '100%',
    background: 'transparent',
    border: 'none',
    borderBottom: '1px solid var(--border)',
    color: 'var(--green)',
    fontSize: '0.9rem',
    padding: '8px 0',
    outline: 'none',
    caretColor: 'var(--green)',
    transition: 'border-color 0.2s, box-shadow 0.2s',
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1.5rem',
    }}>
      <div style={{ width: '100%', maxWidth: '400px' }}>

        {/* Boot sequence */}
        <div style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderBottom: 'none',
          padding: '14px 18px 12px',
        }}>
          <div style={{ color: 'var(--border)', fontSize: '0.6rem', letterSpacing: '0.1em', marginBottom: '10px' }}>
            malvis@system:~ — boot sequence
          </div>
          {BOOT.map((line, i) => (
            <div key={i} className="fade-up" style={{
              animationDelay: line.delay,
              color: line.dim ? 'var(--border)' : 'var(--green)',
              fontSize: '0.72rem',
              lineHeight: '1.8',
              textShadow: line.dim ? 'none' : '0 0 8px rgba(57,255,20,0.5)',
            }}>
              {line.text}
            </div>
          ))}
        </div>

        {/* Card */}
        <div className="fade-up glow-green" style={{
          animationDelay: '1.4s',
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderTop: '1px solid rgba(57,255,20,0.2)',
          padding: '2rem',
        }}>

          {/* Logo */}
          <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
            <div className="font-display blink" style={{
              fontSize: '2.4rem',
              fontWeight: 900,
              color: 'var(--bright)',
              letterSpacing: '0.18em',
              textShadow: '0 0 20px rgba(57,255,20,0.15)',
            }}>
              MALVIS
            </div>
            <div style={{
              color: 'var(--green)',
              fontSize: '0.58rem',
              letterSpacing: '0.3em',
              marginTop: '6px',
              textTransform: 'uppercase',
              textShadow: '0 0 8px rgba(57,255,20,0.4)',
            }}>
              malware binary visualization system
            </div>
          </div>

          {error && (
            <div style={{
              border: '1px solid rgba(255,23,68,0.4)',
              background: 'rgba(255,23,68,0.06)',
              color: 'var(--red)',
              fontSize: '0.72rem',
              padding: '9px 13px',
              marginBottom: '1.25rem',
              textShadow: '0 0 6px rgba(255,23,68,0.4)',
            }}>
              [ERR] {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', color: 'var(--text)', fontSize: '0.62rem', letterSpacing: '0.18em', marginBottom: '8px' }}>
                OPERATOR ID
              </label>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
                autoComplete="username"
                style={inputStyle}
                onFocus={e => { e.target.style.borderBottomColor = 'var(--green)'; e.target.style.boxShadow = '0 2px 0 0 rgba(57,255,20,0.3)'; }}
                onBlur={e =>  { e.target.style.borderBottomColor = 'var(--border)'; e.target.style.boxShadow = 'none'; }}
              />
            </div>

            <div style={{ marginBottom: '1.75rem' }}>
              <label style={{ display: 'block', color: 'var(--text)', fontSize: '0.62rem', letterSpacing: '0.18em', marginBottom: '8px' }}>
                PASSPHRASE
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                style={inputStyle}
                onFocus={e => { e.target.style.borderBottomColor = 'var(--green)'; e.target.style.boxShadow = '0 2px 0 0 rgba(57,255,20,0.3)'; }}
                onBlur={e =>  { e.target.style.borderBottomColor = 'var(--border)'; e.target.style.boxShadow = 'none'; }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                background: 'transparent',
                border: `1px solid ${loading ? 'var(--border)' : 'var(--green)'}`,
                color: loading ? 'var(--border)' : 'var(--green)',
                fontSize: '0.78rem',
                fontWeight: 700,
                letterSpacing: '0.22em',
                padding: '13px',
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'background 0.15s, color 0.15s, box-shadow 0.15s',
                textShadow: loading ? 'none' : '0 0 8px rgba(57,255,20,0.5)',
                boxShadow: loading ? 'none' : '0 0 10px rgba(57,255,20,0.15)',
              }}
              onMouseEnter={e => {
                if (!loading) {
                  e.currentTarget.style.background = 'var(--green)';
                  e.currentTarget.style.color = '#000';
                  e.currentTarget.style.textShadow = 'none';
                  e.currentTarget.style.boxShadow = '0 0 20px rgba(57,255,20,0.5)';
                }
              }}
              onMouseLeave={e => {
                if (!loading) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = 'var(--green)';
                  e.currentTarget.style.textShadow = '0 0 8px rgba(57,255,20,0.5)';
                  e.currentTarget.style.boxShadow = '0 0 10px rgba(57,255,20,0.15)';
                }
              }}
            >
              {loading ? '[ AUTHENTICATING... ]' : '[ AUTHENTICATE ]'}
            </button>
          </form>

          <div style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.68rem', color: 'var(--text)' }}>
            No clearance?{' '}
            <Link to="/register" style={{ color: 'var(--green)', textDecoration: 'none', textShadow: '0 0 6px rgba(57,255,20,0.4)' }}>
              REQUEST ACCESS
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
