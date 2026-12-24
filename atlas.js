/* Atlas de cistoscopia e ultrassonografia — dados.
   Cada achado: {id, tipo: 'cisto'|'us', name, area, svg, rec (como reconhecer), dif (diferenciais), cond (conduta), laudo, src:[[texto,url?]], foto?: {src, legenda, autor, caso, rid} (Radiopaedia: autor, caso, rid, CC BY-NC-SA 3.0) ou {src, legenda, schon: nº da foto} (Digital Atlas of Cystoscopy, Jan Schönebeck: uso livre citando o autor)}
   As figuras são esquemas originais. Fotos reais só de licença aberta, com crédito, ou do próprio Roberto (sem dados do paciente). */
(function (G) {
  const rp = q => 'https://radiopaedia.org/search?q=' + encodeURIComponent(q);
  let gid = 0;
  /* visão endoscópica circular */
  const cy = (inner, labels = '') => { const i = 'm' + (gid++); return `<svg viewBox="0 0 240 240" role="img"><defs><radialGradient id="${i}" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#f7c9bf"/><stop offset="1" stop-color="#cf7f72"/></radialGradient></defs><rect width="240" height="240" fill="#151515"/><circle cx="120" cy="120" r="108" fill="url(#${i})"/>${inner}<circle cx="120" cy="120" r="108" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="14"/>${labels}</svg>`; };
  /* janela de ultrassom em setor */
  const us = (inner, labels = '') => { const i = 'u' + (gid++); return `<svg viewBox="0 0 260 220" role="img"><defs><clipPath id="${i}"><path d="M112 8 H148 L252 182 Q130 236 8 182 Z"/></clipPath></defs><rect width="260" height="220" fill="#0b0b0b"/><path d="M112 8 H148 L252 182 Q130 236 8 182 Z" fill="#3b3b3b"/><g clip-path="url(#${i})">${inner}</g>${labels}</svg>`; };
  const lb = (x, y, t, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" font-family="Figtree,Arial,sans-serif" font-size="12" font-weight="600" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${t}</text>`;
  const vessels = '<path d="M40 90 Q80 70 110 95 T170 80 M60 170 Q100 150 130 175 T200 160 M150 40 Q140 70 165 100" stroke="#b5463c" stroke-width="1.6" fill="none" opacity=".7"/>';
  const kid = (x = 130, y = 110, rx = 95, ry = 52) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#6b6b6b"/><ellipse cx="${x}" cy="${y}" rx="${rx - 30}" ry="${ry - 22}" fill="#b9b9b9"/>`;

  const A = [
    /* ---------------- CISTOSCOPIA ---------------- */
    { id: 'c-normal', tipo: 'cisto', foto: { src: 'img/c-normal.jpg', legenda: 'Mucosa vesical normal, com vasos finos e ramificados bem visíveis.', schon: '538' }, name: 'Bexiga normal: trígono e meatos', area: 'Referência',
      svg: cy(vessels + '<path d="M50 150 Q120 128 190 150" stroke="#e9a79b" stroke-width="16" fill="none"/><path d="M62 148 l14 -6 M164 142 l14 6" stroke="#5a1f19" stroke-width="5" stroke-linecap="round"/>', lb(120, 205, 'barra interureteral', 'middle') + lb(30, 128, 'meato D') + lb(170, 128, 'meato E')),
      rec: 'Mucosa lisa, rosada e brilhante, com vasos finos visíveis. O trígono é mais avermelhado; a barra interureteral une os dois meatos, que têm forma de fenda e ejetam urina clara de forma intermitente.',
      dif: 'Mucosa normal pode parecer avermelhada com hiperdistensão ou após sondagem; não confundir com CIS.',
      cond: 'Sem conduta. Documente o exame completo: uretra, colo, trígono, meatos, paredes, cúpula (use a bolha de ar como referência) e a parede anterior.',
      laudo: ['Uretra anterior e posterior de calibre e aspecto normais.', 'Colo vesical sem sinais de obstrução.', 'Bexiga de capacidade preservada, com mucosa de aspecto habitual em todas as paredes.', 'Ausência de lesões vegetantes, cálculos ou divertículos.', 'Meatos ureterais tópicos, com ejaculação de urina clara bilateralmente.'],
      src: [['EAU Guidelines: Non-muscle-invasive bladder cancer (técnica de cistoscopia)', 'https://uroweb.org/guidelines/non-muscle-invasive-bladder-cancer']] },

    { id: 'c-trabeculada', tipo: 'cisto', foto: { src: 'img/c-trabeculada.jpg', legenda: 'Trabeculação: colunas musculares cruzadas com celas entre elas.', schon: '639' }, name: 'Bexiga trabeculada com celas', area: 'HPB e LUTS',
      svg: cy('<path d="M20 70 Q120 110 220 60 M10 130 Q120 160 230 120 M30 190 Q120 200 210 180 M60 20 Q90 120 70 230 M130 15 Q150 120 125 235 M190 30 Q170 120 200 210" stroke="#f3d2c8" stroke-width="12" fill="none" stroke-linecap="round"/>' + [[85, 95], [150, 90], [95, 160], [165, 155], [120, 125]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="9" fill="#6e2a22"/>`).join(''), lb(120, 22, 'colunas', 'middle') + lb(120, 228, 'celas entre as colunas', 'middle')),
      rec: 'Feixes musculares em relevo (colunas) que se cruzam como uma rede, com depressões entre eles (celas). Celas profundas evoluem para pseudodivertículos.',
      dif: 'Divertículo verdadeiro (colo bem definido, cavidade maior). Bexiga neurogênica (trabeculação intensa, “bexiga em pinheiro” na cistografia).',
      cond: 'Sinal de obstrução infravesical crônica ou disfunção neurogênica: correlacionar com IPSS, fluxometria, resíduo e, se necessário, urodinâmica.',
      laudo: ['Uretra e colo vesical: [descrever].', 'Bexiga com trabeculação [leve/moderada/acentuada] e celas difusas.', 'Ausência de lesões vegetantes ou cálculos.', 'Meatos ureterais tópicos, com ejaculação de urina clara bilateralmente.'],
      src: [['EAU Guidelines: Management of non-neurogenic male LUTS', 'https://uroweb.org/guidelines/management-of-non-neurogenic-male-luts']] },

    { id: 'c-papilifero', tipo: 'cisto', foto: { src: 'img/c-papilifero.jpg', legenda: 'Tumor papilífero (carcinoma urotelial de baixo grau, grau 1 na legenda original), com frondes finas.', schon: '072' }, name: 'Tumor vesical papilífero', area: 'Uro-oncologia · Bexiga',
      svg: cy(vessels + '<g>' + Array.from({ length: 16 }, (_, k) => { const a = k / 16 * Math.PI * 2, x = 120 + Math.cos(a) * 30, y = 118 + Math.sin(a) * 26; return `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="14" ry="22" transform="rotate(${(a * 57.3 + 90).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})" fill="#f1d6cf" stroke="#c98a80"/><path d="M${x.toFixed(0)} ${(y - 12).toFixed(0)} v24" stroke="#c0392b" stroke-width="1.5"/>`; }).join('') + '</g><circle cx="120" cy="118" r="14" fill="#efcfc7"/>', lb(120, 205, 'frondes com eixo vascular', 'middle')),
      rec: 'Lesão exofítica com frondes finas, digitiformes, que flutuam com a irrigação (aspecto de “alga” ou couve-flor), cada uma com um vaso central. Em geral tem base estreita (pediculada).',
      dif: 'Cistite polipoide ou bolhosa (edema sem vasos centrais), papiloma invertido, endometriose vesical.',
      cond: 'RTU completa com detrusor na amostra (EAU), registro em diagrama vesical (número, tamanho, local) e instilação única de quimioterápico pós-RTU nos casos de baixo risco presumido. Estratifique com os grupos EAU (aba Escores).',
      laudo: ['Lesão vegetante papilífera, de aspecto pediculado, com cerca de [x] cm.', 'Localização: parede [lateral direita], a [x] cm do meato ureteral ipsilateral.', 'Demais paredes sem lesões.', 'Meatos ureterais livres, com ejaculação de urina clara bilateralmente.'],
      src: [['EAU Guidelines: Non-muscle-invasive bladder cancer', 'https://uroweb.org/guidelines/non-muscle-invasive-bladder-cancer']] },

    { id: 'c-solido', tipo: 'cisto', foto: { src: 'img/c-solido.jpg', legenda: 'Tumor sólido de alto grau (grau 3 na legenda original), de base larga, com área de necrose.', schon: '114' }, name: 'Tumor vesical sólido (séssil)', area: 'Uro-oncologia · Bexiga',
      svg: cy('<path d="M55 150 Q60 90 110 80 Q170 70 185 120 Q195 165 150 175 Q90 185 55 150Z" fill="#c9837a" stroke="#8a3c33" stroke-width="3"/><path d="M95 110 q15 -10 30 2 q-10 14 -30 -2Z M140 135 q12 -6 22 4 q-12 10 -22 -4Z" fill="#e8d27a"/><path d="M48 160 Q120 200 196 160" stroke="#e7b0a5" stroke-width="10" fill="none" opacity=".8"/>', lb(120, 60, 'base larga, superfície irregular', 'middle') + lb(120, 205, 'necrose e edema ao redor', 'middle')),
      rec: 'Massa de base larga, sem frondes, superfície irregular ou ulcerada, às vezes com necrose, fibrina ou calcificação; a mucosa ao redor fica edemaciada. Sugere doença músculo-invasiva.',
      dif: 'Cistite eosinofílica ou granulomatosa (pós-BCG), endometriose, invasão por tumor de órgão vizinho (próstata, colo, reto, colo uterino).',
      cond: 'RTU profunda com músculo detrusor (ou biópsias, se irressecável), exame bimanual sob anestesia, TC/RM de estadiamento (VI-RADS na RM) e discussão multidisciplinar.',
      laudo: ['Lesão sólida séssil, de base larga, com cerca de [x] cm, na parede [posterior].', 'Superfície com áreas de necrose e edema bolhoso da mucosa adjacente.', 'Meatos ureterais [livres/encobertos pela lesão].', 'Demais paredes sem lesões.'],
      src: [['EAU Guidelines: Muscle-invasive and metastatic bladder cancer', 'https://uroweb.org/guidelines/muscle-invasive-and-metastatic-bladder-cancer']] },

    { id: 'c-cis', tipo: 'cisto', foto: { src: 'img/c-cis.jpg', legenda: 'Carcinoma in situ: área plana, avermelhada e aveludada.', schon: '146' }, name: 'Carcinoma in situ (CIS)', area: 'Uro-oncologia · Bexiga',
      svg: cy(vessels + '<path d="M60 100 Q80 70 125 78 Q175 85 178 120 Q182 160 140 165 Q95 172 70 150 Q50 130 60 100Z" fill="#d9493c" opacity=".75"/>' + Array.from({ length: 40 }, (_, k) => `<circle cx="${70 + (k * 37) % 100}" cy="${88 + (k * 23) % 70}" r="1.8" fill="#8f1d14"/>`).join(''), lb(120, 205, 'área plana, aveludada e eritematosa', 'middle')),
      rec: 'Área plana, avermelhada, aveludada e mal delimitada, às vezes multifocal. Pode passar despercebida na luz branca; a luz azul (fotodinâmica) ou o NBI aumentam a detecção.',
      dif: 'Cistite (bacteriana, actínica, pós-BCG), trauma de sondagem, mucosa normal hiperemiada.',
      cond: 'Biópsias da área e mapeamento (biópsias aleatórias se citologia positiva sem lesão visível, incluindo uretra prostática). Citologia urinária. CIS é alto risco: BCG com manutenção.',
      laudo: ['Área plana, eritematosa e aveludada, com cerca de [x] cm, na parede [ ], suspeita de carcinoma in situ.', 'Demais paredes sem lesões vegetantes.', 'Realizadas biópsias a frio da área descrita [e biópsias aleatórias, se indicadas].'],
      src: [['EAU Guidelines: Non-muscle-invasive bladder cancer', 'https://uroweb.org/guidelines/non-muscle-invasive-bladder-cancer']] },

    { id: 'c-calculo', tipo: 'cisto', foto: { src: 'img/c-calculo.jpg', legenda: 'Cálculo vesical irregular, amarelado.', schon: '248' }, name: 'Cálculo vesical', area: 'Litíase',
      svg: cy(vessels + '<ellipse cx="128" cy="152" rx="40" ry="14" fill="#7a3b33" opacity=".5"/><path d="M90 130 Q95 95 130 92 Q168 92 170 125 Q168 150 130 152 Q95 152 90 130Z" fill="#d9b25b" stroke="#8a6a24" stroke-width="3"/><path d="M110 110 l8 6 M140 105 l6 9 M125 130 l10 -4 M150 130 l6 6" stroke="#8a6a24" stroke-width="3"/>', lb(120, 205, 'móvel, na parede dependente', 'middle')),
      rec: 'Corpo amarelado a acastanhado, de superfície irregular ou lisa, que se move com a mudança de posição ou a irrigação, em geral no assoalho e trígono.',
      dif: 'Tumor calcificado ou incrustado (não se move, tem base), corpo estranho ou fio incrustado.',
      cond: 'Cistolitotripsia endoscópica (ou percutânea/aberta nos grandes) e tratamento da causa: obstrução infravesical, corpo estranho, bexiga neurogênica, divertículo.',
      laudo: ['Cálculo vesical único, amarelado, com cerca de [x] cm, móvel no assoalho vesical.', 'Próstata [obstrutiva/não obstrutiva].', 'Restante da mucosa vesical sem lesões.'],
      src: [['EAU Guidelines: Urolithiasis (cálculos vesicais)', 'https://uroweb.org/guidelines/urolithiasis']] },

    { id: 'c-diverticulo', tipo: 'cisto', foto: { src: 'img/c-diverticulo.jpg', legenda: 'Colo de divertículo vesical, liso e arredondado.', schon: '160' }, name: 'Divertículo vesical', area: 'HPB e LUTS',
      svg: cy(vessels + '<ellipse cx="135" cy="115" rx="40" ry="34" fill="#e9b1a6"/><ellipse cx="135" cy="115" rx="30" ry="25" fill="#2a0e0b"/><path d="M60 175 q20 -6 30 4" stroke="#5a1f19" stroke-width="5" stroke-linecap="round"/>', lb(135, 70, 'colo liso e arredondado', 'middle') + lb(70, 205, 'meato próximo (Hutch)', 'middle')),
      rec: 'Orifício arredondado, de bordas lisas, que leva a uma cavidade sem trabeculação, muitas vezes ao lado do meato ureteral (divertículo de Hutch).',
      dif: 'Cela de trabeculação (rasa, sem colo definido), ureterocele, meato ectópico.',
      cond: 'Inspecione o interior sempre: tumor dentro de divertículo infiltra mais cedo, pois não há camada muscular. Avalie esvaziamento (resíduo, cistografia) e a causa obstrutiva.',
      laudo: ['Divertículo vesical de colo amplo, com cerca de [x] cm, na parede [lateral esquerda], justa-meatal.', 'Interior do divertículo com mucosa regular, sem lesões ou cálculos.', 'Restante da bexiga sem lesões.'],
      src: [['EAU Guidelines: Management of non-neurogenic male LUTS', 'https://uroweb.org/guidelines/management-of-non-neurogenic-male-luts']] },

    { id: 'c-cistite', tipo: 'cisto', foto: { src: 'img/c-cistite.jpg', legenda: 'Cistite inespecífica difusa: mucosa hiperemiada com petéquias.', schon: '512' }, name: 'Cistite e edema bolhoso', area: 'Infecções',
      svg: cy('<circle cx="120" cy="120" r="100" fill="#d95c4f" opacity=".55"/>' + [[80, 90], [100, 110], [130, 95], [150, 125], [115, 140], [90, 150], [160, 95], [140, 160]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="13" ry="10" fill="#f4dcd5" stroke="#c98a80"/>`).join('') + Array.from({ length: 25 }, (_, k) => `<circle cx="${50 + (k * 53) % 140}" cy="${50 + (k * 31) % 140}" r="2.2" fill="#7d1810"/>`).join(''), lb(120, 205, 'hiperemia, petéquias e bolhas', 'middle')),
      rec: 'Mucosa difusamente hiperemiada, edemaciada, com petéquias e perda do padrão vascular. Na cistite bolhosa surgem vesículas translúcidas (comum com sonda de demora ou fístula).',
      dif: 'CIS (área localizada, aveludada), cistite actínica (telangiectasias), cistite pós-BCG, tumor com edema perilesional.',
      cond: 'Na ITU ativa, adie a cistoscopia eletiva: urocultura e tratamento. Lesão persistente após tratamento deve ser biopsiada.',
      laudo: ['Mucosa vesical difusamente hiperemiada e edemaciada, com petéquias.', 'Edema bolhoso em [trígono/parede posterior], de aspecto inflamatório.', 'Ausência de lesões vegetantes.'],
      src: [['EAU Guidelines: Urological infections', 'https://uroweb.org/guidelines/urological-infections']] },

    { id: 'c-hunner', tipo: 'cisto', foto: { src: 'img/c-hunner.jpg', legenda: 'Lesão de Hunner em fase cicatricial: vasos convergindo para cicatriz esbranquiçada.', schon: '472' }, name: 'Lesão de Hunner', area: 'Uroginecologia e disfunção miccional',
      svg: cy(vessels + '<circle cx="120" cy="115" r="42" fill="#d64a3d" opacity=".7"/>' + Array.from({ length: 12 }, (_, k) => { const a = k / 12 * Math.PI * 2; return `<path d="M${(120 + Math.cos(a) * 60).toFixed(0)} ${(115 + Math.sin(a) * 55).toFixed(0)} L${(120 + Math.cos(a) * 12).toFixed(0)} ${(115 + Math.sin(a) * 11).toFixed(0)}" stroke="#9e1f15" stroke-width="2.2"/>`; }).join('') + '<ellipse cx="120" cy="115" rx="12" ry="9" fill="#f5efe8"/>', lb(120, 205, 'vasos convergindo para cicatriz central', 'middle')),
      rec: 'Área avermelhada com vasos que convergem para uma cicatriz central esbranquiçada, às vezes com fibrina; fissura e sangra com a hidrodistensão.',
      dif: 'CIS (sempre biopsiar), cistite actínica, cistite tuberculosa.',
      cond: 'Fenótipo Hunner da síndrome da bexiga dolorosa: biópsia para excluir CIS e tratamento endoscópico (fulguração, ressecção ou injeção de triancinolona), que alivia a dor.',
      laudo: ['Lesão eritematosa com cerca de [x] cm na parede [ ], com vasos convergentes para área cicatricial central esbranquiçada, compatível com lesão de Hunner.', 'Após hidrodistensão, fissuras com sangramento.', 'Capacidade vesical sob anestesia: [x] mL.'],
      src: [['EAU Guidelines: Chronic pelvic pain (síndrome da bexiga dolorosa)', 'https://uroweb.org/guidelines/chronic-pelvic-pain'], ['AUA Guideline: Interstitial cystitis/bladder pain syndrome (2022)', 'https://www.auanet.org/guidelines-and-quality/guidelines']] },

    { id: 'c-prostata', tipo: 'cisto', foto: { src: 'img/c-prostata.jpg', legenda: 'Próstata aumentada com lobos laterais coaptantes e lobo mediano ("terceiro lobo").', schon: '351' }, name: 'Próstata obstrutiva (lobos laterais e mediano)', area: 'HPB e LUTS',
      svg: cy('<path d="M12 40 Q100 60 112 120 Q100 180 12 200Z" fill="#e8a99c" stroke="#b56a5d" stroke-width="2"/><path d="M228 40 Q140 60 128 120 Q140 180 228 200Z" fill="#e8a99c" stroke="#b56a5d" stroke-width="2"/><path d="M70 230 Q120 150 170 230Z" fill="#efb9ad" stroke="#b56a5d" stroke-width="2"/><path d="M112 60 L128 60 L126 150 L114 150Z" fill="#2a0e0b"/>', lb(40, 30, 'lobo lateral') + lb(200, 30, 'lobo lateral', 'end') + lb(120, 214, 'lobo mediano', 'middle')),
      rec: 'Lobos laterais que se encostam na linha média (“kissing lobes”), uretra prostática longa e lobo mediano elevando o colo vesical. Na bexiga, pode haver trabeculação associada.',
      dif: 'Contratura do colo vesical (anel fibrótico, próstata pequena), estenose de uretra, câncer de próstata invadindo a uretra.',
      cond: 'Cistoscopia não é obrigatória para indicar cirurgia de HPB, mas ajuda a escolher a técnica (lobo mediano, comprimento da uretra prostática). Correlacione com IPSS, fluxo, resíduo e volume.',
      laudo: ['Uretra prostática com cerca de [x] cm de extensão.', 'Lobos laterais coaptantes e lobo mediano proeminente, com protrusão intravesical.', 'Bexiga com trabeculação [leve], sem lesões vegetantes ou cálculos.'],
      src: [['EAU Guidelines: Management of non-neurogenic male LUTS', 'https://uroweb.org/guidelines/management-of-non-neurogenic-male-luts']] },

    /* ---------------- ULTRASSOM ---------------- */
    { id: 'u-hidronefrose', tipo: 'us', foto: { src: 'img/u-hidronefrose.jpg', legenda: 'Rim direito com dilatação da pelve (P) e dos cálices (F), em paciente com cólica renal.', autor: 'Mohammad Osama Hussein Yonso', caso: 'https://radiopaedia.org/cases/hydronephrosis-1', rid: '17703' },  name: 'Hidronefrose', area: 'Litíase',
      svg: us(kid() + '<path d="M190 112 Q160 110 140 112 M140 112 Q120 90 95 80 M140 112 Q115 112 75 108 M140 112 Q120 135 95 142" stroke="#050505" stroke-width="14" stroke-linecap="round" fill="none"/><circle cx="92" cy="80" r="11" fill="#050505"/><circle cx="72" cy="108" r="11" fill="#050505"/><circle cx="92" cy="143" r="11" fill="#050505"/>', lb(200, 100, 'pelve') + lb(30, 60, 'cálices dilatados')),
      rec: 'Sistema coletor anecoico dilatado, com cálices e pelve que se comunicam (padrão ramificado). Graduação SFU: 1 só pelve; 2 pelve e alguns cálices; 3 todos os cálices; 4 com afilamento do parênquima.',
      dif: 'Cistos parapiélicos (não se comunicam), pelve extrarrenal, gestação, bexiga muito cheia (reavaliar após urinar), refluxo vesicoureteral.',
      cond: 'Procure a causa: cálculo, estenose de JUP, tumor, compressão extrínseca; avalie ureter e bexiga. Com febre, é urgência (descompressão). Use a TC sem contraste para cálculo.',
      laudo: ['Rim [direito] de dimensões [ ] cm, com dilatação pielocalicial [moderada] (grau [3] da SFU).', 'Parênquima de espessura preservada.', 'Ureter proximal [dilatado/não caracterizado].'],
      src: [['Fernbach SK et al. Pediatr Radiol 1993 (SFU)'], ['Radiopaedia: hidronefrose (casos)', rp('hydronephrosis')]] },

    { id: 'u-cisto', tipo: 'us', foto: { src: 'img/u-cisto.jpg', legenda: 'Cisto simples: anecoico, parede fina, reforço acústico posterior (achado incidental, Bosniak I).', autor: 'Farrukh Sultanov', caso: 'https://radiopaedia.org/cases/simple-renal-cyst-bosniak-i-1', rid: '212526' },  name: 'Cisto renal simples', area: 'Uro-oncologia · Rim',
      svg: us(kid() + '<circle cx="165" cy="95" r="26" fill="#050505"/><path d="M145 124 L185 124 L200 200 L130 200Z" fill="#7a7a7a"/>', lb(196, 76, 'anecoico') + lb(208, 170, 'reforço acústico posterior')),
      rec: 'Lesão redonda, anecoica, de paredes finas e lisas, sem septos ou nódulos, com reforço acústico posterior.',
      dif: 'Cisto complicado (ecos internos, septos, calcificação), hidronefrose localizada, cisto parapiélico, massa sólida hipoecoica.',
      cond: 'Cisto simples (Bosniak I/II) não precisa de seguimento. Qualquer septo espesso, nódulo ou fluxo ao Doppler pede TC/RM com contraste ou ultrassom com contraste (aba Escores: Bosniak).',
      laudo: ['Formação cística simples no terço [superior] do rim [esquerdo], cortical, medindo [x] cm.', 'Conteúdo anecoico, paredes finas e regulares, com reforço acústico posterior.', 'Classificação: Bosniak I.'],
      src: [['Silverman SG et al. Radiology 2019 (Bosniak 2019)'], ['Radiopaedia: cisto renal simples (casos)', rp('simple renal cyst')]] },

    { id: 'u-aml', tipo: 'us', foto: { src: 'img/u-aml.jpg', legenda: 'Nódulo renal hiperecogênico medido; angiomiolipoma confirmado em TC prévia.', autor: 'Naqibullah Foladi', caso: 'https://radiopaedia.org/cases/renal-angiomyolipomas', rid: '84089' },  name: 'Angiomiolipoma', area: 'Uro-oncologia · Rim',
      svg: us(kid() + '<circle cx="80" cy="100" r="20" fill="#f2f2f2"/><path d="M62 122 L98 122 L104 200 L56 200Z" fill="#202020" opacity=".55"/>', lb(30, 70, 'nódulo hiperecogênico')),
      rec: 'Nódulo cortical bem delimitado, tão ecogênico quanto a gordura do seio renal, sem halo hipoecoico e sem componente cístico; pode ter discreta sombra acústica.',
      dif: 'Carcinoma de células renais hiperecogênico: cerca de um terço dos CCR pequenos são hiperecogênicos. Halo hipoecoico ou áreas císticas falam a favor de CCR.',
      cond: 'Confirme gordura macroscópica na TC sem contraste (densidade abaixo de −10 UH). Vigilância nos pequenos; acima de 4 cm, ou sintomáticos, considerar embolização ou nefrectomia parcial (risco de sangramento). Pense em esclerose tuberosa se múltiplos.',
      laudo: ['Nódulo hiperecogênico, homogêneo e bem delimitado, no terço [médio] do rim [direito], medindo [x] cm.', 'Ausência de halo hipoecoico ou componente cístico.', 'Aspecto sugestivo de angiomiolipoma; sugere-se confirmação por TC.'],
      src: [['EAU Guidelines: Renal cell carcinoma (massas renais benignas)', 'https://uroweb.org/guidelines/renal-cell-carcinoma'], ['Radiopaedia: angiomiolipoma renal (casos)', rp('renal angiomyolipoma')]] },

    { id: 'u-massa', tipo: 'us', foto: { src: 'img/u-massa.jpg', legenda: 'Massa renal heterogênea em carcinoma de células renais avançado (com trombo tumoral na veia renal).', autor: 'Ian Bickle', caso: 'https://radiopaedia.org/cases/renal-cell-carcinoma-with-renal-vein-tumour-thrombosis', rid: '40307' },  name: 'Massa renal sólida', area: 'Uro-oncologia · Rim',
      svg: us(kid() + '<path d="M180 70 Q225 75 225 110 Q222 150 180 150 Q160 130 165 100Z" fill="#888" stroke="#2a2a2a" stroke-width="5"/><circle cx="195" cy="110" r="7" fill="#151515"/>', lb(210, 58, 'deforma o contorno', 'middle') + lb(205, 170, 'halo e área cística', 'middle')),
      rec: 'Nódulo sólido iso ou hipoecoico, heterogêneo, que abaula o contorno renal; pode ter halo hipoecoico, áreas císticas ou necróticas e fluxo ao Doppler.',
      dif: 'Coluna de Bertin hipertrofiada (pseudotumor com a mesma ecogenicidade do córtex), lobulação fetal, cisto hemorrágico, AML pobre em gordura.',
      cond: 'TC ou RM com contraste (fases corticomedular e nefrográfica), avaliar veia renal e cava, estadiamento torácico. Aba Escores: R.E.N.A.L. e PADUA.',
      laudo: ['Formação sólida, heterogênea, predominantemente [isoecoica], no polo [inferior] do rim [esquerdo], medindo [x] cm.', 'Lesão exofítica, com fluxo ao Doppler.', 'Recomenda-se complementação com TC ou RM com contraste.'],
      src: [['EAU Guidelines: Renal cell carcinoma', 'https://uroweb.org/guidelines/renal-cell-carcinoma'], ['Radiopaedia: carcinoma de células renais (casos)', rp('renal cell carcinoma ultrasound')]] },

    { id: 'u-calculo', tipo: 'us', foto: { src: 'img/u-calculo.jpg', legenda: 'Cálculo no seio renal direito com artefato de cintilação (twinkling) ao Doppler colorido.', autor: 'Alexandra Stanislavsky', caso: 'https://radiopaedia.org/cases/nephrolithiasis-on-ultrasound-with-comet-tail-artifact-1', rid: '22177' },  name: 'Cálculo renal', area: 'Litíase',
      svg: us(kid() + '<circle cx="120" cy="108" r="9" fill="#fff"/><path d="M111 112 L129 112 L150 205 L90 205Z" fill="#000"/>', lb(140, 96, 'foco hiperecogênico') + lb(160, 190, 'sombra acústica')),
      rec: 'Foco hiperecogênico com sombra acústica posterior limpa e artefato de cintilação (“twinkling”) ao Doppler colorido.',
      dif: 'Calcificação vascular ou parenquimatosa, gás, papila calcificada, gordura do seio renal sem sombra.',
      cond: 'O ultrassom é bom para gestantes, crianças e seguimento, mas perde cálculos pequenos e superestima o tamanho. Para planejamento, TC sem contraste de baixa dose (aba Escores: S.T.O.N.E., Guy, RUSS).',
      laudo: ['Imagem hiperecogênica com sombra acústica posterior em grupo calicial [inferior] do rim [direito], medindo [x] cm, compatível com cálculo.', 'Artefato de cintilação ao Doppler colorido [presente/ausente].', 'Sem dilatação pielocalicial.'],
      src: [['EAU Guidelines: Urolithiasis (diagnóstico por imagem)', 'https://uroweb.org/guidelines/urolithiasis'], ['Radiopaedia: litíase renal (casos)', rp('renal calculus ultrasound')]] },

    { id: 'u-juv', tipo: 'us', foto: { src: 'img/u-juv.jpg', legenda: 'Cálculo hiperecogênico na junção ureterovesical direita, visto através da bexiga cheia.', autor: 'Zuhoor Ud Din', caso: 'https://radiopaedia.org/cases/vesicoureteral-junction-calculus', rid: '147143' },  name: 'Cálculo na junção ureterovesical', area: 'Litíase',
      svg: us('<path d="M40 60 Q130 40 220 60 Q240 130 200 170 Q130 190 60 170 Q20 130 40 60Z" fill="#050505"/><path d="M215 150 Q235 120 250 70" stroke="#050505" stroke-width="16" fill="none"/><circle cx="210" cy="152" r="8" fill="#fff"/><path d="M203 158 L217 158 L232 215 L188 215Z" fill="#000"/>', lb(120, 115, 'bexiga', 'middle') + lb(200, 70, 'ureter distal dilatado', 'end') + lb(170, 200, 'cálculo com sombra', 'end')),
      rec: 'Foco hiperecogênico com sombra na junção ureterovesical, com ureter distal dilatado a montante. Ao Doppler colorido, o jato ureteral desse lado está ausente ou reduzido.',
      dif: 'Ureterocele (cisto de parede fina dentro da bexiga), flebólito (fora do trajeto do ureter), tumor ureteral.',
      cond: 'Analgesia (AINE) e terapia expulsiva com alfabloqueador para cálculo distal acima de 5 mm. Febre, rim único, IRA ou dor refratária indicam descompressão ou tratamento ativo (aba Escores: dor na cólica renal).',
      laudo: ['Imagem hiperecogênica com sombra acústica posterior na junção ureterovesical [direita], medindo [x] cm.', 'Ureter distal ectasiado, com [x] mm de calibre.', 'Jato ureteral ipsilateral ausente ao Doppler colorido.'],
      src: [['EAU Guidelines: Urolithiasis', 'https://uroweb.org/guidelines/urolithiasis'], ['Radiopaedia: cálculo na junção ureterovesical (casos)', rp('vesicoureteric junction calculus')]] },

    { id: 'u-prostata', tipo: 'us', foto: { src: 'img/u-prostata.jpg', legenda: 'Próstata aumentada fazendo protrusão na base da bexiga (paciente com dificuldade miccional).', autor: 'Dagnechew Degefu', caso: 'https://radiopaedia.org/cases/benign-prostatic-hyperplasia-7', rid: '166086' },  name: 'Volume prostático e protrusão intravesical', area: 'HPB e LUTS',
      svg: us('<path d="M30 40 Q130 20 230 40 Q245 100 215 130 Q130 150 45 130 Q15 100 30 40Z" fill="#050505"/><path d="M75 190 Q80 120 130 105 Q180 120 185 190Z" fill="#8c8c8c"/><path d="M130 105 v-0" /><line x1="130" y1="104" x2="130" y2="136" stroke="#ffd54a" stroke-width="2" stroke-dasharray="4 3"/><line x1="60" y1="136" x2="200" y2="136" stroke="#ffd54a" stroke-width="1.5"/>', lb(130, 70, 'bexiga', 'middle') + lb(140, 122, 'IPP') + lb(130, 175, 'próstata', 'middle')),
      rec: 'Volume pelo elipsoide: longitudinal × transverso × anteroposterior × 0,52 (via suprapúbica ou transretal). Protrusão intravesical (IPP): distância da ponta do lobo mediano até a base da bexiga, no corte sagital, com 100–200 mL na bexiga.',
      dif: 'Tumor vesical no colo (vascularizado, irregular), coágulo, cálculo.',
      cond: 'IPP grau 1 < 5 mm, grau 2 5–10 mm, grau 3 > 10 mm. IPP > 10 mm prediz obstrução infravesical e pior resposta a alfabloqueador. O volume orienta a técnica cirúrgica e a densidade do PSA (aba Escores: volume prostático).',
      laudo: ['Próstata de contornos regulares e ecotextura heterogênea.', 'Medidas: [L] × [T] × [AP] cm, com volume estimado de [x] mL.', 'Protrusão intravesical do lobo mediano de [x] mm (grau [ ]).'],
      src: [['Chia SJ et al. BJU Int 2003;91:371 (IPP)'], ['EAU Guidelines: Management of non-neurogenic male LUTS', 'https://uroweb.org/guidelines/management-of-non-neurogenic-male-luts']] },

    { id: 'u-residuo', tipo: 'us', name: 'Resíduo pós-miccional', area: 'HPB e LUTS',
      svg: us('<path d="M50 60 Q130 45 210 60 Q225 120 195 150 Q130 165 65 150 Q35 120 50 60Z" fill="#050505"/><line x1="50" y1="105" x2="212" y2="105" stroke="#ffd54a" stroke-width="2" stroke-dasharray="5 4"/><line x1="130" y1="52" x2="130" y2="158" stroke="#ffd54a" stroke-width="2" stroke-dasharray="5 4"/>', lb(130, 190, 'T × AP × L × 0,52', 'middle') + lb(205, 98, 'T', 'end') + lb(136, 66, 'AP')),
      rec: 'Bexiga medida logo após a micção (de preferência em até 10 minutos), em dois planos: volume = transverso × anteroposterior × longitudinal × 0,52.',
      dif: 'Ascite, cisto ovariano ou pélvico, divertículo (medir separadamente), linfocele.',
      cond: 'Não há valor normal único: repita se alto (varia entre medidas). EAU: evitar antimuscarínico com resíduo acima de 150 mL e considerar cateterismo intermitente na bexiga hipoativa acima de 300 mL. AUA: acima de 300 mL em duas medidas, por 6 meses ou mais, define retenção crônica. Avalie hidronefrose e função renal (aba Escores: resíduo pós-miccional).',
      laudo: ['Bexiga pós-miccional com volume residual estimado em [x] mL.', 'Paredes vesicais [regulares/espessadas], sem lesões identificáveis.'],
      src: [['EAU Guidelines: Management of non-neurogenic male LUTS', 'https://uroweb.org/guidelines/management-of-non-neurogenic-male-luts'], ['Stoffel JT et al. AUA White Paper: nonneurogenic chronic urinary retention. J Urol 2017;198:153']] },

    { id: 'u-torcao', tipo: 'us', foto: { src: 'img/u-torcao.jpg', legenda: 'Torção tardia à esquerda: testículo esquerdo heterogêneo e sem fluxo; direito com fluxo normal.', autor: 'Guilherme Pioli Resende', caso: 'https://radiopaedia.org/cases/testicular-torsion-40', rid: '83524' },  name: 'Torção testicular', area: 'Trauma e urgências',
      svg: us('<ellipse cx="140" cy="140" rx="70" ry="48" fill="#5f5f5f"/>' + Array.from({ length: 20 }, (_, k) => `<circle cx="${90 + (k * 41) % 100}" cy="${110 + (k * 17) % 60}" r="5" fill="#3d3d3d"/>`).join('') + '<path d="M60 70 q14 -10 24 2 q-10 14 4 22 q14 6 6 22 q-10 10 4 20" stroke="#c9c9c9" stroke-width="8" fill="none"/>', lb(25, 50, 'cordão torcido (redemoinho)') + lb(140, 205, 'heterogêneo, sem fluxo ao Doppler', 'middle')),
      rec: 'Testículo aumentado e heterogêneo, com fluxo ausente ou bem menor que o contralateral ao Doppler, cordão espermático em espiral (sinal do redemoinho) e testículo horizontalizado.',
      dif: 'Orquiepididimite (hiperfluxo), torção de apêndice testicular (ponto azul, fluxo testicular normal), trauma, hérnia encarcerada.',
      cond: 'Emergência: exploração cirúrgica imediata com destorção e orquidopexia bilateral. Com clínica típica, não atrase a cirurgia pelo exame; o salvamento cai muito após 6 horas.',
      laudo: ['Testículo [esquerdo] aumentado, de ecotextura heterogênea.', 'Ausência de fluxo detectável ao Doppler colorido e espectral.', 'Cordão espermático de aspecto espiralado (sinal do redemoinho).', 'Testículo contralateral com fluxo preservado.', 'Achados compatíveis com torção testicular.'],
      src: [['EAU Guidelines: Paediatric urology (escroto agudo)', 'https://uroweb.org/guidelines/paediatric-urology'], ['Radiopaedia: torção testicular (casos)', rp('testicular torsion')]] },

    { id: 'u-varicocele', tipo: 'us', foto: { src: 'img/u-varicocele.jpg', legenda: 'Veias do plexo pampiniforme esquerdo dilatadas e tortuosas, com fluxo ao Doppler colorido.', autor: 'Salah Ibrahim Hanouneh', caso: 'https://radiopaedia.org/cases/varicocele-15', rid: '222043' },  name: 'Varicocele', area: 'Andrologia e saúde sexual',
      svg: us('<ellipse cx="140" cy="160" rx="62" ry="36" fill="#8a8a8a"/><path d="M60 60 q20 20 0 40 q-20 20 0 40 M95 50 q22 22 0 44 q-22 22 0 44 M130 55 q20 20 0 40 q-20 20 0 40 M165 50 q22 22 0 44" stroke="#050505" stroke-width="14" fill="none" stroke-linecap="round"/>', lb(200, 70, 'veias > 3 mm') + lb(200, 90, 'refluxo à Valsalva') + lb(140, 210, 'testículo', 'middle')),
      rec: 'Veias do plexo pampiniforme tortuosas e anecoicas, com calibre acima de 3 mm em pé, e refluxo venoso ao Doppler durante a manobra de Valsalva.',
      dif: 'Espermatocele e cistos do epidídimo (sem fluxo), hidrocele, hérnia inguinoescrotal.',
      cond: 'A EAU indica tratamento em varicocele clínica (palpável) com alteração seminal e infertilidade, e em adolescentes com assimetria testicular progressiva. Varicocele apenas ultrassonográfica (subclínica) não tem indicação de correção. Varicocele à direita isolada ou que não esvazia deitado: investigar massa retroperitoneal.',
      laudo: ['Plexo pampiniforme [esquerdo] com veias ectasiadas, calibre máximo de [x] mm em ortostatismo.', 'Refluxo venoso à manobra de Valsalva, compatível com varicocele.', 'Testículos de volumes [x] mL (direito) e [x] mL (esquerdo).'],
      src: [['EAU Guidelines: Sexual and reproductive health (varicocele)', 'https://uroweb.org/guidelines/sexual-and-reproductive-health'], ['Radiopaedia: varicocele (casos)', rp('varicocele')]] }
  ];
  G.URO_ATLAS = A;
})(typeof window !== 'undefined' ? window : globalThis);
