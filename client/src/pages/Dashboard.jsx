import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const SB = '56px';
const PAD = '1.25rem';
const contentPad = `calc(${SB} + ${PAD})`;

function formatDate(iso) {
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

/* ── Stat card ─────────────────────────────────────── */
function StatCard({ label, value, color, glow }) {
  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      padding: '1.25rem 1.5rem',
      flex: '1 1 0',
      minWidth: '140px',
      position: 'relative',
      overflow: 'hidden',
      boxShadow: glow || 'none',
    }}>
      {/* Corner accent */}
      <div style={{
        position: 'absolute', top: 0, left: 0,
        width: '3px', height: '100%',
        background: color,
        boxShadow: `0 0 8px ${color}`,
      }} />
      <div style={{
        fontFamily: 'var(--font-display)',
        fontSize: '2rem',
        fontWeight: 900,
        color: color,
        lineHeight: 1,
        marginBottom: '8px',
        textShadow: `0 0 20px ${color}60`,
        letterSpacing: '0.04em',
      }}>
        {value}
      </div>
      <div style={{ color: 'var(--text)', fontSize: '0.6rem', letterSpacing: '0.22em', textTransform: 'uppercase' }}>
        {label}
      </div>
    </div>
  );
}

/* ── Family bar chart ──────────────────────────────── */
function FamilyChart({ families }) {
  const max = families[0]?.count || 1;
  return (
    <div>
      {families.map((f, i) => (
        <div key={f.name} style={{ marginBottom: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
            <span style={{
              color: i === 0 ? 'var(--red)' : 'var(--amber)',
              fontSize: '0.75rem',
              fontWeight: i === 0 ? 700 : 400,
              textShadow: i === 0 ? '0 0 6px rgba(255,23,68,0.4)' : 'none',
            }}>
              {i === 0 ? '► ' : '  '}{f.name}
            </span>
            <span style={{
              color: i === 0 ? 'var(--red)' : 'var(--text)',
              fontSize: '0.72rem',
              fontWeight: i === 0 ? 700 : 400,
            }}>
              {f.count} sample{f.count !== 1 ? 's' : ''}
            </span>
          </div>
          <div style={{ height: '6px', background: 'var(--bg)', border: '1px solid var(--border)', overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              width: `${(f.count / max) * 100}%`,
              background: i === 0 ? 'var(--red)' : 'rgba(255,23,68,0.45)',
              boxShadow: i === 0 ? '0 0 8px rgba(255,23,68,0.5)' : 'none',
              transition: 'width 1s cubic-bezier(.4,0,.2,1)',
            }} />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Dashboard page ────────────────────────────────── */
export default function Dashboard() {
  const [data, setData]     = useState(null);
  const [loading, setLoad]  = useState(true);
  const [error, setError]   = useState('');
  const { userId } = useAuth();

  useEffect(() => {
    api.get('/api/dashboard/dashboard', { params: { user_id: userId } })
      .then(({ data }) => setData(data))
      .catch(err => setError(err.response?.data?.error || 'Failed to load dashboard.'))
      .finally(() => setLoad(false));
  }, [userId]);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <Sidebar />

      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        paddingLeft: contentPad,
        paddingRight: PAD,
        paddingTop: '1.5rem',
        paddingBottom: '2rem',
        boxSizing: 'border-box',
      }}>

        {/* Header */}
        <div style={{ marginBottom: '2rem', borderLeft: '2px solid var(--green)', paddingLeft: '1rem' }}>
          <div style={{ color: 'var(--border)', fontSize: '0.6rem', letterSpacing: '0.2em', marginBottom: '3px' }}>
            // MALVIS ANALYTICS ENGINE
          </div>
          <div className="font-display" style={{
            color: 'var(--bright)',
            fontSize: '1.1rem',
            fontWeight: 700,
            letterSpacing: '0.14em',
          }}>
            THREAT ANALYSIS OVERVIEW
          </div>
        </div>

        {/* Error */}
        {error && (
          <div style={{
            border: '1px solid rgba(255,23,68,0.4)',
            background: 'rgba(255,23,68,0.05)',
            color: 'var(--red)',
            fontSize: '0.72rem',
            padding: '10px 14px',
            marginBottom: '1.5rem',
          }}>
            [ERR] {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div style={{
            padding: '5rem',
            textAlign: 'center',
            color: 'var(--border)',
            fontSize: '0.78rem',
            letterSpacing: '0.2em',
            animation: 'blink 1.2s step-end infinite',
          }}>
            LOADING ANALYTICS...
          </div>
        )}

        {data && !loading && (
          <>
            {/* ── Stat cards row ── */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
              <StatCard
                label="Total Scans"
                value={data.total_scans}
                color="var(--green)"
                glow="0 0 20px rgba(57,255,20,0.08)"
              />
              <StatCard
                label="Threats Detected"
                value={data.threats_detected}
                color="var(--red)"
                glow="0 0 20px rgba(255,23,68,0.08)"
              />
              <StatCard
                label="Clean Files"
                value={data.clean_files}
                color="var(--green)"
                glow="0 0 20px rgba(57,255,20,0.08)"
              />
              <StatCard
                label="Detection Rate"
                value={`${data.detection_rate}%`}
                color="var(--amber)"
                glow="0 0 20px rgba(255,160,0,0.08)"
              />
            </div>

            {/* ── Middle + Right columns ── */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>

              {/* Top threat families */}
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', padding: '1.25rem' }}>
                <div style={{ marginBottom: '1.25rem' }}>
                  <div className="font-display" style={{ color: 'var(--bright)', fontSize: '0.72rem', letterSpacing: '0.16em', marginBottom: '2px' }}>
                    TOP THREAT FAMILIES
                  </div>
                  <div style={{ color: 'var(--border)', fontSize: '0.58rem', letterSpacing: '0.1em' }}>
                    by detection frequency
                  </div>
                </div>

                {data.top_families.length > 0 ? (
                  <FamilyChart families={data.top_families} />
                ) : (
                  <div style={{ color: 'var(--border)', fontSize: '0.72rem', padding: '1rem 0' }}>
                    no data — run scans to populate
                  </div>
                )}
              </div>

              {/* System status panel */}
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', padding: '1.25rem' }}>
                <div style={{ marginBottom: '1.25rem' }}>
                  <div className="font-display" style={{ color: 'var(--bright)', fontSize: '0.72rem', letterSpacing: '0.16em', marginBottom: '2px' }}>
                    SYSTEM STATUS
                  </div>
                  <div style={{ color: 'var(--border)', fontSize: '0.58rem', letterSpacing: '0.1em' }}>
                    current operational state
                  </div>
                </div>

                {[
                  { key: 'ml_engine',      val: 'ONLINE',  color: 'var(--green)' },
                  { key: 'threat_db',      val: 'LOADED',  color: 'var(--green)' },
                  { key: 'inference',      val: 'ACTIVE',  color: 'var(--green)' },
                  { key: 'model_version',  val: 'v1.0.0',  color: 'var(--amber)' },
                  { key: 'families_known', val: '25',      color: 'var(--text)'  },
                ].map(({ key, val, color }) => (
                  <div key={key} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border)', fontSize: '0.72rem' }}>
                    <span style={{ color: 'var(--border)' }}>{key}</span>
                    <span style={{ color, fontWeight: 600 }}>{val}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Recent activity terminal ── */}
            <div style={{ border: '1px solid var(--border)', overflow: 'hidden' }}>
              {/* Chrome bar */}
              <div style={{ background: 'var(--bg)', borderBottom: '1px solid var(--border)', padding: '7px 14px', display: 'flex', alignItems: 'center', gap: '7px' }}>
                <span style={{ width: '7px', height: '7px', background: 'var(--red)', boxShadow: '0 0 4px rgba(255,23,68,0.5)', display: 'inline-block' }} />
                <span style={{ width: '7px', height: '7px', background: 'var(--border)', display: 'inline-block' }} />
                <span style={{ width: '7px', height: '7px', background: 'var(--border)', display: 'inline-block' }} />
                <span className="font-display" style={{ color: 'var(--bright)', fontSize: '0.6rem', marginLeft: '10px', letterSpacing: '0.14em' }}>
                  RECENT ACTIVITY
                </span>
                <span style={{ color: 'var(--border)', fontSize: '0.58rem', marginLeft: '8px' }}>
                  last {data.recent_scans.length} scan{data.recent_scans.length !== 1 ? 's' : ''}
                </span>
              </div>

              {/* Log lines */}
              <div style={{ background: 'var(--bg)' }}>
                {data.recent_scans.length === 0 ? (
                  <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--border)', fontSize: '0.72rem' }}>
                    (no recent activity)
                  </div>
                ) : data.recent_scans.map((s, i) => {
                  const threat = s.is_malicious;
                  return (
                    <div key={i} style={{
                      background: i % 2 === 0 ? 'var(--bg)' : 'var(--surface)',
                      borderBottom: '1px solid rgba(15,32,64,0.8)',
                      padding: '8px 16px',
                      display: 'flex',
                      alignItems: 'baseline',
                      gap: '0',
                      fontSize: '0.73rem',
                      lineHeight: 1.5,
                    }}>
                      <span style={{ color: 'var(--border)', flexShrink: 0, marginRight: '12px' }}>
                        [{formatDate(s.created_at)}]
                      </span>
                      <span style={{ color: 'var(--bright)', flexShrink: 0, minWidth: '140px', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginRight: '12px' }}>
                        {s.file_name}
                      </span>
                      <span style={{ color: 'var(--border)', marginRight: '12px', flexShrink: 0 }}>·</span>
                      <span style={{ color: 'var(--amber)', fontWeight: 700, flexShrink: 0, minWidth: '120px', marginRight: '12px', textShadow: '0 0 6px rgba(255,160,0,0.25)' }}>
                        {s.malware_class}
                      </span>
                      <span style={{ color: 'var(--border)', marginRight: '12px', flexShrink: 0 }}>·</span>
                      <span style={{ color: 'var(--green)', flexShrink: 0, minWidth: '58px', marginRight: '12px', textShadow: '0 0 6px rgba(57,255,20,0.3)' }}>
                        {(s.confidence * 100).toFixed(2)}%
                      </span>
                      <span style={{ color: 'var(--border)', marginRight: '12px', flexShrink: 0 }}>·</span>
                      <span style={{
                        color: threat ? 'var(--red)' : 'var(--green)',
                        fontWeight: 700,
                        textShadow: threat ? '0 0 6px rgba(255,23,68,0.4)' : '0 0 6px rgba(57,255,20,0.3)',
                      }}>
                        {threat ? '⚠ THREAT' : '✓ CLEAN'}
                      </span>
                    </div>
                  );
                })}
                {/* Prompt */}
                <div style={{ padding: '8px 16px', fontSize: '0.7rem' }}>
                  <span style={{ color: 'var(--border)' }}>$</span>
                  <span className="blink" style={{ color: 'var(--green)', marginLeft: '6px' }}> </span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
