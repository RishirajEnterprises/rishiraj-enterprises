
/* Materials from the dashboard */
{ const e = {}; RE.sampleStones.forEach(s => { const x = e[s.id]; if (x) for (const k in x) if (k !== 'top') s[k] = x[k]; }); RE.sampleStones.sort((a, b) => !!e[b.id]?.top - !!e[a.id]?.top); }
