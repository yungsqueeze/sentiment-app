import React, { useState, useRef } from 'react';
import Papa from 'papaparse';
import { Upload, BarChart2, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';
import { analyzeMultiple, getSummaryStats } from './sentiment';
import './App.css';


const SAMPLE_REVIEWS = [
  "This product is absolutely amazing! Best purchase I've ever made.",
  "Terrible quality. Broke after two days. Complete waste of money.",
  "It's okay, nothing special. Does what it's supposed to do.",
  "Incredible customer service! They resolved my issue immediately.",
  "Very disappointing. The description was misleading and the item looks nothing like the photo.",
  "Great value for the price. I'm really happy with this purchase.",
  "Not bad, not great. Pretty average overall experience.",
  "Outstanding quality! I've recommended it to all my friends.",
  "Horrible experience. Never buying from this store again.",
  "Decent product. Shipping was fast and packaging was good.",
];

function StatCard({ value, label, color }) {
  return (
    <div className="stat-card" style={{ '--accent': color }}>
      <div className="stat-number" style={{ color }}>{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

function ConfidenceBar({ confidence, label }) {
  const color = label === 'Positive' ? '#4ade80' : label === 'Negative' ? '#f87171' : '#94a3b8';
  return (
    <div className="conf-bar-wrap">
      <div className="conf-bar-bg">
        <div className="conf-bar-fill" style={{ width: `${confidence}%`, background: color }} />
      </div>
      <span className="conf-pct">{confidence}%</span>
    </div>
  );
}

function ReviewCard({ result, index }) {
  const [expanded, setExpanded] = useState(false);
  const color = result.label === 'Positive' ? '#4ade80' : result.label === 'Negative' ? '#f87171' : '#94a3b8';
  const bg = result.label === 'Positive' ? '#4ade8012' : result.label === 'Negative' ? '#f8717112' : '#94a3b812';

  return (
    <div className="review-card" style={{ borderColor: color + '40', background: bg }}>
      <div className="review-header" onClick={() => setExpanded(!expanded)}>
        <div className="review-meta">
          <span className="review-num">#{index + 1}</span>
          <span className="review-emoji">{result.emoji}</span>
          <span className="review-label" style={{ color }}>{result.label}</span>
        </div>
        <div className="review-right">
          <ConfidenceBar confidence={result.confidence} label={result.label} />
          {expanded ? <ChevronUp size={14} color="#666" /> : <ChevronDown size={14} color="#666" />}
        </div>
      </div>
      {expanded && (
        <div className="review-body">
          <p className="review-text">"{result.text}"</p>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [results, setResults] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [input, setInput] = useState('');
  const [mode, setMode] = useState('text'); // 'text' | 'csv'
  const fileRef = useRef();

  const analyzeText = () => {
    const lines = input.split('\n').filter(l => l.trim());
    if (!lines.length) return;
    setResults(analyzeMultiple(lines));
    setLoaded(true);
  };

  const loadSample = () => {
    setResults(analyzeMultiple(SAMPLE_REVIEWS));
    setLoaded(true);
    setInput(SAMPLE_REVIEWS.join('\n'));
  };

  const handleCSV = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (res) => {
        const col = Object.keys(res.data[0])[0];
        const texts = res.data.map(r => r[col]).filter(Boolean);
        setResults(analyzeMultiple(texts));
        setLoaded(true);
      }
    });
  };

  const reset = () => { setResults([]); setLoaded(false); setInput(''); };

  const stats = loaded ? getSummaryStats(results) : null;
  const posPercent = stats ? Math.round((stats.positive / stats.total) * 100) : 0;
  const negPercent = stats ? Math.round((stats.negative / stats.total) * 100) : 0;
  const neuPercent = stats ? Math.round((stats.neutral / stats.total) * 100) : 0;

  return (
     <div className="app">
      <div className="bg-orbs">
  <div className="orb orb1" />
  <div className="orb orb2" />
  <div className="orb orb3" />
     </div>

      <header className="header">
        <div className="logo-wrap">
          <span className="logo-icon">🧠</span>
          <div>
            <h1 className="logo-text">SentimentIQ</h1>
            <p className="logo-sub">AI-Powered Review Analyzer</p>
          </div>
        </div>
        {loaded && (
          <button className="reset-btn" onClick={reset}>
            <RefreshCw size={14} /> New Analysis
          </button>
        )}
      </header>

      <main className="main">
        {!loaded ? (
          <div className="input-section">
            <div className="mode-tabs">
              <button className={`mode-tab ${mode === 'text' ? 'active' : ''}`} onClick={() => setMode('text')}>
                Paste Reviews
              </button>
              <button className={`mode-tab ${mode === 'csv' ? 'active' : ''}`} onClick={() => setMode('csv')}>
                Upload CSV
              </button>
            </div>

            {mode === 'text' ? (
              <div className="text-mode">
                <textarea
                  className="review-input"
                  placeholder="Paste your reviews here — one per line...&#10;&#10;Example:&#10;This product is amazing!&#10;Terrible quality, very disappointed.&#10;Average experience overall."
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  rows={10}
                />
                <div className="btn-row">
                  <button className="primary-btn" onClick={analyzeText} disabled={!input.trim()}>
                    <BarChart2 size={16} /> Analyze Sentiment
                  </button>
                  <button className="secondary-btn" onClick={loadSample}>
                    Load Sample Reviews
                  </button>
                </div>
              </div>
            ) : (
              <div className="csv-mode">
                <div className="drop-zone" onClick={() => fileRef.current.click()}>
                  <Upload size={32} color="#94a3b8" />
                  <p>Click to upload CSV file</p>
                  <span>First column will be used as reviews</span>
                  <input ref={fileRef} type="file" accept=".csv" onChange={handleCSV} hidden />
                </div>
                <button className="secondary-btn" style={{ marginTop: 16 }} onClick={loadSample}>
                  Or load sample data
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="results-section">
            {/* Summary */}
            <div className="summary-bar">
              <div className="summary-title">
                <BarChart2 size={16} /> Analysis Complete — {stats.total} reviews
              </div>
              <div className="sentiment-bar">
                <div className="bar-segment pos" style={{ width: `${posPercent}%` }} title={`Positive ${posPercent}%`} />
                <div className="bar-segment neu" style={{ width: `${neuPercent}%` }} title={`Neutral ${neuPercent}%`} />
                <div className="bar-segment neg" style={{ width: `${negPercent}%` }} title={`Negative ${negPercent}%`} />
              </div>
              <div className="bar-legend">
                <span className="legend-dot pos-dot" /> Positive {posPercent}%
                <span className="legend-dot neu-dot" /> Neutral {neuPercent}%
                <span className="legend-dot neg-dot" /> Negative {negPercent}%
              </div>
            </div>

            <div className="stats-row">
              <StatCard value={stats.positive} label="Positive" color="#4ade80" />
              <StatCard value={stats.neutral} label="Neutral" color="#94a3b8" />
              <StatCard value={stats.negative} label="Negative" color="#f87171" />
              <StatCard value={`${stats.avgConfidence}%`} label="Avg Confidence" color="#60a5fa" />
            </div>

            <div className="reviews-list">
              <h3 className="list-title">Individual Results</h3>
              {results.map((r, i) => (
                <ReviewCard key={i} result={r} index={i} />
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
