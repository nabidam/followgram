// fg-table.jsx — virtualized user table with search + sort
const { useState, useRef, useMemo, useEffect } = React;

const AVATAR_PALETTES = [
  ['oklch(68% 0.22 290)','oklch(20% 0.08 290)'],
  ['oklch(75% 0.18 85)', 'oklch(20% 0.06 85)'],
  ['oklch(70% 0.16 155)','oklch(20% 0.06 155)'],
  ['oklch(65% 0.20 20)', 'oklch(20% 0.07 20)'],
  ['oklch(72% 0.18 220)','oklch(20% 0.06 220)'],
  ['oklch(74% 0.15 125)','oklch(20% 0.06 125)'],
];
function avatarPalette(u) { return AVATAR_PALETTES[u.charCodeAt(0) % AVATAR_PALETTES.length]; }

function formatDate(ts) {
  return new Date(ts * 1000).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' });
}

const ROW_H   = 58;
const LIST_H  = 420;
const OVERSCAN = 6;

function UserTable({ data }) {
  const [query,     setQuery]    = useState('');
  const [sortField, setSortField]= useState('username');
  const [sortDir,   setSortDir]  = useState('asc');
  const [scrollTop, setScrollTop]= useState(0);
  const containerRef = useRef(null);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    const list = q ? data.filter(u => u.username.toLowerCase().includes(q)) : [...data];
    return list.sort((a,b) => {
      const m = sortDir==='asc' ? 1 : -1;
      return sortField==='username'
        ? m * a.username.localeCompare(b.username)
        : m * (a.timestamp - b.timestamp);
    });
  }, [data, query, sortField, sortDir]);

  function toggleSort(field) {
    if (sortField === field) setSortDir(d => d==='asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('asc'); }
  }

  const totalH  = filtered.length * ROW_H;
  const start   = Math.max(0, Math.floor(scrollTop / ROW_H) - OVERSCAN);
  const end     = Math.min(filtered.length, Math.ceil((scrollTop + LIST_H) / ROW_H) + OVERSCAN);
  const visible = filtered.slice(start, end);

  function SortBtn({ field, label }) {
    const active = sortField === field;
    return (
      <button onClick={() => toggleSort(field)} style={{
        display:'flex', alignItems:'center', gap:4,
        padding:'4px 8px', borderRadius:6, border:'none', cursor:'pointer',
        background: active ? 'var(--bg-surface)' : 'transparent',
        color: active ? 'var(--text-primary)' : 'var(--text-muted)',
        fontSize:11, fontWeight:500, fontFamily:'var(--font-sans)',
        transition:'background .15s, color .15s',
      }}>
        {label}
        {active ? (
          <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
            <path d={sortDir==='asc' ? 'M1 6l3.5-3L8 6' : 'M1 3l3.5 3L8 3'} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        ) : (
          <svg width="9" height="9" viewBox="0 0 9 9" fill="none" opacity=".35">
            <path d="M1 3l3.5 3L8 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </button>
    );
  }

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
      {/* toolbar */}
      <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
        <div style={{ position:'relative', flex:'1', minWidth:160 }}>
          <svg style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', pointerEvents:'none' }} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--text-faint)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search username…"
            style={{
              width:'100%', padding:'7px 10px 7px 30px', fontSize:12,
              background:'var(--bg-raised)', border:'1px solid var(--border)',
              borderRadius:8, color:'var(--text-primary)', outline:'none',
              fontFamily:'var(--font-sans)', boxSizing:'border-box',
            }}
          />
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:2 }}>
          <span style={{ fontSize:11, color:'var(--text-faint)', marginRight:2 }}>Sort</span>
          <SortBtn field="username" label="Name" />
          <SortBtn field="timestamp" label="Date" />
        </div>
      </div>

      {/* count */}
      <p style={{ margin:0, fontSize:11, color:'var(--text-faint)', fontFamily:'var(--font-mono)' }}>
        {filtered.length.toLocaleString()} {filtered.length===1 ? 'user' : 'users'}
      </p>

      {/* list */}
      {filtered.length === 0 ? (
        <div style={{ height:LIST_H, display:'flex', alignItems:'center', justifyContent:'center', border:'1px dashed var(--border)', borderRadius:12 }}>
          <p style={{ margin:0, fontSize:13, color:'var(--text-faint)' }}>No users found.</p>
        </div>
      ) : (
        <div
          ref={containerRef}
          onScroll={e => setScrollTop(e.currentTarget.scrollTop)}
          style={{ height:LIST_H, overflowY:'auto', border:'1px solid var(--border)', borderRadius:12, position:'relative' }}
        >
          <div style={{ height:totalH, position:'relative' }}>
            {visible.map((user, idx) => {
              const realIdx = start + idx;
              const [fg, bg] = avatarPalette(user.username);
              const initial  = user.username[0]?.toUpperCase() ?? '?';
              return (
                <a
                  key={user.username + realIdx}
                  href={`https://instagram.com/${user.username}`}
                  target="_blank" rel="noopener noreferrer"
                  style={{
                    position:'absolute', left:0, right:0,
                    top: realIdx * ROW_H, height: ROW_H,
                    display:'flex', alignItems:'center', gap:12,
                    padding:'0 14px',
                    borderBottom: realIdx < filtered.length-1 ? '1px solid var(--border)' : 'none',
                    textDecoration:'none',
                    transition:'background .12s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background='var(--bg-surface)'}
                  onMouseLeave={e => e.currentTarget.style.background='transparent'}
                >
                  {/* avatar */}
                  <div style={{ width:34, height:34, borderRadius:'50%', background:bg, border:`1px solid ${fg}30`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                    <span style={{ fontSize:13, fontWeight:600, color:fg }}>{initial}</span>
                  </div>
                  {/* username */}
                  <span style={{ flex:1, fontSize:13, fontWeight:500, color:'var(--text-primary)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                    @{user.username}
                  </span>
                  {/* date */}
                  <span style={{ fontSize:11, color:'var(--text-faint)', fontFamily:'var(--font-mono)', flexShrink:0 }}>
                    {formatDate(user.timestamp)}
                  </span>
                  {/* external link */}
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--text-faint)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink:0, opacity:.5 }}>
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                    <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                  </svg>
                </a>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

window.UserTable = UserTable;
