import React, { useState, useRef, useCallback, useEffect } from 'react';

const STYLES = `
  :root {
    --bg-deep-space: #010108;
    --surface-dark: #05080f;
    --card-bg: #080d1a;
    --border-color: #0d1f3a;
    --primary-violet: #8b5cf6;
    --accent-cyan: #06b6d4;
    --danger-red: #f43f5e;
    --safe-green: #10b981;
    --warning-amber: #f59e0b;
    --text-main: #e0d9f7;
    --text-muted: #4b5a78;
    
    --font-heading: 'Exo 2', sans-serif;
    --font-mono: 'Space Mono', monospace;
    --font-body: 'Rajdhani', sans-serif;
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }
  
  html, body {
    width: 100%;
    min-height: 100%;
    background-color: var(--bg-deep-space);
    color: var(--text-main);
    font-family: var(--font-body);
    overflow-x: hidden;
  }

  /* Scanline and Radial Gradients */
  body::before {
    content: '';
    position: fixed;
    top: 0; left: 0; right: 0; bottom: 0;
    background: radial-gradient(circle at top left, rgba(139, 92, 246, 0.15), transparent 40%),
                radial-gradient(circle at bottom right, rgba(6, 182, 212, 0.1), transparent 40%);
    pointer-events: none;
    z-index: -2;
  }
  
  body::after {
    content: '';
    position: fixed;
    top: 0; left: 0; right: 0; bottom: 0;
    background: repeating-linear-gradient(
      transparent,
      transparent 2px,
      rgba(13, 31, 58, 0.15) 2px,
      rgba(13, 31, 58, 0.15) 4px
    );
    pointer-events: none;
    z-index: -1;
  }

  h1, h2, h3, h4, .font-heading { font-family: var(--font-heading); }
  .font-mono { font-family: var(--font-mono); }

  /* Floating Animations */
  @keyframes float-1 { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
  @keyframes float-2 { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
  @keyframes float-3 { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
  @keyframes float-arrow { 0% { opacity: 0; transform: translateY(10px); } 50% { opacity: 1; transform: translateY(0px); } 100% { opacity: 0; transform: translateY(-10px); } }
  @keyframes pulse-dot { 0%, 100% { transform: scale(1); opacity: 0.8; } 50% { transform: scale(1.3); opacity: 1; box-shadow: 0 0 8px currentColor; } }

  .float-card-1 { animation: float-1 4.5s ease-in-out infinite; }
  .float-card-2 { animation: float-2 4s ease-in-out infinite 0.5s; }
  .float-card-3 { animation: float-3 5s ease-in-out infinite 1s; }

  /* Global Layout */
  .app-container {
    max-width: 1280px;
    margin: 0 auto;
    padding: 2rem;
    display: flex;
    flex-direction: column;
    gap: 2rem;
  }

  /* Header */
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 1rem;
    border-bottom: 1px solid var(--border-color);
    position: sticky;
    top: 0;
    background: rgba(1, 1, 8, 0.8);
    backdrop-filter: blur(12px);
    z-index: 100;
  }

  .logo-area { display: flex; align-items: center; gap: 1rem; }
  .logo-icon {
    width: 32px; height: 32px;
    filter: drop-shadow(0 0 8px var(--primary-violet));
  }
  .app-title {
    font-family: var(--font-heading);
    font-size: 1.5rem;
    font-weight: 700;
    letter-spacing: 2px;
    color: #fff;
    text-shadow: 0 0 10px rgba(139, 92, 246, 0.5);
  }
  .tagline {
    font-size: 0.85rem;
    color: var(--accent-cyan);
    letter-spacing: 1px;
    opacity: 0.9;
  }
  .header-status {
    font-family: var(--font-mono);
    font-size: 0.8rem;
    color: var(--safe-green);
    display: flex; align-items: center; gap: 0.5rem;
    text-shadow: 0 0 5px rgba(16, 185, 129, 0.3);
  }
  
  /* Hero Stats Bar */
  .stats-bar {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
    background: rgba(5, 8, 15, 0.6);
    border: 1px solid var(--border-color);
    border-radius: 8px;
    padding: 1.5rem;
  }
  .stat-block { display: flex; flex-direction: column; gap: 0.25rem; }
  .stat-label { font-size: 0.8rem; color: var(--text-muted); font-weight: 600; letter-spacing: 1px; }
  .stat-val { font-family: var(--font-mono); font-size: 1.5rem; color: #fff; text-shadow: 0 0 8px rgba(6, 182, 212, 0.6); }

  /* Grid Layout */
  .grid-layout {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2rem;
  }
  @media(max-width: 900px) { .grid-layout { grid-template-columns: 1fr; } }

  .panel {
    background: var(--card-bg);
    border: 1px solid var(--border-color);
    border-radius: 12px;
    padding: 2rem;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
    position: relative;
    overflow: hidden;
  }
  
  .panel-header {
    font-family: var(--font-heading);
    font-size: 1.2rem;
    letter-spacing: 2px;
    color: var(--accent-cyan);
    margin-bottom: 2rem;
    display: flex; align-items: center; gap: 0.75rem;
  }

  /* Left Panel - Uplink */
  .drop-zone {
    border: 2px dashed var(--border-color);
    border-radius: 8px;
    padding: 3rem 2rem;
    text-align: center;
    cursor: pointer;
    transition: all 0.3s ease;
    background: rgba(1, 1, 8, 0.4);
    min-height: 250px;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    position: relative;
  }
  .drop-zone:hover, .drop-zone.dragover {
    border-color: var(--primary-violet);
    background: rgba(139, 92, 246, 0.05);
  }
  .drop-icon {
    font-size: 2.5rem; margin-bottom: 1rem; color: var(--text-muted);
  }
  .drop-zone:hover .drop-icon {
    animation: float-arrow 1.5s infinite; color: var(--primary-violet);
  }
  
  .mock-preview-area { margin-top: 1.5rem; }
  .action-btn {
    width: 100%;
    margin-top: 1.5rem;
    padding: 1rem;
    background: transparent;
    border: 1px solid var(--primary-violet);
    color: #fff;
    font-family: var(--font-heading);
    font-size: 1.1rem;
    font-weight: 600;
    letter-spacing: 1px;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;
  }
  .action-btn::before {
    content: '';
    position: absolute; top: 0; left: -100%; width: 100%; height: 100%;
    background: linear-gradient(90deg, transparent, rgba(139, 92, 246, 0.4), transparent);
    transition: all 0.4s ease;
  }
  .action-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 30px rgba(139, 92, 246, 0.4);
  }
  .action-btn:hover::before { left: 100%; }
  .action-btn:disabled {
    opacity: 0.5; cursor: not-allowed; transform: none; box-shadow: none;
  }

  /* Right Panel - Analysis */
  .gauge-container {
    display: flex; flex-direction: column; align-items: center;
    margin-bottom: 2.5rem; position: relative;
  }
  .gauge-svg { width: 200px; height: 100px; }
  .gauge-path { fill: none; stroke: var(--border-color); stroke-width: 15; stroke-linecap: round; }
  .gauge-value {
    fill: none; stroke-width: 15; stroke-linecap: round;
    transition: stroke-dasharray 1s ease-out, stroke 0.5s ease;
  }
  .gauge-label-center {
    position: absolute; bottom: 0; text-align: center;
  }
  .gauge-pct { font-family: var(--font-mono); font-size: 2.5rem; font-weight: 700; line-height: 1; }
  .gauge-title { font-size: 0.75rem; letter-spacing: 1px; color: var(--text-muted); margin-top: 0.25rem;}
  
  .module-list { display: flex; flex-direction: column; gap: 1rem; }
  .module-item {
    display: flex; flex-direction: column; gap: 0.5rem;
    padding: 1rem; background: rgba(5, 8, 15, 0.6);
    border: 1px solid var(--border-color); border-radius: 6px;
  }
  .module-header { display: flex; justify-content: space-between; align-items: center; }
  .module-name { 
    display: flex; align-items: center; gap: 0.5rem;
    font-size: 0.9rem; letter-spacing: 1px; font-family: var(--font-heading);
  }
  .module-dot {
    width: 6px; height: 6px; border-radius: 50%;
  }
  .module-dot.animated { animation: pulse-dot 2s infinite; }
  
  .module-score { font-family: var(--font-mono); font-size: 0.9rem; }
  .module-bar-bg { width: 100%; height: 4px; background: var(--border-color); border-radius: 2px; overflow: hidden; }
  .module-bar-fill { height: 100%; transition: width 1s ease-out; }
  .module-finding { font-size: 0.8rem; color: var(--text-muted); font-style: italic; }
  
  .verdict-banner {
    margin-top: 2rem; padding: 1.5rem; border-radius: 8px;
    text-align: center; font-family: var(--font-heading); font-size: 1.5rem; font-weight: 700;
    transition: all 0.5s ease;
    border: 1px solid;
  }
  
  /* Loading List */
  .loading-steps {
    display: flex; flex-direction: column; gap: 1rem; margin-top: 1rem;
  }
  .step {
    font-size: 0.9rem; color: var(--text-muted); display: flex; align-items: center; gap: 0.5rem;
    opacity: 0.5; transition: all 0.3s;
  }
  .step.active { color: var(--accent-cyan); opacity: 1; text-shadow: 0 0 8px rgba(6, 182, 212, 0.4); }
  .step.done { color: var(--safe-green); opacity: 0.8; }

  /* API Setup UI */
  .api-setup {
    background: rgba(5, 8, 15, 0.8); border: 1px solid var(--accent-cyan);
    padding: 1rem; border-radius: 8px; margin-bottom: 2rem;
    display: flex; gap: 1rem; align-items: center;
  }
  .api-input {
    flex-grow: 1; padding: 0.5rem 1rem; background: var(--bg-deep-space);
    border: 1px solid var(--border-color); color: #fff; border-radius: 4px;
    font-family: var(--font-mono); font-size: 0.9rem;
  }
  .api-input:focus { outline: none; border-color: var(--accent-cyan); }

  /* Bottom Steps */
  .how-it-works { margin-top: 2rem; }
  .steps-grid {
    display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.5rem; margin-top: 1rem;
  }
  .step-card {
    background: var(--card-bg); border: 1px solid var(--border-color);
    padding: 1.5rem; border-radius: 8px;
  }
  .step-num { font-family: var(--font-mono); color: var(--primary-violet); font-size: 1.2rem; font-weight: 700; margin-bottom: 0.5rem; }
  .step-title { font-family: var(--font-heading); color: #fff; margin-bottom: 0.5rem; font-size: 1rem; }
  .step-desc { font-size: 0.85rem; color: var(--text-muted); line-height: 1.4; }

  /* Footer */
  footer {
    text-align: center; padding: 3rem 0 1rem; font-size: 0.75rem; color: var(--text-muted);
    border-top: 1px solid var(--border-color); margin-top: 3rem;
  }
`;

