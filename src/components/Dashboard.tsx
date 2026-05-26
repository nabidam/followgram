import { useState } from 'react';
import type { AnalyticsResult } from '@/lib/instagram';
import { StatCards } from './StatCards';
import { UserTable } from './UserTable';
import { NetworkRing } from './NetworkRing';
import { ActivityHeatmap } from './ActivityHeatmap';
import { InsightCards } from './InsightCards';
import { ThemeToggle } from './ThemeToggle';

interface DashboardProps { result: AnalyticsResult; onReset: () => void; }
type TabKey = 'notFollowingBack' | 'notFollowedBack' | 'mutuals';

const TABS: { key: TabKey; label: string; shortLabel: string; desc: string }[] = [
  { key: 'notFollowingBack', label: 'Not Following Back', shortLabel: 'Not back', desc: "You follow these accounts but they don't follow you back." },
  { key: 'notFollowedBack',  label: "Don't Follow Back",  shortLabel: 'Pending',  desc: "These accounts follow you but you don't follow them back." },
  { key: 'mutuals',          label: 'Mutual Follows',      shortLabel: 'Mutuals',  desc: 'You and these accounts follow each other.' },
];

export function Dashboard({ result, onReset }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('notFollowingBack');
  const tab      = TABS.find(t => t.key === activeTab)!;
  const tableData = result[activeTab];

  return (
    <div style={{ minHeight: '100svh', background: 'var(--bg-base)', animation: 'fg-fade-in 350ms ease both' }}>
      {/* Sticky header */}
      <header style={{ position: 'sticky', top: 0, zIndex: 20, display: 'flex', alignItems: 'center', gap: 12, padding: '0 20px', height: 52, background: 'color-mix(in srgb, var(--bg-base) 88%, transparent)', backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--border)' }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, letterSpacing: '.15em', textTransform: 'lowercase', color: 'var(--accent-violet)', userSelect: 'none' }}>
          followgram
        </span>
        <div style={{ flex: 1 }} />
        <ThemeToggle />
        <button
          onClick={onReset}
          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', background: 'var(--bg-raised)', border: '1px solid var(--border)', borderRadius: 8, cursor: 'pointer', color: 'var(--text-muted)', fontSize: 12, fontFamily: 'var(--font-sans)', transition: 'color .15s, border-color .15s' }}
          onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-primary)'; e.currentTarget.style.borderColor = 'var(--text-faint)'; }}
          onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          Analyze another
        </button>
      </header>

      <main style={{ maxWidth: 1080, margin: '0 auto', padding: '24px 20px 48px', display: 'flex', flexDirection: 'column', gap: 22 }}>

        <StatCards
          totalFollowers={result.totalFollowers}
          totalFollowing={result.totalFollowing}
          mutuals={result.mutuals.length}
          notFollowingBack={result.notFollowingBack.length}
        />

        <InsightCards insights={result.insights} totalFollowing={result.totalFollowing} />

        {/* Composition + Activity panel */}
        <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', background: 'var(--bg-raised)', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden' }}>
          <div style={{ padding: '20px 24px', borderRight: '1px solid var(--border)' }}>
            <p style={{ margin: '0 0 14px', fontSize: 11, fontWeight: 600, color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '.08em' }}>
              Composition
            </p>
            <NetworkRing result={result} />
          </div>
          <div style={{ padding: '20px 24px', overflow: 'hidden' }}>
            <ActivityHeatmap data={result.temporalData} />
          </div>
        </div>

        {/* User section */}
        <div style={{ background: 'var(--bg-raised)', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden' }}>
          {/* Tabs */}
          <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', overflowX: 'auto' }}>
            {TABS.map(t => (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key)}
                style={{ flex: 1, minWidth: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, padding: '13px 16px', background: 'none', border: 'none', borderBottom: `2px solid ${activeTab === t.key ? 'var(--accent-violet)' : 'transparent'}`, cursor: 'pointer', color: activeTab === t.key ? 'var(--text-primary)' : 'var(--text-muted)', fontFamily: 'var(--font-sans)', whiteSpace: 'nowrap', transition: 'border-color .15s, color .15s' }}
                onMouseEnter={e => { if (activeTab !== t.key) e.currentTarget.style.color = 'var(--text-primary)'; }}
                onMouseLeave={e => { if (activeTab !== t.key) e.currentTarget.style.color = 'var(--text-muted)'; }}
              >
                <span style={{ fontSize: 13, fontWeight: 500 }}>{t.label}</span>
                <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', fontWeight: 600, padding: '2px 7px', borderRadius: 20, background: activeTab === t.key ? 'oklch(68% 0.22 290 / 0.15)' : 'var(--bg-surface)', color: activeTab === t.key ? 'var(--accent-violet)' : 'var(--text-faint)', transition: 'background .15s, color .15s' }}>
                  {result[t.key].length.toLocaleString()}
                </span>
              </button>
            ))}
          </div>
          {/* Content */}
          <div style={{ padding: '16px 18px' }}>
            <p style={{ margin: '0 0 14px', fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>{tab.desc}</p>
            <UserTable data={tableData} />
          </div>
        </div>

      </main>
    </div>
  );
}
