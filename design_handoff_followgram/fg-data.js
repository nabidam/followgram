// fg-data.js — mock Instagram analytics data for Followgram prototype
(function () {
  let s = 9301;
  function rand() { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }

  const first = ['alex','maya','sam','kai','nova','leo','zoe','max','ivy','finn','luna','ash','blake','drew','eden','remi','sage','river','sky','quinn','morgan','jamie','taylor','avery','charlie','casey','jesse','riley','reese','rowan'];
  const second = ['travels','photo','design','code','art','life','world','mind','soul','dream','style','space','vibes','studio','makes','stories','shots','films','creates','builds','journal','diaries','explores','captures','vision','perspective','frames','lens','craft','notebook'];
  const seps = ['','_','.','']; const sufx = ['','','','','99','23','42','7','_'];

  function username() {
    const a = first[Math.floor(rand()*first.length)];
    const b = second[Math.floor(rand()*second.length)];
    const sep = seps[Math.floor(rand()*seps.length)];
    const sf = sufx[Math.floor(rand()*sufx.length)];
    return `${a}${sep}${b}${sf}`;
  }

  function ts(maxDays = 1095) {
    return Math.floor(Date.now()/1000) - Math.floor(rand()*maxDays)*86400;
  }

  // Build pool of unique usernames
  const pool = []; const used = new Set();
  while (pool.length < 1100) {
    const u = username(); if (!used.has(u)) { used.add(u); pool.push(u); }
  }

  const TOTAL_F  = 847;   // followers
  const MUTUAL   = 423;   // overlap
  const TOTAL_FG = 612;   // following

  const followers = pool.slice(0, TOTAL_F).map(u => ({ username: u, timestamp: ts() }));
  // following = first MUTUAL names + new names after followers
  const following = [
    ...pool.slice(0, MUTUAL).map(u => ({ username: u, timestamp: ts() })),
    ...pool.slice(TOTAL_F, TOTAL_F + (TOTAL_FG - MUTUAL)).map(u => ({ username: u, timestamp: ts() })),
  ];

  const fSet = new Set(followers.map(u => u.username));
  const fgSet = new Set(following.map(u => u.username));

  const mutuals         = followers.filter(u => fgSet.has(u.username));
  const notFollowingBack = following.filter(u => !fSet.has(u.username));
  const notFollowedBack  = followers.filter(u => !fgSet.has(u.username));

  // Temporal (cumulative monthly)
  function mkey(t) { const d=new Date(t*1000); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`; }
  function mlabel(k) { const [y,m]=k.split('-'); return new Date(+y,+m-1,1).toLocaleDateString('en-US',{month:'short',year:'2-digit'}); }

  const fMap=new Map(), fgMap=new Map();
  for (const u of followers) fMap.set(mkey(u.timestamp),(fMap.get(mkey(u.timestamp))||0)+1);
  for (const u of following) fgMap.set(mkey(u.timestamp),(fgMap.get(mkey(u.timestamp))||0)+1);
  const allKeys=[...new Set([...fMap.keys(),...fgMap.keys()])].sort();
  let cf=0,cfg=0;
  const temporalData = allKeys.map(k=>{
    const nf=fMap.get(k)||0, nfg=fgMap.get(k)||0;
    cf+=nf; cfg+=nfg;
    return { label:mlabel(k), sortKey:k, followers:cf, following:cfg, newFollowers:nf, newFollowing:nfg };
  });

  window.MOCK_RESULT = { totalFollowers:TOTAL_F, totalFollowing:TOTAL_FG, mutuals, notFollowingBack, notFollowedBack, temporalData };
})();