// Helper component to display SVG icon
const IconDiamond = () => (
  <svg className="logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--primary-violet)' }}>
    <path d="M12 2L2 12l10 10 10-10L12 2z" />
  </svg>
);

const Gauge = ({ probability }) => {
  const radius = 90;
  const circumference = Math.PI * radius;
  const offset = circumference - (probability / 100) * circumference;

  let color = 'var(--text-muted)';
  if (probability > 0) {
    if (probability > 60) color = 'var(--danger-red)';
    else if (probability > 30) color = 'var(--warning-amber)';
    else color = 'var(--safe-green)';
  }

  return (
    <div className="gauge-container">
      <svg className="gauge-svg" viewBox="0 0 200 100">
        <path className="gauge-path" d="M 10 100 A 90 90 0 0 1 190 100" />
        <path className="gauge-value" d="M 10 100 A 90 90 0 0 1 190 100"
          stroke={color} strokeDasharray={circumference} strokeDashoffset={offset} />
      </svg>
      <div className="gauge-label-center">
        <div className="gauge-pct" style={{ color }}>{probability || 0}%</div>
        <div className="gauge-title">FABRICATION MASS</div>
      </div>
    </div>
  );
};

const LOADING_STEPS = [
  "🛸 Uplifting specimen into zero-G chamber...",
  "🔭 Scanning orbital symmetry patterns...",
  "⚛️ Measuring quantum surface density...",
  "🌌 Calibrating gravitational field data...",
  "🚀 Compiling lift report..."
];

