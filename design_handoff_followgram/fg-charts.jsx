// fg-charts.jsx — NetworkRing, ActivityHeatmap, GrowthChart
const { useState, useEffect, useRef } = React;

function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

// Animated counter
function Counter({ value, duration = 1000, delay = 0 }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let raf, start;
    const timeout = setTimeout(() => {
      function tick(now) {
        if (!start) start = now;
        const p = Math.min((now - start) / duration, 1);
        setDisplay(Math.round(easeOut(p) * value));
        if (p < 1) raf = requestAnimationFrame(tick);
      }
      raf = requestAnimationFrame(tick);
    }, delay);
    return () => { clearTimeout(timeout); cancelAnimationFrame(raf); };
  }, [value, duration, delay]);
  return display.toLocaleString();
}
window.Counter = Counter;

// Donut ring — animated arcs
function NetworkRing({ result }) {
  const { mutuals, notFollowingBack, notFollowedBack, totalFollowers, totalFollowing } = result;
  const [prog, setProg] = useState(0);
  useEffect(() => {
    let raf, start;
    function tick(t) { if (!start) start = t; const p = Math.min((t-start)/900,1); setProg(easeOut(p)); if(p<1) raf=requestAnimationFrame(tick); }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const segs = [
    { v: mutuals.length,          color:'var(--accent-violet)', label:'Mutuals' },
    { v: notFollowingBack.length,  color:'var(--accent-rose)',   label:'Not following back' },
    { v: notFollowedBack.length,   color:'var(--accent-amber)',  label:"Don't follow back" },
  ];
  const total = segs.reduce((a,s) => a + s.v, 0);
  const CX=72, CY=72, R=56, r=38, GAP=0.025;
  let angle = -Math.PI/2;

  const paths = segs.map(seg => {
    const sweep = (seg.v / total) * Math.PI * 2 * prog;
    const start = angle;
    const end   = angle + sweep - (prog > 0.02 ? GAP : 0);
    angle += (seg.v / total) * Math.PI * 2 * prog + GAP;
    function arc(cx,cy,rad,a0,a1) {
      const x0=cx+rad*Math.cos(a0), y0=cy+rad*Math.sin(a0);
      const x1=cx+rad*Math.cos(a1), y1=cy+rad*Math.sin(a1);
      const lg = (a1-a0) > Math.PI ? 1 : 0;
      return { x0,y0,x1,y1,lg };
    }
    const o = arc(CX,CY,R,start,end);
    const i = arc(CX,CY,r,end,start);
    return {
      d: `M${o.x0} ${o.y0} A${R} ${R} 0 ${o.lg} 1 ${o.x1} ${o.y1} L${i.x0} ${i.y0} A${r} ${r} 0 ${o.lg} 0 ${i.x1} ${i.y1}Z`,
      color: seg.color, label: seg.label, v: seg.v,
    };
  });

  return (
    <div style={{ display:'flex', alignItems:'center', gap:20, flexWrap:'wrap' }}>
      <svg width="144" height="144" viewBox="0 0 144 144" style={{ flexShrink:0 }}>
        {paths.map((p,i) => <path key={i} d={p.d} fill={p.color} opacity=".9" />)}
        <text x="72" y="68" textAnchor="middle" style={{ fontFamily:'var(--font-mono)', fontSize:17, fontWeight:700, fill:'var(--text-primary)' }}>{totalFollowers.toLocaleString()}</text>
        <text x="72" y="83" textAnchor="middle" style={{ fontFamily:'var(--font-sans)', fontSize:9.5, fill:'var(--text-muted)' }}>followers</text>
      </svg>
      <div style={{ display:'flex', flexDirection:'column', gap:10, flex:1, minWidth:130 }}>
        {segs.map((s,i) => (
          <div key={i} style={{ display:'flex', alignItems:'center', gap:8 }}>
            <div style={{ width:8, height:8, borderRadius:2, background:s.color, flexShrink:0 }} />
            <span style={{ flex:1, fontSize:12, color:'var(--text-muted)' }}>{s.label}</span>
            <span style={{ fontFamily:'var(--font-mono)', fontSize:12, color:'var(--text-primary)', fontWeight:500 }}>{s.v.toLocaleString()}</span>
          </div>
        ))}
        <div style={{ paddingTop:6, borderTop:'1px solid var(--border)', display:'flex', justifyContent:'space-between' }}>
          <span style={{ fontSize:11, color:'var(--text-faint)' }}>Following</span>
          <span style={{ fontFamily:'var(--font-mono)', fontSize:11, color:'var(--text-muted)' }}>{totalFollowing.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
}
window.NetworkRing = NetworkRing;

// Activity heatmap — GitHub-style monthly grid
function ActivityHeatmap({ data }) {
  const [hover, setHover] = useState(null);
  const deltas = data.map((d,i) => ({
    ...d,
    nf:  i===0 ? d.followers : d.followers - data[i-1].followers,
    nfg: i===0 ? d.following : d.following - data[i-1].following,
  }));
  const maxF  = Math.max(...deltas.map(d => d.nf),  1);
  const maxFg = Math.max(...deltas.map(d => d.nfg), 1);

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:8 }}>
        <span style={{ fontSize:11, color:'var(--text-faint)', fontWeight:600, textTransform:'uppercase', letterSpacing:'.08em' }}>Activity</span>
        <div style={{ display:'flex', gap:10, marginLeft:'auto' }}>
          {[['var(--accent-violet)','Followers'],['var(--accent-amber)','Following']].map(([c,l]) => (
            <div key={l} style={{ display:'flex', alignItems:'center', gap:5 }}>
              <div style={{ width:7, height:7, borderRadius:2, background:c }} />
              <span style={{ fontSize:10, color:'var(--text-faint)' }}>{l}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ overflowX:'auto', paddingBottom:4 }}>
        <div style={{ display:'flex', gap:3, minWidth:'max-content', position:'relative' }}>
          {deltas.map((d,i) => (
            <div key={i} style={{ display:'flex', flexDirection:'column', gap:2 }}
              onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <div title={`${d.label}: +${d.nf} followers`} style={{ width:16, height:16, borderRadius:3, background:`oklch(68% 0.22 290 / ${Math.max(0.07, d.nf/maxF*0.9)})`, outline: hover===i ? '1px solid var(--accent-violet)' : 'none', transition:'outline .1s' }} />
              <div title={`${d.label}: +${d.nfg} following`} style={{ width:16, height:16, borderRadius:3, background:`oklch(75% 0.18 85 / ${Math.max(0.07, d.nfg/maxFg*0.9)})`, outline: hover===i ? '1px solid var(--accent-amber)' : 'none', transition:'outline .1s' }} />
            </div>
          ))}
        </div>
        {/* x-axis labels every ~6 months */}
        <div style={{ display:'flex', gap:3, minWidth:'max-content', marginTop:4 }}>
          {deltas.map((d,i) => (
            <div key={i} style={{ width:16, textAlign:'center', fontSize:8, color: i%6===0 ? 'var(--text-faint)' : 'transparent', fontFamily:'var(--font-mono)', overflow:'hidden' }}>
              {d.label.split(' ')[0]}
            </div>
          ))}
        </div>
      </div>
      {hover !== null && (
        <div style={{ marginTop:6, fontSize:11, color:'var(--text-muted)', fontFamily:'var(--font-mono)' }}>
          <span style={{ color:'var(--text-faint)' }}>{deltas[hover].label} — </span>
          <span style={{ color:'var(--accent-violet)' }}>+{deltas[hover].nf} followers</span>
          {' · '}
          <span style={{ color:'var(--accent-amber)' }}>+{deltas[hover].nfg} following</span>
        </div>
      )}
    </div>
  );
}
window.ActivityHeatmap = ActivityHeatmap;
