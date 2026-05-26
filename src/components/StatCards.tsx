import { useEffect, useState } from 'react';

interface StatCardsProps {
  totalFollowers: number;
  totalFollowing: number;
  mutuals: number;
  notFollowingBack: number;
}

function easeOut(t: number) { return 1 - Math.pow(1 - t, 3); }

function useCounter(target: number, duration: number, delay: number): number {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let raf: number;
    let start: number | null = null;
    const t = setTimeout(() => {
      function tick(now: number) {
        if (start === null) start = now;
        const p = Math.min((now - start) / duration, 1);
        setVal(Math.round(easeOut(p) * target));
        if (p < 1) raf = requestAnimationFrame(tick);
      }
      raf = requestAnimationFrame(tick);
    }, delay);
    return () => { clearTimeout(t); cancelAnimationFrame(raf); };
  }, [target, duration, delay]);
  return val;
}

interface CardProps { label: string; target: number; sub: string; accent?: string; delay: number; }

function StatCard({ label, target, sub, accent, delay }: CardProps) {
  const count = useCounter(target, 900, delay);
  return (
    <div style={{ flex: 1, minWidth: 0, padding: '16px 18px', background: 'var(--bg-raised)', border: '1px solid var(--border)', borderRadius: 14 }}>
      <div style={{ fontSize: 11, color: 'var(--text-faint)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 8 }}>
        {label}
      </div>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'clamp(22px,3vw,30px)', fontWeight: 700, color: accent ?? 'var(--text-primary)', lineHeight: 1 }}>
        {count.toLocaleString()}
      </div>
      <div style={{ fontSize: 11, color: 'var(--text-faint)', marginTop: 5 }}>{sub}</div>
    </div>
  );
}

export function StatCards({ totalFollowers, totalFollowing, mutuals, notFollowingBack }: StatCardsProps) {
  return (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
      <StatCard label="Followers"          target={totalFollowers}  sub="people following you"  delay={0}   />
      <StatCard label="Following"          target={totalFollowing}  sub="accounts you follow"   delay={80}  />
      <StatCard label="Mutuals"            target={mutuals}          sub="follow each other"     accent="var(--accent-violet)" delay={160} />
      <StatCard label="Not Following Back" target={notFollowingBack} sub="you follow, they don't" accent="var(--accent-rose)"   delay={240} />
    </div>
  );
}
