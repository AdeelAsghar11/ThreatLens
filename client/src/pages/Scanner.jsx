import { useState, useRef } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import api from '../api/axios';

const ACCEPTED_EXTS = ['.exe', '.dll', '.bin', '.dat', '.pdf'];
const SB_WIDTH = '56px';
const PAD = '1.25rem';

function formatBytes(b) {
  if (b < 1024) return `${b} B`;
  if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1048576).toFixed(1)} MB`;
}

/* ── Bar chart ─────────────────────────────────────── */
function BarChart({ predictions }) {
  const sorted = Object.entries(predictions)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);
  const max = sorted[0]?.[1] || 1;

  return (
    <div>
      <div style={{ color: 'var(--border)', fontSize: '0.58rem', letterSpacing: '0.18em', marginBottom: '12px', borderBottom: '1px solid var(--border)', paddingBottom: '6px' }}>
        TOP-10 FAMILY PROBABILITY DISTRIBUTION
      </div>
      {sorted.map(([name, prob], i) => (
        <div key={name} style={{ marginBottom: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
            <span style={{
              color: i === 0 ? 'var(--red)' : 'var(--amber)',
              fontSize: '0.7rem',
              fontWeight: i === 0 ? 700 : 400,
              textShadow: i === 0 ? '0 0 6px rgba(255,23,68,0.4)' : 'none',
            }}>
              {i === 0 ? '► ' : '  '}{name}
            </span>
            <span style={{
              color: i === 0 ? 'var(--red)' : 'var(--green)',
              fontSize: '0.7rem',
              fontWeight: i === 0 ? 700 : 400,
              textShadow: i === 0 ? '0 0 6px rgba(255,23,68,0.4)' : '0 0 4px rgba(57,255,20,0.3)',
            }}>
              {(prob * 100).toFixed(2)}%
            </span>
          </div>
          <div style={{ height: '4px', background: 'var(--bg)', overflow: 'hidden', border: '1px solid var(--border)' }}>
            <div style={{
              height: '100%',
              width: `${(prob / max) * 100}%`,
              background: i === 0 ? 'var(--red)' : 'var(--green)',
              boxShadow: i === 0 ? '0 0 6px rgba(255,23,68,0.5)' : '0 0 6px rgba(57,255,20,0.4)',
              transition: 'width 1s cubic-bezier(.4,0,.2,1)',
            }} />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Results panel ─────────────────────────────────── */
function ResultsPanel({ result, loading }) {
  const base = {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  };

  const headerBar = (active) => (
    <div style={{
      background: 'var(--bg)',
      borderBottom: '1px solid var(--border)',
      padding: '8px 14px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexShrink: 0,
    }}>
      <span style={{ color: 'var(--border)', fontSize: '0.6rem', letterSpacing: '0.16em' }}>
        ANALYSIS OUTPUT
      </span>
      <span style={{
        width: '7px', height: '7px',
        background: active ? 'var(--green)' : 'var(--border)',
        boxShadow: active ? '0 0 8px var(--green)' : 'none',
        display: 'inline-block',
      }} />
    </div>
  );

  /* loading */
  if (loading) {
    return (
      <div style={base}>
        {headerBar(true)}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '2rem', padding: '2rem', position: 'relative', overflow: 'hidden' }}>
          {/* sweep line */}
          <div style={{
            position: 'absolute', left: 0, right: 0, height: '1px',
            background: 'linear-gradient(90deg, transparent, var(--green), transparent)',
            animation: 'scan-line 2.5s linear infinite',
          }} />
          <div style={{
            color: 'var(--green)',
            fontSize: '2rem',
            fontWeight: 700,
            letterSpacing: '0.3em',
            textShadow: '0 0 20px rgba(57,255,20,0.7)',
            animation: 'blink 1s step-end infinite',
            fontFamily: 'var(--font-display)',
          }}>
            SCANNING
          </div>
          <div style={{ color: 'var(--text)', fontSize: '0.7rem', letterSpacing: '0.1em' }}>
            running ml inference engine...
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            {[0,1,2,3,4].map(i => (
              <div key={i} style={{
                width: '6px', height: '6px',
                background: 'var(--green)',
                boxShadow: '0 0 6px var(--green)',
                animation: `blink 1s step-end infinite`,
                animationDelay: `${i * 0.15}s`,
              }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* idle */
  if (!result) {
    return (
      <div style={base}>
        {headerBar(false)}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '10px', padding: '2rem' }}>
          <div style={{ color: 'var(--border)', fontSize: '2.5rem', lineHeight: 1 }}>[ ]</div>
          <div style={{ color: 'var(--border)', fontSize: '0.75rem', letterSpacing: '0.2em' }}>
            AWAITING SCAN...
          </div>
          <div style={{ color: 'var(--border)', fontSize: '0.6rem', textAlign: 'center', maxWidth: '180px', lineHeight: 1.7, marginTop: '4px' }}>
            Select a binary and initiate scan to populate this panel
          </div>
        </div>
      </div>
    );
  }

  const lvl = result.confidence > 0.85 ? 'CRITICAL' : result.confidence > 0.6 ? 'HIGH' : 'MEDIUM';
  const lvlColor = { CRITICAL: 'var(--red)', HIGH: 'var(--amber)', MEDIUM: 'var(--amber)' };

  return (
    <div style={base}>
      {headerBar(true)}
      <div style={{ flex: 1, overflowY: 'auto', padding: '1rem' }}>

        {/* ⚠ THREAT DETECTED banner */}
        <div className="glow-red" style={{
          background: 'rgba(255,23,68,0.08)',
          border: '1px solid var(--red)',
          padding: '14px 18px',
          marginBottom: '1rem',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
        }}>
          <span style={{ color: 'var(--red)', fontSize: '1.6rem', lineHeight: 1, flexShrink: 0, textShadow: '0 0 12px rgba(255,23,68,0.7)' }}>⚠</span>
          <div>
            <div className="font-display" style={{
              color: 'var(--red)',
              fontSize: '1rem',
              fontWeight: 700,
              letterSpacing: '0.2em',
              textShadow: '0 0 10px rgba(255,23,68,0.6)',
            }}>
              THREAT DETECTED
            </div>
            <div style={{ color: 'var(--text)', fontSize: '0.65rem', marginTop: '3px' }}>
              {result.file_name}
            </div>
          </div>
        </div>

        {/* Malware family — Orbitron large */}
        <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', padding: '14px', marginBottom: '1rem' }}>
          <div style={{ color: 'var(--border)', fontSize: '0.58rem', letterSpacing: '0.18em', marginBottom: '8px' }}>IDENTIFIED FAMILY</div>
          <div className="font-display" style={{
            color: 'var(--bright)',
            fontSize: '1.4rem',
            fontWeight: 900,
            letterSpacing: '0.06em',
            wordBreak: 'break-all',
          }}>
            {result.malware_class}
          </div>
        </div>

        {/* Confidence — large green */}
        <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', padding: '14px', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '8px' }}>
            <span style={{ color: 'var(--border)', fontSize: '0.58rem', letterSpacing: '0.18em' }}>CONFIDENCE</span>
            <span style={{
              color: 'var(--green)',
              fontSize: '1.5rem',
              fontWeight: 700,
              textShadow: '0 0 14px rgba(57,255,20,0.6)',
              fontFamily: 'var(--font-display)',
            }}>
              {(result.confidence * 100).toFixed(2)}%
            </span>
          </div>
          <div style={{ height: '3px', background: 'var(--border)', overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              width: `${result.confidence * 100}%`,
              background: 'var(--green)',
              boxShadow: '0 0 8px rgba(57,255,20,0.5)',
            }} />
          </div>
        </div>

        {/* Assessment key-value */}
        <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', padding: '14px', marginBottom: '1rem', fontSize: '0.72rem', lineHeight: '1.9' }}>
          <div style={{ color: 'var(--border)', fontSize: '0.58rem', letterSpacing: '0.18em', marginBottom: '8px' }}>ASSESSMENT</div>
          <div><span style={{ color: 'var(--border)', display: 'inline-block', width: '110px' }}>threat_level</span><span style={{ color: lvlColor[lvl], fontWeight: 700 }}>{lvl}</span></div>
          <div><span style={{ color: 'var(--border)', display: 'inline-block', width: '110px' }}>file_size</span><span style={{ color: 'var(--text)' }}>{result.file_size ? formatBytes(result.file_size) : '—'}</span></div>
          <div><span style={{ color: 'var(--border)', display: 'inline-block', width: '110px' }}>verdict</span><span style={{ color: 'var(--red)', textShadow: '0 0 6px rgba(255,23,68,0.4)' }}>MALICIOUS</span></div>
        </div>

        {/* Bar chart */}
        {result.all_predictions && (
          <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', padding: '14px' }}>
            <BarChart predictions={result.all_predictions} />
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Scanner page ──────────────────────────────────── */
export default function Scanner() {
  const [file, setFile]         = useState(null);
  const [isDragging, setDrag]   = useState(false);
  const [loading, setLoading]   = useState(false);
  const [result, setResult]     = useState(null);
  const [error, setError]       = useState('');
  const inputRef = useRef();

  function handleDrop(e) {
    e.preventDefault(); setDrag(false);
    const f = e.dataTransfer.files[0];
    if (f) { setFile(f); setResult(null); setError(''); }
  }
  function handleChange(e) {
    const f = e.target.files[0];
    if (f) { setFile(f); setResult(null); setError(''); }
  }
  async function handleScan() {
    if (!file) return;
    setError(''); setResult(null); setLoading(true);
    const form = new FormData();
    form.append('file', file);
    try {
      const { data } = await api.post('/api/scan/', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Scan failed. Ensure API gateway and ML engine are running.');
    } finally {
      setLoading(false);
    }
  }

  const contentPad = `calc(${SB_WIDTH} + ${PAD})`;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <Sidebar />

      {/* Page header */}
      <div style={{ paddingLeft: contentPad, paddingRight: PAD, paddingTop: '1.25rem', paddingBottom: '1rem', maxWidth: '1400px', width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
        <div style={{ borderLeft: '2px solid var(--red)', paddingLeft: '1rem' }}>
          <div style={{ color: 'var(--border)', fontSize: '0.6rem', letterSpacing: '0.2em', marginBottom: '2px' }}>
            // THREAT ANALYSIS ENGINE v1.0
          </div>
          <div className="font-display" style={{ color: 'var(--bright)', fontSize: '1.1rem', fontWeight: 700, letterSpacing: '0.12em' }}>
            Binary File Scanner
          </div>
        </div>
      </div>

      {/* Two-column body */}
      <div style={{
        flex: 1,
        display: 'grid',
        gridTemplateColumns: '38% 62%',
        maxWidth: '1400px',
        width: '100%',
        margin: '0 auto',
        paddingLeft: contentPad,
        paddingRight: PAD,
        paddingBottom: PAD,
        boxSizing: 'border-box',
        minHeight: 'calc(100vh - 130px)',
        gap: '1rem',
      }}>

        {/* ── LEFT: upload ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>

          <div style={{ color: 'var(--border)', fontSize: '0.58rem', letterSpacing: '0.18em', paddingBottom: '6px', borderBottom: '1px solid var(--border)' }}>
            01 / SELECT TARGET FILE
          </div>

          {/* Drop zone */}
          <div
            onDragOver={e => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            style={{
              border: `2px dashed ${isDragging ? 'var(--green)' : 'rgba(57,255,20,0.25)'}`,
              background: isDragging ? 'rgba(57,255,20,0.04)' : 'var(--surface)',
              padding: '2.5rem 1rem',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'all 0.15s',
              boxShadow: isDragging ? '0 0 20px rgba(57,255,20,0.15) inset' : 'none',
            }}
          >
            <input ref={inputRef} type="file" accept={ACCEPTED_EXTS.join(',')} style={{ display: 'none' }} onChange={handleChange} />
            {file ? (
              <div>
                <div style={{ color: 'var(--amber)', fontSize: '0.9rem', fontWeight: 700, marginBottom: '4px', wordBreak: 'break-all', textShadow: '0 0 8px rgba(255,160,0,0.4)' }}>
                  ✓ {file.name}
                </div>
                <div style={{ color: 'var(--amber)', fontSize: '0.68rem', opacity: 0.7 }}>
                  {formatBytes(file.size)} · click to change
                </div>
              </div>
            ) : (
              <div>
                <div style={{ color: 'rgba(57,255,20,0.2)', fontSize: '2rem', marginBottom: '12px' }}>▲</div>
                <div style={{ color: 'var(--text)', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.06em', marginBottom: '8px' }}>
                  DROP BINARY FILE
                </div>
                <div style={{ color: 'var(--border)', fontSize: '0.6rem', marginBottom: '4px' }}>
                  or click to select
                </div>
                <div style={{ color: 'var(--border)', fontSize: '0.58rem', letterSpacing: '0.06em' }}>
                  {ACCEPTED_EXTS.join('  ')}
                </div>
              </div>
            )}
          </div>

          {/* File metadata */}
          {file && (
            <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', padding: '10px 13px', fontSize: '0.7rem' }}>
              {[['name', file.name], ['size', formatBytes(file.size)], ['type', file.type || 'application/octet-stream']].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', lineHeight: 1.5 }}>
                  <span style={{ color: 'var(--border)' }}>{k}</span>
                  <span style={{ color: 'var(--amber)', maxWidth: '65%', textAlign: 'right', wordBreak: 'break-all' }}>{v}</span>
                </div>
              ))}
            </div>
          )}

          {/* Error */}
          {error && (
            <div style={{ border: '1px solid rgba(255,23,68,0.4)', background: 'rgba(255,23,68,0.05)', color: 'var(--red)', fontSize: '0.7rem', padding: '10px 13px', lineHeight: 1.6 }}>
              [ERR] {error}
            </div>
          )}

          <div style={{ flex: 1 }} />

          <div style={{ color: 'var(--border)', fontSize: '0.58rem', letterSpacing: '0.18em', paddingBottom: '6px', borderBottom: '1px solid var(--border)' }}>
            02 / INITIATE SCAN
          </div>

          {/* Scan button */}
          <button
            onClick={handleScan}
            disabled={!file || loading}
            style={{
              width: '100%',
              background: 'transparent',
              border: `1px solid ${!file || loading ? 'var(--border)' : 'var(--green)'}`,
              color: !file || loading ? 'var(--border)' : 'var(--green)',
              fontSize: '0.82rem',
              fontWeight: 700,
              padding: '14px',
              cursor: !file || loading ? 'not-allowed' : 'pointer',
              letterSpacing: '0.24em',
              transition: 'background 0.15s, box-shadow 0.15s',
              textShadow: !file || loading ? 'none' : '0 0 8px rgba(57,255,20,0.5)',
              boxShadow: !file || loading ? 'none' : '0 0 12px rgba(57,255,20,0.12)',
            }}
            onMouseEnter={e => {
              if (file && !loading) {
                e.currentTarget.style.background = 'var(--green)';
                e.currentTarget.style.color = '#000';
                e.currentTarget.style.textShadow = 'none';
                e.currentTarget.style.boxShadow = '0 0 24px rgba(57,255,20,0.4)';
              }
            }}
            onMouseLeave={e => {
              if (file && !loading) {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = 'var(--green)';
                e.currentTarget.style.textShadow = '0 0 8px rgba(57,255,20,0.5)';
                e.currentTarget.style.boxShadow = '0 0 12px rgba(57,255,20,0.12)';
              }
            }}
          >
            {loading ? '[ PROCESSING... ]' : '[ INITIATE SCAN ]'}
          </button>
        </div>

        {/* ── RIGHT: results ── */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <ResultsPanel result={result} loading={loading} />
        </div>
      </div>
    </div>
  );
}
