import { useEffect, useState } from 'react';
import type { AnalyticsResult } from '@/lib/instagram';

interface NetworkRingProps {
  result: AnalyticsResult;
}

function easeOut(t: number) { return 1 - Math.pow(1 - t, 3); }

function donutPath(cx: number, cy: number, R: number, r: number, a0: number, a1: number): string {
  const cos = Math.cos, sin = Math.sin;
  const x0o = cx + R * cos(a0), y0o = cy + R * sin(a0);
  const x1o = cx + R * cos(a1), y1o = cy + R * sin(a1);
  const x0i = cx + r * cos(a1), y0i = cy + r * sin(a1);
  const x1i = cx + r * cos(a0), y1i = cy + r * sin(a0);
  const lg  = (a1 - a0) > Math.PI ? 1 : 0;
  return `M${x0o} ${y0o} A${R} ${R} 0 ${lg} 1 ${x1o} ${y1o} L${x0i} ${y0i} A${r} ${r} 0 ${lg} 0 ${x1i} ${y1i}Z`;
}

export function NetworkRing({ result }: NetworkRingProps) {
  const { mutuals, notFollowingBack, notFollowedBack, totalFollowers, totalFollowing } = result;
  const [prog, setProg] = useState(0);

  useEffect(() => {
    let raf: number;
    let start: number | null = null;
    function tick(t: number) {
      if (start === null) start = t;
      const p = Math.min((t - start) / 900, 1);
      setProg(easeOut(p));
      if (p < 1) raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const segs = [
    { v: mutuals.length,         color: 'var(--accent-violet)', label: 'Mutuals' },
    { v: notFollowingBack.length, color: 'var(--accent-rose)',   label: 'Not following back' },
    { v: notFollowedBack.length,  color: 'var(--accent-amber)',  label: "Don't follow back" },
  ];
  const total = segs.reduce((a, s) => a + s.v, 0);
  const CX = 72, CY = 72, R = 56, r = 38, GAP = 0.025;
  let angle = -Math.PI / 2;

  const paths = total === 0 ? [] : segs.map(seg => {
    const fraction = seg.v / total;
    const sweep    = fraction * Math.PI * 2 * prog;
    const a0 = angle;
    const a1 = angle + sweep - (prog > 0.02 ? GAP : 0);
    angle += fraction * Math.PI * 2 * prog + GAP;
    return { d: donutPath(CX, CY, R, r, a0, a1), color: seg.color, label: seg.label, v: seg.v };
  });

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
      <svg width="144" height="144" viewBox="0 0 144 144" style={{ flexShrink: 0 }}>
        {total === 0 ? (
          <circle cx={CX} cy={CY} r={(R + r) / 2} fill="none" stroke="var(--border)" strokeWidth={R - r} />
        ) : (
          paths.map((p, i) => <path key={i} d={p.d} fill={p.color} opacity=".9" />)
        )}
        <text x="72" y="68" textAnchor="middle" style={{ fontFamily: 'var(--font-mono)', fontSize: 17, fontWeight: 700, fill: 'var(--text-primary)' }}>
          {totalFollowers.toLocaleString()}
        </text>
        <text x="72" y="83" textAnchor="middle" style={{ fontFamily: 'var(--font-sans)', fontSize: 9.5, fill: 'var(--text-muted)' }}>
          followers
        </text>
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1, minWidth: 130 }}>
        {segs.map((s, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 8, height: 8, borderRadius: 2, background: s.color, flexShrink: 0 }} />
            <span style={{ flex: 1, fontSize: 12, color: 'var(--text-muted)' }}>{s.label}</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-primary)', fontWeight: 500 }}>
              {s.v.toLocaleString()}
            </span>
          </div>
        ))}
        <div style={{ paddingTop: 6, borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>Following</span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>
            {totalFollowing.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
}
