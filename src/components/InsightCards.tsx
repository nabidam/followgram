import type { Insights } from '@/lib/instagram';

interface InsightCardProps {
  label: string;
  value: string;
  sub: string;
  accent?: string;
  icon: string;
}

function InsightCard({ label, value, sub, accent, icon }: InsightCardProps) {
  return (
    <div style={{ padding: '16px 18px', background: 'var(--bg-raised)', border: '1px solid var(--border)', borderRadius: 14, display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
        <span style={{ fontSize: 16, lineHeight: 1 }}>{icon}</span>
        <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '.08em' }}>{label}</span>
      </div>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'clamp(20px,2.5vw,26px)', fontWeight: 700, color: accent ?? 'var(--text-primary)', lineHeight: 1 }}>
        {value}
      </div>
      <div style={{ fontSize: 11, color: 'var(--text-faint)', lineHeight: 1.4 }}>{sub}</div>
    </div>
  );
}

function formatDate(ts: number) {
  return new Date(ts * 1000).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function InsightCards({ insights, totalFollowing }: { insights: Insights; totalFollowing: number }) {
  const cards: InsightCardProps[] = [
    {
      icon: '🔁',
      label: 'Follow-back rate',
      value: `${insights.followBackRate.toFixed(0)}%`,
      sub: `${Math.round(insights.followBackRate / 100 * totalFollowing).toLocaleString()} of ${totalFollowing.toLocaleString()} people you follow, follow back`,
      accent: 'var(--accent-violet)',
    },
    {
      icon: '⚖️',
      label: 'Symmetry score',
      value: `${insights.symmetryScore.toFixed(0)}%`,
      sub: 'Mutual connections out of all unique connections in your network',
      accent: insights.symmetryScore >= 50 ? 'var(--accent-emerald)' : 'var(--accent-amber)',
    },
    {
      icon: '📡',
      label: 'Network ratio',
      value: `${insights.networkRatio.toFixed(2)}×`,
      sub: insights.networkRatio >= 1
        ? 'More people follow you than you follow — you\'re the draw'
        : 'You follow more than follow you — generous with attention',
      accent: insights.networkRatio >= 1 ? 'var(--accent-emerald)' : 'var(--text-muted)',
    },
    {
      icon: '👻',
      label: 'Ghost chasers',
      value: insights.ghostFollowing.length.toLocaleString(),
      sub: 'Accounts you\'ve followed for 1+ year that still don\'t follow back',
      accent: insights.ghostFollowing.length > 0 ? 'var(--accent-rose)' : 'var(--accent-emerald)',
    },
    {
      icon: '🚀',
      label: 'Recent momentum',
      value: `+${insights.recentFollowers.toLocaleString()}`,
      sub: 'New followers in the last 30 days',
      accent: insights.recentFollowers > 0 ? 'var(--accent-emerald)' : 'var(--text-faint)',
    },
    {
      icon: '🏆',
      label: 'Best growth month',
      value: insights.bestGrowthMonth?.label ?? '—',
      sub: insights.bestGrowthMonth
        ? `+${insights.bestGrowthMonth.count.toLocaleString()} new followers in one month`
        : 'Not enough data',
    },
    {
      icon: '🎖️',
      label: 'OG follower',
      value: insights.oldestFollower ? formatDate(insights.oldestFollower.timestamp) : '—',
      sub: insights.oldestFollower
        ? `@${insights.oldestFollower.username} has been following you the longest`
        : 'No follower data',
      accent: 'var(--accent-amber)',
    },
  ];

  return (
    <div>
      <p style={{ margin: '0 0 12px', fontSize: 11, fontWeight: 600, color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '.08em' }}>
        Insights
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 10 }}>
        {cards.map(c => <InsightCard key={c.label} {...c} />)}
      </div>
    </div>
  );
}
