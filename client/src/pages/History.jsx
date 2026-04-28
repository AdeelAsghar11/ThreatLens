import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const SB_WIDTH = '56px';
const PAD = '1.25rem';

function formatLogDate(iso) {
  const d = new Date(iso);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-') + ' ' + [
    String(d.getHours()).padStart(2, '0'),
    String(d.getMinutes()).padStart(2, '0'),
  ].join(':');
}

export default function History() {
  const [scans, setScans]   = useState([]);
  const [loading, setLoad]  = useState(true);
  const [error, setError]   = useState('');
  const { userId } = useAuth();

  useEffect(() => {
    api.get('/api/scans', { params: { user_id: userId } })
      .then(({ data }) => setScans(Array.isArray(data) ? data : []))
      .catch(err => setError(err.response?.data?.error || 'Failed to load scan history.'))
      .finally(() => setLoad(false));
  }, [userId]);

  const contentPad = `calc(${SB_WIDTH} + ${PAD})`;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <Sidebar />

      <div style={{ maxWidth: '1100px', margin: '0 auto', paddingLeft: contentPad, paddingRight: PAD, paddingTop: '1.5rem', paddingBottom: '2rem', boxSizing: 'border-box' }}>

        {/* Header */}
        <div style={{ marginBottom: '1.5rem', borderLeft: '2px solid var(--green)', paddingLeft: '1rem' }}>
          <div className="font-display" style={{ color: 'var(--bright)', fontSize: '1.1rem', fontWeight: 700, letterSpacing: '0.14em', marginBottom: '4px' }}>
            // SCAN LOG
          </div>
          <div style={{ color: loading ? 'var(--border)' : 'var(--text)', fontSize: '0.65rem', letterSpacing: '0.14em' }}>
            {loading ? 'QUERYING RECORDS...' : `SHOWING ${scans.length} ENTR${scans.length !== 1 ? 'IES' : 'Y'}`}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div style={{ border: '1px solid rgba(255,23,68,0.4)', background: 'rgba(255,23,68,0.05)', color: 'var(--red)', fontSize: '0.72rem', padding: '10px 14px', marginBottom: '1.25rem' }}>
            [ERR] {error}
          </div>
        )}

        {/* Terminal chrome */}
        <div style={{ border: '1px solid var(--border)', overflow: 'hidden' }}>

          {/* Title bar */}
          <div style={{ background: 'var(--bg)', borderBottom: '1px solid var(--border)', padding: '7px 14px', display: 'flex', alignItems: 'center', gap: '7px' }}>
            <span style={{ width: '7px', height: '7px', background: 'var(--red)', boxShadow: '0 0 4px rgba(255,23,68,0.5)', display: 'inline-block' }} />
            <span style={{ width: '7px', height: '7px', background: 'var(--border)', display: 'inline-block' }} />
            <span style={{ width: '7px', height: '7px', background: 'var(--border)', display: 'inline-block' }} />
            <span style={{ color: 'var(--border)', fontSize: '0.6rem', marginLeft: '8px', letterSpacing: '0.1em' }}>
              malvis@ops:~/scan_log.db
            </span>
          </div>

          {/* Log body */}
          <div style={{ background: 'var(--bg)', minHeight: '320px' }}>

            {loading && (
              <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--border)', fontSize: '0.75rem', letterSpacing: '0.15em', animation: 'blink 1.4s step-end infinite' }}>
                $ querying records...
              </div>
            )}

            {!loading && scans.length === 0 && !error && (
              <div style={{ padding: '4rem', textAlign: 'center' }}>
                <div style={{ color: 'var(--border)', fontSize: '0.75rem', marginBottom: '6px' }}>$ cat scan_log.db</div>
                <div style={{ color: 'var(--border)', fontSize: '0.68rem' }}>(no records found)</div>
              </div>
            )}

            {!loading && scans.map((scan, i) => {
              const threat = scan.is_malicious;
              const bg = i % 2 === 0 ? 'var(--bg)' : 'var(--surface)';
              const pct = (scan.confidence * 100).toFixed(2) + '%';
              const ts  = formatLogDate(scan.created_at);

              return (
                <div
                  key={scan.id}
                  style={{
                    background: bg,
                    borderBottom: '1px solid rgba(15,32,64,0.8)',
                    padding: '8px 16px',
                    display: 'flex',
                    alignItems: 'baseline',
                    flexWrap: 'nowrap',
                    fontSize: '0.74rem',
                    lineHeight: 1.5,
                    transition: 'background 0.1s',
                    cursor: 'default',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = 'rgba(57,255,20,0.03)';
                    e.currentTarget.style.outline = '1px solid rgba(57,255,20,0.08)';
                    e.currentTarget.style.outlineOffset = '-1px';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = bg;
                    e.currentTarget.style.outline = 'none';
                  }}
                >
                  {/* Timestamp */}
                  <span style={{ color: 'var(--border)', flexShrink: 0, marginRight: '12px', letterSpacing: '0.02em' }}>
                    [{ts}]
                  </span>

                  {/* Filename */}
                  <span style={{
                    color: 'var(--bright)',
                    flexShrink: 0,
                    minWidth: '140px',
                    maxWidth: '180px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    marginRight: '12px',
                  }}>
                    {scan.file_name}
                  </span>

                  <span style={{ color: 'var(--border)', marginRight: '12px', flexShrink: 0 }}>·</span>

                  {/* Malware class */}
                  <span style={{
                    color: 'var(--amber)',
                    fontWeight: 700,
                    flexShrink: 0,
                    minWidth: '120px',
                    marginRight: '12px',
                    textShadow: '0 0 6px rgba(255,160,0,0.25)',
                  }}>
                    {scan.malware_class}
                  </span>

                  <span style={{ color: 'var(--border)', marginRight: '12px', flexShrink: 0 }}>·</span>

                  {/* Confidence */}
                  <span style={{
                    color: 'var(--green)',
                    flexShrink: 0,
                    minWidth: '58px',
                    marginRight: '12px',
                    textShadow: '0 0 6px rgba(57,255,20,0.3)',
                  }}>
                    {pct}
                  </span>

                  <span style={{ color: 'var(--border)', marginRight: '12px', flexShrink: 0 }}>·</span>

                  {/* Status */}
                  <span style={{
                    color: threat ? 'var(--red)' : 'var(--green)',
                    fontWeight: 700,
                    flexShrink: 0,
                    letterSpacing: '0.06em',
                    textShadow: threat ? '0 0 6px rgba(255,23,68,0.4)' : '0 0 6px rgba(57,255,20,0.3)',
                  }}>
                    {threat ? '⚠ THREAT' : '✓ CLEAN'}
                  </span>
                </div>
              );
            })}

            {/* Prompt */}
            {!loading && (
              <div style={{ padding: '8px 16px', fontSize: '0.7rem' }}>
                <span style={{ color: 'var(--border)' }}>$</span>
                <span className="blink" style={{ color: 'var(--green)', marginLeft: '6px' }}> </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
