/* Escores em Urologia — dados e cálculos.
   Para adicionar ou atualizar um escore, edite apenas este arquivo.
   Cada escore: {id, area, sub?, name, short, tags, fields, calc(v), bands?, img?, note?, src:[[texto,url?]], updated} */
(function (G) {
  const AREAS = [
    { id: 'hpb', name: 'HPB e LUTS', color: '#cce3fd' },
    { id: 'urogin', name: 'Uroginecologia e disfunção miccional', color: '#fbd6e5' },
    { id: 'andro', name: 'Andrologia e saúde sexual', color: '#bfeee5' },
    { id: 'onco', name: 'Uro-oncologia', color: '#e4deff', subs: ['Próstata', 'Bexiga', 'Rim', 'Testículo', 'Pênis'] },
    { id: 'lit', name: 'Litíase', color: '#f9dca4' },
    { id: 'inf', name: 'Infecções', color: '#f9bebe' },
    { id: 'trauma', name: 'Trauma', color: '#f7d9ca' },
    { id: 'periop', name: 'Perioperatório, complicações e função renal', color: '#e0e0e0' }
  ];

  /* ---------- helpers ---------- */
  const has = x => x !== undefined && x !== null && x !== '';
  const sum = (v, ids) => { let t = 0; for (const i of ids) { if (!has(v[i])) return null; t += +v[i]; } return t; };
  const miss = (v, ids) => ids.filter(i => !has(v[i])).length;
  const need = (v, ids) => ({ inc: true, msg: 'Faltam ' + miss(v, ids) + ' de ' + ids.length + ' itens' });
  const q = (id, label, opts, hint) => ({ t: 'q', id, label, opts, hint });
  const n = (id, label, unit, hint) => ({ t: 'n', id, label, unit, hint });
  const c = (id, label, hint) => ({ t: 'c', id, label, hint });
  const h = (label) => ({ t: 'h', label });
  const band = (x, list) => { for (const b of list) if (x >= b[0] && x <= b[1]) return b; return null; };
  const fmt = (x, d = 0) => (+x).toLocaleString('pt-BR', { maximumFractionDigits: d, minimumFractionDigits: d });

  const FREQ = [['Nunca', 0], ['Menos de 1 vez em 5', 1], ['Menos da metade das vezes', 2], ['Cerca de metade das vezes', 3], ['Mais da metade das vezes', 4], ['Quase sempre', 5]];
  const FREQ0 = [['Sem atividade sexual / não tentou', 0], ['Quase nunca ou nunca', 1], ['Poucas vezes (bem menos da metade)', 2], ['Às vezes (cerca de metade)', 3], ['Na maioria das vezes (bem mais da metade)', 4], ['Quase sempre ou sempre', 5]];
  const DIFF0 = [['Não tentou ter relação', 0], ['Extremamente difícil', 1], ['Muito difícil', 2], ['Difícil', 3], ['Ligeiramente difícil', 4], ['Não foi difícil', 5]];
  const SATIS = [['Muito insatisfeito', 1], ['Moderadamente insatisfeito', 2], ['Igualmente satisfeito e insatisfeito', 3], ['Moderadamente satisfeito', 4], ['Muito satisfeito', 5]];
  const EPIS = [['Nunca', 0], ['Menos de 1 vez por semana', 1], ['1 vez por semana ou mais', 2], ['Cerca de 1 vez por dia', 3], ['2 a 4 vezes por dia', 4], ['5 vezes por dia ou mais', 5]];

  const URO = {
    luts: 'https://uroweb.org/guidelines/management-of-non-neurogenic-male-luts',
    flut: 'https://uroweb.org/guidelines/non-neurogenic-female-luts',
    sex: 'https://uroweb.org/guidelines/sexual-and-reproductive-health',
    pca: 'https://uroweb.org/guidelines/prostate-cancer',
    nmibc: 'https://uroweb.org/guidelines/non-muscle-invasive-bladder-cancer',
    rcc: 'https://uroweb.org/guidelines/renal-cell-carcinoma',
    tc: 'https://uroweb.org/guidelines/testicular-cancer',
    pen: 'https://uroweb.org/guidelines/penile-cancer',
    lit: 'https://uroweb.org/guidelines/urolithiasis',
    inf: 'https://uroweb.org/guidelines/urological-infections',
    tr: 'https://uroweb.org/guidelines/urological-trauma',
    aua: 'https://www.auanet.org/guidelines-and-quality/guidelines'
  };

  /* ---------- Gleason helpers ---------- */
  const PAT = [['3', 3], ['4', 4], ['5', 5]];
  const ggOf = (p, s) => { const t = p + s; if (t <= 6) return 1; if (t === 7) return p === 3 ? 2 : 3; if (t === 8) return 4; return 5; };

  const S = [];

  /* ======================= HPB E LUTS ======================= */
  S.push({
    id: 'ipss', area: 'hpb', name: 'IPSS / AUA-SI', short: 'Escore Internacional de Sintomas Prostáticos (0–35) + qualidade de vida',
    tags: 'hpb luts sintomas prostaticos aua symptom index hiperplasia',
    intro: 'Pergunte sobre o último mês. Aplique direto na tela com o paciente.',
    fields: [
      q('i1', '1. Esvaziamento incompleto: sensação de não esvaziar completamente a bexiga ao terminar de urinar', FREQ),
      q('i2', '2. Frequência: precisou urinar de novo menos de 2 horas depois de ter urinado', FREQ),
      q('i3', '3. Intermitência: o jato parou e recomeçou várias vezes durante a micção', FREQ),
      q('i4', '4. Urgência: teve dificuldade de adiar (segurar) a micção', FREQ),
      q('i5', '5. Jato fraco: teve jato urinário fraco', FREQ),
      q('i6', '6. Esforço: precisou fazer força para começar a urinar', FREQ),
      q('i7', '7. Noctúria: quantas vezes, em média, levantou à noite para urinar', [['Nenhuma', 0], ['1 vez', 1], ['2 vezes', 2], ['3 vezes', 3], ['4 vezes', 4], ['5 ou mais', 5]]),
      q('qv', 'Qualidade de vida: se tivesse que passar o resto da vida com os sintomas urinários atuais, como se sentiria?', [['Encantado', 0], ['Satisfeito', 1], ['Mais satisfeito que insatisfeito', 2], ['Indiferente (misto)', 3], ['Mais insatisfeito que satisfeito', 4], ['Infeliz', 5], ['Péssimo', 6]])
    ],
    bands: [[0, 7, 'Sintomas leves', 0], [8, 19, 'Sintomas moderados', 2], [20, 35, 'Sintomas graves', 3]],
    calc(v) {
      const ids = ['i1', 'i2', 'i3', 'i4', 'i5', 'i6', 'i7'];
      const t = sum(v, ids); if (t === null) return need(v, ids);
      const b = band(t, this.bands);
      const vo = +v.i1 + +v.i3 + +v.i5 + +v.i6, st = +v.i2 + +v.i4 + +v.i7;
      return {
        score: t, of: 35, label: b[2], lvl: b[3],
        rows: [['Subescore de esvaziamento (1, 3, 5, 6)', vo + ' / 20'], ['Subescore de armazenamento (2, 4, 7)', st + ' / 15'], ['Relação esvaziamento/armazenamento', st ? fmt(vo / st, 2) : '—'], ['Qualidade de vida', has(v.qv) ? v.qv + ' / 6' : 'não respondida']],
        copy: 'IPSS ' + t + '/35 (' + b[2].toLowerCase() + ')' + (has(v.qv) ? ', QV ' + v.qv + '/6' : '') + '. Esvaziamento ' + vo + ', armazenamento ' + st + '.'
      };
    },
    note: 'Predomínio de armazenamento (relação < 1) sugere componente de bexiga hiperativa; predomínio de esvaziamento sugere obstrução. O IPSS não faz diagnóstico de HPB: gravidade de sintoma não se correlaciona bem com volume prostático nem com obstrução urodinâmica.',
    src: [['Barry MJ et al. J Urol 1992;148:1549 (AUA Symptom Index)'], ['EAU Guidelines: Management of non-neurogenic male LUTS', URO.luts], ['AUA Guideline: Management of LUTS attributed to BPH', URO.aua]]
  });

  S.push({
    id: 'continencia', area: 'hpb', name: 'Continência e pad test', short: 'Pad test de 1 h, de 24 h e número de absorventes por dia (pós-prostatectomia, sling)',
    tags: 'pad test absorvente incontinencia pos prostatectomia sling continencia esfincter',
    fields: [
      q('modo', 'Método', [['Pad test de 1 hora', '1h'], ['Pad test de 24 horas', '24h'], ['Absorventes por dia', 'pads']]),
      Object.assign(n('g1', 'Ganho de peso do absorvente em 1 h', 'g'), { show: v => v.modo === '1h' }),
      Object.assign(n('g24', 'Ganho de peso dos absorventes em 24 h', 'g'), { show: v => v.modo === '24h' }),
      Object.assign(n('pads', 'Absorventes trocados por dia', 'por dia'), { show: v => v.modo === 'pads' }),
      Object.assign(c('seg', 'É apenas um absorvente de segurança (seco ou quase seco)'), { show: v => v.modo === 'pads' })
    ],
    calc(v) {
      if (!has(v.modo)) return { inc: true, msg: 'Escolha o método' };
      if (v.modo === '1h') {
        if (!has(v.g1)) return { inc: true, msg: 'Informe o ganho de peso' };
        const g = +v.g1; const b = g < 1 ? ['Continente (teste negativo)', 0] : g <= 10 ? ['Incontinência leve', 1] : g <= 50 ? ['Incontinência moderada', 2] : ['Incontinência grave', 3];
        return { score: fmt(g, 1), unit: 'g/1 h', label: b[0], lvl: b[1], rows: [['Faixas (ICS)', '< 1 g seco · 1–10 g leve · 11–50 g moderada · > 50 g grave']], copy: 'Pad test 1 h: ' + fmt(g, 1) + ' g (' + b[0].toLowerCase() + ').' };
      }
      if (v.modo === '24h') {
        if (!has(v.g24)) return { inc: true, msg: 'Informe o ganho de peso' };
        const g = +v.g24; const b = g <= 4 ? ['Continente (teste negativo)', 0] : g <= 20 ? ['Incontinência leve', 1] : g < 75 ? ['Incontinência moderada', 2] : ['Incontinência grave', 3];
        return { score: fmt(g, 0), unit: 'g/24 h', label: b[0], lvl: b[1], rows: [['Faixas', '≤ 4 g normal · 5–20 g leve · 21–74 g moderada · ≥ 75 g grave']], copy: 'Pad test 24 h: ' + fmt(g) + ' g (' + b[0].toLowerCase() + ').' };
      }
      if (!has(v.pads)) return { inc: true, msg: 'Informe o número de absorventes' };
      const p = +v.pads;
      const b = p === 0 ? ['Continência completa (0 absorvente)', 0] : (p <= 1 && v.seg) ? ['Continência social (1 absorvente de segurança)', 0] : p <= 2 ? ['Incontinência leve', 1] : p <= 4 ? ['Incontinência moderada', 2] : ['Incontinência grave', 3];
      return { score: fmt(p, 1), unit: 'abs./dia', label: b[0], lvl: b[1], copy: 'Uso de ' + fmt(p, 1) + ' absorvente(s)/dia: ' + b[0].toLowerCase() + '.' };
    },
    note: 'A definição de continência varia entre estudos: a mais usada após prostatectomia é 0 absorvente ou 1 absorvente de segurança por dia. O pad test de 24 h é mais reprodutível que o de 1 h. Use o mesmo método ao longo do seguimento.',
    src: [['ICS: 1-hour pad test (Abrams P et al., Neurourol Urodyn 1988)'], ['O’Sullivan R et al. J Urol 2004;171:1179 (gravidade pelo pad test de 24 h)'], ['EAU Guidelines: Management of non-neurogenic male LUTS (incontinência pós-prostatectomia)', URO.luts]]
  });

  S.push({
    id: 'sct', area: 'hpb', name: 'Standing cough test (MSIGS)', short: 'Teste da tosse em pé no homem: Male Stress Incontinence Grading Scale (graus 0–4) e escolha entre sling e esfíncter artificial',
    tags: 'standing cough test sct msigs male stress incontinence grading scale tosse em pe incontinencia pos prostatectomia sling advance esfincter artificial aus',
    img: 'sct',
    fields: [q('g', 'O que se observa no meato durante as 4 tosses', [
      ['0: perda referida na história, mas sem perda no exame', 0],
      ['1: apenas gotas tardias', 1],
      ['2: gotas precoces, sem jato', 2],
      ['3: gotas iniciais e depois jato tardio', 3],
      ['4: jato precoce e persistente', 4]
    ])],
    bands: [[0, 0, 'Grau 0: sem perda ao exame', 0, '0'], [1, 1, 'Grau 1: gotas tardias', 1, '1'], [2, 2, 'Grau 2: gotas precoces, sem jato', 1, '2'], [3, 3, 'Grau 3: gotas e depois jato tardio', 3, '3'], [4, 4, 'Grau 4: jato precoce e persistente', 4, '4']],
    calc(v) {
      if (!has(v.g)) return { inc: true, msg: 'Escolha o grau observado' };
      const g = +v.g, b = this.bands[g], mild = g <= 2;
      return { score: g, of: 4, unit: 'MSIGS', label: mild ? 'IUE leve: sling masculino' : 'IUE grave: esfíncter urinário artificial', lvl: b[3], rows: [['Achado', b[2].split(': ')[1]], ['Conduta proposta', mild ? 'Sling masculino (ex.: AdVance)' : 'Esfíncter urinário artificial (AUS)'], ['Dado de apoio', mild ? 'Nos estudos, quase todos os homens operados com sling tinham MSIGS 0–2.' : 'Com 2–3 absorventes/dia e MSIGS 3–4, o sucesso do sling caiu para cerca de 33% (contra 64% com MSIGS 0–2).']], copy: 'Standing cough test: MSIGS ' + g + ' (' + b[2].split(': ')[1] + '). Conduta proposta: ' + (mild ? 'sling masculino' : 'esfíncter urinário artificial') + '.' };
    },
    note: 'O teste corrige a subestimação da história: 38% dos homens que relatavam incontinência moderada (2–3 absorventes/dia) tinham MSIGS 3–4 no exame. Antes de indicar sling, lembre outras contraindicações relativas: radioterapia prévia, estenose de uretra/colo vesical não tratada e bexiga hiperativa predominante.',
    src: [['Morey AF et al. Can J Urol 2017;24:8664 (estudo piloto e criação da MSIGS)'], ['Yi YA et al. Neurourol Urodyn 2020;39:319 (correlação com pad test de 24 h)', 'https://doi.org/10.1002/nau.24200'], ['Khouri RK et al. Int Braz J Urol 2021;47:415 (revista da SBU: estratificação da IUE moderada)', 'https://doi.org/10.1590/S1677-5538.IBJU.2020.0551'], ['AUA/SUFU Guideline: Incontinence after prostate treatment (2024)', URO.aua], ['EAU Guidelines: Management of non-neurogenic male LUTS', URO.luts]]
  });

  /* ======================= UROGINECOLOGIA ======================= */
  S.push({
    id: 'oabss', area: 'urogin', name: 'OABSS', short: 'Overactive Bladder Symptom Score (0–15): triagem e gravidade de bexiga hiperativa',
    tags: 'bexiga hiperativa oab urgencia frequencia nocturia',
    fields: [
      q('o1', '1. Frequência diurna: quantas vezes urina, do acordar até dormir', [['7 vezes ou menos', 0], ['8 a 14 vezes', 1], ['15 vezes ou mais', 2]]),
      q('o2', '2. Noctúria: quantas vezes acorda à noite para urinar', [['Nenhuma', 0], ['1 vez', 1], ['2 vezes', 2], ['3 vezes ou mais', 3]]),
      q('o3', '3. Urgência: com que frequência sente desejo súbito de urinar, difícil de adiar', EPIS),
      q('o4', '4. Incontinência de urgência: com que frequência perde urina por não conseguir adiar', EPIS)
    ],
    bands: [[0, 5, 'Leve', 1], [6, 11, 'Moderada', 2], [12, 15, 'Grave', 3]],
    calc(v) {
      const ids = ['o1', 'o2', 'o3', 'o4']; const t = sum(v, ids); if (t === null) return need(v, ids);
      if (+v.o3 < 2 || t < 3) return { score: t, of: 15, label: 'Não preenche critério de bexiga hiperativa', lvl: 0, nob: true, rows: [['Critério diagnóstico', 'urgência (item 3) ≥ 2 e total ≥ 3']], copy: 'OABSS ' + t + '/15: não preenche critério de BH.' };
      const b = band(t, this.bands);
      return { score: t, of: 15, label: 'Bexiga hiperativa ' + b[2].toLowerCase(), lvl: b[3], copy: 'OABSS ' + t + '/15: bexiga hiperativa ' + b[2].toLowerCase() + '.' };
    },
    note: 'Diagnóstico de BH pelo OABSS exige urgência pelo menos 1 vez por semana (item 3 ≥ 2) e escore total ≥ 3. Afaste infecção, hematúria e resíduo pós-miccional elevado antes de tratar como BH.',
    src: [['Homma Y et al. Urology 2006;68:318 (desenvolvimento do OABSS)'], ['EAU Guidelines: Non-neurogenic female LUTS', URO.flut], ['AUA/SUFU Guideline: Overactive bladder', URO.aua]]
  });

  S.push({
    id: 'iciq', area: 'urogin', name: 'ICIQ-SF', short: 'Questionário de incontinência urinária, forma curta (0–21) e tipo de perda',
    tags: 'incontinencia urinaria iciq questionario esforco urgencia mista qualidade de vida',
    fields: [
      q('f', '3. Com que frequência perde urina?', [['Nunca', 0], ['1 vez por semana ou menos', 1], ['2 a 3 vezes por semana', 2], ['1 vez ao dia', 3], ['Várias vezes ao dia', 4], ['O tempo todo', 5]]),
      q('qt', '4. Quantidade de urina que pensa perder', [['Nenhuma', 0], ['Pequena quantidade', 2], ['Moderada quantidade', 4], ['Grande quantidade', 6]]),
      q('int', '5. Quanto a perda interfere na vida diária (0 = nada, 10 = muito)', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(x => [String(x), x])),
      h('6. Quando perde urina? (não pontua; marque todas que se aplicam)'),
      c('w1', 'Antes de chegar ao banheiro'), c('w2', 'Quando tosse ou espirra'), c('w3', 'Quando está dormindo'), c('w4', 'Quando faz atividade física'), c('w5', 'Quando termina de urinar e está se vestindo'), c('w6', 'Sem razão óbvia'), c('w7', 'O tempo todo')
    ],
    bands: [[0, 0, 'Sem incontinência', 0], [1, 5, 'Leve', 1], [6, 12, 'Moderada', 2], [13, 18, 'Grave', 3], [19, 21, 'Muito grave', 4]],
    calc(v) {
      const ids = ['f', 'qt', 'int']; const t = sum(v, ids); if (t === null) return need(v, ids);
      const b = band(t, this.bands);
      const st = v.w2 || v.w4, ur = v.w1;
      const tipo = st && ur ? 'Sugere incontinência mista' : st ? 'Sugere incontinência de esforço' : ur ? 'Sugere incontinência de urgência' : v.w7 ? 'Perda contínua: pensar em fístula ou deficiência esfincteriana grave' : v.w5 ? 'Gotejamento pós-miccional' : v.w3 ? 'Enurese noturna' : '—';
      return { score: t, of: 21, label: b[2], lvl: b[3], rows: [['Tipo provável', tipo]], copy: 'ICIQ-SF ' + t + '/21 (' + b[2].toLowerCase() + '). ' + (tipo !== '—' ? tipo + '.' : '') };
    },
    note: 'O item 6 não entra na soma, mas orienta o tipo de incontinência. Gravidade segundo Klovning et al. 2009.',
    src: [['Avery K et al. Neurourol Urodyn 2004;23:322 (ICIQ-SF)'], ['Tamanini JTN et al. Rev Saúde Pública 2004 (validação para o português)'], ['Klovning A et al. Neurourol Urodyn 2009;28:411 (faixas de gravidade)'], ['EAU Guidelines: Non-neurogenic female LUTS', URO.flut]]
  });

  S.push({
    id: 'tosse', area: 'urogin', name: 'Teste de esforço com tosse (cough test)', short: 'Demonstração objetiva da incontinência urinária de esforço no consultório',
    tags: 'cough test teste de tosse teste de esforco stress test incontinencia de esforco sling oculta valsalva',
    fields: [
      q('sexo', 'Paciente', [['Mulher', 'f'], ['Homem (ex.: pós-prostatectomia)', 'm']]),
      n('vol', 'Volume vesical no teste (urinado + resíduo, ou instilado)', 'mL'),
      q('pos', 'Posição', [['Litotomia (deitada)', 'sup'], ['Em pé', 'ort']]),
      Object.assign(q('red', 'Prolapso reduzido durante o teste (pessário, espéculo ou pinça)?', [['Não havia prolapso / não reduzido', 0], ['Sim, prolapso reduzido', 1]]), { show: v => v.sexo === 'f' }),
      q('res', 'O que aconteceu ao tossir', [['Perda simultânea à tosse', 'sim'], ['Perda alguns segundos depois da tosse, às vezes persistente', 'tard'], ['Nenhuma perda', 'neg']])
    ],
    calc(v) {
      const ids = ['vol', 'pos', 'res']; if (miss(v, ids)) return need(v, ids);
      const vol = +v.vol, low = vol < 200, rows = [];
      if (low) rows.push(['Volume', 'Abaixo de 200 mL: maior chance de falso negativo']);
      if (v.res === 'sim') {
        const oc = +v.red === 1;
        rows.push(['Interpretação', oc ? 'IUE oculta: só aparece quando o prolapso é reduzido. Discutir com a paciente o sling concomitante à correção do prolapso.' : 'IUE demonstrada objetivamente. Requisito para indicar cirurgia anti-incontinência.']);
        return { score: 'Positivo', label: oc ? 'IUE oculta (com prolapso reduzido)' : 'Incontinência de esforço demonstrada', lvl: 2, rows, copy: 'Teste de esforço com tosse positivo (' + (v.pos === 'sup' ? 'litotomia' : 'em pé') + ', ' + vol + ' mL' + (oc ? ', com prolapso reduzido: IUE oculta' : '') + ').' };
      }
      if (v.res === 'tard') {
        rows.push(['Interpretação', 'Perda tardia sugere hiperatividade detrusora induzida pela tosse, e não IUE. Considere estudo urodinâmico antes de qualquer cirurgia.']);
        return { score: 'Tardio', label: 'Sugere hiperatividade detrusora', lvl: 2, rows, copy: 'Teste de esforço com tosse com perda tardia (sugere hiperatividade detrusora).' };
      }
      rows.push(['Próximo passo', v.pos === 'sup' ? 'Repita em pé, com a bexiga confortavelmente cheia.' : low ? 'Repita com a bexiga mais cheia (≥ 200–300 mL).' : 'Se a queixa de IUE persistir, faça estudo urodinâmico (ou pad test) antes de indicar cirurgia.']);
      return { score: 'Negativo', label: 'Sem perda ' + (v.pos === 'sup' ? 'em litotomia' : 'em pé'), lvl: 0, rows, copy: 'Teste de esforço com tosse negativo (' + (v.pos === 'sup' ? 'litotomia' : 'em pé') + ', ' + vol + ' mL).' };
    },
    note: 'Um teste negativo em litotomia não exclui IUE: repita em pé. Em mulheres com prolapso, reduza o prolapso para pesquisar incontinência oculta. Em homens pós-prostatectomia, o teste em pé ajuda a separar incontinência esfincteriana de perda por urgência.',
    src: [['EAU Guidelines: Non-neurogenic female LUTS (avaliação da IUE)', URO.flut], ['AUA/SUFU Guideline: Surgical treatment of female stress urinary incontinence (2023)', URO.aua], ['AUA/SUFU Guideline: Incontinence after prostate treatment (2024)', URO.aua]]
  });

  S.push({
    id: 'popq', area: 'urogin', name: 'POP-Q', short: 'Quantificação e estadiamento do prolapso de órgãos pélvicos (estádios 0–IV)',
    tags: 'prolapso pop-q popq cistocele retocele histerocele estadiamento ics',
    img: 'popq', live: 'popq',
    intro: 'Medidas em cm, com a paciente fazendo Valsalva máxima. Pontos acima do hímen são negativos; abaixo, positivos. gh, pb e tvl são sempre positivos.',
    fields: [
      h('Parede anterior'), n('Aa', 'Aa (3 cm do meato, −3 a +3)', 'cm'), n('Ba', 'Ba (ponto mais distal da parede anterior)', 'cm'), n('C', 'C (colo ou cúpula vaginal)', 'cm'),
      h('Medidas'), n('gh', 'gh (hiato genital)', 'cm'), n('pb', 'pb (corpo perineal)', 'cm'), n('tvl', 'tvl (comprimento vaginal total)', 'cm'),
      h('Parede posterior'), n('Ap', 'Ap (3 cm do hímen, −3 a +3)', 'cm'), n('Bp', 'Bp (ponto mais distal da parede posterior)', 'cm'), n('D', 'D (fórnice posterior; vazio se histerectomizada)', 'cm')
    ],
    bands: [[0, 0, 'Estádio 0: sem prolapso', 0, '0'], [1, 1, 'Estádio I: ponto mais distal < −1 cm', 1, 'I'], [2, 2, 'Estádio II: entre −1 e +1 cm', 2, 'II'], [3, 3, 'Estádio III: > +1 cm e < (tvl − 2) cm', 3, 'III'], [4, 4, 'Estádio IV: eversão completa (≥ tvl − 2)', 4, 'IV']],
    calc(v) {
      const ids = ['Aa', 'Ba', 'C', 'tvl', 'Ap', 'Bp']; if (miss(v, ids)) return need(v, ids);
      const P = { Aa: +v.Aa, Ba: +v.Ba, C: +v.C, Ap: +v.Ap, Bp: +v.Bp }; if (has(v.D)) P.D = +v.D;
      const tvl = +v.tvl; let k = 'Aa'; for (const x in P) if (P[x] > P[k]) k = x; const m = P[k];
      const apex = Math.min(P.C, has(v.D) ? P.D : P.C);
      let st;
      if (P.Aa <= -3 && P.Ap <= -3 && P.Ba <= -3 && P.Bp <= -3 && apex <= -(tvl - 2)) st = 0;
      else if (m < -1) st = 1; else if (m <= 1) st = 2; else if (m < tvl - 2) st = 3; else st = 4;
      const comp = { Aa: 'anterior', Ba: 'anterior', C: 'apical', D: 'apical', Ap: 'posterior', Bp: 'posterior' }[k];
      const R = ['0', 'I', 'II', 'III', 'IV'];
      const b = this.bands[st];
      return { score: R[st], unit: 'estádio', label: b[2], lvl: b[3], rows: [['Ponto mais distal', k + ' = ' + (m > 0 ? '+' : '') + m + ' cm'], ['Compartimento predominante', comp]], copy: 'POP-Q: Aa ' + v.Aa + ', Ba ' + v.Ba + ', C ' + v.C + ', gh ' + (v.gh ?? '—') + ', pb ' + (v.pb ?? '—') + ', tvl ' + v.tvl + ', Ap ' + v.Ap + ', Bp ' + v.Bp + ', D ' + (has(v.D) ? v.D : '—') + '. Estádio ' + R[st] + ' (' + comp + ').' };
    },
    note: 'Prolapso sintomático costuma surgir a partir do estádio II (perto ou além do hímen). Registre sempre a grade 3 × 3 completa no prontuário.',
    src: [['Bump RC et al. Am J Obstet Gynecol 1996;175:10 (ICS/AUGS/SGS)'], ['EAU Guidelines: Non-neurogenic female LUTS', URO.flut]]
  });

  /* ======================= ANDROLOGIA ======================= */
  S.push({
    id: 'iief5', area: 'andro', name: 'IIEF-5 (SHIM)', short: 'Índice Internacional de Função Erétil, versão de 5 itens (5–25)',
    tags: 'disfuncao eretil shim iief impotencia ereção',
    intro: 'Últimos 6 meses.',
    fields: [
      q('a1', '1. Como classifica sua confiança em conseguir e manter uma ereção?', [['Muito baixa', 1], ['Baixa', 2], ['Moderada', 3], ['Alta', 4], ['Muito alta', 5]]),
      q('a2', '2. Quando teve ereções com estimulação sexual, com que frequência ficaram duras o suficiente para penetração?', FREQ0),
      q('a3', '3. Durante a relação, com que frequência conseguiu manter a ereção depois de penetrar?', FREQ0),
      q('a4', '4. Durante a relação, qual a dificuldade de manter a ereção até o final?', DIFF0),
      q('a5', '5. Quando tentou ter relação, com que frequência foi satisfatória para você?', FREQ0)
    ],
    bands: [[22, 25, 'Sem disfunção erétil', 0], [17, 21, 'DE leve', 1], [12, 16, 'DE leve a moderada', 2], [8, 11, 'DE moderada', 3], [0, 7, 'DE grave', 4]],
    calc(v) {
      const ids = ['a1', 'a2', 'a3', 'a4', 'a5']; const t = sum(v, ids); if (t === null) return need(v, ids);
      const b = band(t, this.bands); return { score: t, of: 25, label: b[2], lvl: b[3], copy: 'IIEF-5 ' + t + '/25 (' + b[2] + ').' };
    },
    src: [['Rosen RC et al. Int J Impot Res 1999;11:319 (IIEF-5)'], ['EAU Guidelines: Sexual and reproductive health', URO.sex], ['AUA Guideline: Erectile dysfunction (2018, emenda 2023)', URO.aua]]
  });

  S.push({
    id: 'iief15', area: 'andro', name: 'IIEF-15', short: 'Avaliação completa: função erétil, orgasmo, desejo e satisfação',
    tags: 'iief 15 disfuncao eretil orgasmo desejo satisfacao dominios',
    intro: 'Últimas 4 semanas.',
    fields: [
      q('b1', '1. Com que frequência conseguiu ter ereção durante a atividade sexual?', FREQ0),
      q('b2', '2. Quando teve ereção com estimulação sexual, com que frequência foi firme o suficiente para penetração?', FREQ0),
      q('b3', '3. Ao tentar ter relação, com que frequência conseguiu penetrar a parceria?', FREQ0),
      q('b4', '4. Durante a relação, com que frequência conseguiu manter a ereção depois de penetrar?', FREQ0),
      q('b5', '5. Durante a relação, qual a dificuldade de manter a ereção até o final?', DIFF0),
      q('b6', '6. Quantas vezes tentou ter relação sexual?', [['Nenhuma', 0], ['1 a 2', 1], ['3 a 4', 2], ['5 a 6', 3], ['7 a 10', 4], ['11 ou mais', 5]]),
      q('b7', '7. Quando tentou ter relação, com que frequência foi satisfatória para você?', FREQ0),
      q('b8', '8. Quanto prazer sentiu nas relações?', [['Não teve relação', 0], ['Nenhum prazer', 1], ['Pouco prazer', 2], ['Prazer razoável', 3], ['Muito prazer', 4], ['Prazer extremo', 5]]),
      q('b9', '9. Com estimulação ou relação, com que frequência ejaculou?', FREQ0),
      q('b10', '10. Com estimulação ou relação, com que frequência teve sensação de orgasmo (com ou sem ejaculação)?', FREQ0),
      q('b11', '11. Com que frequência sentiu desejo sexual?', [['Quase nunca ou nunca', 1], ['Poucas vezes', 2], ['Às vezes', 3], ['Na maioria das vezes', 4], ['Quase sempre ou sempre', 5]]),
      q('b12', '12. Como classifica seu nível de desejo sexual?', [['Muito baixo ou nenhum', 1], ['Baixo', 2], ['Moderado', 3], ['Alto', 4], ['Muito alto', 5]]),
      q('b13', '13. Satisfação com a vida sexual em geral', SATIS),
      q('b14', '14. Satisfação com o relacionamento sexual com a parceria', SATIS),
      q('b15', '15. Confiança em conseguir e manter uma ereção', [['Muito baixa', 1], ['Baixa', 2], ['Moderada', 3], ['Alta', 4], ['Muito alta', 5]])
    ],
    bands: [[26, 30, 'Função erétil normal', 0], [22, 25, 'DE leve', 1], [17, 21, 'DE leve a moderada', 2], [11, 16, 'DE moderada', 3], [0, 10, 'DE grave', 4]],
    calc(v) {
      const ef = ['b1', 'b2', 'b3', 'b4', 'b5', 'b15'];
      const t = sum(v, ef); if (t === null) return { inc: true, msg: 'Domínio de função erétil: faltam ' + miss(v, ef) + ' de 6 itens (1–5 e 15)' };
      const b = band(t, this.bands);
      const d = (ids, max) => { const s = sum(v, ids); return s === null ? 'incompleto' : s + ' / ' + max; };
      const rows = [['Função erétil (1–5, 15)', t + ' / 30'], ['Função orgástica (9, 10)', d(['b9', 'b10'], 10)], ['Desejo sexual (11, 12)', d(['b11', 'b12'], 10)], ['Satisfação com a relação (6–8)', d(['b6', 'b7', 'b8'], 15)], ['Satisfação geral (13, 14)', d(['b13', 'b14'], 10)]];
      return { score: t, of: 30, unit: 'função erétil', label: b[2], lvl: b[3], rows, copy: 'IIEF-15: FE ' + t + '/30 (' + b[2] + '); ' + rows.slice(1).map(r => r[0].split(' (')[0] + ' ' + r[1]).join('; ') + '.' };
    },
    note: 'A classificação de gravidade usa apenas o domínio de função erétil (Cappelleri 1999). Os demais domínios não têm pontos de corte formais: compare evolutivamente.',
    src: [['Rosen RC et al. Urology 1997;49:822 (IIEF)'], ['Cappelleri JC et al. Urology 1999;54:346 (faixas do domínio FE)'], ['EAU Guidelines: Sexual and reproductive health', URO.sex]]
  });

  const PEFREQ = [['Quase nunca ou nunca (0%)', 0], ['Menos da metade das vezes (25%)', 1], ['Cerca de metade das vezes (50%)', 2], ['Mais da metade das vezes (75%)', 3], ['Quase sempre ou sempre (100%)', 4]];
  const PEINT = [['Nada', 0], ['Um pouco', 1], ['Moderadamente', 2], ['Muito', 3], ['Extremamente', 4]];
  S.push({
    id: 'pedt', area: 'andro', name: 'PEDT', short: 'Premature Ejaculation Diagnostic Tool (0–20): triagem de ejaculação precoce',
    tags: 'ejaculacao precoce pedt prematura',
    fields: [
      q('p1', '1. Qual a dificuldade de retardar a ejaculação?', [['Nada difícil', 0], ['Um pouco difícil', 1], ['Moderadamente difícil', 2], ['Muito difícil', 3], ['Extremamente difícil', 4]]),
      q('p2', '2. Ejacula antes do que gostaria?', PEFREQ),
      q('p3', '3. Ejacula com estimulação mínima?', PEFREQ),
      q('p4', '4. Sente-se frustrado por ejacular antes do que gostaria?', PEINT),
      q('p5', '5. Preocupa-se com que o tempo até a ejaculação deixe a parceria insatisfeita?', PEINT)
    ],
    bands: [[0, 8, 'Sem ejaculação precoce', 0], [9, 10, 'Ejaculação precoce provável', 2], [11, 20, 'Ejaculação precoce', 3]],
    calc(v) { const ids = ['p1', 'p2', 'p3', 'p4', 'p5']; const t = sum(v, ids); if (t === null) return need(v, ids); const b = band(t, this.bands); return { score: t, of: 20, label: b[2], lvl: b[3], copy: 'PEDT ' + t + '/20 (' + b[2].toLowerCase() + ').' }; },
    note: 'O diagnóstico de EP é clínico (ISSM/EAU): latência ejaculatória intravaginal curta (≈ 1 min na EP primária, ≈ 3 min na adquirida), incapacidade de retardar e consequências negativas. O PEDT apoia, não substitui, a anamnese.',
    src: [['Symonds T et al. Eur Urol 2007;52:565 (PEDT)'], ['EAU Guidelines: Sexual and reproductive health', URO.sex], ['AUA Guideline: Disorders of ejaculation (2020)', URO.aua]]
  });

  S.push({
    id: 'ehs', area: 'andro', name: 'EHS (Erection Hardness Score)', short: 'Escala de rigidez peniana de 1 a 4 para consulta e pós-operatório',
    tags: 'rigidez ereção dureza ehs pos operatorio reabilitacao peniana',
    img: 'ehs',
    fields: [q('e', 'Como descreve a rigidez da sua ereção?', [['0: o pênis não aumenta', 0], ['1: aumenta, mas não endurece', 1], ['2: endurece, mas não o suficiente para penetração', 2], ['3: suficiente para penetração, mas não completamente duro', 3], ['4: completamente duro e totalmente rígido', 4]])],
    calc(v) {
      if (!has(v.e)) return { inc: true, msg: 'Escolha o grau' };
      const L = [['Sem tumescência', 4], ['Rigidez insuficiente', 3], ['Rigidez insuficiente para penetração', 3], ['Rigidez funcional, subótima', 1], ['Rigidez completa', 0]][+v.e];
      return { score: v.e, of: 4, label: L[0], lvl: L[1], copy: 'EHS ' + v.e + '/4 (' + L[0].toLowerCase() + ').' };
    },
    note: 'EHS ≥ 3 é o limiar usual de “ereção funcional” (permite penetração). Útil no seguimento de reabilitação peniana após prostatectomia e na resposta a iPDE5.',
    src: [['Mulhall JP et al. J Sex Med 2007;4:1626 (validação do EHS)'], ['EAU Guidelines: Sexual and reproductive health', URO.sex]]
  });

  /* ======================= PRÓSTATA ======================= */
  S.push({
    id: 'gleason', area: 'onco', sub: 'Próstata', name: 'Gleason / grupo ISUP', short: 'Converte o escore de Gleason em grupo de grau ISUP 1–5',
    tags: 'gleason isup grade group grupo de grau prostata anatomopatologico',
    fields: [q('gp', 'Padrão primário (predominante)', PAT), q('gs', 'Padrão secundário', PAT)],
    bands: [[1, 1, 'ISUP 1: Gleason ≤ 6', 0, 'ISUP 1'], [2, 2, 'ISUP 2: Gleason 3+4 = 7', 1, 'ISUP 2'], [3, 3, 'ISUP 3: Gleason 4+3 = 7', 2, 'ISUP 3'], [4, 4, 'ISUP 4: Gleason 8', 3, 'ISUP 4'], [5, 5, 'ISUP 5: Gleason 9–10', 4, 'ISUP 5']],
    calc(v) {
      if (!has(v.gp) || !has(v.gs)) return need(v, ['gp', 'gs']);
      const g = ggOf(+v.gp, +v.gs), b = this.bands[g - 1];
      const bcr = ['96,6%', '88,1%', '69,7%', '63,7%', '34,5%'][g - 1];
      return { score: g, of: 5, unit: 'ISUP', label: 'Gleason ' + v.gp + '+' + v.gs + ' = ' + (+v.gp + +v.gs), lvl: b[3], rows: [['Sobrevida livre de recidiva bioquímica em 5 anos após PR', '≈ ' + bcr]], copy: 'Gleason ' + v.gp + '+' + v.gs + '=' + (+v.gp + +v.gs) + ', grupo ISUP ' + g + '.' };
    },
    note: 'Pegadinha de prova: 3+4 e 4+3 somam 7, mas são grupos diferentes (ISUP 2 e 3), com prognóstico distinto. Desde a ISUP 2014/2019, o padrão 3+3 é o menor grau atribuído em biópsia.',
    src: [['Epstein JI et al. Am J Surg Pathol 2016;40:244 (ISUP 2014)'], ['Pierorazio PM et al. BJU Int 2013;111:753 (recidiva bioquímica por grupo)'], ['EAU-EANM-ESTRO-ESUR-ISUP-SIOG Guidelines: Prostate cancer', URO.pca]]
  });

  const CT = [['cT1a–b (incidental)', 'T1ab'], ['cT1c (PSA, não palpável)', 'T1c'], ['cT2a (≤ metade de um lobo)', 'T2a'], ['cT2b (> metade de um lobo)', 'T2b'], ['cT2c (ambos os lobos)', 'T2c'], ['cT3a (extensão extraprostática)', 'T3a'], ['cT3b (vesícula seminal)', 'T3b'], ['cT4 (estruturas adjacentes)', 'T4']];
  S.push({
    id: 'riscopca', area: 'onco', sub: 'Próstata', name: 'Risco do câncer de próstata (EAU, D’Amico, NCCN, AUA)', short: 'Estratificação de risco do câncer de próstata localizado com um único preenchimento',
    tags: 'damico d amico eau nccn aua risco prostata baixo intermediario alto favoravel desfavoravel vigilancia ativa',
    fields: [
      n('psa', 'PSA', 'ng/mL'), q('gp', 'Padrão de Gleason primário', PAT), q('gs', 'Padrão de Gleason secundário', PAT), q('ct', 'Estádio clínico (toque retal)', CT),
      q('cn', 'Linfonodos', [['cN0', 0], ['cN1', 1]]), q('cm', 'Metástase', [['cM0', 0], ['cM1', 1]]),
      h('Opcional, para NCCN e AUA (muito baixo e intermediário favorável)'),
      n('pos', 'Fragmentos positivos', 'nº'), n('tot', 'Fragmentos totais', 'nº'), q('m50', 'Algum fragmento com > 50% de tumor?', [['Não', 0], ['Sim', 1]]), n('vol', 'Volume prostático', 'mL'), n('g45', 'Fragmentos com ISUP 4–5', 'nº')
    ],
    calc(v) {
      const ids = ['psa', 'gp', 'gs', 'ct']; if (miss(v, ids)) return need(v, ids);
      const psa = +v.psa, gp = +v.gp, gg = ggOf(gp, +v.gs), ct = v.ct, gs = gp + +v.gs;
      const T = ['T1ab', 'T1c', 'T2a', 'T2b', 'T2c', 'T3a', 'T3b', 'T4'].indexOf(ct);
      const N1 = +v.cn === 1, M1 = +v.cm === 1;
      const pct = has(v.pos) && has(v.tot) && +v.tot > 0 ? +v.pos / +v.tot : null;
      const psad = has(v.vol) && +v.vol > 0 ? psa / +v.vol : null;
      // EAU
      let eau, el;
      if (M1) { eau = 'Metastático'; el = 4; } else if (N1 || T >= 5) { eau = 'Localmente avançado'; el = 4; }
      else if (psa > 20 || gg >= 4 || T === 4) { eau = 'Alto risco'; el = 3; }
      else if (psa < 10 && gg === 1 && T <= 2) { eau = 'Baixo risco'; el = 0; } else { eau = 'Risco intermediário'; el = 2; }
      // D'Amico
      let da; if (psa > 20 || gs >= 8 || T >= 4) da = 'Alto risco'; else if (psa <= 10 && gs <= 6 && T <= 2) da = 'Baixo risco'; else da = 'Risco intermediário';
      // NCCN
      let nc;
      const hr = [T === 5, gg >= 4, psa > 20].filter(Boolean).length;
      const irf = [T === 3 || T === 4, gg === 2 || gg === 3, psa >= 10 && psa <= 20].filter(Boolean).length;
      if (M1) nc = 'Metastático'; else if (N1) nc = 'Regional (N1)';
      else if (T >= 6 || gp === 5 || hr >= 2 || (has(v.g45) && +v.g45 > 4)) nc = 'Muito alto risco';
      else if (hr === 1) nc = 'Alto risco';
      else if (irf >= 1) {
        if (irf >= 2 || gg === 3 || (pct !== null && pct >= 0.5)) nc = 'Intermediário desfavorável';
        else nc = pct === null ? 'Intermediário favorável (confirme % de fragmentos < 50%)' : 'Intermediário favorável';
      } else {
        if (T === 1 && has(v.pos) && +v.pos < 3 && has(v.m50) && +v.m50 === 0 && psad !== null && psad < 0.15) nc = 'Muito baixo risco';
        else nc = (has(v.pos) && has(v.m50) && psad !== null) ? 'Baixo risco' : 'Baixo risco (dados insuficientes para avaliar muito baixo)';
      }
      // AUA 2022
      let au;
      if (M1 || N1) au = 'Doença avançada (fora da classificação de localizado)';
      else if (psa > 20 || T >= 5 || gg >= 4) au = 'Alto risco';
      else if (psa >= 10 || gg >= 2 || T >= 3) {
        if (gg === 3 || T >= 3 || (gg === 2 && psa >= 10)) au = 'Intermediário desfavorável'; else au = 'Intermediário favorável';
      } else {
        if (pct !== null && pct < 0.34 && has(v.m50) && +v.m50 === 0 && psad !== null && psad < 0.15) au = 'Muito baixo risco';
        else au = (pct !== null && has(v.m50) && psad !== null) ? 'Baixo risco' : 'Baixo risco (dados insuficientes para avaliar muito baixo)';
      }
      const rows = [['D’Amico', da], ['NCCN', nc], ['AUA/ASTRO', au], ['Grupo ISUP', 'ISUP ' + gg + ' (Gleason ' + gp + '+' + v.gs + ')']];
      if (psad !== null) rows.push(['Densidade do PSA', fmt(psad, 2) + ' ng/mL²']);
      if (pct !== null) rows.push(['Fragmentos positivos', fmt(pct * 100) + '%']);
      return { score: eau.split(' ')[0] === 'Risco' ? 'Inter.' : eau.split(' ')[0], label: 'EAU: ' + eau, lvl: el, rows, copy: 'PSA ' + psa + ', Gleason ' + gp + '+' + v.gs + ' (ISUP ' + gg + '), ' + ct + (N1 ? ' N1' : '') + (M1 ? ' M1' : '') + '. EAU: ' + eau + '; D’Amico: ' + da + '; NCCN: ' + nc + '; AUA: ' + au + '.' };
    },
    note: 'EAU: baixo = PSA < 10 e ISUP 1 e cT1–2a; intermediário = PSA 10–20 ou ISUP 2–3 ou cT2b; alto = PSA > 20 ou ISUP 4–5 ou cT2c; localmente avançado = cT3–4 ou cN+. Para vigilância ativa, a EAU aceita baixo risco e casos selecionados de intermediário favorável (ISUP 2 com < 10% de padrão 4).',
    src: [['EAU-EANM-ESTRO-ESUR-ISUP-SIOG Guidelines: Prostate cancer', URO.pca], ['D’Amico AV et al. JAMA 1998;280:969'], ['NCCN Guidelines: Prostate cancer (versão vigente)', 'https://www.nccn.org/guidelines/category_1'], ['AUA/ASTRO Guideline: Clinically localized prostate cancer (2022)', URO.aua]]
  });

  S.push({
    id: 'psad', area: 'onco', sub: 'Próstata', name: 'Densidade do PSA', short: 'PSA ÷ volume prostático, com cálculo do volume pelo elipsoide',
    tags: 'densidade psa psad volume prostatico elipsoide biopsia',
    fields: [n('psa', 'PSA total', 'ng/mL'), n('vol', 'Volume prostático (RM ou USG), se já souber', 'mL'), h('Ou calcule o volume (L × T × AP × 0,52)'), n('l', 'Longitudinal', 'cm'), n('t', 'Transverso', 'cm'), n('ap', 'Anteroposterior', 'cm')],
    bands: [[0, 0.0999, 'Baixa (< 0,10)', 0], [0.10, 0.1499, 'Intermediária (0,10–0,14)', 1], [0.15, 0.1999, 'Elevada (0,15–0,19): limiar clássico', 2], [0.20, 99, 'Alta (≥ 0,20)', 3]],
    calc(v) {
      if (!has(v.psa)) return { inc: true, msg: 'Informe o PSA' };
      let vol = has(v.vol) ? +v.vol : (has(v.l) && has(v.t) && has(v.ap) ? +v.l * +v.t * +v.ap * 0.52 : null);
      if (!vol) return { inc: true, msg: 'Informe o volume ou as três medidas' };
      const d = +v.psa / vol, b = band(Math.round(d * 10000) / 10000, this.bands);
      return { score: fmt(d, 2), unit: 'ng/mL²', label: b[2], lvl: b[3], rows: [['Volume usado', fmt(vol, 1) + ' mL']], copy: 'PSA ' + v.psa + ' ng/mL, volume ' + fmt(vol, 1) + ' mL, densidade do PSA ' + fmt(d, 2) + '.' };
    },
    note: 'A EAU usa a densidade do PSA junto com a RM: com PI-RADS 1–2 e densidade baixa (< 0,15–0,20), pode-se omitir a biópsia após decisão compartilhada; com PI-RADS 3, densidade ≥ 0,15–0,20 favorece biópsia.',
    src: [['EAU Guidelines: Prostate cancer (diagnóstico, estratégia de biópsia)', URO.pca], ['Benson MC et al. J Urol 1992;147:815']]
  });

  S.push({
    id: 'capra', area: 'onco', sub: 'Próstata', name: 'CAPRA', short: 'UCSF Cancer of the Prostate Risk Assessment (0–10), risco de recidiva',
    tags: 'capra ucsf risco recidiva prostata',
    fields: [n('psa', 'PSA ao diagnóstico', 'ng/mL'), q('gp', 'Padrão de Gleason primário', PAT), q('gs', 'Padrão de Gleason secundário', PAT), q('t', 'Estádio clínico', [['cT1 ou cT2', 0], ['cT3a', 1]]), n('pos', 'Fragmentos positivos', 'nº'), n('tot', 'Fragmentos totais', 'nº'), n('age', 'Idade', 'anos')],
    bands: [[0, 2, 'Baixo risco', 0], [3, 5, 'Risco intermediário', 2], [6, 10, 'Alto risco', 3]],
    calc(v) {
      const ids = ['psa', 'gp', 'gs', 't', 'pos', 'tot', 'age']; if (miss(v, ids)) return need(v, ids);
      const p = +v.psa, ps = p <= 6 ? 0 : p <= 10 ? 1 : p <= 20 ? 2 : p <= 30 ? 3 : 4;
      const gp = +v.gp, gs = +v.gs, gl = gp >= 4 ? 3 : gs >= 4 ? 1 : 0;
      const pc = +v.pos / +v.tot >= 0.34 ? 1 : 0, ag = +v.age >= 50 ? 1 : 0;
      const t = ps + gl + +v.t + pc + ag, b = band(t, this.bands);
      return { score: t, of: 10, label: b[2], lvl: b[3], rows: [['PSA', ps + ' pt'], ['Gleason', gl + ' pt'], ['Estádio', v.t + ' pt'], ['% fragmentos ≥ 34%', pc + ' pt'], ['Idade ≥ 50', ag + ' pt']], copy: 'CAPRA ' + t + '/10 (' + b[2].toLowerCase() + ').' };
    },
    note: 'Cada ponto de CAPRA dobra aproximadamente o risco de recidiva. Validado para prostatectomia, radioterapia e hormonioterapia primária.',
    src: [['Cooperberg MR et al. J Urol 2005;173:1938'], ['EAU Guidelines: Prostate cancer', URO.pca]]
  });

  S.push({
    id: 'pirads', area: 'onco', sub: 'Próstata', name: 'PI-RADS v2.1', short: 'Categoria final pela zona, T2, difusão e realce dinâmico',
    tags: 'pirads pi-rads ressonancia multiparametrica prostata difusao dwi t2 dce',
    img: 'pirads',
    fields: [
      q('z', 'Zona da lesão', [['Periférica (difusão dominante)', 'pz'], ['Transição (T2 dominante)', 'tz']]),
      q('t2', 'Escore em T2', [['1', 1], ['2', 2], ['3', 3], ['4', 4], ['5', 5]], 'ZT: 1 = ZT normal ou nódulo totalmente encapsulado; 2 = nódulo atípico ou homogêneo circunscrito; 3 = sinal heterogêneo, margens obscuras; 4 = lenticular ou hipossinal homogêneo < 1,5 cm; 5 = igual ao 4, ≥ 1,5 cm ou invasão'),
      q('dwi', 'Escore em difusão (DWI/ADC)', [['1', 1], ['2', 2], ['3', 3], ['4', 4], ['5', 5]], '1 = normal; 2 = hipossinal linear ou em cunha no ADC; 3 = focal leve a moderado no ADC e iso/leve no b alto; 4 = focal acentuado no ADC e no b alto, < 1,5 cm; 5 = igual ao 4, ≥ 1,5 cm ou extensão extraprostática'),
      q('dce', 'Realce dinâmico (DCE)', [['Negativo', 0], ['Positivo (focal, precoce, concordante)', 1]])
    ],
    bands: [[1, 1, 'PI-RADS 1: muito baixo (câncer significativo muito improvável)', 0], [2, 2, 'PI-RADS 2: baixo (improvável)', 0], [3, 3, 'PI-RADS 3: intermediário (equívoco)', 2], [4, 4, 'PI-RADS 4: alto (provável)', 3], [5, 5, 'PI-RADS 5: muito alto (altamente provável)', 4]],
    calc(v) {
      if (!has(v.z)) return { inc: true, msg: 'Escolha a zona' };
      let cat, why;
      if (v.z === 'pz') {
        if (!has(v.dwi)) return { inc: true, msg: 'Informe o escore em difusão' };
        cat = +v.dwi; why = 'ZP: categoria = difusão';
        if (cat === 3 && +v.dce === 1) { cat = 4; why = 'ZP: difusão 3 com DCE positivo sobe para 4'; }
      } else {
        if (!has(v.t2)) return { inc: true, msg: 'Informe o escore em T2' };
        const t2 = +v.t2; cat = t2; why = 'ZT: categoria = T2';
        if (t2 === 2 || t2 === 3) {
          if (!has(v.dwi)) return { inc: true, msg: 'Com T2 = ' + t2 + ', informe a difusão' };
          if (t2 === 2 && +v.dwi >= 4) { cat = 3; why = 'ZT: T2 2 com difusão ≥ 4 sobe para 3'; }
          if (t2 === 3 && +v.dwi === 5) { cat = 4; why = 'ZT: T2 3 com difusão 5 sobe para 4'; }
        }
      }
      const b = this.bands[cat - 1];
      return { score: cat, of: 5, unit: 'PI-RADS', label: b[2].split(': ')[1], lvl: b[3], rows: [['Regra aplicada', why]], copy: 'Lesão em ' + (v.z === 'pz' ? 'zona periférica' : 'zona de transição') + ': PI-RADS ' + cat + '.' };
    },
    note: 'Na v2.1, o DCE só altera a ZP (3 → 4). Na ZT, o DCE não entra. PI-RADS ≥ 3 geralmente indica biópsia; no PI-RADS 3, considere a densidade do PSA.',
    src: [['Turkbey B et al. Eur Urol 2019;76:340 (PI-RADS v2.1, ACR/ESUR/AdMeTech)'], ['ACR PI-RADS', 'https://www.acr.org/Clinical-Resources/Clinical-Tools-and-Reference/Reporting-and-Data-Systems/PI-RADS'], ['EAU Guidelines: Prostate cancer', URO.pca]]
  });

  S.push({
    id: 'mskcc', area: 'onco', sub: 'Próstata', name: 'Nomogramas MSKCC', short: 'Atalho para os nomogramas oficiais (pré e pós-prostatectomia, Briganti)',
    tags: 'mskcc nomograma memorial sloan kettering briganti linfadenectomia prostata',
    fields: [], link: true,
    calc() { return null; },
    note: 'Os nomogramas do MSKCC usam modelos estatísticos atualizados periodicamente pela instituição e não são reproduzidos aqui, para evitar resultados divergentes da versão oficial. Use os links abaixo. Para indicar linfadenectomia estendida, a EAU recomenda nomogramas como Briganti 2012/2017/2019 ou MSKCC (limiar em geral de 5–7% de risco de linfonodo positivo).',
    src: [['MSKCC Prostate Cancer Nomograms', 'https://www.mskcc.org/nomograms/prostate'], ['EAU Guidelines: Prostate cancer (linfadenectomia)', URO.pca]]
  });

  /* ======================= BEXIGA ======================= */
  const GR = [['Baixo grau / G1', 'lg1'], ['Baixo grau / G2', 'lg2'], ['Alto grau / G2', 'hg2'], ['Alto grau / G3', 'hg3']];
  S.push({
    id: 'nmibc', area: 'onco', sub: 'Bexiga', name: 'Grupos de risco NMIBC (EAU)', short: 'Baixo, intermediário, alto e muito alto risco de progressão (EAU 2021+)',
    tags: 'bexiga nmibc risco eau bcg instilacao tumor vesical rtu progressao',
    fields: [
      q('t', 'Estádio', [['Ta', 'Ta'], ['T1', 'T1'], ['CIS isolado (Tis)', 'Tis']]),
      Object.assign(q('g', 'Grau (OMS 2004/2016 e OMS 1973)', GR), { show: v => v.t !== 'Tis' }),
      q('cis', 'CIS concomitante', [['Não', 0], ['Sim', 1]]),
      q('prim', 'Tumor primário ou recidivado?', [['Primário', 1], ['Recidivado', 0]]),
      h('Fatores clínicos adicionais'), c('age', 'Idade > 70 anos'), c('mult', 'Tumores papilíferos múltiplos'), c('d3', 'Diâmetro ≥ 3 cm'),
      h('Achados que levam a muito alto risco'), c('var', 'Variante histológica (micropapilar, plasmocitoide, sarcomatoide, neuroendócrina…)'), c('lvi', 'Invasão linfovascular'), c('pu', 'CIS na uretra prostática')
    ],
    bands: [[0, 0, 'Baixo risco', 0, ''], [1, 1, 'Risco intermediário', 1, ''], [2, 2, 'Alto risco', 3, ''], [3, 3, 'Muito alto risco', 4, '']],
    calc(v) {
      if (!has(v.t) || !has(v.cis) || !has(v.prim) || (v.t !== 'Tis' && !has(v.g))) return need(v, v.t === 'Tis' ? ['t', 'cis', 'prim'] : ['t', 'g', 'cis', 'prim']);
      const Ta = v.t === 'Ta', T1 = v.t === 'T1', Tis = v.t === 'Tis', g = v.g || '';
      const cis = Tis || +v.cis === 1, rf = [v.age, v.mult, v.d3].filter(Boolean).length;
      const HG = g[0] === 'h', LG = g[0] === 'l', G1 = g === 'lg1', G2 = g.endsWith('2');
      let r;
      if (v.var || v.lvi || v.pu || (Ta && HG && cis && rf === 3) || (T1 && G2 && cis && rf >= 2) || (T1 && HG && cis && rf >= 1) || (T1 && HG && !cis && rf === 3)) r = 3;
      else if ((T1 && HG && !cis) || cis || (((Ta && g === 'lg2') || (T1 && G1)) && rf === 3) || (((Ta && HG) || (T1 && LG)) && rf >= 2) || (T1 && G2 && rf >= 1)) r = 2;
      else if (+v.prim === 1 && !cis && ((!v.mult && !v.d3 && !v.age && G1) || (Ta && G1 && rf <= 1))) r = 0;
      else r = 1;
      const b = this.bands[r];
      const prog = ['≈ 1%', '≈ 5%', '≈ 10%', '≈ 19%'][r];
      const cond = ['Instilação única imediata de quimioterápico pós-RTU; sem tratamento adjuvante adicional.', 'Quimioterapia intravesical (indução + manutenção até 1 ano) ou BCG por 1 ano.', 'BCG em dose plena: indução + manutenção por 1 a 3 anos. Considerar re-RTU se T1 ou ressecção incompleta.', 'Discutir cistectomia radical imediata; se recusar ou não for candidato, BCG em dose plena por 1 a 3 anos.'][r];
      return { score: ['Baixo', 'Inter.', 'Alto', 'M. alto'][r], label: b[2], lvl: b[3], rows: [['Fatores clínicos adicionais', rf + ' de 3'], ['Progressão em 5 anos (OMS 2004/2016)', prog], ['Conduta sugerida (EAU)', cond]], copy: 'NMIBC ' + v.t + (g ? ' ' + GR.find(x => x[1] === g)[0] : '') + (cis && !Tis ? ' + CIS' : '') + ', ' + (+v.prim ? 'primário' : 'recidivado') + ', ' + rf + ' fator(es) clínico(s): ' + b[2].toLowerCase() + ' (EAU).' };
    },
    note: 'Fatores clínicos adicionais da EAU: idade > 70 anos, tumores papilíferos múltiplos e diâmetro ≥ 3 cm. Quando um sistema de grau não estiver disponível, a EAU orienta usar o outro; confirme casos limítrofes na calculadora oficial (nmibc.net).',
    src: [['Sylvester RJ et al. Eur Urol 2021;79:480 (EAU NMIBC 2021 prognostic factor risk groups)'], ['EAU Guidelines: Non-muscle-invasive bladder cancer', URO.nmibc], ['Calculadora EAU NMIBC', 'https://www.nmibc.net']]
  });

  S.push({
    id: 'eortc', area: 'onco', sub: 'Bexiga', name: 'EORTC (recorrência e progressão)', short: 'Tabelas de risco EORTC para recorrência (0–17) e progressão (0–23) em 1 e 5 anos',
    tags: 'eortc bexiga nmibc recorrencia progressao sylvester tabela',
    fields: [
      q('n', 'Número de tumores', [['Único', 0], ['2 a 7', 1], ['8 ou mais', 2]]),
      q('d', 'Diâmetro', [['< 3 cm', 0], ['≥ 3 cm', 1]]),
      q('r', 'Recorrência prévia', [['Primário', 0], ['≤ 1 recorrência/ano', 1], ['> 1 recorrência/ano', 2]]),
      q('t', 'Estádio', [['Ta', 0], ['T1', 1]]),
      q('cis', 'CIS concomitante', [['Não', 0], ['Sim', 1]]),
      q('g', 'Grau (OMS 1973)', [['G1', 1], ['G2', 2], ['G3', 3]])
    ],
    calc(v) {
      const ids = ['n', 'd', 'r', 't', 'cis', 'g']; if (miss(v, ids)) return need(v, ids);
      const rec = [0, 3, 6][v.n] + [0, 3][v.d] + [0, 2, 4][v.r] + [0, 1][v.t] + [0, 1][v.cis] + [0, 1, 2][v.g - 1];
      const pro = [0, 3, 3][v.n] + [0, 3][v.d] + [0, 2, 2][v.r] + [0, 4][v.t] + [0, 6][v.cis] + [0, 0, 5][v.g - 1];
      const R = rec === 0 ? ['15%', '31%', 'Baixo', 0] : rec <= 4 ? ['24%', '46%', 'Intermediário', 1] : rec <= 9 ? ['38%', '62%', 'Intermediário', 2] : ['61%', '78%', 'Alto', 3];
      const P = pro === 0 ? ['0,2%', '0,8%', 'Baixo', 0] : pro <= 6 ? ['1%', '6%', 'Intermediário', 1] : pro <= 13 ? ['5%', '17%', 'Alto', 3] : ['17%', '45%', 'Alto', 4];
      return { score: rec + ' | ' + pro, unit: 'rec. | prog.', label: 'Progressão: risco ' + P[2].toLowerCase(), lvl: P[3], rows: [['Recorrência (escore ' + rec + '/17)', '1 ano ' + R[0] + ' · 5 anos ' + R[1]], ['Progressão (escore ' + pro + '/23)', '1 ano ' + P[0] + ' · 5 anos ' + P[1]]], copy: 'EORTC: recorrência ' + rec + ' (1a ' + R[0] + ', 5a ' + R[1] + '); progressão ' + pro + ' (1a ' + P[0] + ', 5a ' + P[1] + ').' };
    },
    note: 'As tabelas EORTC (2006) vêm de pacientes em grande parte sem BCG de manutenção e superestimam o risco em quem recebe BCG; para estes, o CUETO ou os grupos EAU 2021 são preferíveis.',
    src: [['Sylvester RJ et al. Eur Urol 2006;49:466'], ['EAU Guidelines: Non-muscle-invasive bladder cancer', URO.nmibc]]
  });

  /* ======================= RIM ======================= */
  S.push({
    id: 'renal', area: 'onco', sub: 'Rim', name: 'R.E.N.A.L. nefrometria', short: 'Complexidade anatômica do tumor renal (4–12) para nefrectomia parcial',
    tags: 'renal nefrometria nefrectomia parcial complexidade tumor renal kutikov',
    img: 'kidney',
    fields: [
      n('r', 'R: maior diâmetro', 'cm'),
      q('e', 'E: exofítico/endofítico', [['≥ 50% exofítico', 1], ['< 50% exofítico', 2], ['Totalmente endofítico', 3]]),
      n('nn', 'N: distância ao sistema coletor ou seio renal', 'mm'),
      q('a', 'A: anterior/posterior', [['Anterior (a)', 'a'], ['Posterior (p)', 'p'], ['Nenhum dos dois (x)', 'x']]),
      q('l', 'L: localização em relação às linhas polares', [['Totalmente acima da superior ou abaixo da inferior', 1], ['Cruza uma linha polar', 2], ['> 50% além da linha polar, cruza a linha média axial ou entre as linhas polares', 3]]),
      c('hil', 'Toca a artéria ou veia renal principal (sufixo h)')
    ],
    bands: [[4, 6, 'Baixa complexidade', 0], [7, 9, 'Complexidade moderada', 2], [10, 12, 'Alta complexidade', 3]],
    calc(v) {
      const ids = ['r', 'e', 'nn', 'a', 'l']; if (miss(v, ids)) return need(v, ids);
      const R = +v.r <= 4 ? 1 : +v.r < 7 ? 2 : 3, N = +v.nn >= 7 ? 1 : +v.nn > 4 ? 2 : 3;
      const t = R + +v.e + N + +v.l, b = band(t, this.bands), code = t + v.a + (v.hil ? 'h' : '');
      return { score: code, label: b[2], lvl: b[3], rows: [['R', R], ['E', v.e], ['N', N], ['L', v.l]], copy: 'R.E.N.A.L. ' + code + ' (' + b[2].toLowerCase() + ').' };
    },
    note: 'Maior escore associa-se a mais tempo de isquemia, complicações e conversão para nefrectomia radical.',
    src: [['Kutikov A, Uzzo RG. J Urol 2009;182:844'], ['EAU Guidelines: Renal cell carcinoma', URO.rcc], ['AUA Guideline: Renal mass and localized renal cancer (2021)', URO.aua]]
  });

  S.push({
    id: 'padua', area: 'onco', sub: 'Rim', name: 'PADUA', short: 'Preoperative Aspects and Dimensions Used for an Anatomical classification (6–14)',
    tags: 'padua nefrometria tumor renal nefrectomia parcial ficarra',
    img: 'kidney',
    fields: [
      q('lon', 'Localização longitudinal', [['Polar (superior ou inferior)', 1], ['Mesorrenal', 2]]),
      q('ex', 'Exofítico', [['≥ 50%', 1], ['< 50%', 2], ['Endofítico', 3]]),
      q('rim', 'Margem renal', [['Lateral', 1], ['Medial', 2]]),
      q('sin', 'Seio renal', [['Não acometido', 1], ['Acometido', 2]]),
      q('ucs', 'Sistema coletor', [['Não acometido', 1], ['Acometido (dilatado ou deslocado)', 2]]),
      q('sz', 'Tamanho', [['≤ 4 cm', 1], ['4,1–7 cm', 2], ['> 7 cm', 3]]),
      q('ap', 'Face', [['Anterior (a)', 'a'], ['Posterior (p)', 'p']])
    ],
    bands: [[6, 7, 'Baixo risco de complicação', 0], [8, 9, 'Risco intermediário', 2], [10, 14, 'Alto risco', 3]],
    calc(v) {
      const ids = ['lon', 'ex', 'rim', 'sin', 'ucs', 'sz']; const t = sum(v, ids); if (t === null) return need(v, ids);
      const b = band(t, this.bands); return { score: t + (v.ap || ''), label: b[2], lvl: b[3], copy: 'PADUA ' + t + (v.ap || '') + ' (' + b[2].toLowerCase() + ').' };
    },
    src: [['Ficarra V et al. Eur Urol 2009;56:786'], ['EAU Guidelines: Renal cell carcinoma', URO.rcc]]
  });

  S.push({
    id: 'bosniak', area: 'onco', sub: 'Rim', name: 'Bosniak 2019', short: 'Classificação de massas renais císticas na TC/RM (I, II, IIF, III, IV)',
    tags: 'bosniak cisto renal massa cistica tc rm classificacao',
    img: 'bosniak',
    intro: 'Escolha o achado mais preocupante do cisto (TC com protocolo renal ou RM).',
    fields: [q('k', 'Achado mais preocupante', [
      ['Parede fina (≤ 2 mm) e lisa, líquido simples (−9 a 20 UH), sem septos nem calcificações', 'I'],
      ['1 a 3 septos finos (≤ 2 mm) e lisos, ou calcificação fina', 'II'],
      ['Hiperatenuante homogêneo (≥ 70 UH) na fase sem contraste', 'II'],
      ['Homogêneo, sem realce, > 20 UH no protocolo renal; ou −9 a 20 UH sem contraste; ou 21–30 UH na fase portal', 'II'],
      ['Homogêneo, de baixa atenuação, pequeno demais para caracterizar', 'II'],
      ['Parede lisa minimamente espessada (3 mm) com realce, ou septo(s) liso(s) de 3 mm com realce', 'IIF'],
      ['4 ou mais septos finos e lisos com realce', 'IIF'],
      ['Parede ou septo espesso (≥ 4 mm) ou irregular (protrusão ≤ 3 mm de margens obtusas) com realce', 'III'],
      ['Nódulo com realce: protrusão ≥ 4 mm de margens obtusas, ou de qualquer tamanho com margens agudas', 'IV']
    ])],
    bands: [[1, 1, 'Bosniak I: cisto simples benigno', 0, 'I'], [2, 2, 'Bosniak II: benigno', 0, 'II'], [3, 3, 'Bosniak IIF: provavelmente benigno, seguir', 1, 'IIF'], [4, 4, 'Bosniak III: indeterminado', 3, 'III'], [5, 5, 'Bosniak IV: provavelmente maligno', 4, 'IV']],
    calc(v) {
      if (!has(v.k)) return { inc: true, msg: 'Escolha o achado' };
      const i = ['I', 'II', 'IIF', 'III', 'IV'].indexOf(v.k), b = this.bands[i];
      const mal = ['≈ 0%', '≈ 0%', '≈ 10%', '≈ 50%', '≈ 90%'][i];
      const cd = ['Sem seguimento.', 'Sem seguimento.', 'Seguimento por imagem: 6 meses, 12 meses e depois anual por 5 anos.', 'Cirurgia (preferir nefrectomia parcial) ou vigilância ativa em casos selecionados.', 'Cirurgia (preferir nefrectomia parcial); vigilância só em pacientes frágeis.'][i];
      return { score: v.k, unit: 'Bosniak', label: b[2].split(': ')[1], lvl: b[3], rows: [['Risco de malignidade', mal], ['Conduta', cd]], copy: 'Cisto renal Bosniak ' + v.k + ' (versão 2019).' };
    },
    note: 'A versão 2019 incorpora a RM e define espessuras em mm. Na prova, IIF exige seguimento (não cirurgia) e III é o primeiro grupo em que se discute tratamento.',
    src: [['Silverman SG et al. Radiology 2019;292:475 (Bosniak 2019)'], ['EAU Guidelines: Renal cell carcinoma', URO.rcc]]
  });

  /* ======================= TESTÍCULO ======================= */
  S.push({
    id: 'testiculo', area: 'onco', sub: 'Testículo', name: 'Testículo: TNM, marcadores (S) e IGCCCG', short: 'Estádio clínico, categoria S pelos marcadores séricos e grupo prognóstico',
    tags: 'testiculo tnm afp hcg ldh marcadores igcccg seminoma nao seminoma estadiamento germinativo',
    intro: 'Use os marcadores após a orquiectomia (nadir) para a categoria S. Meia-vida: AFP 5–7 dias; hCG 2–3 dias.',
    fields: [
      q('hist', 'Histologia', [['Seminoma puro', 'sem'], ['Não seminoma (ou misto)', 'ns']]),
      q('pt', 'pT', [['pTis (GCNIS)', 'is'], ['pT1: limitado ao testículo, sem invasão linfovascular', '1'], ['pT2: invasão linfovascular, hilo, epidídimo ou túnica vaginal', '2'], ['pT3: cordão espermático', '3'], ['pT4: escroto', '4'], ['pTx', 'x']]),
      q('n', 'N clínico', [['N0', 0], ['N1: linfonodo ≤ 2 cm (até 5 nódulos)', 1], ['N2: > 2 e ≤ 5 cm, ou > 5 nódulos, ou extensão extranodal', 2], ['N3: > 5 cm', 3]]),
      q('m', 'M', [['M0', 'm0'], ['M1a: linfonodo não regional ou pulmão', 'm1a'], ['M1b: visceral não pulmonar (fígado, osso, SNC)', 'm1b']]),
      c('med', 'Tumor primário mediastinal'),
      n('afp', 'AFP', 'ng/mL'), n('hcg', 'hCG', 'mUI/mL'), n('ldh', 'LDH', 'U/L'), n('ldhn', 'Limite superior normal da LDH', 'U/L'),
      n('afpn', 'Limite superior normal da AFP (padrão 10)', 'ng/mL'), n('hcgn', 'Limite superior normal do hCG (padrão 5)', 'mUI/mL')
    ],
    calc(v) {
      const ids = ['hist', 'pt', 'n', 'm', 'afp', 'hcg', 'ldh', 'ldhn']; if (miss(v, ids)) return need(v, ids);
      const afp = +v.afp, hcg = +v.hcg, lx = +v.ldh / +v.ldhn, an = has(v.afpn) ? +v.afpn : 10, hn = has(v.hcgn) ? +v.hcgn : 5;
      let S;
      if (afp <= an && hcg <= hn && lx <= 1) S = 0;
      else if (lx > 10 || hcg > 50000 || afp > 10000) S = 3;
      else if (lx >= 1.5 || hcg >= 5000 || afp >= 1000) S = 2;
      else S = 1;
      const N = +v.n, M = v.m, pt = v.pt;
      let st;
      if (M === 'm1b') st = 'IIIC';
      else if (M === 'm1a') st = S <= 1 ? 'IIIA' : S === 2 ? 'IIIB' : 'IIIC';
      else if (N > 0) st = S <= 1 ? ['IIA', 'IIB', 'IIC'][N - 1] : S === 2 ? 'IIIB' : 'IIIC';
      else if (S > 0) st = 'IS';
      else st = pt === 'is' ? '0' : pt === '1' ? 'IA' : pt === 'x' ? 'I' : 'IB';
      const meta = N > 0 || M !== 'm0';
      const rows = [['Categoria S', 'S' + S + ' (LDH ' + fmt(lx, 1) + '× o normal)'], ['TNM', 'pT' + pt + ' N' + N + ' ' + M.toUpperCase().replace('M', 'M') + ' S' + S]];
      let lvl = st[0] === 'I' && st.length <= 2 && st !== 'IS' ? 0 : st === 'IS' ? 2 : st.startsWith('II') && !st.startsWith('III') ? 2 : 3;
      let label = 'Estádio ' + st;
      const nsAfp = v.hist === 'sem' && afp > an;
      if (meta) {
        let g;
        if (v.hist === 'ns' || nsAfp) g = (v.med || M === 'm1b' || S === 3) ? ['Prognóstico ruim', '≈ 67%', 4] : S === 2 ? ['Prognóstico intermediário', '≈ 89%', 3] : ['Bom prognóstico', '≈ 96%', 1];
        else g = M === 'm1b' ? ['Prognóstico intermediário', '≈ 88%', 3] : ['Bom prognóstico', '≈ 95%', 1];
        rows.push(['IGCCCG (' + (v.hist === 'ns' || nsAfp ? 'não seminoma' : 'seminoma') + ')', g[0]], ['Sobrevida global em 5 anos (IGCCCG 2021)', g[1]]);
        label += ' · ' + g[0]; lvl = g[2];
      }
      if (nsAfp) rows.push(['Atenção', 'AFP elevada em “seminoma puro” indica componente não seminomatoso: tratar como não seminoma']);
      return { score: st, unit: 'estádio', label, lvl, rows, copy: 'Tumor de testículo (' + (v.hist === 'sem' ? 'seminoma' : 'não seminoma') + '): pT' + pt + ' N' + N + ' ' + M.toUpperCase() + ' S' + S + ', estádio ' + st + (meta ? ', ' + label.split(' · ')[1].toLowerCase() + ' (IGCCCG)' : '') + '.' };
    },
    note: 'S1: LDH < 1,5× e hCG < 5.000 e AFP < 1.000. S2: LDH 1,5–10× ou hCG 5.000–50.000 ou AFP 1.000–10.000. S3: LDH > 10× ou hCG > 50.000 ou AFP > 10.000. No IGCCCG, os marcadores usados são os do início da quimioterapia. Pegadinha: seminoma puro não eleva AFP.',
    src: [['UICC/AJCC TNM, 8ª edição'], ['IGCCCG 1997 (J Clin Oncol 15:594) e atualização 2021 (Gillessen S, Beyer J et al. J Clin Oncol 2021;39:1563 e 1553)'], ['EAU Guidelines: Testicular cancer', URO.tc]]
  });

  /* ======================= PÊNIS ======================= */
  S.push({
    id: 'penis', area: 'onco', sub: 'Pênis', name: 'Pênis: TNM e conduta linfonodal', short: 'Estádio do carcinoma epidermoide de pênis e indicação de abordagem inguinal',
    tags: 'penis cancer peniano tnm linfadenectomia inguinal biopsia linfonodo sentinela',
    fields: [
      q('t', 'T', [['Tis: carcinoma in situ (PeIN)', 'is'], ['Ta: carcinoma verrucoso não invasivo', 'a'], ['T1a: tecido subepitelial, sem IVL/IPN, não pouco diferenciado', '1a'], ['T1b: tecido subepitelial com IVL ou IPN, ou pouco diferenciado', '1b'], ['T2: corpo esponjoso (± uretra)', '2'], ['T3: corpos cavernosos (± uretra)', '3'], ['T4: estruturas adjacentes (escroto, próstata, púbis)', '4']]),
      q('g', 'Grau', [['G1', 1], ['G2', 2], ['G3 (pouco diferenciado)', 3]]),
      q('n', 'N', [['N0 (cN0: sem linfonodo palpável)', 0], ['N1 (cN1: 1 linfonodo inguinal móvel unilateral · pN1: ≤ 2 inguinais unilaterais sem extensão extranodal)', 1], ['N2 (cN2: ≥ 2 unilaterais ou bilaterais móveis · pN2: ≥ 3 unilaterais ou bilaterais)', 2], ['N3 (cN3: massa fixa ou linfonodo pélvico · pN3: extensão extranodal ou pélvico)', 3]]),
      q('m', 'M', [['M0', 0], ['M1', 1]])
    ],
    calc(v) {
      const ids = ['t', 'n', 'm']; if (miss(v, ids)) return need(v, ids);
      const t = v.t, N = +v.n, M = +v.m;
      let st;
      if (M || N === 3 || t === '4') st = 'IV';
      else if (N === 2) st = 'IIIB'; else if (N === 1) st = 'IIIA';
      else st = { is: '0is', a: '0a', '1a': 'I', '1b': 'IIA', '2': 'IIA', '3': 'IIB' }[t];
      const lvl = st.startsWith('0') ? 0 : st === 'I' ? 1 : st.startsWith('II') && !st.startsWith('III') ? 2 : st.startsWith('III') ? 3 : 4;
      let cd;
      if (M) cd = 'Doença metastática: tratamento sistêmico.';
      else if (N === 0) cd = (t === 'is' || t === 'a' || (t === '1a' && +v.g === 1)) ? 'cN0 de baixo risco: vigilância inguinal.' : (has(v.g) || t !== '1a') ? 'cN0 com pT1b, G2+ ou maior: estadiamento linfonodal invasivo (biópsia dinâmica de linfonodo sentinela ou linfadenectomia inguinal modificada).' : 'Informe o grau para definir a conduta inguinal.';
      else if (N <= 2) cd = 'cN1–2: linfadenectomia inguinal radical ipsilateral (e avaliar pelve conforme pN).';
      else cd = 'cN3: quimioterapia neoadjuvante (TIP) seguida de linfadenectomia consolidativa nos respondedores.';
      return { score: st, unit: 'estádio', label: 'Estádio ' + st, lvl, rows: [['TNM', 'T' + t + ' N' + N + ' M' + M], ['Conduta inguinal (EAU-ASCO)', cd]], copy: 'Carcinoma de pênis T' + t + (has(v.g) ? ' G' + v.g : '') + ' N' + N + ' M' + M + ', estádio ' + st + '. ' + cd };
    },
    note: 'A presença de linfonodos é o principal fator prognóstico. No exame físico, linfonodo palpável persiste sendo avaliado por biópsia (PAAF guiada por USG), não com antibiótico prolongado.',
    src: [['UICC/AJCC TNM, 8ª edição'], ['EAU-ASCO Collaborative Guidelines on Penile Cancer (2023)', URO.pen]]
  });

  /* ======================= LITÍASE ======================= */
  S.push({
    id: 'stone', area: 'lit', name: 'S.T.O.N.E. nefrolitometria', short: 'Complexidade do cálculo renal e chance de stone-free na NLP (5–13)',
    tags: 'stone nefrolitometria nlp nefrolitotripsia percutanea complexidade stone free okhunov',
    fields: [
      n('l', 'Cálculo: maior comprimento', 'mm'), n('w', 'Cálculo: largura', 'mm'),
      n('tr', 'T: comprimento do trajeto (pele até o cálculo, média de 0°, 45° e 90°)', 'mm'),
      q('o', 'O: obstrução (hidronefrose)', [['Ausente ou leve', 1], ['Moderada ou grave', 2]]),
      q('nc', 'N: número de cálices acometidos', [['1 a 2', 1], ['3', 2], ['Coraliforme completo', 3]]),
      n('hu', 'E: densidade (essence)', 'UH')
    ],
    bands: [[5, 6, 'Baixa complexidade', 0], [7, 8, 'Complexidade moderada', 2], [9, 13, 'Alta complexidade', 3]],
    calc(v) {
      const ids = ['l', 'w', 'tr', 'o', 'nc', 'hu']; if (miss(v, ids)) return need(v, ids);
      const a = +v.l * +v.w, Sz = a < 400 ? 1 : a < 800 ? 2 : a < 1600 ? 3 : 4;
      const T = +v.tr <= 100 ? 1 : 2, E = +v.hu <= 950 ? 1 : 2;
      const t = Sz + T + +v.o + +v.nc + E, b = band(t, this.bands);
      return { score: t, of: 13, label: b[2], lvl: b[3], rows: [['S (área ' + fmt(a) + ' mm²)', Sz], ['T', T], ['O', v.o], ['N', v.nc], ['E', E]], copy: 'S.T.O.N.E. ' + t + '/13 (' + b[2].toLowerCase() + ').' };
    },
    note: 'Pegadinha de prova: o S.T.O.N.E. foi criado e validado para nefrolitotripsia percutânea (NLP), não para ureterorrenoscopia. Para cirurgia intrarrenal retrógrada, use o RUSS. A chance de stone-free cai progressivamente com o escore.',
    src: [['Okhunov Z et al. Urology 2013;81:1154'], ['EAU Guidelines: Urolithiasis', URO.lit]]
  });

  S.push({
    id: 'guy', area: 'lit', name: 'Guy’s Stone Score', short: 'Grau I–IV de complexidade para NLP',
    tags: 'guy guys stone score nlp complexidade coraliforme',
    fields: [q('g', 'Situação', [
      ['Cálculo único em cálice médio/inferior ou na pelve, anatomia simples', 1],
      ['Cálculo único em cálice superior; múltiplos cálculos com anatomia simples; ou cálculo único com anatomia anormal', 2],
      ['Múltiplos cálculos com anatomia anormal; cálculo em divertículo calicial; ou coraliforme parcial', 3],
      ['Coraliforme completo; ou qualquer cálculo em paciente com espinha bífida ou lesão medular', 4]
    ])],
    bands: [[1, 1, 'Grau I', 0, 'I'], [2, 2, 'Grau II', 1, 'II'], [3, 3, 'Grau III', 3, 'III'], [4, 4, 'Grau IV', 4, 'IV']],
    calc(v) {
      if (!has(v.g)) return { inc: true, msg: 'Escolha a situação' };
      const g = +v.g, b = this.bands[g - 1], sf = ['≈ 81%', '≈ 72%', '≈ 35%', '≈ 29%'][g - 1];
      return { score: ['I', 'II', 'III', 'IV'][g - 1], unit: 'Guy', label: b[2], lvl: b[3], rows: [['Stone-free após NLP (estudo original)', sf]], copy: 'Guy’s Stone Score grau ' + ['I', 'II', 'III', 'IV'][g - 1] + '.' };
    },
    src: [['Thomas K et al. Urology 2011;78:277'], ['EAU Guidelines: Urolithiasis', URO.lit]]
  });

  S.push({
    id: 'sresc', area: 'lit', name: 'S-ReSC (Seoul National University)', short: 'Seoul National University Renal Stone Complexity: número de sítios acometidos (1–9)',
    tags: 'sresc s-resc seoul national university nomograma complexidade nlp croes',
    img: 'sresc',
    fields: [h('Marque os sítios com cálculo (ver figura)'), c('s1', '1. Pelve renal'), c('s2', '2. Cálice maior superior'), c('s3', '3. Cálice maior inferior'), c('s4', '4. Cálice menor superior anterior'), c('s5', '5. Cálice menor superior posterior'), c('s6', '6. Cálice menor médio anterior'), c('s7', '7. Cálice menor médio posterior'), c('s8', '8. Cálice menor inferior anterior'), c('s9', '9. Cálice menor inferior posterior')],
    bands: [[1, 2, 'Baixa complexidade', 0], [3, 4, 'Complexidade moderada', 2], [5, 9, 'Alta complexidade', 3]],
    calc(v) {
      const t = ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9'].filter(k => v[k]).length;
      if (!t) return { inc: true, msg: 'Marque ao menos um sítio' };
      const b = band(t, this.bands); return { score: t, of: 9, label: b[2], lvl: b[3], copy: 'S-ReSC ' + t + '/9 (' + b[2].toLowerCase() + ').' };
    },
    note: 'O nomograma CROES para NLP (Smith A et al., J Urol 2013) usa carga litiásica, tratamento prévio, coraliforme, número e localização dos cálculos e volume do serviço; seus pontos vêm de uma régua gráfica e não são reproduzidos aqui.',
    src: [['Jeong CW et al. Korean J Urol 2013;54:93 (S-ReSC)'], ['EAU Guidelines: Urolithiasis', URO.lit]]
  });

  S.push({
    id: 'russ', area: 'lit', name: 'RUSS (Resorlu-Unsal)', short: 'Escore para cirurgia intrarrenal retrógrada (RIRS), 0–4',
    tags: 'russ resorlu unsal rirs ureterorrenoscopia flexivel stone free',
    fields: [c('a', 'Cálculo > 20 mm'), c('b', 'Cálculo em cálice inferior com ângulo infundibulopélvico < 45°'), c('c2', 'Cálculos em mais de um cálice'), c('d', 'Anatomia renal anormal')],
    bands: [[0, 1, 'Alta chance de stone-free', 0], [2, 2, 'Chance intermediária', 2], [3, 4, 'Baixa chance de stone-free', 3]],
    calc(v) { const t = ['a', 'b', 'c2', 'd'].filter(k => v[k]).length; const b = band(t, this.bands); return { score: t, of: 4, label: b[2], lvl: b[3], copy: 'RUSS ' + t + '/4 (' + b[2].toLowerCase() + ').' }; },
    note: 'Cada ponto reduz a chance de stone-free após RIRS. Anatomia anormal inclui rim em ferradura, ectópico e malrotado.',
    src: [['Resorlu B et al. Urology 2012;80:512'], ['EAU Guidelines: Urolithiasis', URO.lit]]
  });

  S.push({
    id: 'colica', area: 'lit', name: 'Dor na cólica renal', short: 'Escala numérica de dor e sinais de alerta para descompressão',
    tags: 'colica renal dor escala numerica analgesia sinais de alarme descompressao duplo j nefrostomia',
    fields: [
      q('d', 'Intensidade da dor (0 = sem dor, 10 = pior dor imaginável)', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(x => [String(x), x])),
      h('Sinais de alerta'), c('f', 'Febre ou sinais de infecção (sepse, leucocitose, piúria)'), c('u', 'Rim único funcional ou transplantado'), c('a', 'Obstrução bilateral, anúria ou insuficiência renal aguda'), c('r', 'Dor refratária à analgesia adequada'), c('g', 'Gestante'), c('s', 'Cálculo ureteral > 10 mm (baixa chance de eliminação)')
    ],
    bands: [[0, 0, 'Sem dor', 0], [1, 3, 'Dor leve', 1], [4, 6, 'Dor moderada', 2], [7, 10, 'Dor intensa', 3]],
    calc(v) {
      if (!has(v.d)) return { inc: true, msg: 'Informe a intensidade' };
      const b = band(+v.d, this.bands);
      const flags = ['f', 'u', 'a', 'r'].filter(k => v[k]);
      const rows = [['Analgesia (EAU)', 'AINE é primeira linha (ex.: diclofenaco, ibuprofeno, metamizol) se não houver contraindicação; paracetamol como alternativa; opioides como segunda linha.']];
      let lvl = b[3], label = b[2];
      if (v.f) { rows.unshift(['URGÊNCIA', 'Cálculo obstrutivo com infecção: descompressão urgente (cateter duplo J ou nefrostomia) e antibiótico; adiar o tratamento definitivo do cálculo.']); lvl = 4; label += ' · descompressão urgente'; }
      else if (flags.length) { rows.unshift(['Alerta', 'Indicação de descompressão ou tratamento ativo: rim único/transplantado, anúria/IRA ou dor refratária.']); lvl = Math.max(lvl, 3); label += ' · avaliar intervenção'; }
      if (v.g) rows.push(['Gestante', 'Primeira linha de imagem: ultrassonografia. Se intervenção, duplo J, nefrostomia ou ureteroscopia.']);
      if (v.s) rows.push(['Cálculo > 10 mm', 'Baixa chance de eliminação espontânea: considerar tratamento ativo.']);
      else rows.push(['Terapia expulsiva', 'Alfabloqueador para cálculo de ureter distal > 5 mm, se não houver indicação de intervenção.']);
      return { score: v.d, of: 10, label, lvl, rows, copy: 'Cólica renal: dor ' + v.d + '/10' + (flags.length || v.g || v.s ? '; sinais de alerta presentes' : '') + '.' };
    },
    src: [['EAU Guidelines: Urolithiasis (cólica renal e descompressão)', URO.lit], ['AUA/Endourological Society Guideline: Surgical management of stones (2016)', URO.aua]]
  });

  S.push({
    id: 'metab', area: 'lit', name: 'Risco metabólico de litíase', short: 'Checklist EAU de formador de alto risco e avaliação metabólica indicada',
    tags: 'litiase metabolica alto risco urina 24h avaliacao metabolica recorrencia',
    fields: [
      h('Fatores gerais'), c('a1', 'Início precoce (criança ou adolescente)'), c('a2', 'Antecedente familiar de litíase'), c('a3', 'Cálculo de brushita (fosfato ácido de cálcio)'), c('a4', 'Cálculo de ácido úrico ou urato'), c('a5', 'Cálculo de infecção (estruvita)'), c('a6', 'Rim único (anatômico ou funcional)'),
      h('Doenças associadas'), c('b1', 'Hiperparatireoidismo'), c('b2', 'Síndrome metabólica'), c('b3', 'Nefrocalcinose'), c('b4', 'Doença renal policística'), c('b5', 'Doença gastrointestinal (Crohn, ressecção intestinal, má absorção, cirurgia bariátrica)'), c('b6', 'Sarcoidose'), c('b7', 'Lesão medular ou bexiga neurogênica'),
      h('Causas genéticas ou anatômicas'), c('c1', 'Cistinúria, hiperoxalúria primária, acidose tubular renal tipo 1 ou outras genéticas'), c('c2', 'Rim em esponja medular'), c('c3', 'Estenose de JUP, divertículo calicial, rim em ferradura ou estenose ureteral'), c('c4', 'Refluxo vesicoureteral'), c('c5', 'Medicamentos litogênicos (topiramato, indinavir, suplementos de cálcio/vitamina D…)')
    ],
    calc(v) {
      const k = Object.keys(v).filter(x => /^[abc]\d$/.test(x) && v[x]);
      if (!k.length) return { score: 0, unit: 'fatores', label: 'Formador de baixo risco: avaliação básica', lvl: 0, rows: [['Avaliação básica (todos)', 'Análise do cálculo; urina I e urocultura; creatinina, cálcio (iônico), ácido úrico, sódio, potássio, hemograma e PCR.']], copy: 'Litíase sem fatores de alto risco: avaliação metabólica básica.' };
      return { score: k.length, unit: 'fatores', label: 'Formador de alto risco: avaliação metabólica específica', lvl: 3, rows: [['Avaliação específica', 'Urina de 24 h (duas coletas): volume, pH, cálcio, oxalato, ácido úrico, citrato, sódio, magnésio, creatinina (e cistina se suspeita); PTH se cálcio elevado; tratamento dirigido ao tipo de cálculo.']], copy: 'Litíase com ' + k.length + ' fator(es) de alto risco: indicada avaliação metabólica específica com urina de 24 h.' };
    },
    src: [['EAU Guidelines: Urolithiasis (avaliação metabólica e formadores de alto risco)', URO.lit], ['AUA Guideline: Medical management of kidney stones (2014, emenda 2019)', URO.aua]]
  });

  /* ======================= INFECÇÕES ======================= */
  const fg = {
    temp: x => x >= 41 ? 4 : x >= 39 ? 3 : x >= 38.5 ? 1 : x >= 36 ? 0 : x >= 34 ? 1 : x >= 32 ? 2 : x >= 30 ? 3 : 4,
    fc: x => x >= 180 ? 4 : x >= 140 ? 3 : x >= 110 ? 2 : x >= 70 ? 0 : x >= 55 ? 2 : x >= 40 ? 3 : 4,
    fr: x => x >= 50 ? 4 : x >= 35 ? 3 : x >= 25 ? 1 : x >= 12 ? 0 : x >= 10 ? 1 : x >= 6 ? 2 : 4,
    na: x => x >= 180 ? 4 : x >= 160 ? 3 : x >= 155 ? 2 : x >= 150 ? 1 : x >= 130 ? 0 : x >= 120 ? 2 : x >= 111 ? 3 : 4,
    k: x => x >= 7 ? 4 : x >= 6 ? 3 : x >= 5.5 ? 1 : x >= 3.5 ? 0 : x >= 3 ? 1 : x >= 2.5 ? 2 : 4,
    cr: x => x >= 3.5 ? 4 : x >= 2 ? 3 : x >= 1.5 ? 2 : x >= 0.6 ? 0 : 2,
    ht: x => x >= 60 ? 4 : x >= 50 ? 2 : x >= 46 ? 1 : x >= 30 ? 0 : x >= 20 ? 2 : 4,
    leu: x => x >= 40 ? 4 : x >= 20 ? 2 : x >= 15 ? 1 : x >= 3 ? 0 : x >= 1 ? 2 : 4,
    bic: x => x >= 52 ? 4 : x >= 41 ? 3 : x >= 32 ? 1 : x >= 22 ? 0 : x >= 18 ? 2 : x >= 15 ? 3 : 4
  };
  const FGL = { temp: 'Temperatura', fc: 'Frequência cardíaca', fr: 'Frequência respiratória', na: 'Sódio', k: 'Potássio', cr: 'Creatinina', ht: 'Hematócrito', leu: 'Leucócitos', bic: 'Bicarbonato' };
  S.push({
    id: 'fgsi', area: 'inf', name: 'FGSI (Fournier)', short: 'Fournier’s Gangrene Severity Index (0–36): mortalidade na gangrena de Fournier',
    tags: 'fournier fgsi gangrena fasciite necrotizante perineal mortalidade laor',
    fields: [n('temp', 'Temperatura', '°C'), n('fc', 'Frequência cardíaca', 'bpm'), n('fr', 'Frequência respiratória', 'irpm'), n('na', 'Sódio', 'mEq/L'), n('k', 'Potássio', 'mEq/L'), n('cr', 'Creatinina', 'mg/dL'), n('ht', 'Hematócrito', '%'), n('leu', 'Leucócitos', '× 1.000/mm³'), n('bic', 'Bicarbonato sérico', 'mEq/L')],
    bands: [[0, 9, '≤ 9: sobrevida provável (≈ 78%)', 1], [10, 36, '> 9: mortalidade elevada (≈ 75%)', 4]],
    calc(v) {
      const ids = Object.keys(fg); if (miss(v, ids)) return need(v, ids);
      const pts = ids.map(i => [i, fg[i](+v[i])]); const t = pts.reduce((a, b) => a + b[1], 0); const b = band(t, this.bands);
      return { score: t, of: 36, label: b[2], lvl: b[3], rows: pts.filter(p => p[1]).map(p => [FGL[p[0]] + ' (' + v[p[0]] + ')', '+' + p[1]]), copy: 'FGSI ' + t + ' (' + (t > 9 ? 'alto risco de óbito' : 'menor risco') + ').' };
    },
    note: 'O FGSI não substitui o tratamento: Fournier exige desbridamento cirúrgico amplo e urgente, antibiótico de largo espectro e suporte intensivo. O UFGSI (Uludağ) acrescenta idade > 60 e extensão da doença.',
    src: [['Laor E et al. J Urol 1995;154:89'], ['EAU Guidelines: Urological infections (gangrena de Fournier)', URO.inf]]
  });

  S.push({
    id: 'lrinec', area: 'inf', name: 'LRINEC', short: 'Laboratory Risk Indicator for Necrotizing Fasciitis (0–13)',
    tags: 'lrinec fasciite necrotizante fournier partes moles laboratorio',
    fields: [n('pcr', 'Proteína C reativa', 'mg/L'), n('leu', 'Leucócitos', '× 1.000/mm³'), n('hb', 'Hemoglobina', 'g/dL'), n('na', 'Sódio', 'mEq/L'), n('cr', 'Creatinina', 'mg/dL'), n('gl', 'Glicose', 'mg/dL')],
    bands: [[0, 5, 'Baixo risco (< 50%)', 1], [6, 7, 'Risco intermediário (50–75%)', 2], [8, 13, 'Alto risco (> 75%)', 4]],
    calc(v) {
      const ids = ['pcr', 'leu', 'hb', 'na', 'cr', 'gl']; if (miss(v, ids)) return need(v, ids);
      const p = [['PCR ≥ 150 mg/L', +v.pcr >= 150 ? 4 : 0], ['Leucócitos', +v.leu > 25 ? 2 : +v.leu >= 15 ? 1 : 0], ['Hemoglobina', +v.hb < 11 ? 2 : +v.hb <= 13.5 ? 1 : 0], ['Sódio < 135', +v.na < 135 ? 2 : 0], ['Creatinina > 1,6', +v.cr > 1.6 ? 2 : 0], ['Glicose > 180', +v.gl > 180 ? 1 : 0]];
      const t = p.reduce((a, b) => a + b[1], 0), b = band(t, this.bands);
      return { score: t, of: 13, label: b[2], lvl: b[3], rows: p.filter(x => x[1]).map(x => [x[0], '+' + x[1]]), copy: 'LRINEC ' + t + '/13 (' + b[2].toLowerCase() + ' de fasciite necrotizante).' };
    },
    note: 'Atenção: PCR em mg/L (mg/dL × 10). LRINEC baixo não exclui fasciite necrotizante: o diagnóstico é clínico e cirúrgico.',
    src: [['Wong CH et al. Crit Care Med 2004;32:1535'], ['EAU Guidelines: Urological infections', URO.inf]]
  });

  /* ======================= TRAUMA ======================= */
  const AAST = {
    rim: [['Hematoma subcapsular e/ou contusão parenquimatosa, sem laceração', 1], ['Hematoma perirrenal confinado à fáscia de Gerota; laceração ≤ 1 cm sem extravasamento urinário', 2], ['Laceração > 1 cm sem lesão do sistema coletor; ou lesão vascular/sangramento ativo contido na fáscia de Gerota', 3], ['Laceração até o sistema coletor com extravasamento; lesão da pelve ou disrupção da JUP; lesão de artéria ou veia segmentar; sangramento ativo além da Gerota; infarto segmentar ou total por trombose', 4], ['Laceração ou avulsão da artéria ou veia renal principal (hilo); rim desvascularizado com sangramento ativo; rim fragmentado (shattered)', 5]],
    ureter: [['Hematoma ou contusão sem desvascularização', 1], ['Transecção < 50%', 2], ['Transecção ≥ 50%', 3], ['Transecção completa com < 2 cm de desvascularização', 4], ['Avulsão com > 2 cm de desvascularização', 5]],
    bexiga: [['Contusão, hematoma intramural ou laceração de espessura parcial', 1], ['Laceração extraperitoneal < 2 cm', 2], ['Laceração extraperitoneal ≥ 2 cm ou intraperitoneal < 2 cm', 3], ['Laceração intraperitoneal ≥ 2 cm', 4], ['Laceração intra ou extraperitoneal que atinge colo vesical ou óstio ureteral (trígono)', 5]],
    uretra: [['Contusão: sangue no meato, uretrografia normal', 1], ['Estiramento: alongamento sem extravasamento', 2], ['Ruptura parcial: extravasamento com contraste chegando à bexiga', 3], ['Ruptura completa com separação < 2 cm', 4], ['Ruptura completa com separação ≥ 2 cm, ou extensão à próstata ou vagina', 5]],
    testiculo: [['Contusão ou hematoma', 1], ['Laceração subclínica da túnica albugínea', 2], ['Laceração da túnica albugínea com perda < 50% do parênquima', 3], ['Laceração maior da albugínea com perda ≥ 50% do parênquima', 4], ['Destruição total ou avulsão testicular', 5]],
    escroto: [['Contusão', 1], ['Laceração < 25% do diâmetro escrotal', 2], ['Laceração ≥ 25% do diâmetro escrotal', 3], ['Avulsão < 50%', 4], ['Avulsão ≥ 50%', 5]],
    penis: [['Laceração cutânea ou contusão', 1], ['Laceração da fáscia de Buck (corpo cavernoso) sem perda de tecido', 2], ['Avulsão cutânea; laceração da glande ou meato; defeito cavernoso ou uretral < 2 cm', 3], ['Penectomia parcial; defeito cavernoso ou uretral ≥ 2 cm', 4], ['Penectomia total', 5]]
  };
  const AC = {
    rim: ['Conservador', 'Conservador', 'Conservador (angioembolização se sangramento ativo)', 'Conservador se estável, com angioembolização e/ou duplo J conforme o caso; exploração se instável', 'Instável: exploração cirúrgica; estável selecionado: conservador/angioembolização'],
    ureter: ['Observação ou duplo J', 'Duplo J ou reparo primário', 'Reparo (ureteroureterostomia, reimplante) conforme o nível', 'Reparo cirúrgico; controle de danos com nefrostomia se instável', 'Reparo complexo (reimplante com psoas/Boari, interposição) ou nefrostomia e reparo tardio'],
    bexiga: ['Sondagem vesical', 'Extraperitoneal: sonda vesical por 10–14 dias', 'Extraperitoneal sem complicador: sonda; intraperitoneal: rafia cirúrgica', 'Rafia cirúrgica', 'Rafia cirúrgica com atenção a colo e ureteres'],
    uretra: ['Observação/sonda', 'Sonda vesical', 'Cistostomia ou realinhamento endoscópico', 'Cistostomia suprapúbica; uretroplastia tardia ou realinhamento primário selecionado', 'Cistostomia e reconstrução tardia'],
    testiculo: ['Conservador', 'Conservador/exploração conforme USG', 'Exploração e rafia da albugínea', 'Exploração, desbridamento e rafia', 'Orquiectomia'],
    escroto: ['Conservador', 'Rafia primária', 'Rafia primária', 'Desbridamento e reconstrução', 'Desbridamento, enxerto ou retalho'],
    penis: ['Conservador', 'Rafia da albugínea (fratura peniana: cirurgia precoce)', 'Reconstrução', 'Reconstrução', 'Reconstrução complexa / faloplastia tardia']
  };
  const ORG = [['Rim', 'rim'], ['Ureter', 'ureter'], ['Bexiga', 'bexiga'], ['Uretra', 'uretra'], ['Testículo', 'testiculo'], ['Escroto', 'escroto'], ['Pênis', 'penis']];
  S.push({
    id: 'aast', area: 'trauma', name: 'AAST: trauma urogenital', short: 'Graus I–V da AAST para rim (2018), ureter, bexiga, uretra, testículo, escroto e pênis',
    tags: 'aast trauma renal rim ureter bexiga uretra testiculo escroto penis grau lesao',
    fields: [q('o', 'Órgão', ORG)].concat(ORG.map(([nm, k]) => Object.assign(q('g_' + k, 'Achado (' + nm.toLowerCase() + ')', AAST[k]), { show: v => v.o === k }))),
    calc(v) {
      if (!has(v.o)) return { inc: true, msg: 'Escolha o órgão' };
      const g = v['g_' + v.o]; if (!has(g)) return { inc: true, msg: 'Escolha o achado' };
      const R = ['I', 'II', 'III', 'IV', 'V'][g - 1], org = ORG.find(x => x[1] === v.o)[0];
      return { score: R, unit: 'grau', label: org + ': grau ' + R, lvl: [0, 1, 2, 3, 4][g - 1], rows: [['Conduta habitual', AC[v.o][g - 1]]], copy: 'Trauma de ' + org.toLowerCase() + ' grau ' + R + ' (AAST).' };
    },
    note: 'Avance um grau para lesões múltiplas no mesmo órgão (até o grau III). No rim, a conduta depende sobretudo da estabilidade hemodinâmica: a maioria dos traumas renais, inclusive grau IV e V selecionados, é tratada de forma conservadora.',
    src: [['Kozar RA et al. J Trauma Acute Care Surg 2018;85:1119 (AAST rim 2018)'], ['Moore EE et al. J Trauma 1992;33:337 e 1995 (AAST ureter, bexiga, uretra, genitais)'], ['EAU Guidelines: Urological trauma', URO.tr], ['AUA Guideline: Urotrauma (2020)', URO.aua]]
  });

  /* ======================= PERIOPERATÓRIO ======================= */
  S.push({
    id: 'clavien', area: 'periop', name: 'Clavien-Dindo', short: 'Classificação de complicações cirúrgicas (I a V) para auditoria e M&M',
    tags: 'clavien dindo complicacoes cirurgicas morbimortalidade auditoria portfolio',
    fields: [
      q('g', 'Tratamento necessário para a complicação', [
        ['I: qualquer desvio do pós-operatório normal sem necessidade de farmacoterapia (exceto antieméticos, antipiréticos, analgésicos, diuréticos, eletrólitos, fisioterapia) ou intervenção; inclui infecção de ferida aberta à beira do leito', 1],
        ['II: necessidade de medicamentos além dos permitidos no grau I, transfusão ou nutrição parenteral', 2],
        ['IIIa: intervenção cirúrgica, endoscópica ou radiológica sem anestesia geral', 3],
        ['IIIb: intervenção sob anestesia geral', 4],
        ['IVa: complicação com risco de vida com disfunção de um órgão (inclui diálise), exigindo UTI', 5],
        ['IVb: disfunção de múltiplos órgãos', 6],
        ['V: óbito', 7]
      ]),
      c('d', 'Sufixo “d”: paciente recebe alta com a complicação (incapacidade)')
    ],
    calc(v) {
      if (!has(v.g)) return { inc: true, msg: 'Escolha o grau' };
      const L = ['I', 'II', 'IIIa', 'IIIb', 'IVa', 'IVb', 'V'][v.g - 1], lv = [0, 1, 2, 3, 4, 4, 4][v.g - 1];
      const tx = L + (v.d && v.g < 7 ? '-d' : '');
      return { score: tx, unit: 'grau', label: v.g <= 2 ? 'Complicação menor' : 'Complicação maior (≥ III)', lvl: lv, rows: [['Exemplos urológicos', ['Íleo leve, febre tratada com antitérmico', 'ITU tratada com antibiótico, transfusão', 'Duplo J ou nefrostomia sob sedação/local', 'Reintervenção sob anestesia geral', 'IRA com diálise, AVC', 'Choque séptico com falência múltipla', 'Óbito'][v.g - 1]]], copy: 'Complicação Clavien-Dindo ' + tx + '.' };
    },
    note: 'Classifique pelo tratamento que a complicação exigiu, não pela gravidade percebida. Complicações maiores = grau ≥ III. Para somar várias complicações do mesmo paciente, use o Comprehensive Complication Index (CCI).',
    src: [['Dindo D, Demartines N, Clavien PA. Ann Surg 2004;240:205'], ['Mitropoulos D et al. Eur Urol Focus 2018;4:608 (recomendações EAU para relato de complicações)']]
  });

  S.push({
    id: 'charlson', area: 'periop', name: 'Índice de Comorbidade de Charlson', short: 'Charlson Comorbidity Index ajustado à idade e sobrevida estimada em 10 anos',
    tags: 'charlson cci comorbidade sobrevida fragilidade pre operatorio expectativa de vida',
    fields: [
      q('age', 'Idade', [['< 50 anos', 0], ['50–59', 1], ['60–69', 2], ['70–79', 3], ['≥ 80', 4]]),
      h('1 ponto'), c('im', 'Infarto do miocárdio prévio'), c('icc', 'Insuficiência cardíaca congestiva'), c('dvp', 'Doença vascular periférica (ou aneurisma ≥ 6 cm)'), c('avc', 'AVC ou AIT'), c('dem', 'Demência'), c('dpoc', 'Doença pulmonar crônica'), c('col', 'Doença do tecido conjuntivo'), c('ulc', 'Úlcera péptica'), c('fig1', 'Hepatopatia leve (hepatite crônica, cirrose sem hipertensão portal)'), c('dm1', 'Diabetes sem lesão de órgão-alvo'),
      h('2 pontos'), c('hemi', 'Hemiplegia'), c('irc', 'Doença renal moderada a grave (Cr > 3, diálise, transplante)'), c('dm2', 'Diabetes com lesão de órgão-alvo'), c('tu', 'Tumor sólido não metastático (últimos 5 anos)'), c('leuc', 'Leucemia'), c('linf', 'Linfoma'),
      h('3 e 6 pontos'), c('fig3', 'Hepatopatia moderada a grave (3)'), c('met', 'Tumor sólido metastático (6)'), c('aids', 'AIDS (6)')
    ],
    calc(v) {
      if (!has(v.age)) return { inc: true, msg: 'Informe a idade' };
      let t = +v.age;
      ['im', 'icc', 'dvp', 'avc', 'dem', 'dpoc', 'col', 'ulc'].forEach(k => v[k] && t++);
      ['hemi', 'irc', 'leuc', 'linf'].forEach(k => v[k] && (t += 2));
      t += v.fig3 ? 3 : v.fig1 ? 1 : 0;
      t += v.dm2 ? 2 : v.dm1 ? 1 : 0;
      t += v.met ? 6 : v.tu ? 2 : 0;
      t += v.aids ? 6 : 0;
      const s10 = Math.pow(0.983, Math.exp(t * 0.9)) * 100;
      const lvl = t <= 2 ? 0 : t <= 4 ? 2 : t <= 6 ? 3 : 4;
      return { score: t, label: 'Sobrevida estimada em 10 anos ' + (s10 < 1 ? '< 1%' : '≈ ' + fmt(s10) + '%'), lvl, rows: [['Pontos pela idade', v.age]], copy: 'Charlson ajustado à idade: ' + t + ' (sobrevida estimada em 10 anos ' + (s10 < 1 ? '< 1%' : '≈ ' + fmt(s10) + '%') + ').' };
    },
    note: 'Itens hierárquicos contam só uma vez (ex.: diabetes com lesão de órgão-alvo substitui o sem lesão; metástase substitui tumor não metastático). A EAU recomenda avaliar comorbidade e expectativa de vida (Charlson, G8 para idosos) antes de decidir tratamento curativo no câncer de próstata.',
    src: [['Charlson ME et al. J Chronic Dis 1987;40:373'], ['Charlson M et al. J Clin Epidemiol 1994;47:1245 (ajuste por idade)'], ['EAU Guidelines: Prostate cancer (expectativa de vida e saúde)', URO.pca]]
  });

  S.push({
    id: 'funcaorenal', area: 'periop', name: 'Função renal (TFG e clearance)', short: 'TFG por CKD-EPI 2021, clearance por Cockcroft-Gault, Schwartz pediátrico e estágio KDIGO',
    tags: 'funcao renal tfg egfr ckd-epi cockcroft gault clearance creatinina kdigo drc schwartz contraste cisplatina ajuste de dose',
    fields: [
      q('sexo', 'Sexo', [['Masculino', 'm'], ['Feminino', 'f']]),
      n('age', 'Idade', 'anos'), n('cr', 'Creatinina sérica', 'mg/dL'),
      h('Opcionais'), n('peso', 'Peso (para Cockcroft-Gault)', 'kg'), n('alt', 'Altura (para Schwartz, menores de 18 anos)', 'cm'), n('acr', 'Relação albumina/creatinina urinária', 'mg/g')
    ],
    bands: [[90, 999, 'G1: normal ou alta (≥ 90)', 0, 'G1'], [60, 89.99, 'G2: levemente reduzida (60–89)', 0, 'G2'], [45, 59.99, 'G3a: leve a moderada (45–59)', 1, 'G3a'], [30, 44.99, 'G3b: moderada a grave (30–44)', 2, 'G3b'], [15, 29.99, 'G4: gravemente reduzida (15–29)', 3, 'G4'], [0, 14.99, 'G5: falência renal (< 15)', 4, 'G5']],
    calc(v) {
      const ids = ['sexo', 'age', 'cr']; if (miss(v, ids)) return need(v, ids);
      const f = v.sexo === 'f', age = +v.age, cr = +v.cr; if (!(cr > 0)) return { inc: true, msg: 'Creatinina inválida' };
      let g, met;
      if (age < 18) {
        if (!has(v.alt)) return { inc: true, msg: 'Menor de 18 anos: informe a altura (Schwartz)' };
        g = 0.413 * +v.alt / cr; met = 'Schwartz à beira do leito (pediátrico)';
      } else {
        const k = f ? 0.7 : 0.9, a = f ? -0.241 : -0.302;
        g = 142 * Math.pow(Math.min(cr / k, 1), a) * Math.pow(Math.max(cr / k, 1), -1.2) * Math.pow(0.9938, age) * (f ? 1.012 : 1); met = 'CKD-EPI 2021 (sem raça)';
      }
      const b = this.bands.find(x => g >= x[0] && g <= x[1]) || this.bands[5];
      const rows = [['Método da TFG', met]];
      let cg = null;
      if (has(v.peso) && age >= 18) { cg = (140 - age) * +v.peso / (72 * cr) * (f ? 0.85 : 1); rows.push(['Clearance (Cockcroft-Gault)', fmt(cg) + ' mL/min']); }
      if (has(v.acr)) { const x = +v.acr; rows.push(['Albuminúria (KDIGO)', x < 30 ? 'A1: normal a levemente aumentada (< 30 mg/g)' : x <= 300 ? 'A2: moderadamente aumentada (30–300 mg/g)' : 'A3: gravemente aumentada (> 300 mg/g)']); }
      if (g < 30) rows.push(['Contraste iodado', 'TFG < 30: alto risco de lesão renal por contraste. Hidratação profilática e reavaliar a necessidade; suspender metformina (ESUR).']);
      else if (g < 45) rows.push(['Contraste iodado', 'TFG 30–44: hidratação se contraste intra-arterial de primeira passagem (ESUR).']);
      if (g < 30) rows.push(['Gadolínio', 'Usar apenas agentes do grupo II (macrocíclicos) e na menor dose (risco de fibrose sistêmica nefrogênica).']);
      const ref = cg !== null ? cg : g;
      if (ref < 60) rows.push(['Cisplatina', (cg !== null ? 'Clearance' : 'TFG') + ' < 60 mL/min: em geral inelegível para dose plena (critérios de Galsky), relevante em bexiga e testículo.']);
      if (g < 45) rows.push(['Nitrofurantoína', 'Evitar com TFG < 45 (menor eficácia e mais toxicidade); contraindicada abaixo de 30.']);
      return { score: fmt(g), unit: 'mL/min/1,73 m²', label: b[2], lvl: b[3], rows, copy: 'Creatinina ' + v.cr + ' mg/dL; TFG ' + fmt(g) + ' mL/min/1,73 m² (' + met + '), ' + b[4] + (cg !== null ? '; Cockcroft-Gault ' + fmt(cg) + ' mL/min' : '') + '.' };
    },
    note: 'Fórmulas valem só para creatinina estável: na lesão renal aguda elas superestimam a função. Use a CKD-EPI para estadiar a DRC e decidir exames com contraste; para ajuste de dose de medicamentos, siga a bula, que muitas vezes se baseia no Cockcroft-Gault. Após nefrectomia, a creatinina leva alguns dias para se estabilizar.',
    src: [['Inker LA et al. N Engl J Med 2021;385:1737 (CKD-EPI 2021)'], ['Cockcroft DW, Gault MH. Nephron 1976;16:31'], ['Schwartz GJ et al. J Am Soc Nephrol 2009;20:629'], ['KDIGO 2024 Clinical Practice Guideline for CKD', 'https://kdigo.org/guidelines/ckd-evaluation-and-management/'], ['ESUR Contrast Media Guidelines', 'https://www.esur.org/esur-guidelines-on-contrast-agents/'], ['Galsky MD et al. J Clin Oncol 2011;29:2432 (inelegibilidade à cisplatina)']]
  });

  const GUIDE0 = {};
  /* ======================= NOVOS (v4) ======================= */
  S.push({
    id: 'diario', area: 'hpb', name: 'Diário miccional e noctúria', short: 'Poliúria global, poliúria noturna (NPi) e capacidade vesical noturna (NBCi) a partir do diário miccional',
    tags: 'diario miccional frequencia volume nocturia noctúria poliuria noturna npi nbci capacidade vesical noturna',
    fields: [
      n('age', 'Idade', 'anos'), n('peso', 'Peso', 'kg'),
      h('Médias do diário (dias completos)'),
      n('v24', 'Volume urinado em 24 h', 'mL'),
      n('vn', 'Volume noturno (micções após deitar + 1ª micção ao acordar)', 'mL'),
      n('mvv', 'Maior volume urinado em uma micção', 'mL'),
      n('nd', 'Micções durante o dia (acordado)', 'nº'),
      n('nn', 'Micções à noite (acordou para urinar; não conte a 1ª da manhã)', 'nº')
    ],
    calc(v) {
      const ids = ['age', 'v24', 'vn', 'mvv', 'nn']; if (miss(v, ids)) return need(v, ids);
      const age = +v.age, v24 = +v.v24, vn = +v.vn, mvv = +v.mvv, nn = +v.nn;
      if (!(v24 > 0 && mvv > 0)) return { inc: true, msg: 'Verifique os volumes' };
      const npi = vn / v24, lim = age > 65 ? 0.33 : 0.20;
      const ni = vn / mvv, pnv = ni - 1, nbci = nn - pnv;
      const polyG = has(v.peso) ? v24 > 40 * +v.peso : v24 > 3000;
      const polyN = npi > lim, lowCap = nbci > 0 && nn >= 1;
      const causes = [polyG && 'poliúria global', polyN && 'poliúria noturna', lowCap && 'capacidade vesical noturna reduzida'].filter(Boolean);
      const rows = [
        ['Poliúria global', (polyG ? 'Sim' : 'Não') + ' (' + fmt(v24) + ' mL/24 h' + (has(v.peso) ? '; limite 40 mL/kg = ' + fmt(40 * +v.peso) + ' mL' : '; limite usado 3.000 mL, informe o peso') + ')'],
        ['Índice de poliúria noturna (NPi)', fmt(npi * 100) + '% (limite ' + (age > 65 ? '33% acima de 65 anos' : '20% em jovens') + ')'],
        ['Índice de noctúria (Ni)', fmt(ni, 2) + (ni > 1.5 ? ' (> 1,5: a urina noturna excede a capacidade)' : '')],
        ['NBCi (capacidade vesical noturna)', fmt(nbci, 2) + (lowCap ? ' (> 0: capacidade noturna reduzida)' : '')]
      ];
      if (has(v.nd)) rows.push(['Frequência diurna', v.nd + ' micções' + (+v.nd > 8 ? ' (aumentada: > 8)' : '')]);
      const label = !causes.length ? (nn >= 2 ? 'Noctúria sem causa clara no diário' : 'Sem poliúria nem noctúria relevante') : (causes.length > 1 ? 'Noctúria mista: ' : 'Noctúria por ') + causes.join(' + ');
      return { score: nn, unit: 'micções/noite', label, lvl: nn >= 2 ? 2 : nn === 1 ? 1 : 0, rows, copy: 'Diário miccional: ' + fmt(v24) + ' mL/24 h, NPi ' + fmt(npi * 100) + '%, ' + nn + ' micção(ões)/noite, NBCi ' + fmt(nbci, 2) + '. ' + label + '.' };
    },
    note: 'Noctúria clinicamente relevante costuma ser ≥ 2 micções por noite. Poliúria noturna pede avaliação de insuficiência cardíaca, edema, apneia do sono, ingestão hídrica noturna e diuréticos; desmopressina só após afastar contraindicações (hiponatremia, risco em idosos). Capacidade noturna reduzida aponta para bexiga hiperativa ou obstrução.',
    src: [['van Kerrebroeck P et al. Neurourol Urodyn 2002;21:179 (terminologia ICS da noctúria)'], ['Weiss JP, Blaivas JG. J Urol 2000;163:5 (índices Ni, NPi, NBCi)'], ['EAU Guidelines: Management of non-neurogenic male LUTS (diário miccional e noctúria)', URO.luts]]
  });

  const PROB = [['Nenhum problema', 100], ['Problema muito pequeno', 75], ['Problema pequeno', 50], ['Problema moderado', 25], ['Problema grande', 0]];
  const RATE = [['Muito ruim ou nenhuma', 0], ['Ruim', 25], ['Regular', 50], ['Boa', 75], ['Muito boa', 100]];
  S.push({
    id: 'epic26', area: 'onco', sub: 'Próstata', name: 'EPIC-26', short: 'Qualidade de vida após tratamento do câncer de próstata: incontinência, sintomas irritativos, intestino, sexual e hormonal (0–100)',
    tags: 'epic 26 epic-26 qualidade de vida prostatectomia radioterapia incontinencia funcao sexual intestinal hormonal',
    intro: 'Últimas 4 semanas. Escore de 0 a 100 em cada domínio: quanto maior, melhor a função.',
    fields: [
      h('Função urinária'),
      q('u1', '1. Com que frequência perdeu urina?', [['Mais de 1 vez por dia', 0], ['Cerca de 1 vez por dia', 25], ['Mais de 1 vez por semana', 50], ['Cerca de 1 vez por semana', 75], ['Raramente ou nunca', 100]]),
      q('u2', '2. Qual descreve melhor seu controle urinário?', [['Nenhum controle', 0], ['Gotejamento frequente', 33], ['Gotejamento ocasional', 67], ['Controle total', 100]]),
      q('u3', '3. Quantos absorventes ou fraldas usou por dia, em geral?', [['Nenhum', 100], ['1 por dia', 67], ['2 por dia', 33], ['3 ou mais por dia', 0]]),
      q('u4a', '4a. Quanto é um problema: gotejamento ou perda de urina', PROB),
      q('u4b', '4b. Dor ou ardor para urinar', PROB),
      q('u4c', '4c. Sangramento ao urinar', PROB),
      q('u4d', '4d. Jato fraco ou esvaziamento incompleto', PROB),
      q('u4e', '4e. Necessidade de urinar com frequência durante o dia', PROB),
      q('u5', '5. No geral, quanto sua função urinária tem sido um problema?', PROB),
      h('Função intestinal'),
      q('i6a', '6a. Urgência para evacuar', PROB), q('i6b', '6b. Aumento da frequência das evacuações', PROB), q('i6c', '6c. Perda de controle das fezes', PROB), q('i6d', '6d. Fezes com sangue', PROB), q('i6e', '6e. Dor abdominal, pélvica ou retal', PROB),
      q('i7', '7. No geral, quanto seu hábito intestinal tem sido um problema?', PROB),
      h('Função sexual'),
      q('s8a', '8a. Como avalia sua capacidade de ter ereção?', RATE),
      q('s8b', '8b. Como avalia sua capacidade de atingir o orgasmo?', RATE),
      q('s9', '9. Qualidade habitual das ereções', [['Nenhuma ereção', 0], ['Não firme o bastante para qualquer atividade sexual', 33], ['Firme o bastante só para masturbação e preliminares', 67], ['Firme o bastante para relação sexual', 100]]),
      q('s10', '10. Frequência das ereções quando desejou', [['Nunca tive ereção quando quis', 0], ['Menos da metade das vezes', 25], ['Cerca de metade das vezes', 50], ['Mais da metade das vezes', 75], ['Sempre que quis', 100]]),
      q('s11', '11. No geral, como avalia sua capacidade de função sexual?', RATE),
      q('s12', '12. No geral, quanto sua função sexual tem sido um problema?', PROB),
      h('Função hormonal'),
      q('h13a', '13a. Ondas de calor', PROB), q('h13b', '13b. Sensibilidade ou aumento das mamas', PROB), q('h13c', '13c. Sentir-se deprimido', PROB), q('h13d', '13d. Falta de energia', PROB), q('h13e', '13e. Mudança de peso corporal', PROB)
    ],
    calc(v) {
      const D = [['Incontinência urinária', ['u1', 'u2', 'u3', 'u4a'], 'inc'], ['Irritativo/obstrutivo urinário', ['u4b', 'u4c', 'u4d', 'u4e'], 'irr'], ['Intestinal', ['i6a', 'i6b', 'i6c', 'i6d', 'i6e', 'i7'], 'int'], ['Sexual', ['s8a', 's8b', 's9', 's10', 's11', 's12'], 'sex'], ['Hormonal', ['h13a', 'h13b', 'h13c', 'h13d', 'h13e'], 'hor']];
      const res = D.map(([nm, ids]) => { const s = sum(v, ids); return [nm, s === null ? null : s / ids.length]; });
      const done = res.filter(r => r[1] !== null);
      if (!done.length) return { inc: true, msg: 'Responda todos os itens de pelo menos um domínio' };
      const main = done[0];
      const rows = res.map(r => [r[0], r[1] === null ? 'incompleto' : fmt(r[1]) + ' / 100']);
      const low = Math.min(...done.map(r => r[1]));
      return { score: fmt(main[1]), of: 100, label: main[0] + (done.length > 1 ? ' · pior domínio ' + fmt(low) : ''), lvl: -1, rows, copy: 'EPIC-26: ' + rows.map(r => r[0] + ' ' + r[1]).join('; ') + '.' };
    },
    note: 'Não há pontos de corte: compare com o basal do paciente. Diferenças mínimas importantes: incontinência 6–9, irritativo 5–7, intestinal 4–6, sexual 10–12, hormonal 4–6 pontos. Tradução livre para uso clínico; em pesquisa, use a versão validada em português.',
    src: [['Szymanski KM et al. Urology 2010;76:1245 (EPIC-26)'], ['Skolarus TA et al. Urology 2015;85:101 (diferenças mínimas importantes)'], ['EAU Guidelines: Prostate cancer (qualidade de vida)', URO.pca]]
  });

  S.push({
    id: 'imdc', area: 'onco', sub: 'Rim', name: 'IMDC (Heng)', short: 'Risco do carcinoma de células renais metastático para escolher a terapia sistêmica de 1ª linha',
    tags: 'imdc heng carcinoma renal metastatico risco favoravel intermediario ruim terapia sistemica',
    fields: [
      c('kps', 'Karnofsky < 80%'), c('tempo', 'Menos de 1 ano entre o diagnóstico e o início da terapia sistêmica'),
      c('hb', 'Hemoglobina abaixo do limite inferior normal'), c('ca', 'Cálcio corrigido acima do limite superior (Ca + 0,8 × (4 − albumina))'),
      c('neu', 'Neutrófilos acima do limite superior'), c('pla', 'Plaquetas acima do limite superior')
    ],
    bands: [[0, 0, 'Risco favorável', 0], [1, 2, 'Risco intermediário', 2], [3, 6, 'Risco ruim', 4]],
    calc(v) {
      const t = ['kps', 'tempo', 'hb', 'ca', 'neu', 'pla'].filter(k => v[k]).length, b = band(t, this.bands);
      const os = ['≈ 43 meses', '≈ 22,5 meses', '≈ 7,8 meses'][t === 0 ? 0 : t <= 2 ? 1 : 2];
      const tx = t === 0 ? 'Combinação com imunoterapia (pembrolizumabe + axitinibe ou lenvatinibe, nivolumabe + cabozantinibe); em casos selecionados, TKI isolado ou vigilância.' : 'Combinação com imunoterapia: nivolumabe + ipilimumabe ou imunoterapia + TKI (pembrolizumabe + axitinibe ou lenvatinibe, nivolumabe + cabozantinibe).';
      return { score: t, of: 6, label: b[2], lvl: b[3], rows: [['Sobrevida mediana (estudo original)', os], ['1ª linha sugerida (EAU)', tx]], copy: 'IMDC ' + t + ' fator(es): ' + b[2].toLowerCase() + '.' };
    },
    note: 'A sobrevida mediana vem da era dos antiangiogênicos (Heng 2009); com imunoterapia os números são maiores. Nefrectomia citorredutora imediata é cada vez menos indicada, sobretudo no risco ruim.',
    src: [['Heng DY et al. J Clin Oncol 2009;27:5794'], ['EAU Guidelines: Renal cell carcinoma (terapia sistêmica)', URO.rcc]]
  });

  S.push({
    id: 'cueto', area: 'onco', sub: 'Bexiga', name: 'CUETO (pacientes com BCG)', short: 'Risco de recorrência (0–16) e progressão (0–14) do NMIBC tratado com BCG',
    tags: 'cueto bcg bexiga nmibc recorrencia progressao fernandez gomez',
    fields: [
      q('sx', 'Sexo', [['Masculino', 'm'], ['Feminino', 'f']]),
      q('age', 'Idade', [['< 60 anos', 0], ['60–70 anos', 1], ['> 70 anos', 2]]),
      q('rec', 'Tumor recidivado?', [['Não (primário)', 0], ['Sim', 1]]),
      q('n', 'Número de tumores', [['≤ 3', 0], ['> 3', 1]]),
      q('t', 'Estádio', [['Ta', 0], ['T1', 1]]),
      q('cis', 'CIS associado', [['Não', 0], ['Sim', 1]]),
      q('g', 'Grau (OMS 1973)', [['G1', 1], ['G2', 2], ['G3', 3]])
    ],
    calc(v) {
      const ids = ['sx', 'age', 'rec', 'n', 't', 'cis', 'g']; if (miss(v, ids)) return need(v, ids);
      const rec = (v.sx === 'f' ? 3 : 0) + [0, 1, 2][v.age] + (+v.rec ? 4 : 0) + (+v.n ? 2 : 0) + (+v.cis ? 2 : 0) + [0, 1, 3][v.g - 1];
      const pro = (+v.age === 2 ? 2 : 0) + (+v.rec ? 2 : 0) + (+v.n ? 1 : 0) + (+v.t ? 2 : 0) + (+v.cis ? 1 : 0) + [0, 2, 6][v.g - 1];
      const gi = x => x <= 4 ? 0 : x <= 6 ? 1 : x <= 9 ? 2 : 3;
      const R = [['8,2%', '21%'], ['12%', '36%'], ['25%', '46%'], ['42%', '68%']][gi(rec)];
      const P = [['1,2%', '3,8%'], ['3,0%', '12%'], ['5,6%', '21%'], ['14%', '34%']][gi(pro)];
      const lv = [0, 1, 3, 4][gi(pro)];
      return { score: rec + ' | ' + pro, unit: 'rec. | prog.', label: 'Progressão: grupo ' + ['0–4', '5–6', '7–9', '10–14'][gi(pro)], lvl: lv, rows: [['Recorrência (escore ' + rec + '/16)', '1 ano ≈ ' + R[0] + ' · 5 anos ≈ ' + R[1]], ['Progressão (escore ' + pro + '/14)', '1 ano ≈ ' + P[0] + ' · 5 anos ≈ ' + P[1]]], copy: 'CUETO: recorrência ' + rec + ' (5a ≈ ' + R[1] + '), progressão ' + pro + ' (5a ≈ ' + P[1] + ').' };
    },
    note: 'Desenvolvido em pacientes que receberam BCG (12 instilações em 5–6 meses), por isso estima riscos menores que o EORTC. Pegadinha: o sexo feminino pesa só na recorrência, e o estádio T só na progressão.',
    src: [['Fernández-Gómez J et al. J Urol 2009;182:2195', 'https://doi.org/10.1016/j.juro.2009.07.016'], ['EAU Guidelines: Non-muscle-invasive bladder cancer', URO.nmibc]]
  });

  Object.assign(GUIDE0, {
    diario: [['Quando usar', 'Toda queixa de noctúria, frequência ou poliúria, e antes de tratar LUTS com predomínio de armazenamento. A EAU recomenda diário de pelo menos 3 dias.'], ['Como aplicar', 'O paciente anota hora e volume de cada micção (copo medidor), hora de deitar e de acordar, por 3 dias. Volume noturno = micções após deitar + a primeira ao acordar. Preencha aqui as médias.'], ['Como interpretar', 'Poliúria global: > 40 mL/kg/24 h. Poliúria noturna: NPi > 20% (jovem) ou > 33% (> 65 anos). NBCi > 0: capacidade vesical noturna reduzida. Pode haver mais de uma causa.']],
    epic26: [['Quando usar', 'Antes e depois de prostatectomia, radioterapia ou hormonioterapia, para medir função urinária, intestinal, sexual e hormonal.'], ['Como aplicar', 'Autoaplicado, sobre as últimas 4 semanas. Cada resposta vale de 0 a 100 e o domínio é a média dos seus itens. A pergunta 5 (problema urinário geral) não entra nos domínios.'], ['Como interpretar', 'Maior escore = melhor função. Compare com o basal pré-tratamento usando as diferenças mínimas importantes.']],
    imdc: [['Quando usar', 'Carcinoma de células renais metastático, no início da 1ª linha de terapia sistêmica (e para indicar ou não nefrectomia citorredutora).'], ['Como aplicar', 'Marque cada um dos 6 fatores presentes, com exames de antes do tratamento.'], ['Como interpretar', '0 favorável, 1–2 intermediário, ≥ 3 ruim. Orienta a escolha entre as combinações com imunoterapia.']],
    cueto: [['Quando usar', 'NMIBC que vai receber ou recebeu BCG, para estimar recorrência e progressão.'], ['Como aplicar', 'Dados do tumor ressecado e do paciente; grau pela OMS 1973.'], ['Como interpretar', 'Escores mais altos = maior risco. Use junto com os grupos de risco da EAU.']]
  });

  S.push({
    id: 'adam', area: 'andro', name: 'ADAM (deficiência androgênica)', short: 'Androgen Deficiency in the Aging Male: triagem de hipogonadismo de início tardio (10 perguntas sim/não)',
    tags: 'adam androgen deficiency aging male hipogonadismo testosterona dae deficiencia androgenica do envelhecimento masculino',
    intro: 'Marque cada pergunta respondida com “sim”.',
    fields: [
      c('a1', '1. Tem diminuição do desejo sexual (libido)?'), c('a2', '2. Tem falta de energia?'), c('a3', '3. Tem diminuição da força e/ou da resistência física?'),
      c('a4', '4. Perdeu altura?'), c('a5', '5. Notou diminuição do “prazer de viver”?'), c('a6', '6. Anda triste e/ou mal-humorado?'),
      c('a7', '7. Suas ereções estão menos fortes?'), c('a8', '8. Notou piora recente da capacidade de praticar esportes?'),
      c('a9', '9. Sente sono depois do jantar?'), c('a10', '10. Notou piora recente no desempenho no trabalho?')
    ],
    calc(v) {
      const ks = ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', 'a9', 'a10'], t = ks.filter(k => v[k]).length;
      const others = ks.filter(k => k !== 'a1' && k !== 'a7' && v[k]).length;
      const pos = v.a1 || v.a7 || others >= 3;
      const why = pos ? (v.a1 || v.a7 ? 'Sim na pergunta ' + [v.a1 && '1 (libido)', v.a7 && '7 (ereção)'].filter(Boolean).join(' e ') : others + ' respostas sim entre as demais') : 'Nenhum critério de positividade';
      return { score: t, of: 10, unit: 'sim', label: pos ? 'Triagem positiva: dosar testosterona' : 'Triagem negativa', lvl: pos ? 2 : 0, rows: [['Critério', why], ['Próximo passo', pos ? 'Testosterona total matinal (7–11 h), em jejum, repetida em 2 ocasiões; LH se baixa. Hipogonadismo provável com testosterona total < 12 nmol/L (≈ 350 ng/dL) e sintomas.' : 'Se houver sintomas específicos (libido, ereção), dose testosterona mesmo assim.']], copy: 'ADAM ' + (pos ? 'positivo' : 'negativo') + ' (' + t + '/10 respostas sim).' };
    },
    note: 'Questionário sensível (≈ 88%), mas pouco específico (≈ 60%): não faz diagnóstico. O diagnóstico de hipogonadismo exige sintomas mais testosterona baixa confirmada. Pegadinha: as perguntas 1 e 7 sozinhas já tornam o teste positivo.',
    src: [['Morley JE et al. Metabolism 2000;49:1239 (ADAM)'], ['EAU Guidelines: Sexual and reproductive health (hipogonadismo masculino)', URO.sex], ['AUA Guideline: Testosterone deficiency (2018, emenda 2024)', URO.aua]]
  });
  GUIDE0.adam = [['Quando usar', 'Homem acima de 40 anos com queixas de libido, ereção, energia, humor ou desempenho físico, para decidir quem deve dosar testosterona.'], ['Como aplicar', 'Autoaplicado: 10 perguntas de resposta sim ou não sobre o estado atual.'], ['Como interpretar', 'Positivo se “sim” na pergunta 1 (libido) ou 7 (ereção), ou em 3 ou mais das outras. Positivo não é diagnóstico: confirme com testosterona total matinal em duas ocasiões.']];

  S.push({
    id: 'volprost', area: 'hpb', name: 'Volume prostático (elipsoide)', short: 'L × T × AP × 0,52 pelo ultrassom, com protrusão intravesical (IPP)',
    tags: 'volume prostatico prostata elipsoide ultrassom usg transretal suprapúbico ipp protrusao intravesical lobo mediano hpb',
    fields: [n('l', 'Longitudinal (craniocaudal)', 'cm'), n('t', 'Transverso', 'cm'), n('ap', 'Anteroposterior', 'cm'), h('Opcional'), n('ipp', 'Protrusão intravesical (IPP)', 'mm')],
    bands: [[0, 29.99, 'Volume abaixo de 30 mL', 0, '< 30 mL'], [30, 40, 'Volume de 30 a 40 mL', 1, '30–40 mL'], [40.01, 80, 'Volume acima de 40 mL (até 80 mL)', 2, '> 40–80 mL'], [80.01, 9999, 'Volume acima de 80 mL', 3, '> 80 mL']],
    calc(v) {
      if (!(has(v.l) && has(v.t) && has(v.ap))) return { inc: true, msg: 'Informe as três medidas' };
      const vol = +v.l * +v.t * +v.ap * 0.52, b = band(Math.round(vol * 100) / 100, this.bands), rows = [['Fórmula', fmt(+v.l, 1) + ' × ' + fmt(+v.t, 1) + ' × ' + fmt(+v.ap, 1) + ' × 0,52']];
      let ippTxt = '';
      if (has(v.ipp)) { const i = +v.ipp, g = i < 5 ? 1 : i <= 10 ? 2 : 3; rows.push(['IPP', fmt(i, 1) + ' mm: grau ' + g + (g === 3 ? ' (forte preditor de obstrução infravesical)' : '')]); ippTxt = ' Protrusão intravesical de ' + fmt(i, 1) + ' mm (grau ' + g + ').'; }
      return { score: Math.round(vol * 10) / 10, unit: 'mL', label: b[2], lvl: b[3], rows, copy: 'Próstata medindo ' + fmt(+v.l, 1) + ' × ' + fmt(+v.t, 1) + ' × ' + fmt(+v.ap, 1) + ' cm, volume estimado de ' + fmt(vol, 1) + ' mL.' + ippTxt };
    },
    note: 'O ultrassom transretal é mais preciso que o suprapúbico. As faixas não são diagnóstico: servem para decisões da EAU, como inibidor da 5-alfa-redutase com próstata acima de 40 mL e RTU-P como padrão entre 30 e 80 mL. IPP graduada como grau 1 abaixo de 5 mm, grau 2 de 5 a 10 mm e grau 3 acima de 10 mm.',
    src: [['EAU Guidelines: Management of non-neurogenic male LUTS', URO.luts], ['Chia SJ et al. BJU Int 2003;91:371 (protrusão intravesical)'], ['Terris MK, Stamey TA. J Urol 1991;145:984 (volume pelo elipsoide)']]
  });
  GUIDE0.volprost = [['Quando usar', 'Ao medir a próstata no ultrassom, para estimar o volume e decidir tratamento clínico ou técnica cirúrgica na HPB, e para a densidade do PSA.'], ['Como medir', 'Longitudinal e anteroposterior no corte sagital; transverso no corte axial, na maior dimensão. A IPP é medida no corte sagital, da ponta do lobo mediano até a base da bexiga, com bexiga entre 100 e 200 mL.'], ['Como interpretar', 'Volume = L × T × AP × 0,52 (fórmula do elipsoide). A densidade do PSA está na área de Uro-oncologia.']];

  S.push({
    id: 'residuo', area: 'hpb', name: 'Resíduo pós-miccional e eficiência miccional', short: 'Volume vesical pelo ultrassom (T × AP × L × 0,52) e eficiência de esvaziamento',
    tags: 'residuo pos miccional rpm pvr volume vesical bexiga ultrassom eficiencia miccional retencao urinaria cronica',
    bands: [[0, 150, 'Até 150 mL', 0, '≤ 150 mL'], [150.01, 300, 'Acima de 150 mL (até 300 mL)', 2, '> 150–300 mL'], [300.01, 99999, 'Acima de 300 mL', 3, '> 300 mL']],
    fields: [n('t', 'Transverso', 'cm'), n('ap', 'Anteroposterior', 'cm'), n('l', 'Longitudinal', 'cm'), n('pvr', 'Ou resíduo já medido (bladder scan)', 'mL'), h('Opcional: para a eficiência miccional'), n('vv', 'Volume urinado (fluxometria)', 'mL')],
    calc(v) {
      const pvr = has(v.t) && has(v.ap) && has(v.l) ? +v.t * +v.ap * +v.l * 0.52 : has(v.pvr) ? +v.pvr : null;
      if (pvr === null) return { inc: true, msg: 'Informe as três medidas ou o resíduo' };
      const rows = []; if (has(v.t) && has(v.ap) && has(v.l)) rows.push(['Fórmula', fmt(+v.t, 1) + ' × ' + fmt(+v.ap, 1) + ' × ' + fmt(+v.l, 1) + ' × 0,52']);
      let ef = ''; if (has(v.vv) && +v.vv + pvr > 0) { const e = +v.vv / (+v.vv + pvr) * 100; rows.push(['Eficiência miccional', fmt(e, 0) + '% (urinado ÷ capacidade total)']); ef = ' Eficiência miccional de ' + fmt(e, 0) + '%.'; }
      const lab = pvr > 300 ? 'Acima de 300 mL' : pvr > 150 ? 'Acima de 150 mL (até 300 mL)' : 'Até 150 mL';
      rows.push(['Lembrete', pvr > 300 ? 'Repita a medida. EAU: considerar cateterismo intermitente na bexiga hipoativa com resíduo acima de 300 mL. AUA: resíduo acima de 300 mL em duas medidas, por 6 meses ou mais, define retenção urinária crônica.' : pvr > 150 ? 'Repita a medida. EAU: evitar antimuscarínico (isolado ou com alfabloqueador) com resíduo acima de 150 mL.' : 'Não há ponto de corte único de normalidade; correlacione com sintomas e fluxometria.']);
      return { score: Math.round(pvr), unit: 'mL', label: lab, lvl: pvr > 300 ? 3 : pvr > 150 ? 2 : -1, rows, copy: 'Resíduo pós-miccional estimado em ' + fmt(pvr, 0) + ' mL.' + ef };
    },
    note: 'Meça logo após a micção, de preferência em até 10 minutos, e repita se o valor for alto: o resíduo varia muito entre medidas. A EAU recomenda medir o resíduo na avaliação de LUTS, sem definir um valor normal; usa 150 mL como limite para evitar antimuscarínico e 300 mL para considerar cateterismo intermitente na bexiga hipoativa.',
    src: [['EAU Guidelines: Management of non-neurogenic male LUTS', URO.luts], ['Stoffel JT et al. AUA White Paper: nonneurogenic chronic urinary retention. J Urol 2017;198:153', URO.aua]]
  });
  GUIDE0.residuo = [['Quando usar', 'Na avaliação de LUTS, retenção, bexiga neurogênica ou antes de iniciar antimuscarínico, junto com a fluxometria.'], ['Como medir', 'Bexiga logo após urinar: transverso no corte axial, anteroposterior e longitudinal no sagital. Volume = T × AP × L × 0,52.'], ['Como interpretar', 'Eficiência miccional = volume urinado ÷ (volume urinado + resíduo) × 100. Acima de 150 mL, a EAU recomenda evitar antimuscarínico; acima de 300 mL de forma persistente, a AUA define retenção crônica.']];

  S.push({
    id: 'voltest', area: 'andro', name: 'Volume testicular', short: 'Fórmula de Lambert (× 0,71) e do elipsoide (× 0,52), com assimetria entre os lados',
    tags: 'volume testicular testiculo lambert elipsoide orquidometro atrofia assimetria varicocele infertilidade',
    fields: [h('Testículo direito'), n('dl', 'Comprimento', 'cm'), n('dw', 'Largura', 'cm'), n('dh', 'Altura (AP)', 'cm'), h('Testículo esquerdo'), n('el', 'Comprimento', 'cm'), n('ew', 'Largura', 'cm'), n('eh', 'Altura (AP)', 'cm')],
    calc(v) {
      const vd = has(v.dl) && has(v.dw) && has(v.dh) ? +v.dl * +v.dw * +v.dh : null, ve = has(v.el) && has(v.ew) && has(v.eh) ? +v.el * +v.ew * +v.eh : null;
      if (vd === null && ve === null) return { inc: true, msg: 'Informe as três medidas de pelo menos um testículo' };
      const rows = [], parts = [];
      if (vd !== null) { rows.push(['Direito', fmt(vd * 0.71, 1) + ' mL (Lambert) · ' + fmt(vd * 0.52, 1) + ' mL (elipsoide)']); parts.push('direito ' + fmt(vd * 0.71, 1) + ' mL'); }
      if (ve !== null) { rows.push(['Esquerdo', fmt(ve * 0.71, 1) + ' mL (Lambert) · ' + fmt(ve * 0.52, 1) + ' mL (elipsoide)']); parts.push('esquerdo ' + fmt(ve * 0.71, 1) + ' mL'); }
      let score = fmt((vd ?? ve) * 0.71, 1), label = 'Volume pela fórmula de Lambert', lvl = -1, extra = '';
      if (vd !== null && ve !== null) {
        const a = vd * 0.71, b = ve * 0.71, big = Math.max(a, b), diff = big - Math.min(a, b), pct = big ? diff / big * 100 : 0;
        score = fmt(pct, 0); label = diff > 2 || pct > 20 ? 'Assimetria significativa (> 2 mL ou > 20%)' : 'Sem assimetria significativa';
        lvl = diff > 2 || pct > 20 ? 2 : 0; rows.push(['Diferença', fmt(diff, 1) + ' mL (' + fmt(pct, 0) + '% do maior)']); extra = ' Diferença de ' + fmt(diff, 1) + ' mL (' + fmt(pct, 0) + '%).';
        return { score, unit: '% de assimetria', label, lvl, rows, copy: 'Volumes testiculares (Lambert): ' + parts.join(', ') + '.' + extra };
      }
      return { score, unit: 'mL', label, lvl, rows, copy: 'Volume testicular (Lambert): ' + parts.join(', ') + '.' };
    },
    note: 'A fórmula de Lambert (0,71) se aproxima melhor do orquidômetro e do volume real; a do elipsoide (0,52) subestima. Assimetria acima de 2 mL ou 20% é o critério da EAU para tratar varicocele no adolescente. Assimetria deve ser confirmada em duas consultas com 6 meses de intervalo. No câncer de testículo, a EAU considera alto risco de GCNIS contralateral o testículo com menos de 12 mL e/ou história de criptorquidia (discutir biópsia).',
    src: [['Sakamoto H et al. Urology 2007;69:152 (fórmulas de volume testicular)'], ['EAU Guidelines: Paediatric urology (varicocele)', 'https://uroweb.org/guidelines/paediatric-urology'], ['EAU Guidelines: Testicular cancer', URO.tc]]
  });
  GUIDE0.voltest = [['Quando usar', 'Investigação de infertilidade, varicocele (sobretudo no adolescente), hipogonadismo e seguimento de criptorquidia.'], ['Como medir', 'Ultrassom com transdutor linear: comprimento e altura no corte longitudinal, largura no transversal, sem comprimir o testículo.'], ['Como interpretar', 'Volume = C × L × A × 0,71 (Lambert). Compare os dois lados: diferença acima de 2 mL ou 20% é significativa.']];

  /* ---------- Guia "como e quando usar" (aparece antes de cada escore) ---------- */
  const GUIDE = {
    ipss: [['Quando usar', 'Avaliação inicial de todo homem com LUTS e no seguimento de tratamento clínico ou cirúrgico da HPB.'], ['Como aplicar', 'Autoaplicado ou lido ao paciente, referente ao último mês. Os 7 itens somam de 0 a 35; a pergunta de qualidade de vida é registrada à parte e não entra na soma.'], ['Como interpretar', 'Leve (0–7) costuma ir para observação vigilante; moderado e grave orientam tratamento. Queda de 3 pontos ou mais já é melhora percebida pelo paciente.']],
    continencia: [['Quando usar', 'Quantificar a perda urinária no seguimento pós-prostatectomia, antes e depois de sling ou esfíncter artificial e em ensaios clínicos. 1 g de ganho de peso equivale a cerca de 1 mL de urina.'], ['Pad test de 1 hora (ICS)', 'Absorvente pesado seco no início. Paciente bebe 500 mL de líquido sem sódio em 15 min e fica em repouso. Nos 30 min seguintes, caminha e sobe/desce escadas. Nos 15 min finais: levanta da cadeira 10 vezes, tosse forte 10 vezes, corre no lugar 1 min, abaixa para pegar objeto do chão 5 vezes e lava as mãos em água corrente 1 min. Pesa o absorvente aos 60 min.'], ['Pad test de 24 horas', 'Entregue absorventes pesados (ou peça para pesar em balança de cozinha). O paciente faz a rotina normal, guarda cada absorvente usado em saco plástico fechado e traz todos. Ganho = peso total usado − peso seco. É o mais reprodutível para seguimento.'], ['Absorventes por dia', 'Mais prático, porém subjetivo: depende do tipo de absorvente e do hábito de higiene. Pergunte quantos troca e se estão encharcados ou apenas úmidos.']],
    sct: [['Quando usar', 'Homem com incontinência de esforço após prostatectomia (ou RTU), na consulta, para graduar objetivamente a perda e escolher entre sling masculino e esfíncter urinário artificial.'], ['Como aplicar', 'Paciente com a bexiga confortavelmente cheia (se possível, confirme o volume com USG), em pé, sem absorvente e com o pênis exposto. Peça 4 tosses vigorosas seguidas e observe o meato durante e logo após as tosses: se há gotas, se surgem cedo ou tarde e se viram jato.'], ['Como interpretar', 'Graus 0–2 (sem perda, gotas tardias ou gotas precoces) indicam IUE leve: sling. Graus 3–4 (jato tardio ou jato precoce e persistente) indicam IUE grave: esfíncter artificial. Correlaciona-se bem com o pad test de 24 h.']],
    oabss: [['Quando usar', 'Suspeita de bexiga hiperativa em homens e mulheres; triagem e acompanhamento da resposta a antimuscarínico, β3-agonista, toxina botulínica ou neuromodulação.'], ['Como aplicar', 'Questionário de 4 itens sobre a última semana. Complete com diário miccional de 3 dias sempre que possível.'], ['Como interpretar', 'Só fecha BH se a urgência ocorrer pelo menos 1 vez por semana. Exclua infecção, hematúria, cálculo, tumor e resíduo elevado.']],
    iciq: [['Quando usar', 'Qualquer queixa de incontinência urinária: avaliação inicial, escolha do tratamento e resultado após fisioterapia, medicação ou cirurgia.'], ['Como aplicar', 'Autoaplicado, sobre as últimas 4 semanas. Itens 3, 4 e 5 somam de 0 a 21. O item 6 não pontua, mas indica o tipo de perda.'], ['Como interpretar', 'Gravidade pela soma; tipo pelo item 6 (tosse ou esforço = esforço; antes de chegar ao banheiro = urgência; ambos = mista). Confirme IUE com o teste de esforço com tosse.']],
    tosse: [['Quando usar', 'Demonstrar objetivamente a incontinência de esforço, o que EAU e AUA exigem antes de indicar cirurgia (sling). Também para pesquisar incontinência oculta em mulheres com prolapso e avaliar homens pós-prostatectomia.'], ['Como aplicar', 'Bexiga confortavelmente cheia (cerca de 200–300 mL; se necessário, encha por sonda e anote o volume). Paciente em litotomia, peça 3 a 4 tosses vigorosas e observe o meato. Se não houver perda, repita em pé, com as pernas afastadas. Em prolapso, repita com o prolapso reduzido.'], ['Como interpretar', 'Perda simultânea à tosse = positivo para IUE. Perda que começa segundos depois = suspeita de hiperatividade detrusora. Teste negativo com queixa típica pede urodinâmica.']],
    popq: [['Quando usar', 'Toda paciente com prolapso genital: diagnóstico, indicação cirúrgica, comparação antes e depois do tratamento e pesquisa.'], ['Como aplicar', 'Litotomia, com Valsalva máxima (ou em pé se o prolapso não se reproduzir). Meça em cm cada ponto em relação ao hímen: acima é negativo, abaixo é positivo. Registre os 9 valores na grade 3 × 3.'], ['Como interpretar', 'O estádio é dado pelo ponto mais distal. Aa e Ap vão de −3 a +3; Ba e Bp podem chegar a +tvl na eversão completa.']],
    iief5: [['Quando usar', 'Triagem e gravidade de disfunção erétil; seguimento de iPDE5 e da reabilitação após prostatectomia ou radioterapia.'], ['Como aplicar', 'Autoaplicado, sobre os últimos 6 meses. Pressupõe atividade sexual: respostas 0 (não tentou) baixam o escore sem indicar DE.'], ['Como interpretar', '≤ 21 sugere DE. Complete com anamnese, risco cardiovascular, glicemia, lipídios e testosterona matinal.']],
    iief15: [['Quando usar', 'Avaliação completa da função sexual masculina: pesquisa, casos complexos e seguimento de próteses ou cirurgias de pênis.'], ['Como aplicar', 'Autoaplicado, sobre as últimas 4 semanas. Itens 1–10 vão de 0 a 5 (0 = sem atividade) e itens 11–15 de 1 a 5.'], ['Como interpretar', 'Só o domínio de função erétil tem faixas de gravidade; orgasmo, desejo e satisfação são comparados ao longo do tempo.']],
    pedt: [['Quando usar', 'Queixa de ejaculação rápida, para apoiar o diagnóstico e documentar a gravidade antes de dapoxetina, ISRS ou anestésico tópico.'], ['Como aplicar', 'Autoaplicado, 5 itens de 0 a 4. Pergunte também o tempo de latência ejaculatória intravaginal estimado e se a queixa é primária ou adquirida.'], ['Como interpretar', '≥ 11 indica EP; 9–10 provável. Na EP adquirida, investigue DE, prostatite e tireoide.']],
    ehs: [['Quando usar', 'Pergunta rápida de consulta: resposta a iPDE5, reabilitação peniana pós-prostatectomia e pós-operatório de cirurgia peniana.'], ['Como aplicar', 'Peça ao paciente que escolha a descrição (ou a figura) que corresponde à sua ereção habitual nas últimas 4 semanas.'], ['Como interpretar', '3 ou 4 permitem penetração; 1 ou 2 indicam rigidez insuficiente.']],
    gleason: [['Quando usar', 'Ao ler o laudo de biópsia ou de prostatectomia para converter o Gleason no grupo ISUP.'], ['Como aplicar', 'Padrão primário = o mais extenso; secundário = o segundo mais extenso. Na biópsia, um padrão de grau mais alto, em qualquer quantidade, entra como secundário. Use o fragmento de maior grau.'], ['Como interpretar', 'O grupo ISUP entra direto na estratificação de risco e na decisão sobre vigilância ativa.']],
    riscopca: [['Quando usar', 'Após biópsia positiva, para escolher entre vigilância ativa, cirurgia, radioterapia e associação com hormonioterapia, e para decidir estadiamento por imagem.'], ['Como aplicar', 'PSA pré-biópsia, Gleason mais alto da biópsia e estádio clínico pelo toque retal. Fragmentos e volume são opcionais, mas necessários para separar muito baixo e intermediário favorável.'], ['Como interpretar', 'Os sistemas diferem nos detalhes (ex.: cT2c é alto risco para EAU e D’Amico, mas intermediário para NCCN). Cite a classificação usada no prontuário.']],
    psad: [['Quando usar', 'Decidir biópsia em PSA elevado, junto com a RM, e acompanhar pacientes em vigilância ativa.'], ['Como aplicar', 'PSA total dividido pelo volume da próstata. Prefira o volume da RM; na USG, use a fórmula do elipsoide (L × T × AP × 0,52).'], ['Como interpretar', 'Quanto maior, maior o risco de câncer clinicamente significativo. Limiares usuais: 0,15 e 0,20 ng/mL².']],
    capra: [['Quando usar', 'Aconselhamento prognóstico no câncer de próstata localizado recém-diagnosticado.'], ['Como aplicar', 'Dados do diagnóstico: PSA, Gleason da biópsia, estádio clínico, porcentagem de fragmentos positivos e idade.'], ['Como interpretar', '0–2 baixo, 3–5 intermediário, 6–10 alto risco de recidiva e de mortalidade específica.']],
    pirads: [['Quando usar', 'Leitura ou conferência do laudo de RM multiparamétrica (ou biparamétrica) da próstata.'], ['Como aplicar', 'Classifique cada lesão separadamente (até 4, destacando a lesão índice). Escolha a zona e informe os escores de T2, difusão e DCE.'], ['Como interpretar', 'PI-RADS 1–2: câncer significativo improvável; 3: equívoco (use a densidade do PSA); 4–5: biópsia dirigida (mais sistemática, segundo a EAU).']],
    mskcc: [['Quando usar', 'Estimar extensão extraprostática, invasão de vesícula seminal, linfonodo positivo e recidiva após tratamento.'], ['Como aplicar', 'Abra o nomograma oficial e preencha com os dados da biópsia e do PSA.'], ['Como interpretar', 'Risco de linfonodo positivo acima de 5–7% favorece linfadenectomia pélvica estendida.']],
    nmibc: [['Quando usar', 'Após RTU de tumor vesical não músculo-invasivo, com laudo completo (estádio, grau, CIS), para definir a terapia intravesical.'], ['Como aplicar', 'Use dados do tumor ressecado; se houve re-RTU, considere o pior achado. Marque os 3 fatores clínicos adicionais e os achados de muito alto risco.'], ['Como interpretar', 'Define instilação única, quimioterapia, BCG ou cistectomia. Confira casos limítrofes em nmibc.net.']],
    eortc: [['Quando usar', 'Estimar recorrência e progressão de NMIBC em 1 e 5 anos; muito cobrado em prova.'], ['Como aplicar', 'Seis variáveis do tumor ressecado, com grau pela OMS 1973.'], ['Como interpretar', 'Superestima o risco em quem recebe BCG de manutenção; na prática, prefira os grupos EAU 2021.']],
    renal: [['Quando usar', 'Planejamento de nefrectomia parcial ou ablação de tumor renal e padronização do laudo de TC/RM.'], ['Como aplicar', 'TC com contraste (fase nefrográfica) ou RM. Meça diâmetro, profundidade ao sistema coletor e posição em relação às linhas polares (ver figura).'], ['Como interpretar', 'Baixa (4–6), moderada (7–9), alta (10–12) complexidade; alta complexidade favorece cirurgião experiente ou nefrectomia radical.']],
    padua: [['Quando usar', 'Alternativa ao R.E.N.A.L. para prever complicações da nefrectomia parcial.'], ['Como aplicar', 'Mesma TC/RM; avalie localização longitudinal, margem, seio renal, sistema coletor, exofitia e tamanho.'], ['Como interpretar', '6–7 baixo, 8–9 intermediário, ≥ 10 alto risco de complicação.']],
    bosniak: [['Quando usar', 'Toda massa renal cística vista em TC ou RM.'], ['Como aplicar', 'TC com protocolo renal (sem contraste e fase nefrográfica) ou RM. Realce = aumento de 20 UH ou mais na TC. Escolha o achado mais preocupante.'], ['Como interpretar', 'I e II: benignos, sem seguimento; IIF: seguimento; III: cirurgia ou vigilância selecionada; IV: cirurgia.']],
    testiculo: [['Quando usar', 'Após orquiectomia radical, com TC de tórax, abdome e pelve, para estadiar e definir tratamento adjuvante ou quimioterapia.'], ['Como aplicar', 'Colha AFP, hCG e LDH antes da orquiectomia e repita depois (nadir conforme meia-vida). A categoria S usa os valores pós-orquiectomia; o IGCCCG usa os valores antes da quimioterapia.'], ['Como interpretar', 'Estádio I: vigilância ou adjuvância; IS e II–III: quimioterapia ou radioterapia conforme histologia e grupo IGCCCG.']],
    penis: [['Quando usar', 'Após confirmação histológica de carcinoma de pênis, para estadiar e decidir a abordagem dos linfonodos inguinais.'], ['Como aplicar', 'T e grau pela patologia; N pelo exame das regiões inguinais (com USG ± PAAF) e TC/PET se linfonodo palpável.'], ['Como interpretar', 'A conduta inguinal sugerida segue EAU-ASCO; é a decisão que mais influencia a sobrevida.']],
    stone: [['Quando usar', 'Planejamento de nefrolitotripsia percutânea e aconselhamento sobre chance de ficar livre de cálculos.'], ['Como aplicar', 'TC sem contraste: medidas do cálculo, distância pele-cálculo, grau de hidronefrose, cálices acometidos e densidade (UH).'], ['Como interpretar', 'Quanto maior o escore, menor a chance de stone-free e maior a chance de necessitar de procedimento adicional.']],
    guy: [['Quando usar', 'Classificação rápida da complexidade antes de NLP, útil em reuniões e auditorias.'], ['Como aplicar', 'Com TC ou urografia, escolha a descrição que se aplica ao caso.'], ['Como interpretar', 'Graus III e IV têm stone-free bem menor e mais complicações.']],
    sresc: [['Quando usar', 'Planejamento de NLP: prevê stone-free e necessidade de múltiplos acessos.'], ['Como aplicar', 'Na TC sem contraste, marque cada um dos 9 sítios que contém cálculo (ver figura).'], ['Como interpretar', '1–2 baixa, 3–4 moderada, 5–9 alta complexidade.']],
    russ: [['Quando usar', 'Planejamento de ureterorrenoscopia flexível (cirurgia intrarrenal retrógrada) para cálculo renal.'], ['Como aplicar', 'TC e/ou urografia: tamanho, ângulo infundibulopélvico do cálice inferior, número de cálices com cálculo e anatomia.'], ['Como interpretar', 'Cada ponto reduz a chance de stone-free; com escore alto, discuta NLP ou procedimento em etapas.']],
    colica: [['Quando usar', 'Pronto-socorro e retorno de paciente com cólica renal, para quantificar a dor e identificar quem precisa de intervenção.'], ['Como aplicar', 'Peça uma nota de 0 a 10 para a dor e pesquise os sinais de alerta.'], ['Como interpretar', 'Infecção com obstrução é urgência: descompressão primeiro, tratamento do cálculo depois.']],
    metab: [['Quando usar', 'Após o primeiro episódio de litíase, para decidir entre avaliação metabólica básica e específica.'], ['Como aplicar', 'Marque os fatores de alto risco presentes na história e nos exames.'], ['Como interpretar', 'Qualquer fator = formador de alto risco: avaliação metabólica específica com urina de 24 horas.']],
    fgsi: [['Quando usar', 'Na admissão de paciente com gangrena de Fournier, para estimar risco de óbito e comunicar a gravidade.'], ['Como aplicar', 'Use os sinais vitais e exames da admissão (piores valores das primeiras horas).'], ['Como interpretar', '> 9 indica alto risco de óbito. Não atrasa o desbridamento.']],
    lrinec: [['Quando usar', 'Suspeita de infecção de partes moles (períneo, escroto, parede abdominal) quando há dúvida entre celulite e fasciite necrotizante.'], ['Como aplicar', 'Exames da admissão. PCR em mg/L.'], ['Como interpretar', '≥ 6 aumenta a suspeita, mas escore baixo não exclui: a decisão de explorar é clínica.']],
    aast: [['Quando usar', 'Trauma urogenital com exame de imagem: TC com contraste e fase excretora (rim e ureter), uretrocistografia ou cistografia por TC (uretra e bexiga), USG (testículo).'], ['Como aplicar', 'Escolha o órgão e a lesão mais grave encontrada.'], ['Como interpretar', 'O grau orienta a conduta, mas a estabilidade hemodinâmica decide entre tratamento conservador e cirurgia.']],
    clavien: [['Quando usar', 'Registrar toda complicação pós-operatória (em geral até 30 ou 90 dias): prontuário, reunião de morbimortalidade, portfólio e artigos.'], ['Como aplicar', 'Classifique pelo tratamento que a complicação exigiu. Acrescente “d” se o paciente recebe alta com sequela.'], ['Como interpretar', 'Grau ≥ III = complicação maior.']],
    charlson: [['Quando usar', 'Avaliação pré-operatória e estimativa de expectativa de vida antes de tratamentos curativos (ex.: câncer de próstata em idosos).'], ['Como aplicar', 'Marque as comorbidades documentadas e a faixa etária.'], ['Como interpretar', 'Quanto maior o índice, menor a sobrevida em 10 anos e menor o benefício de tratamentos com ganho tardio.']],
    funcaorenal: [['Quando usar', 'Antes de exames com contraste, de quimioterapia (cisplatina) e de cirurgia renal; ajuste de dose de antibióticos; seguimento após nefrectomia.'], ['Como aplicar', 'Sexo, idade e creatinina estável. Peso para Cockcroft-Gault; altura para crianças (Schwartz); albuminúria se disponível.'], ['Como interpretar', 'Estágio KDIGO pela TFG (G1–G5) e pela albuminúria (A1–A3). Alertas práticos aparecem abaixo do resultado.']]
  };
  Object.assign(GUIDE, GUIDE0);
  for (const s of S) s.guide = GUIDE[s.id];

  G.URO_AREAS = AREAS;
  G.URO_SCORES = S;
  G.URO_UPDATED = '24/12/2026 (v5)';
})(typeof window !== 'undefined' ? window : globalThis);
