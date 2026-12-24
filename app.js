/* Escores em Urologia — interface. Os escores ficam em scores.js. */
{
  const AREAS = window.URO_AREAS, S = window.URO_SCORES;
  const $ = s => document.querySelector(s);
  const esc = x => String(x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = x => String(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const area = id => AREAS.find(a => a.id === id);
  const LV = ['ok', 'mild', 'mod', 'high', 'crit'];

  /* ---------- estado (favoritos e respostas ficam só neste navegador) ---------- */
  const KEY = 'uroEscores.v1';
  let st = { fav: [], vals: {}, q: '' };
  try { const x = JSON.parse(localStorage.getItem(KEY)); if (x) st = Object.assign(st, x); } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ fav: st.fav, vals: st.vals })); } catch (e) { } };
  window.claude?.hot?.snapshot?.(() => st);
  if (window.claude?.hot?.data?.vals) st = Object.assign(st, window.claude.hot.data);

  /* ---------- figuras ---------- */
  const IMG = {
    pirads: () => `<figure><svg viewBox="0 0 340 230" role="img" aria-label="Corte axial da próstata com zonas">
      <text x="170" y="16" class="sv-t" text-anchor="middle">Anterior</text>
      <ellipse cx="170" cy="120" rx="140" ry="92" fill="#f4c7a5" stroke="#8a5a3c" stroke-width="2"/>
      <path d="M58 70 Q170 10 282 70 Q170 50 58 70Z" fill="#cfcfcf" stroke="#777"/>
      <ellipse cx="128" cy="102" rx="48" ry="38" fill="#9cc7f0" stroke="#2c5d8f" stroke-width="1.5"/>
      <ellipse cx="212" cy="102" rx="48" ry="38" fill="#9cc7f0" stroke="#2c5d8f" stroke-width="1.5"/>
      <circle cx="170" cy="112" r="8" fill="#fff" stroke="#333"/>
      <text x="170" y="50" text-anchor="middle" class="sv-s">EFA</text>
      <text x="128" y="106" text-anchor="middle" class="sv-s">ZT</text><text x="212" y="106" text-anchor="middle" class="sv-s">ZT</text>
      <text x="170" y="180" text-anchor="middle" class="sv-s">Zona periférica (ZP)</text>
      <text x="170" y="226" class="sv-t" text-anchor="middle">Posterior (reto)</text></svg>
      <figcaption>ZP: a difusão define a categoria (DCE só sobe 3 → 4). ZT: o T2 define (difusão pode subir 2 → 3 e 3 → 4). EFA: estroma fibromuscular anterior.</figcaption></figure>`,
    popq: () => `<figure><div class="pq" id="pqgrid"></div><svg viewBox="0 0 340 56" role="img" aria-label="Régua em relação ao hímen">
      <line x1="20" y1="28" x2="320" y2="28" stroke="currentColor" stroke-width="2"/>${[-3, -2, -1, 0, 1, 2, 3].map((x, i) => `<line x1="${20 + i * 50}" y1="20" x2="${20 + i * 50}" y2="36" stroke="currentColor" stroke-width="${x === 0 ? 4 : 1.5}"/><text x="${20 + i * 50}" y="52" text-anchor="middle" class="sv-s">${x > 0 ? '+' + x : x}</text>`).join('')}
      <text x="170" y="13" text-anchor="middle" class="sv-s">hímen = 0</text><text x="20" y="13" class="sv-s">acima (−)</text><text x="320" y="13" text-anchor="end" class="sv-s">abaixo (+)</text></svg>
      <figcaption>Grade 3 × 3 do POP-Q, preenchida conforme você digita.</figcaption></figure>`,
    ehs: () => {
      const rods = [[1, 'M20 40 Q50 40 70 95'], [2, 'M20 40 Q60 38 80 75'], [3, 'M20 40 Q60 34 90 46'], [4, 'M20 40 L95 32']];
      return `<figure><div class="ehs">${rods.map(([g, d]) => `<svg viewBox="0 0 110 110" role="img" aria-label="Grau ${g}"><path d="${d}" stroke="#c98b6b" stroke-width="16" fill="none" stroke-linecap="round"/><text x="55" y="106" text-anchor="middle" class="sv-t">${g}</text></svg>`).join('')}</div>
      <figcaption>1 aumenta sem endurecer · 2 endurece, sem penetração · 3 penetra, mas não totalmente duro · 4 totalmente rígido.</figcaption></figure>`;
    },
    kidney: () => `<figure><svg viewBox="0 0 340 250" role="img" aria-label="Rim com linhas polares">
      <path d="M150 15 C70 15 45 90 55 140 C65 210 120 240 160 225 C190 212 190 180 175 160 C160 140 160 110 175 92 C195 70 205 20 150 15Z" fill="#e7a393" stroke="#8b3d2e" stroke-width="2"/>
      <path d="M175 105 L235 100 M175 125 L240 125 M175 145 L235 152" stroke="#c0392b" stroke-width="5"/><path d="M180 135 Q200 160 215 220" stroke="#e8c13a" stroke-width="5" fill="none"/>
      <line x1="30" y1="92" x2="300" y2="92" stroke="currentColor" stroke-dasharray="6 5"/><line x1="30" y1="160" x2="300" y2="160" stroke="currentColor" stroke-dasharray="6 5"/>
      <text x="300" y="86" text-anchor="end" class="sv-s">linha polar superior</text><text x="300" y="176" text-anchor="end" class="sv-s">linha polar inferior</text>
      <text x="245" y="128" class="sv-s">hilo</text><text x="105" y="60" text-anchor="middle" class="sv-s">polo superior</text><text x="110" y="205" text-anchor="middle" class="sv-s">polo inferior</text></svg>
      <figcaption>Linhas polares: planos acima e abaixo dos quais o seio renal (gordura ou vasos) deixa de aparecer. R.E.N.A.L. “L” e PADUA “localização longitudinal” usam essas linhas.</figcaption></figure>`,
    bosniak: () => {
      const C = [['I', '<circle cx="45" cy="45" r="32" fill="var(--cy)" stroke="currentColor" stroke-width="1.5"/>'],
      ['II', '<circle cx="45" cy="45" r="32" fill="var(--cy)" stroke="currentColor" stroke-width="1.5"/><path d="M20 30 Q45 50 72 35" stroke="currentColor" stroke-width="1.5" fill="none"/>'],
      ['IIF', '<circle cx="45" cy="45" r="32" fill="var(--cy)" stroke="currentColor" stroke-width="3"/><path d="M18 35 Q45 50 74 32 M16 52 Q45 60 74 55 M30 18 Q40 45 32 75 M55 15 Q62 45 58 76" stroke="currentColor" stroke-width="1.6" fill="none"/>'],
      ['III', '<circle cx="45" cy="45" r="32" fill="var(--cy)" stroke="currentColor" stroke-width="6"/><path d="M15 45 Q30 38 45 48 Q60 56 76 44" stroke="currentColor" stroke-width="5" fill="none"/>'],
      ['IV', '<circle cx="45" cy="45" r="32" fill="var(--cy)" stroke="currentColor" stroke-width="2"/><path d="M50 16 Q75 22 72 45 Q60 50 52 40 Q44 28 50 16Z" fill="#c0392b"/>']];
      return `<figure><div class="bos">${C.map(([k, s]) => `<svg viewBox="0 0 90 108" role="img" aria-label="Bosniak ${k}">${s}<text x="45" y="102" text-anchor="middle" class="sv-t">${k}</text></svg>`).join('')}</div>
      <figcaption>I parede fina · II poucos septos finos · IIF parede/septos minimamente espessos ou ≥ 4 septos · III parede ou septo espesso/irregular · IV nódulo com realce.</figcaption></figure>`;
    },
    sct: () => {
      const man = '<g fill="currentColor"><circle cx="22" cy="12" r="7"/><path d="M15 22h14l2 22h-5l-1 22h-5l-1-22h-3l-1 22h-5l-1-22h-5z"/></g><text x="34" y="12" class="sv-s">×4</text>';
      const drops = x => [0, 1, 2].map(i => `<path transform="translate(${x + i * 10} ${36 + (i % 2) * 8})" d="M0 0 Q4 6 4 9 A4 4 0 0 1 -4 9 Q-4 6 0 0Z" fill="#2c7fb8"/>`).join('');
      const jet = x => [0, 1, 2].map(i => `<path d="M${x} ${34 + i * 7} q5 -4 10 0 t10 0 t10 0" stroke="#2c7fb8" stroke-width="3" fill="none"/>`).join('');
      const arrow = x => `<path d="M${x} 42h18" stroke="currentColor" stroke-width="3"/><path d="M${x + 18} 36l7 6-7 6z" fill="currentColor"/>`;
      const clock = x => `<circle cx="${x}" cy="22" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M${x} 18v4h3" stroke="currentColor" stroke-width="2" fill="none"/>`;
      const R = [['0', ''], ['1', arrow(50) + clock(84) + drops(82)], ['2', arrow(50) + drops(82)], ['3', arrow(50) + drops(82) + arrow(112) + clock(150) + jet(145)], ['4', arrow(50) + jet(80) + arrow(118) + jet(148)]];
      const T = ['Sem perda ao exame (só na história)', 'Gotas tardias', 'Gotas precoces, sem jato', 'Gotas e depois jato tardio', 'Jato precoce e persistente'];
      const C = ['Sling', 'Sling', 'Sling', 'Esfíncter', 'Esfíncter'];
      return `<figure><div class="sct">${R.map(([g, s], i) => `<div class="sr"><b>${g}</b><svg viewBox="0 0 190 72" role="img" aria-label="Grau ${g}: ${T[i]}"><g transform="translate(4 2)">${man}</g>${s}</svg><span>${T[i]}</span><em class="${i < 3 ? 'sl' : 'au'}">${C[i]}</em></div>`).join('')}</div>
      <figcaption>Paciente em pé tosse 4 vezes; o relógio indica perda tardia. Graus 0–2: sling; 3–4: esfíncter urinário artificial. Figura redesenhada a partir de Morey et al.</figcaption></figure>`;
    },
    sresc: () => {
      const P = [[1, 160, 125], [2, 120, 70], [3, 120, 185], [4, 85, 40], [5, 120, 32], [6, 62, 105], [7, 70, 140], [8, 85, 215], [9, 125, 222]];
      return `<figure><svg viewBox="0 0 300 260" role="img" aria-label="Sítios do S-ReSC">
      <path d="M140 10 C60 10 30 90 40 140 C50 220 110 250 150 235 C185 222 185 185 170 165 C155 145 155 110 170 92 C190 70 200 15 140 10Z" fill="#e7a393" stroke="#8b3d2e" stroke-width="2"/>
      <path d="M190 125 L160 125 L120 70 L95 40 M120 70 L120 32 M160 125 L66 105 M160 125 L70 140 M160 125 L120 185 L88 215 M120 185 L125 222" stroke="#f6e1c9" stroke-width="10" fill="none" stroke-linecap="round"/>
      ${P.map(([n, x, y]) => `<circle cx="${x}" cy="${y}" r="12" fill="#1d3a5f"/><text x="${x}" y="${y + 5}" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">${n}</text>`).join('')}
      <text x="205" y="60" class="sv-s">1 pelve</text><text x="205" y="80" class="sv-s">2–3 cálices maiores</text><text x="205" y="100" class="sv-s">4–9 cálices menores</text><text x="205" y="118" class="sv-s">(ant./post.)</text></svg>
      <figcaption>Pares 4/5, 6/7 e 8/9 são os cálices menores anteriores e posteriores de cada grupo (superior, médio, inferior).</figcaption></figure>`;
    }
  };
  const LIVE = {
    popq(v) {
      const g = $('#pqgrid'); if (!g) return;
      const c = (k, l) => `<div><b>${has(v[k]) ? esc((+v[k] > 0 ? '+' : '') + v[k]) : '·'}</b><span>${l}</span></div>`;
      g.innerHTML = c('Aa', 'parede anterior') + c('Ba', 'parede anterior') + c('C', 'colo/cúpula') + c('gh', 'hiato genital') + c('pb', 'corpo perineal') + c('tvl', 'comp. vaginal total') + c('Ap', 'parede posterior') + c('Bp', 'parede posterior') + c('D', 'fórnice posterior');
    }
  };
  const has = x => x !== undefined && x !== null && x !== '';

  /* ---------- home ---------- */
  const card = s => `<a class="sc" href="#${s.id}"><span class="nm">${esc(s.name)}</span><span class="ds">${esc(s.short)}</span>${st.fav.includes(s.id) ? '<span class="fv" aria-label="favorito">★</span>' : ''}</a>`;
  function home() {
    const q = norm(st.q.trim());
    const hit = s => !q || q.split(/\s+/).every(w => norm(s.name + ' ' + s.short + ' ' + s.tags + ' ' + area(s.area).name + ' ' + (s.sub || '')).includes(w));
    let h = '';
    const fav = S.filter(s => st.fav.includes(s.id) && hit(s));
    if (fav.length) h += `<section class="ar"><h2 class="bd fvb">FAVORITOS</h2><div class="grid">${fav.map(card).join('')}</div></section>`;
    let n = 0;
    for (const a of AREAS) {
      const list = S.filter(s => s.area === a.id && hit(s)); if (!list.length) continue; n += list.length;
      let body;
      if (a.subs) body = a.subs.map(sb => { const l = list.filter(s => s.sub === sb); return l.length ? `<h3 class="sub" style="--c:${a.color}">${esc(sb.toUpperCase())}</h3><div class="grid">${l.map(card).join('')}</div>` : ''; }).join('');
      else body = `<div class="grid">${list.map(card).join('')}</div>`;
      h += `<section class="ar" id="area-${a.id}"><h2 class="bd" style="background:${a.color}">${esc(a.name.toUpperCase())}</h2>${body}</section>`;
    }
    const ah = q ? AT.filter(x => q.split(/\s+/).every(w => norm(x.name + ' ' + x.area + ' ' + (x.tipo === 'us' ? 'ultrassom ultrassonografia usg' : 'cistoscopia') + ' ' + x.rec + ' ' + x.laudo.join(' ')).includes(w))) : [];
    if (ah.length) h += `<section class="ar"><h2 class="bd" style="background:#d7f0ff">ATLAS</h2><div class="grid">${ah.map(acard).join('')}</div></section>`;
    if (!n && !ah.length) h += `<p class="empty">Nada encontrado para “${esc(st.q)}”. Peça para incluir.</p>`;
    $('#list').innerHTML = h;
    $('#count').textContent = q ? n + ' de ' + S.length + ' escores' : S.length + ' escores e classificações';
  }

  /* ---------- tela do escore ---------- */
  let cur = null;
  function fieldHTML(s, f) {
    const v = st.vals[s.id] || {}, id = 'f-' + s.id + '-' + f.id;
    if (f.t === 'h') return `<h4 class="fh">${esc(f.label)}</h4>`;
    if (f.t === 'n') return `<label class="fn" data-f="${f.id}"><span>${esc(f.label)}</span><span class="in"><input id="${id}" type="number" inputmode="decimal" step="any" value="${has(v[f.id]) ? esc(v[f.id]) : ''}">${f.unit ? `<em>${esc(f.unit)}</em>` : ''}</span></label>`;
    if (f.t === 'c') return `<label class="fc" data-f="${f.id}"><input id="${id}" type="checkbox" ${v[f.id] ? 'checked' : ''}><span>${esc(f.label)}</span></label>`;
    const short = f.opts.every(o => String(o[0]).length <= 4);
    return `<fieldset class="fq" data-f="${f.id}"><legend>${esc(f.label)}</legend>${f.hint ? `<p class="hint">${esc(f.hint)}</p>` : ''}<div class="ch${short ? ' sh' : ''}" role="radiogroup">${f.opts.map((o, i) => `<button type="button" id="${id}-${i}" data-i="${i}" role="radio" aria-checked="${has(v[f.id]) && v[f.id] === o[1]}">${esc(o[0])}${typeof o[1] === 'number' && !short && s.showPts !== false && f.opts.length > 1 ? `<i>${o[1]}</i>` : ''}</button>`).join('')}</div></fieldset>`;
  }
  function open(s) {
    cur = s; const a = area(s.area);
    document.title = s.name + ' · Escores em Urologia';
    const bands = s.bands ? `<table class="bt"><thead><tr><th>Faixa</th><th>Interpretação</th></tr></thead><tbody>${s.bands.map(b => `<tr data-l="${esc(b[2])}"><td><span class="dot l${b[3]}"></span>${esc(b[4] !== undefined ? b[4] : b[0] === b[1] ? fmtN(b[0]) : fmtN(b[0]) + '–' + fmtN(b[1]))}</td><td>${esc(b[2])}</td></tr>`).join('')}</tbody></table>` : '';
    $('#view').innerHTML = `
      <h2 class="bd" style="background:${a.color}">${esc(a.name.toUpperCase())}${s.sub ? ' · ' + esc(s.sub.toUpperCase()) : ''}</h2>
      <div class="vw">
        <div class="top"><a href="#" class="bk" id="back">← Todos os escores</a><button type="button" class="star" id="star" aria-pressed="${st.fav.includes(s.id)}">${st.fav.includes(s.id) ? '★ Favorito' : '☆ Favoritar'}</button></div>
        <h1>${esc(s.name)}</h1><p class="lead">${esc(s.short)}</p>
        ${s.guide ? `<details class="gd" open><summary>Como e quando usar</summary><dl>${s.guide.map(g => `<div><dt>${esc(g[0])}</dt><dd>${esc(g[1])}</dd></div>`).join('')}</dl></details>` : ''}
        <div class="cols">
          <div class="fm">${s.img ? IMG[s.img]() : ''}${s.intro ? `<p class="intro">${esc(s.intro)}</p>` : ''}
            <form id="form" onsubmit="return false">${s.fields.map(f => fieldHTML(s, f)).join('')}</form>
            ${s.fields.length ? '<button type="button" class="ghost" id="reset">Limpar respostas</button>' : ''}</div>
          <aside class="rs">
            ${s.link ? '' : '<div class="res" id="res" aria-live="polite"></div>'}
            ${bands}
            ${s.note ? `<div class="box"><b>Atenção</b><p>${esc(s.note)}</p></div>` : ''}
            <a class="sb" href="${DOC}" target="_blank" rel="noopener">Abrir ${a.id === 'periop' ? 'o Segundo Cérebro' : 'a área ' + esc((s.sub ? a.name + ' · ' + s.sub : a.name)) + ' no Segundo Cérebro'} ↗</a>
            <div class="src"><b>Fontes</b><ul>${s.src.map(r => `<li>${r[1] ? `<a href="${esc(r[1])}" target="_blank" rel="noopener">${esc(r[0])}</a>` : esc(r[0])}</li>`).join('')}</ul></div>
          </aside>
        </div>
      </div>
      ${s.link ? '' : '<div class="mini" id="mini"></div>'}`;
    $('#home').hidden = true; $('#view').hidden = false; scrollTo(0, 0);
    s.fields.forEach(f => vis(s, f));
    compute();
  }
  const fmtN = x => (+x).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
  function vis(s, f) {
    if (!f.show) return; const el = document.querySelector(`[data-f="${f.id}"]`); if (el) el.hidden = !f.show(st.vals[s.id] || {});
  }
  function compute() {
    const s = cur, v = st.vals[s.id] || {};
    if (s.live) LIVE[s.live](v);
    if (s.link) return;
    let r; try { r = s.calc.call(s, v); } catch (e) { r = { inc: true, msg: 'Verifique os valores' }; }
    const res = $('#res'), mini = $('#mini');
    if (!r || r.inc) {
      res.className = 'res'; res.innerHTML = `<div class="sc0">—</div><p class="lb">${esc(r ? r.msg : '')}</p>`;
      mini.className = 'mini'; mini.innerHTML = `<span>${esc(r ? r.msg : '')}</span>`;
      document.querySelectorAll('.bt tr').forEach(t => t.classList.remove('on')); return;
    }
    const l = r.lvl === -1 ? 'neu' : LV[r.lvl ?? 0];
    res.className = 'res ' + l;
    res.innerHTML = `<div class="sc0"><span class="big">${esc(r.score)}</span>${r.of ? `<span class="of">/ ${esc(r.of)}</span>` : ''}${r.unit ? `<span class="of">${esc(r.unit)}</span>` : ''}</div><p class="lb">${esc(r.label)}</p>
      ${r.rows ? `<dl>${r.rows.map(x => `<div><dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl>` : ''}
      <button type="button" class="cp" id="copy">Copiar resultado</button>`;
    mini.className = 'mini ' + l; mini.innerHTML = `<b>${esc(r.score)}${r.of ? ' / ' + esc(r.of) : ''}</b><span>${esc(r.label)}</span><button type="button" id="seeres">ver</button>`;
    const num = typeof r.score === 'number' ? r.score : null;
    document.querySelectorAll('.bt tbody tr').forEach((t, i) => { const b = s.bands[i]; if (r.nob) return t.classList.remove('on'); t.classList.toggle('on', num !== null ? num >= b[0] && num <= b[1] : (t.dataset.l === r.label || t.dataset.l.includes(r.label))); });
    const cp = $('#copy'); if (cp) cp.onclick = () => copyBtn(cp, resultText(s, r), 'Copiar resultado');
  }
  function resultText(s, r) {
    const d = new Date().toLocaleDateString('pt-BR'), sc = String(r.score) + (r.of ? '/' + r.of : '') + (r.unit ? ' ' + r.unit : '');
    const out = [s.name + ' (' + d + ')', '• Resultado: ' + sc + ' – ' + r.label + '.'];
    if (r.copy) out.push('• ' + r.copy.trim());
    return out.join('\n');
  }
  function setVal(fid, val) {
    const s = cur; const v = st.vals[s.id] = st.vals[s.id] || {};
    if (val === '' || val === false || val === null) delete v[fid]; else v[fid] = val;
    s.fields.forEach(f => vis(s, f)); save(); compute();
  }

  /* ---------- eventos ---------- */
  document.addEventListener('click', e => {
    const b = e.target.closest('.fq button'); if (b && cur) {
      const fid = b.closest('.fq').dataset.f, f = cur.fields.find(x => x.id === fid), val = f.opts[+b.dataset.i][1];
      const v = st.vals[cur.id] || {}; const off = v[fid] === val;
      b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', 'false'));
      if (!off) b.setAttribute('aria-checked', 'true');
      setVal(fid, off ? '' : val); return;
    }
    if (e.target.id === 'star' && cur) {
      const i = st.fav.indexOf(cur.id); i >= 0 ? st.fav.splice(i, 1) : st.fav.push(cur.id); save();
      const on = st.fav.includes(cur.id); e.target.setAttribute('aria-pressed', on); e.target.textContent = on ? '★ Favorito' : '☆ Favoritar'; return;
    }
    if (e.target.id === 'seeres') { $('#res')?.scrollIntoView(); return; }
    if (e.target.id === 'reset' && cur) { delete st.vals[cur.id]; save(); open(cur); return; }
    if (e.target.id === 'back') { e.preventDefault(); location.hash = ''; route(); }
  });
  document.addEventListener('input', e => {
    if (!cur || !e.target.closest('#form')) return;
    const lab = e.target.closest('[data-f]'); if (!lab) return;
    setVal(lab.dataset.f, e.target.type === 'checkbox' ? e.target.checked : (e.target.value === '' ? '' : e.target.value));
  });
  $('#q').addEventListener('input', e => { st.q = e.target.value; home(); });
  $('#q').addEventListener('keydown', e => { if (e.key === 'Enter') { const a = document.querySelector('#list .sc'); if (a) location.hash = a.getAttribute('href'); } });

  /* ---------- atlas ---------- */
  const AT = window.URO_ATLAS || [];
  const DOC = 'https://claude.ai/artifact/DkYiC9dJa8DfHwSMgoKDu1';
  const TIPOS = [['cisto', 'CISTOSCOPIA', '#e4deff'], ['us', 'ULTRASSONOGRAFIA', '#cce3fd']];
  const VID = 'https://youtube.com/playlist?list=PLI-D9J9rHqXnANVkkZv5rgWtPm-brSxqq';
  const VID_HTML = `<p class="vid">Para ver em vídeo: <a href="${VID}" target="_blank" rel="noopener">Atlas de fibroscopie, Urologie Lyon Sud (YouTube) ↗</a></p>`;
  const credit = f => f.schon ? `Foto nº ${esc(f.schon)} do <i>Digital Atlas of Cystoscopy</i>, Dr. Jan Schönebeck (Astra Tech, 2007). Uso livre com citação do autor.` : `Caso cortesia de ${esc(f.autor)}, <a href="https://radiopaedia.org/" target="_blank" rel="noopener">Radiopaedia.org</a>, <a href="${esc(f.caso)}" target="_blank" rel="noopener">rID ${esc(f.rid)}</a>. Licença <a href="https://creativecommons.org/licenses/by-nc-sa/3.0/" target="_blank" rel="noopener">CC BY-NC-SA 3.0</a>.`;
  const acard = x => `<a class="sc ac" href="#atlas-${x.id}"><span class="th">${x.foto ? `<img src="${esc(x.foto.src)}" alt="" loading="lazy">` : x.svg}</span><span><span class="nm">${esc(x.name)}</span><span class="ds">${esc((x.tipo === 'us' ? 'Ultrassom · ' : 'Cistoscopia · ') + x.area)}</span></span></a>`;
  function atlasList() {
    cur = null; document.title = 'Atlas · Escores em Urologia';
    $('#view').innerHTML = `<div class="vw" style="padding-bottom:12px"><div class="top"><a href="#" class="bk" id="back">← Escores</a></div>
      <h1>Atlas de cistoscopia e ultrassom</h1><p class="lead">Piloto com ${AT.length} achados. Cada um traz esquema, como reconhecer, diferenciais, conduta e frase pronta para o laudo. Os achados têm foto real com crédito: ultrassom do Radiopaedia e cistoscopia do <i>Digital Atlas of Cystoscopy</i> do Dr. Jan Schönebeck. O resíduo pós-miccional tem só esquema.</p>
      <div class="acts"><a class="ab" href="#laudo">Montar laudo</a><a class="ab" href="#estudo">Modo estudo</a></div></div>
      ${TIPOS.map(([t, nm, c]) => `<section class="ar"><h2 class="bd" style="background:${c}">${nm}</h2>${t === 'cisto' ? VID_HTML : ''}<div class="grid">${AT.filter(x => x.tipo === t).map(acard).join('')}</div></section>`).join('')}`;
    $('#home').hidden = true; $('#view').hidden = false; scrollTo(0, 0);
  }
  /* ---------- laudo com campos ---------- */
  const fld = (line, k) => esc(line).replace(/\[([^\]]*)\]/g, (m, c) => {
    const o = c.split('/').map(x => x.trim()).filter(Boolean);
    if (o.length > 1) return `<select class="lf" data-k="${k}"><option value="">${esc(o.join(' / '))}</option>${o.map(x => `<option>${x}</option>`).join('')}</select>`;
    const blank = !c.trim() || c.trim() === 'x' || c.includes('×');
    return `<input class="lf" data-k="${k}" ${blank ? 'placeholder="…" inputmode="decimal"' : `value="${c}"`} size="${Math.max(3, Math.min(18, c.length + 1))}" aria-label="campo do laudo">`;
  });
  const liHTML = (lines, k) => lines.map((l, i) => `<li><label class="ck"><input type="checkbox" class="inc" checked aria-label="incluir este tópico"></label><span>${fld(l, k + '-' + i)}</span></li>`).join('');
  const liText = root => [...root.querySelectorAll('li')].filter(li => li.querySelector('.inc')?.checked !== false).map(li => {
    const sp = li.querySelector('span').cloneNode(true);
    sp.querySelectorAll('.lf').forEach((el, j) => { const src = li.querySelectorAll('.lf')[j]; el.replaceWith(document.createTextNode(src.value.trim() || '[  ]')); });
    return '• ' + sp.textContent.replace(/\s+/g, ' ').trim();
  });
  const copyBtn = (btn, text, lab) => navigator.clipboard?.writeText(text).then(() => { btn.textContent = 'Copiado ✓'; setTimeout(() => btn.textContent = lab, 1500); }).catch(() => { btn.textContent = 'Cópia bloqueada: selecione o texto'; });

  /* ---------- laudo montável ---------- */
  const LM = { tipo: 'cisto', sel: [] };
  function builder(pre) {
    cur = null; document.title = 'Montar laudo · Atlas';
    if (pre) { const x = AT.find(a => a.id === pre); if (x) { LM.tipo = x.tipo; if (!LM.sel.includes(pre)) LM.sel.push(pre); } }
    const list = AT.filter(x => x.tipo === LM.tipo);
    LM.sel = LM.sel.filter(id => list.some(x => x.id === id));
    $('#view').innerHTML = `<h2 class="bd" style="background:#d7f0ff">MONTAR LAUDO</h2><div class="vw"><div class="top"><a href="#atlas" class="bk">← Atlas</a></div>
      <h1>Montar laudo</h1><p class="lead">Marque os achados, ajuste os campos e desmarque os tópicos que não se aplicam. O texto é copiado em tópicos, pronto para o prontuário.</p>
      <div class="seg" role="group" aria-label="Exame">${TIPOS.map(([t, nm]) => `<button type="button" class="sg${LM.tipo === t ? ' on' : ''}" data-tipo="${t}" aria-pressed="${LM.tipo === t}">${nm === 'CISTOSCOPIA' ? 'Cistoscopia' : 'Ultrassom'}</button>`).join('')}</div>
      <div class="cols"><div class="fm"><fieldset class="pick"><legend>Achados</legend>${list.map(x => `<label class="pk"><input type="checkbox" data-id="${x.id}" ${LM.sel.includes(x.id) ? 'checked' : ''}> ${esc(x.name)}</label>`).join('')}</fieldset></div>
      <aside class="rs"><div class="lau" id="lm">${LM.sel.length ? LM.sel.map(id => { const x = AT.find(a => a.id === id); return `<section class="lmx"><b>${esc(x.name)}</b><ul>${liHTML(x.laudo, id)}</ul></section>`; }).join('') : `<p class="empty">Marque ao menos um achado${LM.tipo === 'cisto' ? ' (para exame normal, marque “Bexiga normal”)' : ''}.</p>`}
        <label class="cc">Conclusão (opcional)<textarea id="lmc" rows="2" placeholder="Ex.: Lesão vesical sugestiva de neoplasia urotelial."></textarea></label>
        <button type="button" class="cp" id="lmcopy" ${LM.sel.length ? '' : 'disabled'}>Copiar laudo</button></div></aside></div></div>`;
    $('#home').hidden = true; $('#view').hidden = false; scrollTo(0, 0);
    document.querySelectorAll('.sg').forEach(b => b.onclick = () => { LM.tipo = b.dataset.tipo; builder(); });
    document.querySelectorAll('.pick input').forEach(c => c.onchange = () => { const id = c.dataset.id; c.checked ? LM.sel.push(id) : LM.sel.splice(LM.sel.indexOf(id), 1); const y = scrollY; builder(); scrollTo(0, y); });
    $('#lmcopy').onclick = e => { const c = $('#lmc').value.trim(); copyBtn(e.target, (LM.tipo === 'cisto' ? 'Cistoscopia' : 'Ultrassonografia') + '\n' + liText($('#lm')).join('\n') + (c ? '\nConclusão: ' + c : ''), 'Copiar laudo'); };
  }

  /* ---------- modo estudo ---------- */
  const ES = { tipo: 'us', ok: 0, n: 0, x: null, opts: [] };
  const shuffle = arr => arr.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
  function study(next) {
    cur = null; document.title = 'Modo estudo · Atlas';
    const pool = AT.filter(x => x.tipo === ES.tipo);
    if (next || !ES.x || ES.x.tipo !== ES.tipo) { let y; do { y = pool[Math.floor(Math.random() * pool.length)]; } while (pool.length > 1 && ES.x && y.id === ES.x.id); ES.x = y; ES.opts = shuffle([y, ...shuffle(pool.filter(p => p.id !== y.id)).slice(0, 3)]); ES.done = false; }
    const x = ES.x, img = x.foto ? `<img src="${esc(x.foto.src)}" alt="Imagem para identificar"${x.foto.schon ? ' class="sm"' : ''}>` : `<div class="nolab">${x.svg}</div>`;
    $('#view').innerHTML = `<h2 class="bd" style="background:#d7f0ff">MODO ESTUDO</h2><div class="vw"><div class="top"><a href="#atlas" class="bk">← Atlas</a></div>
      <h1>Qual é o achado?</h1><p class="lead">Acertos nesta sessão: ${ES.ok} de ${ES.n}.</p>
      <div class="seg" role="group" aria-label="Exame">${TIPOS.map(([t, nm]) => `<button type="button" class="sg${ES.tipo === t ? ' on' : ''}" data-tipo="${t}" aria-pressed="${ES.tipo === t}">${nm === 'CISTOSCOPIA' ? 'Cistoscopia' : 'Ultrassom'}</button>`).join('')}</div>
      <div class="cols"><div class="fm"><figure class="big qz">${img}${x.foto ? '' : '<figcaption>Esquema sem legendas.</figcaption>'}</figure></div>
      <aside class="rs"><div class="opts">${ES.opts.map(o => `<button type="button" class="op" data-id="${o.id}">${esc(o.name)}</button>`).join('')}</div>
      <div id="ans" hidden></div><button type="button" class="cp" id="nx">Próxima imagem</button></aside></div></div>`;
    $('#home').hidden = true; $('#view').hidden = false; scrollTo(0, 0);
    document.querySelectorAll('.sg').forEach(b => b.onclick = () => { ES.tipo = b.dataset.tipo; study(true); });
    $('#nx').onclick = () => study(true);
    document.querySelectorAll('.op').forEach(b => b.onclick = () => {
      if (ES.done) return; ES.done = true; ES.n++; const hit = b.dataset.id === x.id; if (hit) ES.ok++;
      document.querySelectorAll('.op').forEach(o => { o.disabled = true; if (o.dataset.id === x.id) o.classList.add('ok'); else if (o === b) o.classList.add('no'); });
      const an = $('#ans'); an.hidden = false;
      an.innerHTML = `<p class="vr ${hit ? 'ok' : 'no'}">${hit ? '✓ Correto' : '✗ Resposta: ' + esc(x.name)}</p><p>${esc(x.rec)}</p>${x.foto ? `<p class="cr">${credit(x.foto)}</p>` : ''}<a href="#atlas-${x.id}">Abrir a ficha completa</a>`;
      $('.vw .lead').textContent = 'Acertos nesta sessão: ' + ES.ok + ' de ' + ES.n + '.';
    });
  }

  function atlasItem(x) {
    cur = null; document.title = x.name + ' · Atlas';
    const T = TIPOS.find(t => t[0] === x.tipo);
    const f = x.foto, foto = f ? `<figure class="ph"><img src="${esc(f.src)}" alt="${x.tipo === 'us' ? 'Ultrassom' : 'Cistoscopia'}: ${esc(x.name)}" loading="lazy"${f.schon ? ' class="sm"' : ''}><figcaption>${esc(f.legenda)}<br>${credit(f)}</figcaption></figure>` : '';
    $('#view').innerHTML = `<h2 class="bd" style="background:${T[2]}">ATLAS · ${T[1]}</h2>
      <div class="vw"><div class="top"><a href="#atlas" class="bk">← Atlas</a></div>
      <h1>${esc(x.name)}</h1><p class="lead">${esc(x.area)}</p>
      <div class="cols"><div class="fm">${foto}<figure class="big">${x.svg}<figcaption>Esquema ilustrativo.</figcaption></figure></div>
      <aside class="rs"><dl class="at">
        <div><dt>Como reconhecer</dt><dd>${esc(x.rec)}</dd></div>
        <div><dt>Diagnóstico diferencial</dt><dd>${esc(x.dif)}</dd></div>
        <div><dt>Conduta</dt><dd>${esc(x.cond)}</dd></div></dl>
        <div class="lau"><b>Modelo de laudo</b><p class="hn">Preencha os campos; desmarque o que não se aplica.</p><ul id="laudo">${liHTML(x.laudo, x.id)}</ul><button type="button" class="cp" id="copyl">Copiar laudo</button> <a class="sb2" href="#laudo-${x.id}">Juntar com outros achados</a></div>
        <div class="src"><b>Referências</b><ul>${(x.tipo === 'cisto' ? [...x.src, ['Vídeos: Atlas de fibroscopie, Urologie Lyon Sud (YouTube)', VID]] : x.src).map(r => `<li>${r[1] ? `<a href="${esc(r[1])}" target="_blank" rel="noopener">${esc(r[0])}</a>` : esc(r[0])}</li>`).join('')}</ul></div>
      </aside></div></div>`;
    $('#home').hidden = true; $('#view').hidden = false; scrollTo(0, 0);
    $('#copyl').onclick = e => copyBtn(e.target, liText($('#laudo')).join('\n'), 'Copiar laudo');
  }

  function route() {
    const hs = location.hash.slice(1);
    if (hs === 'atlas') return atlasList();
    if (hs === 'laudo' || hs.startsWith('laudo-')) return builder(hs.slice(6) || null);
    if (hs === 'estudo') return study();
    if (hs.startsWith('atlas-')) { const x = AT.find(a => a.id === hs.slice(6)); if (x) return atlasItem(x); }
    const s = S.find(x => x.id === hs);
    if (s) open(s);
    else { cur = null; document.title = 'Escores em Urologia'; $('#view').hidden = true; $('#home').hidden = false; home(); }
  }
  addEventListener('hashchange', route);
  addEventListener('claude:export', e => e.detail.setRows('#list', S.map(s => ({ 'Área': area(s.area).name + (s.sub ? ' · ' + s.sub : ''), 'Escore': s.name, 'Descrição': s.short }))));
  $('#q').value = st.q || '';
  $('#upd').textContent = window.URO_UPDATED;
  route();
}