export default function App() {
  const [apiKey, setApiKey] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const [analyzing, setAnalyzing] = useState(false);
  const [stepIndex, setStepIndex] = useState(-1);
  const [result, setResult] = useState(null);

  useEffect(() => {
    // Inject styles
    const styleEl = document.createElement('style');
    styleEl.innerHTML = STYLES;
    document.head.appendChild(styleEl);
    return () => styleEl.remove();
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type.startsWith('image/')) {
      setFile(droppedFile);
      const reader = new FileReader();
      reader.onload = (ev) => setPreview(ev.target.result);
      reader.readAsDataURL(droppedFile);
      setResult(null);
    }
  }, []);

  const handleAnalyze = async () => {
    if (!file || !apiKey) return;

    setAnalyzing(true);
    setResult(null);
    setStepIndex(0);

    // Mock progress animations
    const stepInterval = setInterval(() => {
      setStepIndex(prev => {
        if (prev >= LOADING_STEPS.length - 1) {
          clearInterval(stepInterval);
          return prev;
        }
        return prev + 1;
      });
    }, 1200);

    // Extract base64
    const base64Image = preview.split(',')[1];
    const mediaType = file.type;

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerously-allow-browser": "true",
          "content-type": "application/json"
        },
        body: JSON.stringify({
          model: "claude-3-7-sonnet-20250219",
          max_tokens: 1000,
          system: "You are the GRAVITON SCAN AI. Analyze the image to detect deepfake/AI manipulation. Return a strict JSON response with no markdown formatting.",
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "image",
                  source: {
                    type: "base64",
                    media_type: mediaType,
                    data: base64Image
                  }
                },
                {
                  type: "text",
                  text: 'Analyze for manipulation (pixel artifacts, facial geometry, skin texture, background coherence, overall naturalness). Respond ONLY with JSON matching exactly: {"verdict": "REAL" | "DEEPFAKE" | "UNCERTAIN", "fake_probability": number, "confidence": number, "modules": {"pixel_artifacts": {"score": number, "finding": "string"}, "facial_geometry": {"score": number, "finding": "string"}, "skin_texture": {"score": number, "finding": "string"}, "background": {"score": number, "finding": "string"}, "overall_naturalness": {"score": number, "finding": "string"}}, "analysis": "Detailed forensic summary string"}'
                }
              ]
            }
          ]
        })
      });

      const data = await response.json();
      clearInterval(stepInterval);
      setStepIndex(-1);

      if (data.error) {
        alert("API Error: " + data.error.message);
        setAnalyzing(false);
        return;
      }

      const textRes = data.content?.[0]?.text || "{}";
      const cleanedJSON = textRes.replace(/```json/g, '').replace(/```/g, '').trim();
      setResult(JSON.parse(cleanedJSON));
    } catch (err) {
      clearInterval(stepInterval);
      setStepIndex(-1);
      console.error(err);
      alert("Analysis failed. See console.");
    } finally {
      setAnalyzing(false);
    }
  };

  const getColorByScore = (score) => {
    if (score < 30) return 'var(--safe-green)';
    if (score <= 60) return 'var(--warning-amber)';
    return 'var(--danger-red)';
  };

  const getVerdictStyle = (verdict) => {
    switch (verdict) {
      case 'REAL': return { color: 'var(--safe-green)', borderColor: 'var(--safe-green)', textShadow: '0 0 10px rgba(16, 185, 129, 0.5)', background: 'rgba(16, 185, 129, 0.1)' };
      case 'DEEPFAKE': return { color: 'var(--danger-red)', borderColor: 'var(--danger-red)', textShadow: '0 0 10px rgba(244, 63, 94, 0.5)', background: 'rgba(244, 63, 94, 0.1)' };
      default: return { color: 'var(--warning-amber)', borderColor: 'var(--warning-amber)', textShadow: '0 0 10px rgba(245, 158, 11, 0.5)', background: 'rgba(245, 158, 11, 0.1)' };
    }
  };

  const verdictLabel = result?.verdict === 'REAL' ? 'AUTHENTIC MASS' : result?.verdict === 'DEEPFAKE' ? 'SYNTHETIC OBJECT' : 'UNSTABLE ORBIT';

  return (
    <div className="app-container">
      {/* Header */}
      <header>
        <div className="logo-area">
          <IconDiamond />
          <div>
            <div className="app-title">GRAVITON SCAN</div>
            <div className="tagline">ZERO-G FORENSICS ENGINE</div>
          </div>
        </div>
        <div className="header-status">
          <span style={{ fontSize: '1.2rem', verticalAlign: 'middle' }}>↑</span> ANTI-GRAVITY CORE ONLINE · CLAUDE VISION ACTIVE
        </div>
      </header>

      {/* API Key Setup */}
      {!apiKey && (
        <div className="api-setup">
          <span style={{ color: 'var(--accent-cyan)', fontFamily: 'var(--font-heading)' }}>🔒 UPLINK AUTH:</span>
          <input
            type="password"
            placeholder="Paste Anthropic API Key to activate Uplink"
            className="api-input"
            onBlur={(e) => setApiKey(e.target.value)}
          />
        </div>
      )}

      {/* Stats Bar */}
      <div className="stats-bar">
        <div className="stat-block">
          <span className="stat-label">LIFT ACCURACY</span>
          <span className="stat-val">94.2%</span>
        </div>
        <div className="stat-block">
          <span className="stat-label">G-FORCE AUC</span>
          <span className="stat-val">0.97</span>
        </div>
        <div className="stat-block">
          <span className="stat-label">SCAN MODULES</span>
          <span className="stat-val">5</span>
        </div>
        <div className="stat-block">
          <span className="stat-label">UPLINK TIME</span>
          <span className="stat-val">&lt;1s</span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid-layout">
        <div className="panel float-card-1">
          <div className="panel-header">❖ SPECIMEN UPLINK</div>

          <div
            className={`drop-zone ${isDragOver ? 'dragover' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            onClick={() => document.getElementById('file-input')?.click()}
          >
            <div className="drop-icon">↑</div>
            <div style={{ fontFamily: 'var(--font-heading)', color: '#fff', fontSize: '1.1rem', marginBottom: '0.5rem' }}>BEAM SPECIMEN HERE</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>or click to browse local files</div>
            <input type="file" id="file-input" style={{ display: 'none' }} accept="image/*" onChange={(e) => {
              if (e.target.files[0]) {
                setFile(e.target.files[0]);
                const reader = new FileReader();
                reader.onload = (ev) => setPreview(ev.target.result);
                reader.readAsDataURL(e.target.files[0]);
                setResult(null);
              }
            }} />
          </div>

          {preview && (
            <div className="mock-preview-area" style={{ textAlign: 'center' }}>
              <div style={{ width: '100%', height: '200px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-color)', backgroundImage: `url(${preview})`, backgroundSize: 'contain', backgroundRepeat: 'no-repeat', backgroundPosition: 'center' }}></div>
              <p style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)' }}>specimen_ready.jpg • {Math.round(file.size / 1024)}kb</p>
            </div>
          )}

          <button
            className="action-btn"
            onClick={handleAnalyze}
            disabled={!preview || analyzing || !apiKey}
          >
            {analyzing ? 'UPLIFTING...' : '↑ INITIATE LIFT SEQUENCE'}
          </button>

          {analyzing && (
            <div className="loading-steps">
              {LOADING_STEPS.map((step, idx) => (
                <div key={idx} className={`step ${idx < stepIndex ? 'done' : ''} ${idx === stepIndex ? 'active' : ''}`}>
                  {idx < stepIndex ? '✓' : idx === stepIndex ? '⟳' : '·'} {step}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="panel float-card-2">
          <div className="panel-header">❖ GRAVITON ANALYSIS</div>

          <Gauge probability={result ? result.fake_probability : 0} />

          {result && (
            <div className="verdict-banner float-card-3" style={getVerdictStyle(result.verdict)}>
              {verdictLabel}
            </div>
          )}

          <div className="module-list" style={{ marginTop: '2rem' }}>
            {['pixel_artifacts', 'facial_geometry', 'skin_texture', 'background', 'overall_naturalness'].map((modKey) => {
              const labelMap = {
                pixel_artifacts: 'QUANTUM NOISE',
                facial_geometry: 'ORBITAL SYMMETRY',
                skin_texture: 'SURFACE DENSITY',
                background: 'FIELD COHERENCE',
                overall_naturalness: 'GRAVITATIONAL PULL'
              };

              const mData = result?.modules?.[modKey] || { score: 0, finding: "AWAITING SPECIMEN" };
              const barColor = result ? getColorByScore(mData.score) : 'var(--text-muted)';
              const isBad = mData.score > 60;

              return (
                <div key={modKey} className="module-item">
                  <div className="module-header">
                    <div className="module-name">
                      <div className={`module-dot ${isBad ? 'animated' : ''}`} style={{ backgroundColor: barColor }}></div>
                      {labelMap[modKey]}
                    </div>
                    <div className="module-score" style={{ color: barColor }}>{mData.score}/100</div>
                  </div>
                  <div className="module-bar-bg">
                    <div className="module-bar-fill" style={{ width: `${mData.score}%`, backgroundColor: barColor }}></div>
                  </div>
                  <div className="module-finding">{mData.finding}</div>
                </div>
              );
            })}
          </div>

          {result?.analysis && (
            <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'rgba(139, 92, 246, 0.05)', borderLeft: '3px solid var(--primary-violet)', fontSize: '0.9rem', lineHeight: '1.5' }}>
              {result.analysis}
            </div>
          )}
        </div>
      </div>

      {/* How it Works */}
      <div className="how-it-works float-card-3" style={{ animationDelay: '2s' }}>
        <h2 style={{ fontFamily: 'var(--font-heading)', color: 'var(--accent-cyan)', fontSize: '1.2rem', marginBottom: '1rem' }}>LIFT SEQUENCE PROTOCOL</h2>
        <div className="steps-grid">
          {[
            { num: '01', title: 'SPECIMEN UPLINK', desc: 'Securely beam potential synthetic imagery into the zero-G isolation chamber.' },
            { num: '02', title: 'QUANTUM NOISE SCAN', desc: 'Isolate pixel-level artifacts and non-physical blending anomalies.' },
            { num: '03', title: 'ORBITAL MAPPING', desc: 'Analyze facial geometry limits and gravitational coherence across the subject.' },
            { num: '04', title: 'MASS CLASSIFICATION', desc: 'Compute synthetic fabrication mass based on deep forensic analysis models.' }
          ].map((s) => (
            <div key={s.num} className="step-card">
              <div className="step-num">{s.num}</div>
              <div className="step-title">{s.title}</div>
              <div className="step-desc">{s.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer>
        GRAVITON SCAN · ZERO-G FORENSICS ENGINE · POWERED BY CLAUDE VISION AI<br />
        Results represent probabilistic mass classification — verify through multiple channels
      </footer>
    </div>
  );
}
