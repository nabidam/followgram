import { useZipProcessor } from './hooks/useZipProcessor';
import { UploadStep } from './components/UploadStep';
import { Dashboard } from './components/Dashboard';

export default function App() {
  const { processFile, status, result, error, reset } = useZipProcessor();

  if (status === 'processing') {
    return (
      <div style={{ minHeight: '100svh', background: 'var(--bg-base)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 28 }}>
        <div style={{ position: 'relative', width: 64, height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {[0, 180, 360].map(delay => (
            <div key={delay} style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '1px solid var(--accent-violet)', animation: `fg-pulse-out 1.8s ease-out ${delay}ms infinite` }} />
          ))}
          <div style={{ width: 32, height: 32, borderRadius: '50%', border: '2px solid transparent', borderTopColor: 'var(--accent-violet)', animation: 'spin 0.8s linear infinite' }} />
        </div>
        <div style={{ textAlign: 'center' }}>
          <p style={{ margin: 0, fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--text-muted)', letterSpacing: '.05em' }}>Analyzing your network…</p>
          <p style={{ margin: '6px 0 0', fontSize: 11, color: 'var(--text-faint)' }}>Processing follower data in your browser</p>
        </div>
      </div>
    );
  }

  if (status === 'success' && result) {
    return <Dashboard result={result} onReset={reset} />;
  }

  return <UploadStep onFile={processFile} error={error} />;
}
