import { useRef, useState } from 'react';
import { AuroraCanvas } from './AuroraCanvas';
import { ThemeToggle } from './ThemeToggle';

interface UploadStepProps {
  onFile: (file: File) => void;
  error: string | null;
}

const STEPS = [
  { n: '01', title: 'Open Instagram',       body: 'Settings & privacy → Your activity → Download your information' },
  { n: '02', title: 'Select data to export', body: "Choose 'Some of your information' and check Followers and following" },
  { n: '03', title: 'Request download',      body: "Choose 'Download to device', select JSON format, then tap Request download" },
  { n: '04', title: 'Upload here',           body: 'Instagram emails a download link (usually minutes). Download the .zip and drop it above.' },
];

export function UploadStep({ onFile, error }: UploadStepProps) {
  const inputRef    = useRef<HTMLInputElement>(null);
  const [dragging,  setDragging]  = useState(false);
  const [openStep,  setOpenStep]  = useState<number | null>(null);

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) onFile(file);
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) onFile(file);
  }

  return (
    <div style={{ position: 'relative', minHeight: '100svh', background: 'transparent', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px 20px' }}>
      <AuroraCanvas />

      {/* Wordmark */}
      <span style={{ position: 'fixed', top: 20, left: 24, zIndex: 10, fontFamily: 'var(--font-mono)', fontSize: 12, letterSpacing: '.15em', textTransform: 'lowercase', color: 'oklch(68% 0.22 290 / 0.85)', userSelect: 'none' }}>
        followgram
      </span>

      {/* Theme toggle */}
      <div style={{ position: 'fixed', top: 10, right: 16, zIndex: 10 }}>
        <ThemeToggle />
      </div>

      {/* Content column */}
      <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 448, display: 'flex', flexDirection: 'column', gap: 26, animation: 'fg-fade-in 350ms ease both' }}>

        {/* Hero */}
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ margin: 0, fontSize: 'clamp(26px,6vw,38px)', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-.025em', lineHeight: 1.15 }}>
            Your Instagram network,{' '}
            <span style={{ color: 'var(--accent-violet)' }}>decoded.</span>
          </h1>
          <p style={{ marginTop: 12, color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.65 }}>
            Upload your Instagram data export and instantly see who's not following you back — 100% private, processed entirely in your browser.
          </p>
        </div>

        {/* Drop zone */}
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          style={{
            position: 'relative', overflow: 'hidden',
            border: `1.5px dashed ${dragging ? 'var(--accent-violet)' : 'var(--border)'}`,
            borderRadius: 18, padding: '42px 28px', textAlign: 'center', cursor: 'pointer',
            background: dragging ? 'oklch(68% 0.22 290 / 0.07)' : 'color-mix(in srgb, var(--bg-raised) 60%, transparent)',
            backdropFilter: 'blur(12px)',
            transition: 'border-color .2s, background .2s',
          }}
        >
          <input ref={inputRef} type="file" accept=".zip" style={{ display: 'none' }} onChange={handleChange} />
          {dragging && (
            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 50%, oklch(68% 0.22 290 / 0.18) 0%, transparent 70%)', pointerEvents: 'none' }} />
          )}
          <div style={{ width: 52, height: 52, margin: '0 auto 16px', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'oklch(68% 0.22 290 / 0.12)', border: '1px solid oklch(68% 0.22 290 / 0.30)', transition: 'transform .2s', transform: dragging ? 'scale(1.08)' : 'scale(1)' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent-violet)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>
          <p style={{ margin: 0, fontWeight: 600, fontSize: 15, color: dragging ? 'var(--accent-violet)' : 'var(--text-primary)', transition: 'color .2s' }}>
            {dragging ? 'Release to analyze' : 'Drop your Instagram export here'}
          </p>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>
            or click to browse — .zip files only
          </p>
        </div>

        {error && (
          <p style={{ margin: 0, textAlign: 'center', fontSize: 13, color: 'var(--accent-rose)' }}>{error}</p>
        )}

        {/* Instructions accordion */}
        <div>
          <p style={{ margin: '0 0 10px', fontSize: 11, fontWeight: 600, color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '.1em' }}>
            How to get your Instagram export
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {STEPS.map((s, i) => (
              <div key={i} style={{ borderRadius: 10, border: '1px solid var(--border)', background: 'color-mix(in srgb, var(--bg-raised) 75%, transparent)', backdropFilter: 'blur(8px)', overflow: 'hidden' }}>
                <button
                  onClick={e => { e.stopPropagation(); setOpenStep(openStep === i ? null : i); }}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '11px 14px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
                >
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--accent-violet)', fontWeight: 600, minWidth: 22 }}>{s.n}</span>
                  <span style={{ flex: 1, fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>{s.title}</span>
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ flexShrink: 0, transform: openStep === i ? 'rotate(180deg)' : 'none', transition: 'transform .18s' }}>
                    <path d="M2 4.5l4 3 4-3" stroke="var(--text-faint)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                {openStep === i && (
                  <div style={{ padding: '0 14px 12px 46px', fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.65 }}>{s.body}</div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Privacy note */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, color: 'var(--text-faint)', fontSize: 11 }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          Your data never leaves your device
        </div>
      </div>
    </div>
  );
}
