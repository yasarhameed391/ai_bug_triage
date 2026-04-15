import { useState } from 'react';
import styles from './App.module.css';

function App() {
  const [bugReport, setBugReport] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const analyzeBug = async () => {
    if (!bugReport.trim()) {
      setError('Please enter a bug report');
      return;
    }

    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bugReport }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to analyze bug report');
      }

      setResults(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getSeverityClass = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'critical': return styles.critical;
      case 'high': return styles.high;
      case 'medium': return styles.medium;
      case 'low': return styles.low;
      default: return '';
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.logo}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
          <span>YasarTriageAI</span>
        </div>
        <p className={styles.tagline}>AI-Powered Bug Triage</p>
      </header>

      <main className={styles.main}>
        <section className={styles.inputSection}>
          <label htmlFor="bugReport" className={styles.label}>
            Bug Report
          </label>
          <textarea
            id="bugReport"
            className={styles.textarea}
            placeholder="Paste your bug report here... Include any error messages, steps you took, and expected behavior."
            value={bugReport}
            onChange={(e) => setBugReport(e.target.value)}
          />
          <div className={styles.charCount}>
            {bugReport.length} characters
          </div>

          <button
            className={styles.analyzeBtn}
            onClick={analyzeBug}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className={styles.spinner}></span>
                Analyzing...
              </>
            ) : (
              <>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                </svg>
                Analyze Bug
              </>
            )}
          </button>

          {error && (
            <div className={styles.error}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8v4M12 16h.01" />
              </svg>
              {error}
            </div>
          )}
        </section>

        {loading && (
          <div className={styles.loading}>
            <div className={styles.loadingSpinner}></div>
            <p>Analyzing bug report with AI...</p>
          </div>
        )}

        {results && !loading && (
          <section className={styles.results}>
            <h2 className={styles.resultsTitle}>Analysis Results</h2>
            
            <div className={styles.resultsGrid}>
              <div className={`${styles.card} ${styles.cardSummary}`}>
                <div className={styles.cardHeader}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                    <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
                  </svg>
                  <h3>Summary</h3>
                </div>
                <p className={styles.cardContent}>{results.summary}</p>
              </div>

              <div className={`${styles.card} ${styles.cardSeverity}`}>
                <div className={styles.cardHeader}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                    <path d="M12 9v4M12 17h.01" />
                  </svg>
                  <h3>Severity</h3>
                </div>
                <span className={`${styles.badge} ${getSeverityClass(results.severity)}`}>
                  {results.severity}
                </span>
              </div>

              <div className={`${styles.card} ${styles.cardPriority}`}>
                <div className={styles.cardHeader}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 4h16v4l-6 6-6-6V4z" />
                    <path d="M10 9h4M10 13h4" />
                  </svg>
                  <h3>Priority</h3>
                </div>
                <span className={`${styles.badge} ${getSeverityClass(results.severity)}`}>
                  {results.priority}
                </span>
              </div>

              <div className={`${styles.card} ${styles.cardSteps}`}>
                <div className={styles.cardHeader}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
                  </svg>
                  <h3>Steps to Reproduce</h3>
                </div>
                <ol className={styles.stepsList}>
                  {results.stepsToReproduce?.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>

              <div className={`${styles.card} ${styles.cardRootCause}`}>
                <div className={styles.cardHeader}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8" />
                    <path d="M21 21l-4.35-4.35" />
                  </svg>
                  <h3>Possible Root Cause</h3>
                </div>
                <p className={styles.cardContent}>{results.rootCause}</p>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className={styles.footer}>
        <p>YasarTriageAI &copy; 2026</p>
      </footer>
    </div>
  );
}

export default App;