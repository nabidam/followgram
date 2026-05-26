import { useState } from 'react';
import type { MonthlyDataPoint } from '@/lib/instagram';

interface ActivityHeatmapProps {
  data: MonthlyDataPoint[];
}

export function ActivityHeatmap({ data }: ActivityHeatmapProps) {
  const [hover, setHover] = useState<number | null>(null);

  const deltas = data.map((d, i) => ({
    ...d,
    nf:  i === 0 ? d.followers : d.followers - data[i - 1].followers,
    nfg: i === 0 ? d.following : d.following - data[i - 1].following,
  }));
  const maxF  = Math.max(...deltas.map(d => d.nf),  1);
  const maxFg = Math.max(...deltas.map(d => d.nfg), 1);

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
        <span style={{ fontSize: 11, color: 'var(--text-faint)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.08em' }}>
          Activity
        </span>
        <div style={{ display: 'flex', gap: 10, marginLeft: 'auto' }}>
          {([['var(--accent-violet)', 'Followers'], ['var(--accent-amber)', 'Following']] as [string, string][]).map(([c, l]) => (
            <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <div style={{ width: 7, height: 7, borderRadius: 2, background: c }} />
              <span style={{ fontSize: 10, color: 'var(--text-faint)' }}>{l}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ overflowX: 'auto', paddingBottom: 4 }}>
        <div style={{ display: 'flex', gap: 3, minWidth: 'max-content' }}>
          {deltas.map((d, i) => (
            <div
              key={i}
              style={{ display: 'flex', flexDirection: 'column', gap: 2 }}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            >
              <div style={{ width: 16, height: 16, borderRadius: 3, background: `oklch(68% 0.22 290 / ${Math.max(0.07, d.nf / maxF * 0.9)})`, outline: hover === i ? '1px solid var(--accent-violet)' : 'none', transition: 'outline .1s' }} />
              <div style={{ width: 16, height: 16, borderRadius: 3, background: `oklch(75% 0.18 85 / ${Math.max(0.07, d.nfg / maxFg * 0.9)})`, outline: hover === i ? '1px solid var(--accent-amber)' : 'none', transition: 'outline .1s' }} />
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 3, minWidth: 'max-content', marginTop: 4 }}>
          {deltas.map((d, i) => (
            <div key={i} style={{ width: 16, textAlign: 'center', fontSize: 8, color: i % 6 === 0 ? 'var(--text-faint)' : 'transparent', fontFamily: 'var(--font-mono)', overflow: 'hidden' }}>
              {d.label.split(' ')[0]}
            </div>
          ))}
        </div>
      </div>
      {hover !== null && (
        <div style={{ marginTop: 6, fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
          <span style={{ color: 'var(--text-faint)' }}>{deltas[hover].label} — </span>
          <span style={{ color: 'var(--accent-violet)' }}>+{deltas[hover].nf} followers</span>
          {' · '}
          <span style={{ color: 'var(--accent-amber)' }}>+{deltas[hover].nfg} following</span>
        </div>
      )}
    </div>
  );
}
