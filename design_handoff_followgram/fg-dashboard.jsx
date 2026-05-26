// fg-dashboard.jsx — full dashboard screen
const { useState } = React;

const TABS = [
  { key:'notFollowingBack', label:'Not Following Back', shortLabel:'Not back',  desc:"You follow these accounts but they don't follow you back." },
  { key:'notFollowedBack',  label:"Don't Follow Back",  shortLabel:'Pending',   desc:"These accounts follow you but you don't follow them back." },
  { key:'mutuals',          label:'Mutual Follows',      shortLabel:'Mutuals',   desc:'You and these accounts follow each other.' },
];

function StatCard({ label, value, sub, accent, delay }) {
  return (
    <div style={{ flex:1, minWidth:0, padding:'16px 18px', background:'var(--bg-raised)', border:'1px solid var(--border)', borderRadius:14 }}>
      <div style={{ fontSize:11, color:'var(--text-faint)', fontWeight:600, textTransform:'uppercase', letterSpacing:'.08em', marginBottom:8 }}>
        {label}
      </div>
      <div style={{ fontFamily:'var(--font-mono)', fontSize:'clamp(22px,3vw,30px)', fontWeight:700, color: accent || 'var(--text-primary)', lineHeight:1 }}>
        <Counter value={value} delay={delay} />
      </div>
      {sub && <div style={{ fontSize:11, color:'var(--text-faint)', marginTop:5 }}>{sub}</div>}
    </div>
  );
}

function Dashboard({ result, onReset }) {
  const [activeTab, setActiveTab] = useState('notFollowingBack');
  const tab = TABS.find(t => t.key === activeTab);
  const tableData = result[activeTab];

  return (
    <div style={{ minHeight:'100svh', background:'var(--bg-base)' }}>
      {/* top bar */}
      <header style={{
        position:'sticky', top:0, zIndex:20,
        display:'flex', alignItems:'center', gap:12,
        padding:'0 20px', height:52,
        background:'oklch(8% 0.012 265 / 0.9)',
        backdropFilter:'blur(12px)',
        borderBottom:'1px solid var(--border)',
      }}>
        <span style={{ fontFamily:'var(--font-mono)', fontSize:12, letterSpacing:'.15em', textTransform:'lowercase', color:'var(--accent-violet)', userSelect:'none' }}>
          followgram
        </span>
        <div style={{ flex:1 }} />
        <button onClick={onReset} style={{
          display:'flex', alignItems:'center', gap:6, padding:'6px 12px',
          background:'var(--bg-raised)', border:'1px solid var(--border)',
          borderRadius:8, cursor:'pointer', color:'var(--text-muted)',
          fontSize:12, fontFamily:'var(--font-sans)',
          transition:'color .15s, border-color .15s',
        }}
          onMouseEnter={e => { e.currentTarget.style.color='var(--text-primary)'; e.currentTarget.style.borderColor='var(--text-faint)'; }}
          onMouseLeave={e => { e.currentTarget.style.color='var(--text-muted)'; e.currentTarget.style.borderColor='var(--border)'; }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
          </svg>
          Analyze another
        </button>
      </header>

      <main style={{ maxWidth:1080, margin:'0 auto', padding:'24px 20px 48px', display:'flex', flexDirection:'column', gap:22 }}>

        {/* stat cards */}
        <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
          <StatCard label="Followers"        value={result.totalFollowers}          sub="people following you"         delay={0} />
          <StatCard label="Following"        value={result.totalFollowing}          sub="accounts you follow"          delay={80} />
          <StatCard label="Mutuals"          value={result.mutuals.length}          sub="follow each other"           accent="var(--accent-violet)" delay={160} />
          <StatCard label="Not Following Back" value={result.notFollowingBack.length} sub="you follow, they don't"     accent="var(--accent-rose)"   delay={240} />
        </div>

        {/* composition + heatmap */}
        <div style={{ display:'grid', gridTemplateColumns:'auto 1fr', gap:0, background:'var(--bg-raised)', border:'1px solid var(--border)', borderRadius:14, overflow:'hidden' }}>

          {/* ring */}
          <div style={{ padding:'20px 24px', borderRight:'1px solid var(--border)' }}>
            <p style={{ margin:'0 0 14px', fontSize:11, fontWeight:600, color:'var(--text-faint)', textTransform:'uppercase', letterSpacing:'.08em' }}>
              Composition
            </p>
            <NetworkRing result={result} />
          </div>

          {/* heatmap */}
          <div style={{ padding:'20px 24px', overflow:'hidden' }}>
            <ActivityHeatmap data={result.temporalData} />
          </div>
        </div>

        {/* user section */}
        <div style={{ background:'var(--bg-raised)', border:'1px solid var(--border)', borderRadius:14, overflow:'hidden' }}>

          {/* tabs */}
          <div style={{ display:'flex', borderBottom:'1px solid var(--border)', overflowX:'auto' }}>
            {TABS.map(t => (
              <button key={t.key} onClick={() => setActiveTab(t.key)} style={{
                flex:1, minWidth:100, display:'flex', alignItems:'center', justifyContent:'center', gap:7,
                padding:'13px 16px', background:'none', border:'none', cursor:'pointer',
                borderBottom: `2px solid ${activeTab===t.key ? 'var(--accent-violet)' : 'transparent'}`,
                transition:'border-color .15s, color .15s',
                color: activeTab===t.key ? 'var(--text-primary)' : 'var(--text-muted)',
                fontFamily:'var(--font-sans)', whiteSpace:'nowrap',
              }}
                onMouseEnter={e => { if(activeTab!==t.key) e.currentTarget.style.color='var(--text-primary)'; }}
                onMouseLeave={e => { if(activeTab!==t.key) e.currentTarget.style.color='var(--text-muted)'; }}
              >
                <span style={{ fontSize:13, fontWeight:500 }}>
                  <span className="tab-full">{t.label}</span>
                  <span className="tab-short">{t.shortLabel}</span>
                </span>
                <span style={{
                  fontSize:11, fontFamily:'var(--font-mono)', fontWeight:600,
                  padding:'2px 7px', borderRadius:20,
                  background: activeTab===t.key ? 'oklch(68% 0.22 290 / 0.15)' : 'var(--bg-surface)',
                  color: activeTab===t.key ? 'var(--accent-violet)' : 'var(--text-faint)',
                  transition:'background .15s, color .15s',
                }}>
                  {result[t.key].length.toLocaleString()}
                </span>
              </button>
            ))}
          </div>

          {/* table */}
          <div style={{ padding:'16px 18px' }}>
            <p style={{ margin:'0 0 14px', fontSize:12, color:'var(--text-muted)', lineHeight:1.5 }}>{tab.desc}</p>
            <UserTable data={tableData} />
          </div>
        </div>

      </main>
    </div>
  );
}

window.Dashboard = Dashboard;
