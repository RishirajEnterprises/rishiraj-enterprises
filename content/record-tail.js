
/* only link to projects that are on the website */
RE.record.forEach(g => g.rows.forEach(r => { if (r.id && !RE.projects.some(p => 'project-' + p.id === r.id)) delete r.id; }));
