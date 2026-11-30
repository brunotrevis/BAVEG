/* BaVeG — protótipo navegável (somente front-end, dados fictícios) */
(function () {
  'use strict';
  const D = window.DATA, ART = window.ART;
  const $app = document.getElementById('app');
  const $toast = document.querySelector('.toast');
  const $modal = document.querySelector('.modal');

  /* ---------- armazenamento leve ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('baveg.' + k); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('baveg.' + k, v); } catch (e) { /* sem armazenamento */ } }
  };

  /* ---------- estado ---------- */
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const S = {
    role: store.get('role', 'visitante'),
    opt: store.get('opt', 'b'),
    users: {
      membro: Object.assign(clone(D.me), { historico: clone(D.historico) }),
      diretoria: {
        id: 'd1', nome: 'Paulo Roberto Andrade', posto: 'Cap R1', guerra: 'Andrade', turma: 1990, bateria: 'Comando',
        situacao: 'Reserva', cidade: 'Guarapuava/PR', telefone: '(42) 9 9901-2200', email: 'paulo.andrade@email.com',
        nascimento: '02/07/1968', sobre: 'Presidente da BaVeG. Servi no 26º GAC por 28 anos.', plano: 'Anual', valor: 192,
        status: 'em-dia', proxima: '15/03/2027', forma: 'Cartão', cargo: 'Presidente',
        historico: [
          { ref: 'Anuidade 2026', pago: '15/03/2026', forma: 'Cartão', valor: 192, status: 'Pago' },
          { ref: 'Anuidade 2025', pago: '14/03/2025', forma: 'Cartão', valor: 180, status: 'Pago' }
        ]
      }
    },
    posts: clone(D.posts),
    fotos: clone(D.fotos),
    minhas: D.minhasFotos.map((a) => ({ art: a })),
    membros: clone(D.membros),
    pendentes: clone(D.pendentes),
    notifs: clone(D.notificacoes), notifLidas: false,
    fotoFiltro: 'Todas', memFiltro: 'todos', busca: '',
    painelTab: 'geral', expand: {},
    cad: { step: 1, v: { plano: 'anual', forma: 'Pix', situacao: 'Reserva' } },
    novoPost: { img: null },
    lastRoute: null,
    fs: Math.min(2, Math.max(0, parseInt(store.get('fs', '0'), 10) || 0))
  };
  const applyFs = () => { document.documentElement.classList.remove('fs-1', 'fs-2'); if (S.fs) document.documentElement.classList.add('fs-' + S.fs); };
  applyFs();
  const fsCtl = () => `<div class="fs-ctl" role="group" aria-label="Tamanho da letra"><span class="fs-lbl">Letra</span>${['Normal', 'Grande', 'Maior'].map((t, i) => `<button type="button" data-action="fs" data-v="${i}" aria-pressed="${S.fs === i}" aria-label="Letra ${t.toLowerCase()}" title="Letra ${t.toLowerCase()}">${['A', 'A+', 'A++'][i]}</button>`).join('')}</div>`;
  const helpCard = () => `<div class="help-card"><h2>Precisa de ajuda?</h2><p>Se tiver dúvida para usar o site ou pagar a mensalidade, fale com a diretoria pelo WhatsApp. Atendimento de segunda a sexta, das 9h às 18h.</p><button class="btn btn-primary" data-action="whats">Chamar a diretoria no WhatsApp</button></div>`;
  const me = () => S.users[S.role === 'diretoria' ? 'diretoria' : 'membro'];
  const short = (u) => `${u.posto} ${u.guerra}`;

  /* ---------- utilidades ---------- */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const brl = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const RANKS = /^(cap|r1|r2|1º|2º|3º|sgt|sd|cb|st|s|ten|asp|ten\.)$/i;
  function initials(name) {
    const w = String(name).split(/\s+/).filter((x) => x && !RANKS.test(x));
    if (!w.length) return '?';
    return (w.length === 1 ? w[0][0] : w[0][0] + w[w.length - 1][0]).toUpperCase();
  }
  const authorIni = (a) => { const d = D.diretoria.find((x) => a.includes(x.nome.split(' ').pop())); return initials(d ? d.nome : a); };
  const isDirAuthor = (a) => D.diretoria.some((d) => a.includes(d.nome.split(' ').pop())) || /Andrade|Pacheco|Kruger/.test(a);

  const P = {
    mural: '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1Z"/><path d="M15 9a3 3 0 0 1 0 6"/><path d="M18 6a7 7 0 0 1 0 12"/>',
    fotos: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
    perfil: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    assinatura: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
    painel: '<path d="M4 20V11M10 20V5M16 20v-6M21 20H3"/>',
    bell: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
    comment: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/>',
    pin: '<path d="M12 17v5M8 3h8l-1 6 3 4H6l3-4-1-6Z"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
    check: '<path d="M5 12.5 9.5 17 19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    download: '<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    shield: '<path d="M12 3 20 6v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3Z"/><path d="m9 12 2 2 4-4"/>',
    send: '<path d="M4 12 20 4l-6 16-3-7-7-1Z"/>'
  };
  const ic = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${P[n]}</svg>`;

  function topo(seed, cx, cy) {
    return `<svg class="hero-art" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><g class="contours">${ART.contours(cx || 980, cy || 180, 20, 18, 28, seed || 5, 1.4)}${ART.contours(120, 820, 14, 60, 32, (seed || 5) + 9, 1.6)}</g></svg>`;
  }
  const img = (it, label) => it && it.src ? `<img src="${it.src}" alt="${esc(label || 'Foto enviada')}">` : ART.scene(typeof it === 'string' ? it : it.art, label);

  /* ---------- toast e modal ---------- */
  let tTimer;
  function toast(msg, ms) {
    $toast.innerHTML = `${ic('check')}<span>${esc(msg)}</span>`;
    $toast.querySelector('svg').style.cssText = 'width:20px;height:20px;color:#E2C77F;flex:none';
    $toast.classList.add('on');
    clearTimeout(tTimer); tTimer = setTimeout(() => $toast.classList.remove('on'), ms || 5200);
  }
  let lastFocus = null;
  function openModal(title, body, cls) {
    lastFocus = document.activeElement;
    $modal.innerHTML = `<div class="dialog ${cls || ''}" role="dialog" aria-modal="true" aria-labelledby="dlg-t">
      <div class="dialog-head"><h2 id="dlg-t">${title}</h2><button class="btn btn-ghost btn-sm btn-close" data-action="close">${ic('x')}Fechar</button></div>
      <div class="dialog-body">${body}</div></div>`;
    $modal.hidden = false;
    const f = $modal.querySelector('.dialog-body button, .dialog-body input, .dialog-body a') || $modal.querySelector('[data-action="close"]');
    f && f.focus();
  }
  function openRaw(html) {
    lastFocus = document.activeElement;
    $modal.innerHTML = html; $modal.hidden = false;
    const f = $modal.querySelector('[data-action="close"]'); f && f.focus();
  }
  function closeModal() { $modal.hidden = true; $modal.innerHTML = ''; lastFocus && lastFocus.focus && lastFocus.focus(); }
  $modal.addEventListener('click', (e) => { if (e.target === $modal) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$modal.hidden) closeModal(); });

  /* ---------- barra do protótipo ---------- */
  function syncDemo() {
    document.querySelectorAll('.demo [data-role]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.role === S.role)));
    document.querySelectorAll('.demo [data-opt]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.opt === S.opt)));
    document.body.classList.toggle('opt-b', S.opt === 'b');
    document.body.classList.toggle('is-dir', S.role === 'diretoria');
  }
  function setRole(r, go = true) {
    S.role = r; store.set('role', r); syncDemo();
    const target = r === 'visitante' ? '#/' : r === 'diretoria' ? '#/painel' : '#/mural';
    if (go && location.hash !== target) location.hash = target;
    else render();
  }
  document.querySelectorAll('.demo [data-role]').forEach((b) => b.addEventListener('click', () => setRole(b.dataset.role)));
  document.querySelectorAll('.demo [data-opt]').forEach((b) => b.addEventListener('click', () => {
    S.opt = b.dataset.opt; store.set('opt', S.opt); syncDemo();
    toast(S.opt === 'b' ? 'Opção B: membros podem curtir e comentar.' : 'Opção A: o mural mostra só as publicações da diretoria.');
    render();
  }));

  /* ---------- site público ---------- */
  function pubHead() {
    return `<header class="pub-head">
      <a class="wordmark" href="#/"><b>BaVeG</b><small>Bateria de Veteranos de Guarapuava</small></a>
      <nav class="nav-links" aria-label="Principal">
        <a class="txt" href="#/" data-scroll="sobre">Sobre</a>
        <a class="txt" href="#/" data-scroll="planos">Mensalidade</a>
        <a class="txt" href="#/entrar">Entrar</a>
        ${fsCtl()}
        <a class="btn btn-brass" href="#/cadastro">Quero fazer parte</a>
      </nav></header>`;
  }
  function pubFoot() {
    return `<footer class="pub-foot"><div class="wrap row">
      <div><a class="wordmark" href="#/"><b>BaVeG</b><small>Bateria de Veteranos de Guarapuava</small></a>
        <p style="margin-top:14px">Fale com a diretoria pelo WhatsApp (42) 0000-0000.<br>Contato fictício para o protótipo.</p></div>
      <nav aria-label="Rodapé"><button class="link" data-action="doc" data-doc="privacidade">Política de privacidade</button>
        <button class="link" data-action="doc" data-doc="termos">Termos de uso</button></nav>
      <p>Protótipo de demonstração.<br>Design e desenvolvimento: Bruno Trevisan.</p>
    </div></footer>`;
  }

  function landing() {
    const p1 = S.posts[0];
    const plans = D.planos.map((p) => `<div class="plan ${p.destaque ? 'destaque' : ''}">
        <h3>${p.nome}</h3>
        <div class="price">${brl(p.total).replace(',00', '')}<small>${p.por}</small></div>
        <p class="note">${p.nota}</p>
        <a class="btn ${p.destaque ? 'btn-primary' : 'btn-ghost'}" href="#/cadastro?plano=${p.id}">Escolher ${p.nome.toLowerCase()}</a>
      </div>`).join('');
    return pubHead() + `
    <section class="hero" aria-labelledby="h-hero">${ART.hero()}
      <div class="hero-inner">
        <h1 id="h-hero">Quem serviu no 26º GAC tem lugar aqui.</h1>
        <p class="lead">A comunidade da Bateria de Veteranos de Guarapuava: avisos da diretoria, fotos de ontem e de hoje e a turma inteira reunida num só lugar.</p>
        <div class="ctas"><a class="btn btn-brass" href="#/cadastro">Quero fazer parte</a><a class="btn btn-ghost-dark" href="#/entrar">Já tenho cadastro</a></div>
        <div class="coords"><span><b>Guarapuava, PR</b>Casa da bateria</span><span><b>25°23′ S  51°27′ O</b>Ponto de reunião</span></div>
      </div>
    </section>

    <section class="sec"><div class="wrap">
      <h2>Tudo da bateria num lugar só</h2>
      <p class="intro">No grupo, os avisos se perdem entre uma conversa e outra. Aqui cada coisa tem seu lugar, e só entra quem é da casa.</p>
      <div class="features">
        <div class="feature">
          <div class="f-media" style="background:linear-gradient(150deg,#4A5A2A,#1E2616);display:grid;place-items:center;padding:18px">
            ${topo(11, 900, 120)}
            <div style="position:relative;width:min(92%,420px);pointer-events:none" aria-hidden="true">${postHTML(p1, true)}</div>
          </div>
          <div><h3>Avisos da diretoria que ninguém perde</h3>
            <p>Encontros, desfiles e decisões chegam no mural e, quando é importante, também no seu e-mail. Os avisos principais ficam fixados no topo.</p></div>
        </div>
        <div class="feature">
          <div class="f-media" style="display:grid;grid-template-columns:1fr 1fr;gap:3px">
            ${['quartel1998', 'desfile', 'turma', 'obuseiro'].map((a) => `<div style="overflow:hidden">${ART.scene(a)}</div>`).join('')}
            <span class="tag">Imagens ilustrativas</span>
          </div>
          <div><h3>Fotos de ontem e de hoje</h3>
            <p>Cada veterano tem sua galeria. Mande aquela foto de 1995 no rancho e a turma inteira vê, do celular.</p></div>
        </div>
        <div class="feature">
          <div class="f-media">${ART.scene('formatura')}
            <div style="position:absolute;left:16px;right:16px;bottom:16px;background:var(--papel);border-radius:10px;padding:12px 14px;display:flex;gap:12px;align-items:center;color:var(--tinta)">
              <span class="avatar">CR</span><div style="line-height:1.3"><b>Cb Ribeiro</b><br><small style="color:var(--cinza)">Turma de 1998, 2ª Bateria</small></div>
              <span class="chip st-em-dia" style="margin-left:auto">${ic('check')}Em dia</span></div>
          </div>
          <div><h3>Sua ficha atualizada por você</h3>
            <p>Telefone, cidade, turma e situação: cada um cuida dos próprios dados, sem depender de planilha nem de mensagem para a secretaria.</p></div>
        </div>
      </div>
    </div></section>

    <section class="sec steps-sec">${topo(23, 1100, 600)}<div class="wrap" style="position:relative">
      <h2>Como entrar para a comunidade</h2>
      <p class="intro">Só participa quem serviu no 26º GAC, na ativa ou na reserva. A diretoria confere cada cadastro.</p>
      <ol class="steps">
        <li><h3>Faça seu cadastro</h3><p>Seus dados, sua turma e onde você serviu. Leva uns três minutos.</p></li>
        <li><h3>A diretoria confere</h3><p>Em até três dias úteis, alguém da diretoria confirma que você é da casa.</p></li>
        <li><h3>Escolha como pagar</h3><p>Mensal, semestral ou anual, por Pix, boleto ou cartão.</p></li>
        <li><h3>Reencontre a turma</h3><p>Entre com seu e-mail e senha, do celular ou do computador.</p></li>
      </ol>
    </div></section>

    <section class="sec" id="planos"><div class="wrap">
      <h2>Uma mensalidade que mantém a bateria unida</h2>
      <p class="intro">O valor mantém o site no ar e ajuda nos encontros e nas homenagens. Você só paga depois que seu cadastro for aprovado.</p>
      <div class="plans">${plans}</div>
      <div class="plans-foot"><span>Pix, boleto ou cartão de crédito. Cobrança automática, com lembrete antes do vencimento.</span><span>Valores ilustrativos: a diretoria define os valores finais.</span></div>
    </div></section>

    <section class="sec" id="sobre" style="padding-top:0"><div class="wrap about">
      <blockquote>A farda a gente devolve. A amizade da bateria, não.</blockquote>
      <div><h2 style="font-size:1.9rem">Sobre a BaVeG</h2>
        <p class="intro" style="margin-top:10px">A Bateria de Veteranos de Guarapuava reúne militares da ativa e da reserva que passaram pelo 26º Grupo de Artilharia de Campanha, para manter viva a amizade e a história de quem serviu.</p>
        <ul class="rules">
          <li>Participam militares da ativa e da reserva do 26º GAC.</li>
          <li>Respeito entre os integrantes e à Instituição.</li>
          <li>Sem postagens de cunho político.</li>
        </ul></div>
    </div></section>

    <section class="sec" style="padding-top:0"><div class="wrap">
      <div class="cta-band">${topo(31, 1000, 300)}<h2>Sua turma já está lá dentro.</h2><a class="btn btn-brass" href="#/cadastro">Fazer meu cadastro</a></div>
    </div></section>` + pubFoot();
  }

  /* ---------- cadastro ---------- */
  const CAD_STEPS = ['Seus dados', 'Seu serviço', 'Mensalidade', 'Revisão'];
  function formSide(title, text) {
    return `<aside class="form-side">${topo(17, 900, 200)}<a class="wordmark" href="#/"><b>BaVeG</b><small>Bateria de Veteranos de Guarapuava</small></a>
      <h1>${title}</h1><p>${text}</p></aside>`;
  }
  const val = (k) => esc(S.cad.v[k] || '');
  function fld(k, label, type, extra, help) {
    return `<label class="field"><span>${label}</span><input class="input" name="${k}" type="${type || 'text'}" value="${val(k)}" ${extra || ''}>${help ? `<small>${help}</small>` : ''}</label>`;
  }
  function sel(k, label, opts) {
    return `<label class="field"><span>${label}</span><select class="input" name="${k}" required><option value="">Selecione</option>${opts.map((o) => `<option ${S.cad.v[k] === o ? 'selected' : ''}>${o}</option>`).join('')}</select></label>`;
  }
  function cadastro() {
    const st = S.cad.step;
    if (st === 5) {
      return `<div class="form-page">${formSide('Bem-vindo de volta à bateria.', 'Enquanto a diretoria confere seu cadastro, avise a turma que você chegou.')}
        <main class="form-main">${fsCtl()}<div class="form-box done-box">
          <div class="seal">${ic('check')}</div>
          <h2>Cadastro enviado</h2>
          <p class="sub">A diretoria confere seus dados em até três dias úteis. Quando aprovar, você recebe um e-mail com o link para pagar a primeira mensalidade e entrar na comunidade.</p>
          <div class="form-actions" style="justify-content:flex-start"><button class="btn btn-primary" data-action="as-member">Ver como fica a área do membro</button><a class="btn btn-ghost" href="#/">Voltar ao início</a></div>
        </div></main></div>`;
    }
    const steps = CAD_STEPS.map((s, i) => `<li class="${i + 1 < st ? 'done' : i + 1 === st ? 'now' : ''}" ${i + 1 === st ? 'aria-current="step"' : ''}>${s}</li>`).join('');
    let body = '';
    if (st === 1) body = `
      ${fld('nome', 'Nome completo', 'text', 'required autocomplete="name"')}
      <div class="grid2">${fld('guerra', 'Nome de guerra', 'text', 'required', 'Como a turma te chamava no quartel.')}${fld('nasc', 'Data de nascimento', 'text', 'required inputmode="numeric" placeholder="dd/mm/aaaa"', 'Dia, mês e ano.')}</div>
      <div class="grid2">${fld('cpf', 'CPF', 'text', 'required inputmode="numeric" placeholder="000.000.000-00"', 'Usado só para a cobrança da mensalidade.')}${fld('whats', 'WhatsApp', 'tel', 'required placeholder="(42) 9 0000-0000"', 'Com DDD.')}</div>
      ${fld('email', 'E-mail', 'email', 'required autocomplete="email"', 'É com ele que você vai entrar no site. Se não tiver e-mail, peça ajuda a um familiar ou à diretoria.')}
      <button type="button" class="link" data-action="fill-demo">Preencher com dados de exemplo</button>`;
    if (st === 2) body = `
      <div class="grid2">${sel('posto', 'Posto ou graduação', ['Soldado', 'Cabo', '3º Sargento', '2º Sargento', '1º Sargento', 'Subtenente', 'Aspirante', '2º Tenente', '1º Tenente', 'Capitão', 'Outro'])}
        ${fld('ano', 'Ano em que entrou no 26º GAC', 'text', 'required inputmode="numeric" placeholder="Ex.: 1998"')}</div>
      ${sel('bateria', 'Bateria', ['1ª Bateria', '2ª Bateria', '3ª Bateria', 'Bateria Comando', 'Não lembro'])}
      <div class="field"><span>Situação hoje</span><div class="seg" role="radiogroup">
        ${['Ativa', 'Reserva'].map((o) => `<label><input type="radio" name="situacao" value="${o}" ${S.cad.v.situacao === o ? 'checked' : ''}>${o}</label>`).join('')}</div></div>
      ${fld('indicacao', 'Quem indicou você? (opcional)', 'text', 'placeholder="Nome de um veterano que conhece você"')}
      <small style="color:var(--cinza)">A diretoria usa essas informações para confirmar que você serviu no 26º GAC.</small>`;
    if (st === 3) body = `
      <div class="field"><span>Plano</span><div class="opt-cards">
        ${D.planos.map((p) => `<label class="opt-card"><input type="radio" name="plano" value="${p.id}" ${S.cad.v.plano === p.id ? 'checked' : ''}>
          <div><div class="t">${p.nome}</div><div class="d">${p.nota}</div></div><div class="v">${brl(p.total).replace(',00', '')}</div></label>`).join('')}
      </div></div>
      <div class="field"><span>Forma de pagamento</span><div class="seg" role="radiogroup">
        ${['Pix', 'Boleto', 'Cartão'].map((o) => `<label><input type="radio" name="forma" value="${o}" ${S.cad.v.forma === o ? 'checked' : ''}>${o}</label>`).join('')}</div></div>
      <p class="secure">${ic('shield')}<span>Você só paga depois da aprovação. O pagamento acontece no ambiente seguro da plataforma de pagamento, e os dados do seu cartão não ficam no site.</span></p>`;
    if (st === 4) {
      const p = D.planos.find((x) => x.id === S.cad.v.plano) || D.planos[0];
      const rows = [['Nome', S.cad.v.nome], ['Nome de guerra', S.cad.v.guerra], ['E-mail', S.cad.v.email], ['WhatsApp', S.cad.v.whats],
        ['Posto ou graduação', S.cad.v.posto], ['Entrou em', S.cad.v.ano], ['Bateria', S.cad.v.bateria], ['Situação', S.cad.v.situacao],
        ['Plano', `${p.nome}, ${brl(p.total)}`], ['Pagamento', S.cad.v.forma]];
      body = `<dl class="review">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v || '—')}</dd></div>`).join('')}</dl>
        <label class="check" style="margin-top:18px"><input type="checkbox" name="aceite" ${S.cad.v.aceite ? 'checked' : ''} required>
          <span>Li e aceito a <button type="button" class="link" data-action="doc" data-doc="privacidade">Política de Privacidade</button> e os <button type="button" class="link" data-action="doc" data-doc="termos">Termos de Uso</button>, e autorizo a BaVeG a usar meus dados para gerir a comunidade.</span></label>`;
    }
    return `<div class="form-page">${formSide('Faça parte da BaVeG.', 'O cadastro é rápido. A diretoria confere seus dados e libera seu acesso.')}
      <main class="form-main">${fsCtl()}<form class="form-box" data-action="cad-next" novalidate>
        <ol class="stepper" aria-label="Etapas do cadastro">${steps}</ol>
        <h2>${CAD_STEPS[st - 1]}</h2>
        <p class="sub">${['Usamos esses dados para falar com você.', 'Conte onde e quando você serviu.', 'Escolha o plano e como prefere pagar.', 'Confira tudo antes de enviar.'][st - 1]}</p>
        ${body}
        <div class="form-actions">
          ${st > 1 ? '<button type="button" class="btn btn-ghost" data-action="cad-back">Voltar</button>' : '<a class="btn btn-ghost" href="#/">Cancelar</a>'}
          <button class="btn btn-primary" type="submit">${st === 4 ? 'Enviar cadastro' : 'Continuar'}</button>
        </div>
      </form></main></div>`;
  }

  function entrar() {
    return `<div class="form-page">${formSide('Bom te ver de novo.', 'Entre para ver os avisos da diretoria, as fotos da turma e sua mensalidade.')}
      <main class="form-main">${fsCtl()}<form class="form-box" data-action="login" novalidate>
        <h2>Entrar</h2><p class="sub">Use o e-mail do seu cadastro.</p>
        ${'<label class="field"><span>E-mail</span><input class="input" type="email" name="email" autocomplete="email" value="carlos.ribeiro@email.com"></label>'}
        <label class="field"><span>Senha</span><input class="input" type="password" name="senha" id="senha" autocomplete="current-password" value="prototipo"></label>
        <label class="check"><input type="checkbox" data-action-change="show-pass">Mostrar a senha enquanto digito</label>
        <div class="form-actions" style="align-items:center"><button type="button" class="link" data-action="forgot">Esqueci minha senha</button><button class="btn btn-primary" type="submit">Entrar</button></div>
        <p style="margin-top:26px;color:var(--cinza)">Ainda não tem cadastro? <a href="#/cadastro">Faça parte da BaVeG</a></p>
        <p class="demo-box" style="margin-top:18px">No protótipo, qualquer e-mail e senha entram como membro.</p>
        <div style="margin-top:22px">${helpCard()}</div>
      </form></main></div>`;
  }

  /* ---------- área do membro ---------- */
  const NAV = [
    { r: 'mural', t: 'Mural', i: 'mural' },
    { r: 'fotos', t: 'Fotos', i: 'fotos' },
    { r: 'perfil', t: 'Meu perfil', i: 'perfil' },
    { r: 'assinatura', t: 'Mensalidade', i: 'assinatura' }
  ];
  function shell(route, title, content) {
    const u = me(), dir = S.role === 'diretoria';
    const items = (dir ? [{ r: 'painel', t: 'Painel', i: 'painel' }] : []).concat(NAV);
    const unread = S.notifLidas ? 0 : S.notifs.length;
    return `<div class="shell">
      <aside class="rail">${topo(3, 300, 600)}
        <a class="wordmark" href="#/mural"><b>BaVeG</b><small>Bateria de Veteranos de Guarapuava</small></a>
        <nav aria-label="Área do membro">${items.map((n, i) => `${dir && i === 1 ? '<div class="nav-sep"></div>' : ''}<a class="nav-item" href="#/${n.r}" ${n.r === route ? 'aria-current="page"' : ''}>${ic(n.i)}${n.r === 'painel' ? 'Painel da diretoria' : n.t}</a>`).join('')}</nav>
        <div class="me"><span class="avatar ${dir ? 'dir' : ''}">${initials(u.nome)}</span><div class="who">${esc(short(u))}<small>${dir ? 'Presidente' : 'Turma de ' + u.turma}</small></div><button class="link" data-action="logout">Sair</button></div>
      </aside>
      <div class="main">
        <header class="topbar"><a class="wordmark" href="#/mural"><b>BaVeG</b></a><h1>${title}</h1>
          <div class="tools">
            ${fsCtl()}
            <button class="btn btn-ghost btn-sm btn-notif only-b" data-action="notifs" aria-label="Notificações${unread ? ', ' + unread + ' novas' : ''}">${ic('bell')}<span class="txt">Notificações</span>${unread ? `<span class="badge">${unread}</span>` : ''}</button>
            <a href="#/perfil" aria-label="Meu perfil"><span class="avatar ${dir ? 'dir' : ''}">${initials(u.nome)}</span></a>
          </div></header>
        <div class="content"><h1 class="page-title-m">${title}</h1>${content}</div>
      </div></div>
      <nav class="bottom-nav" aria-label="Área do membro">${items.map((n) => `<a href="#/${n.r}" ${n.r === route ? 'aria-current="page"' : ''}>${ic(n.i)}${n.t}</a>`).join('')}</nav>`;
  }

  function postHTML(p, preview) {
    const nImg = p.imagens.length;
    const imgs = nImg ? `<div class="post-imgs ${nImg === 1 ? 'n1' : 'n4'}">${p.imagens.slice(0, 4).map((it, i) => preview ? img(it) : `<button data-action="open-post-img" data-id="${p.id}" data-i="${i}" aria-label="Ampliar imagem">${img(it)}</button>`).join('')}</div>` : '';
    const cs = p.comentarios, open = S.expand[p.id], show = open ? cs : cs.slice(-2);
    const dir = S.role === 'diretoria';
    const comments = preview ? '' : `<div class="comments only-b">
        ${cs.length > 2 && !open ? `<button class="link more-c" data-action="expand" data-id="${p.id}">Ver os ${cs.length} comentários</button>` : ''}
        ${show.map((c) => { const idx = cs.indexOf(c); return `<div class="comment"><span class="avatar ${isDirAuthor(c.autor) ? 'dir' : ''}">${authorIni(c.autor)}</span><div><div class="bubble"><b>${esc(c.autor)}</b>${esc(c.texto)}</div>
          <div class="when">${esc(c.quando)}${dir ? `<button class="link" data-action="hide-comment" data-id="${p.id}" data-i="${idx}">Ocultar</button>` : ''}</div></div></div>`; }).join('')}
        ${p.semComentarios ? '<p style="margin:6px 0 0;color:var(--cinza);font-size:1rem">A diretoria desativou os comentários nesta publicação.</p>' : `<form class="comment-form" data-action="comment" data-id="${p.id}"><label class="sr" for="c-${p.id}">Escreva um comentário</label><input class="input" id="c-${p.id}" name="c" placeholder="Escreva um comentário" autocomplete="off"><button class="btn btn-primary btn-sm" type="submit">${ic('send')}Enviar</button></form>`}
      </div>`;
    return `<article class="post ${p.fixado ? 'fixado' : ''}" id="post-${p.id}">
      <div class="post-head"><span class="avatar dir">${authorIni(p.autor)}</span><div class="who"><b>${esc(p.autor)}</b><span>${esc(p.cargo)}, ${esc(p.quando)}</span></div>
        ${p.fixado ? `<span class="pin">${ic('pin')}Fixado</span>` : ''}</div>
      <div class="post-body"><h3>${esc(p.titulo)}</h3><p>${esc(p.texto)}</p></div>
      ${imgs}
      ${preview ? '' : `<div class="post-meta only-a">Publicado para os ${D.painel.ativos} membros</div>
      <div class="react only-b">
        <button data-action="like" data-id="${p.id}" class="${p.curtiu ? 'on' : ''}" aria-pressed="${p.curtiu}">${ic('heart')}<span>${p.curtiu ? 'Você curtiu' : 'Curtir'} (${p.curtidas})</span></button>
        <button data-action="focus-comment" data-id="${p.id}">${ic('comment')}<span>Comentar (${cs.length})</span></button>
      </div>`}
      ${comments}
    </article>`;
  }

  function statusMini() {
    const u = me(), late = u.status === 'atrasado';
    return `<div class="status-card ${late ? 'late' : ''}">${topo(9, 700, 100)}
      <div style="position:relative"><div class="k">Sua mensalidade</div>
      <div class="big">${late ? ic('lock') + 'Em atraso' : ic('check') + 'Em dia'}</div>
      <p>${late ? 'Pague para liberar o mural e as fotos.' : `Próxima cobrança em ${u.proxima}, por ${u.forma}.`}</p>
      <a class="btn ${late ? 'btn-brass' : 'btn-ghost-dark'} btn-sm" href="#/assinatura">${late ? 'Regularizar agora' : 'Ver mensalidade'}</a></div></div>`;
  }

  function blocked() {
    return `<div class="blocked"><div class="seal">${ic('lock')}</div>
      <h2>Seu acesso está pausado</h2>
      <p>A mensalidade de novembro está em aberto desde 10/11. Assim que o pagamento for confirmado, o mural e as fotos voltam na hora.</p>
      <div class="form-actions" style="justify-content:center"><button class="btn btn-brass" data-action="pix">Pagar com Pix</button><a class="btn btn-ghost" href="#/assinatura">Ver minha mensalidade</a></div>
      <div style="margin-top:26px;text-align:left">${helpCard()}</div></div>`;
  }
  const isBlocked = () => S.role === 'membro' && me().status === 'atrasado';

  function mural() {
    if (isBlocked()) return shell('mural', 'Mural', blocked());
    const posts = S.posts.slice().sort((a, b) => (b.fixado ? 1 : 0) - (a.fixado ? 1 : 0));
    const recent = S.fotos.slice(0, 6);
    return shell('mural', 'Mural', `<p class="page-sub">Avisos e notícias da diretoria. Os avisos mais importantes ficam no topo, com a marca “Fixado”. Toque em uma foto para ver maior.</p>
      <div class="cols"><div class="feed">
        <div class="panel composer only-dir"><span class="avatar dir">${initials(me().nome)}</span><button class="fake" data-action="go-publish">Escreva uma publicação para os membros</button></div>
        ${posts.map((p) => postHTML(p)).join('')}
      </div>
      <aside class="aside">
        ${statusMini()}
        ${helpCard()}
        <div class="panel panel-pad"><div class="panel-head"><h2>Fotos recentes</h2><a href="#/fotos">Ver todas</a></div>
          <div class="mini-gal">${recent.map((f) => img(f, f.legenda)).join('')}</div></div>
        <div class="panel panel-pad"><h2 style="margin-bottom:6px">Diretoria</h2><ul class="dir-list">
          ${D.diretoria.map((d) => `<li><span class="avatar dir">${initials(d.nome)}</span><div>${esc(d.posto)} ${esc(d.nome.split(' ').pop())}<small>${d.cargo}</small></div></li>`).join('')}</ul></div>
      </aside></div>`);
  }

  function fotos() {
    if (isBlocked()) return shell('fotos', 'Fotos', blocked());
    const cats = ['Todas', 'Encontros', 'Desfiles', 'Tempo de quartel'];
    const list = S.fotos.map((f, i) => Object.assign({ i }, f)).filter((f) => S.fotoFiltro === 'Todas' || f.cat === S.fotoFiltro);
    return shell('fotos', 'Fotos', `<p class="page-sub">Fotos enviadas pela diretoria e pelos membros. Toque em uma foto para ver em tamanho maior. Para mandar as suas, use o botão “Enviar fotos” e escolha as imagens do seu celular.</p>
      <div class="toolbar"><div class="chips" role="group" aria-label="Filtrar fotos">${cats.map((c) => `<button class="filter" data-action="foto-filtro" data-v="${c}" aria-pressed="${S.fotoFiltro === c}">${c}</button>`).join('')}</div>
        <label class="btn btn-primary upload">${ic('upload')}Enviar fotos<input type="file" accept="image/*" multiple data-upload="galeria"></label></div>
      ${list.length ? `<div class="gallery">${list.map((f, k) => `<button class="photo ${!f.src && k % 7 === 2 ? 'wide' : ''}" data-action="open-photo" data-i="${f.i}">
        ${img(f, f.legenda)}${f.nova ? '<span class="new">Enviada agora</span>' : ''}
        <span class="likes only-b">${ic('heart')}${f.curtidas != null ? f.curtidas : 8 + ((f.i * 7) % 23)}</span>
        <figcaption>${esc(f.legenda)}<small>${esc(f.autor)}</small></figcaption></button>`).join('')}</div>`
        : `<div class="panel empty">Ainda não há fotos em ${esc(S.fotoFiltro)}. Envie a primeira.</div>`}`);
  }

  function perfil() {
    const u = me(), dir = S.role === 'diretoria';
    const minhas = dir ? S.fotos.filter((f) => /Andrade/.test(f.autor)).map((f) => f) : S.minhas;
    return shell('perfil', 'Meu perfil', `<p class="page-sub">Mantenha seus dados em dia para a diretoria conseguir falar com você. Depois de mudar alguma coisa, toque em “Salvar alterações”.</p>
      <div class="profile-top">${topo(13, 1000, 120)}
        <span class="avatar lg ${dir ? 'dir' : ''}">${initials(u.nome)}</span>
        <div><h2>${esc(short(u))}</h2><div class="facts"><span>${esc(u.nome)}</span><span>Turma de ${esc(u.turma)}</span><span>${esc(u.bateria)}</span><span>${esc(u.situacao)}</span>${dir ? '<span>Presidente</span>' : ''}</div></div>
      </div>
      <div class="profile-grid">
        <form class="panel panel-pad" data-action="save-profile" novalidate>
          <div class="panel-head"><h2>Meus dados</h2><span class="chip ${u.status === 'atrasado' ? 'st-atrasado' : 'st-em-dia'}">${u.status === 'atrasado' ? 'Mensalidade em atraso' : ic('check') + 'Mensalidade em dia'}</span></div>
          <div class="grid2"><label class="field"><span>Nome completo</span><input class="input" name="nome" value="${esc(u.nome)}"></label>
            <label class="field"><span>Nome de guerra</span><input class="input" name="guerra" value="${esc(u.guerra)}"></label></div>
          <div class="grid2"><label class="field"><span>Posto ou graduação</span><input class="input" name="posto" value="${esc(u.posto)}"></label>
            <label class="field"><span>Turma (ano de entrada)</span><input class="input" name="turma" inputmode="numeric" value="${esc(u.turma)}"></label></div>
          <div class="grid2"><label class="field"><span>WhatsApp</span><input class="input" name="telefone" value="${esc(u.telefone)}"></label>
            <label class="field"><span>E-mail</span><input class="input" type="email" name="email" value="${esc(u.email)}"></label></div>
          <div class="grid2"><label class="field"><span>Cidade</span><input class="input" name="cidade" value="${esc(u.cidade)}"></label>
            <div class="field"><span>Situação</span><div class="seg">${['Ativa', 'Reserva'].map((o) => `<label><input type="radio" name="situacao" value="${o}" ${u.situacao === o ? 'checked' : ''}>${o}</label>`).join('')}</div></div></div>
          <label class="field"><span>Sobre você</span><textarea class="input" name="sobre">${esc(u.sobre)}</textarea><small>Aparece para os outros membros.</small></label>
          <button class="btn btn-primary" type="submit">Salvar alterações</button>
          <p class="danger-zone">Quer sair da comunidade? <button type="button" class="link" data-action="delete-account" style="color:var(--vermelho)">Excluir minha conta</button></p>
        </form>
        <div class="panel panel-pad"><div class="panel-head"><h2>Minhas fotos</h2>
          <label class="btn btn-ghost btn-sm upload">${ic('upload')}Enviar<input type="file" accept="image/*" multiple data-upload="perfil"></label></div>
          ${minhas.length ? `<div class="mini-gal">${minhas.map((f) => img(f)).join('')}</div>` : '<p class="empty">Você ainda não enviou fotos.</p>'}
          <p style="color:var(--cinza);font-size:1rem;margin:12px 0 0">As fotos que você envia aparecem também na galeria da comunidade.</p></div>
      </div>`);
  }

  function assinatura() {
    const u = me(), late = u.status === 'atrasado';
    const hist = u.historico.map((h) => `<tr><td>${esc(h.ref)}</td><td>${esc(h.pago)}</td><td>${esc(h.forma)}</td><td class="num">${brl(h.valor)}</td><td><span class="chip st-em-dia">${ic('check')}${h.status}</span></td></tr>`).join('');
    return shell('assinatura', 'Mensalidade', `<p class="page-sub">Aqui você vê se a mensalidade está em dia, paga pelo Pix ou pelo boleto e confere os pagamentos que já fez.</p>
      <div class="sub-grid"><div>
        <div class="status-card xl ${late ? 'late' : ''}">${topo(21, 900, 160)}<div style="position:relative">
          <div class="k">Situação da mensalidade</div>
          <div class="big">${late ? ic('lock') + 'Em atraso' : ic('check') + 'Em dia'}</div>
          ${late ? '<p>A mensalidade de novembro venceu em 10/11. Seu acesso ao mural e às fotos fica pausado até o pagamento ser confirmado.</p>' : ''}
          <dl class="kv"><dt>Plano</dt><dd>${esc(u.plano)}</dd><dt>Valor</dt><dd>${brl(u.valor)} ${u.plano === 'Anual' ? 'por ano' : 'por mês'}</dd>
            <dt>${late ? 'Vencida em' : 'Próxima cobrança'}</dt><dd>${late ? '10/11/2026' : esc(u.proxima)}</dd><dt>Forma de pagamento</dt><dd>${esc(u.forma)}</dd></dl>
          <div class="row">
            <button class="btn btn-brass" data-action="pix">${late ? 'Pagar agora com Pix' : u.plano === 'Anual' ? 'Pagar com Pix' : 'Pagar dezembro com Pix'}</button>
            <button class="btn btn-ghost-dark" data-action="boleto">${ic('download')}Boleto</button>
            <button class="btn btn-ghost-dark" data-action="forma">Trocar forma de pagamento</button>
            <button class="btn btn-ghost-dark" data-action="plano">Mudar de plano</button>
          </div></div></div>
        <p class="secure">${ic('shield')}<span>Pagamentos processados pela plataforma de pagamento. Você recebe um lembrete antes de cada vencimento, e os dados do seu cartão não ficam guardados no site.</span></p>
        ${S.role === 'membro' ? `<div class="demo-box" style="margin-top:18px"><b>Demonstração</b><br>${late ? 'Pague pelo Pix e veja o acesso voltar sozinho.' : 'Veja o que acontece com quem atrasa a mensalidade.'}
          ${late ? '' : '<br><button class="btn btn-ghost btn-sm" style="margin-top:10px" data-action="simulate-late">Simular mensalidade atrasada</button>'}</div>` : ''}
        <div style="margin-top:18px">${helpCard()}</div>
      </div>
      <div class="panel panel-pad"><div class="panel-head"><h2>Histórico de pagamentos</h2></div>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Referência</th><th>Pago em</th><th>Forma</th><th class="num">Valor</th><th>Situação</th></tr></thead><tbody>${hist}</tbody></table></div></div>
      </div>`);
  }

  /* ---------- painel da diretoria ---------- */
  function statusChip(s) {
    const m = { 'em-dia': ['st-em-dia', 'Em dia'], atrasado: ['st-atrasado', 'Atrasado'], isento: ['st-isento', 'Isento'], pendente: ['st-pendente', 'Aguardando 1º pagamento'] }[s];
    return `<span class="chip ${m[0]}">${s === 'em-dia' ? ic('check') : ''}${m[1]}</span>`;
  }
  function membrosRows() {
    const q = S.busca.trim().toLowerCase();
    const list = S.membros.filter((m) => (S.memFiltro === 'todos' || m.status === S.memFiltro) && (!q || (m.nome + ' ' + m.posto + ' ' + m.turma).toLowerCase().includes(q)));
    if (!list.length) return `<tr><td colspan="6" class="empty">Nenhum membro encontrado. Tente outro nome ou limpe o filtro.</td></tr>`;
    return list.map((m) => `<tr><td><div style="display:flex;gap:10px;align-items:center"><span class="avatar" style="width:34px;height:34px;font-size:1rem">${initials(m.nome)}</span><div style="line-height:1.25"><b>${esc(m.posto)} ${esc(m.nome)}</b></div></div></td>
      <td>${m.turma}</td><td>${m.situacao}</td><td>${m.plano}</td><td>${statusChip(m.status)}</td>
      <td><button class="btn btn-ghost btn-sm" data-action="member" data-n="${esc(m.nome)}">Ver ficha</button></td></tr>`).join('');
  }
  function painel() {
    if (S.role !== 'diretoria') { location.hash = '#/mural'; return ''; }
    const P2 = D.painel, max = Math.max(...P2.meses.map((m) => m.v));
    const tabs = [['geral', 'Visão geral'], ['membros', 'Membros'], ['aprovacoes', 'Aprovações'], ['publicar', 'Nova publicação']];
    const tabBar = `<div class="tabs" role="tablist">${tabs.map(([k, t]) => `<button role="tab" data-action="tab" data-v="${k}" aria-selected="${S.painelTab === k}">${t}${k === 'aprovacoes' && S.pendentes.length ? `<span class="count">${S.pendentes.length}</span>` : ''}</button>`).join('')}</div>`;
    let body = '';
    if (S.painelTab === 'geral') {
      const late = S.membros.filter((m) => m.status === 'atrasado');
      body = `<div class="kpis">
          <div class="kpi"><div class="n">${brl(P2.arrecadado).replace(',00', '')}</div><div class="l">Arrecadado em novembro</div></div>
          <div class="kpi"><div class="n">${P2.ativos}</div><div class="l">Membros ativos</div></div>
          <div class="kpi"><div class="n">${P2.emDia}</div><div class="l">Em dia</div></div>
          <div class="kpi bad"><div class="n">${P2.atrasados}</div><div class="l">Atrasados</div></div>
          <div class="kpi"><div class="n">${P2.isentos}</div><div class="l">Isentos</div></div></div>
        <div class="dash-grid">
          <div class="panel panel-pad"><div class="panel-head"><h2>Arrecadação nos últimos seis meses</h2></div><p style="margin:-6px 0 0;color:var(--cinza);font-size:1rem">Em milhares de reais</p>
            <div class="bars" role="img" aria-label="Arrecadação de junho a novembro, de R$ 2.840 a R$ 3.720">${P2.meses.map((m, i) => `<div class="bar ${i === P2.meses.length - 1 ? 'cur' : ''}"><span class="v">${(m.v / 1000).toFixed(2).replace('.', ',')}<span class="hide-sm"> mil</span></span><div class="col" style="height:${Math.round((m.v / max) * 150)}px"></div><span class="m">${m.m}</span></div>`).join('')}</div></div>
          <div class="panel panel-pad"><div class="panel-head"><h2>Mensalidades em atraso</h2><button class="link" data-action="tab" data-v="membros" data-f="atrasado">Ver todos</button></div>
            <ul class="people">${late.map((m, i) => `<li><span class="avatar">${initials(m.nome)}</span><div class="who"><b>${esc(m.posto)} ${esc(m.nome)}</b><small>Atrasado há ${[12, 20, 34][i] || 9} dias, plano ${m.plano.toLowerCase()}</small></div>
              <div class="acts"><button class="btn btn-ghost btn-sm" data-action="remind" data-n="${esc(m.nome)}">Reenviar cobrança</button></div></li>`).join('')}</ul>
            <p style="color:var(--cinza);font-size:1rem;margin:10px 0 0">A plataforma de pagamento já envia lembretes automáticos. Use o botão para reforçar.</p></div>
        </div>
        <div class="panel panel-pad" style="margin-top:22px"><div class="panel-head"><h2>Cadastros esperando aprovação</h2><button class="link" data-action="tab" data-v="aprovacoes">Abrir aprovações</button></div>
          ${S.pendentes.length ? `<p style="margin:0">${S.pendentes.length} ${S.pendentes.length === 1 ? 'veterano pediu' : 'veteranos pediram'} para entrar: ${S.pendentes.map((p) => esc(p.posto + ' ' + p.nome.split(' ').pop())).join(', ')}.</p>` : '<p style="margin:0;color:var(--cinza)">Nenhum cadastro esperando. Novos pedidos aparecem aqui.</p>'}</div>`;
    }
    if (S.painelTab === 'membros') {
      const f = [['todos', 'Todos'], ['em-dia', 'Em dia'], ['atrasado', 'Atrasados'], ['isento', 'Isentos']];
      body = `<div class="toolbar"><div class="search">${ic('search')}<label class="sr" for="busca">Buscar membro</label><input id="busca" class="input" placeholder="Buscar por nome, posto ou turma" value="${esc(S.busca)}" data-search></div>
          <div class="chips" role="group" aria-label="Filtrar membros">${f.map(([k, t]) => `<button class="filter" data-action="mem-filtro" data-v="${k}" aria-pressed="${S.memFiltro === k}">${t}</button>`).join('')}</div>
          <button class="btn btn-ghost" data-action="export">${ic('download')}Exportar planilha</button></div>
        <div class="panel"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Membro</th><th>Turma</th><th>Situação</th><th>Plano</th><th>Mensalidade</th><th><span class="sr">Ações</span></th></tr></thead>
          <tbody id="mem-body">${membrosRows()}</tbody></table></div></div>
        <p style="color:var(--cinza);font-size:1rem;margin-top:12px">Amostra com ${S.membros.length} dos ${D.painel.ativos} membros fictícios.</p>`;
    }
    if (S.painelTab === 'aprovacoes') {
      body = S.pendentes.length ? `<div class="panel panel-pad"><ul class="people">${S.pendentes.map((p, i) => `<li><span class="avatar">${initials(p.nome)}</span>
          <div class="who"><b>${esc(p.posto)} ${esc(p.nome)}</b><small>Turma de ${p.turma}, ${p.situacao.toLowerCase()}. ${esc(p.indicacao)}. Pedido ${esc(p.quando)}.</small></div>
          <div class="acts"><button class="btn btn-danger btn-sm" data-action="reject" data-i="${i}">Recusar</button><button class="btn btn-primary btn-sm" data-action="approve" data-i="${i}">${ic('check')}Aprovar</button></div></li>`).join('')}</ul></div>`
        : `<div class="panel empty">Nenhum cadastro esperando aprovação. Quando alguém se cadastrar no site, o pedido aparece aqui.</div>`;
    }
    if (S.painelTab === 'publicar') {
      body = `<form class="panel panel-pad" data-action="publish" novalidate style="max-width:720px">
          <label class="field"><span>Título</span><input class="input" name="titulo" required placeholder="Ex.: Reunião aberta em janeiro"></label>
          <label class="field"><span>Texto</span><textarea class="input" name="texto" required placeholder="Escreva o aviso para os membros"></textarea></label>
          <div class="field"><span>Foto (opcional)</span><label class="btn btn-ghost upload" style="justify-self:start">${ic('upload')}Escolher foto<input type="file" accept="image/*" data-upload="post"></label>
            ${S.novoPost.img ? `<div class="preview-img"><img src="${S.novoPost.img}" alt="Prévia da foto"></div>` : ''}</div>
          <label class="check"><input type="checkbox" name="fixar">Fixar no topo do mural</label>
          <label class="check"><input type="checkbox" name="email" checked>Avisar os membros por e-mail</label>
          <label class="check only-b"><input type="checkbox" name="comentar" checked>Permitir comentários</label>
          <button class="btn btn-primary" type="submit">Publicar no mural</button>
        </form>`;
    }
    return shell('painel', 'Painel da diretoria', `<p class="page-sub">Membros, mensalidades e publicações</p>${tabBar}${body}`);
  }

  /* ---------- documentos (placeholder) ---------- */
  function docModal(which) {
    const t = which === 'termos' ? 'Termos de Uso' : 'Política de Privacidade';
    const txt = which === 'termos'
      ? '<p>Os Termos de Uso definem quem pode participar, as regras de convivência (respeito entre os integrantes e à Instituição, sem postagens de cunho político) e as condições da mensalidade.</p>'
      : '<p>A Política de Privacidade explica quais dados a BaVeG coleta, para que usa, por quanto tempo guarda e como o membro pede para corrigir ou apagar os próprios dados, conforme a LGPD.</p>';
    openModal(t, `${txt}<p class="demo-box">No protótipo, este é um texto de exemplo. A versão final é escrita com a diretoria.</p>`);
  }

  /* ---------- router ---------- */
  const ROUTES = { '': landing, cadastro, entrar, mural, fotos, perfil, assinatura, painel };
  const MEMBER = ['mural', 'fotos', 'perfil', 'assinatura', 'painel'];
  function parse() {
    const h = location.hash.replace(/^#\/?/, '');
    const [path, q] = h.split('?');
    return { path: path || '', q: new URLSearchParams(q || '') };
  }
  function render() {
    const { path, q } = parse();
    let route = ROUTES[path] ? path : '';
    if (MEMBER.includes(route) && S.role === 'visitante') { location.replace('#/entrar'); return; }
    if (route === 'cadastro' && q.get('plano')) { S.cad.v.plano = q.get('plano'); }
    syncDemo();
    $app.innerHTML = ROUTES[route]();
    document.title = (route ? ({ cadastro: 'Cadastro', entrar: 'Entrar', mural: 'Mural', fotos: 'Fotos', perfil: 'Meu perfil', assinatura: 'Mensalidade', painel: 'Painel da diretoria' }[route] + ' · ') : '') + 'BaVeG (protótipo)';
    if (S.lastRoute !== route) { window.scrollTo(0, 0); S.lastRoute = route; }
    if (S.focusPost) { const el = document.getElementById('post-' + S.focusPost); S.focusPost = null; if (el) setTimeout(() => el.scrollIntoView({ block: 'center' }), 60); }
  }
  window.addEventListener('hashchange', render);

  /* ---------- ações ---------- */
  const findPost = (id) => S.posts.find((p) => p.id === id);
  function lightbox(it, legenda, autor, extra) {
    openRaw(`<div class="dialog wide lightbox" role="dialog" aria-modal="true" aria-label="${esc(legenda)}"><div class="lb-grid"><div>${img(it, legenda)}</div>
      <div class="lb-side"><div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><h2 style="font-size:1.5rem">${esc(legenda)}</h2><button class="btn btn-ghost btn-sm btn-close" data-action="close">${ic('x')}Fechar</button></div>
        <p style="margin:0;color:var(--cinza)">Enviada por ${esc(autor)}</p>${it.src ? '' : '<p style="margin:0;color:var(--cinza);font-size:1rem">Imagem ilustrativa do protótipo</p>'}
        ${extra || ''}</div></div></div>`);
  }
  function addUploads(files, where) {
    const arr = Array.from(files || []).filter((f) => f.type.startsWith('image/'));
    if (!arr.length) return;
    const u = me();
    if (where === 'post') { S.novoPost.img = URL.createObjectURL(arr[0]); render(); return; }
    arr.forEach((f) => {
      const src = URL.createObjectURL(f);
      const legenda = f.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').slice(0, 60) || 'Foto enviada';
      S.fotos.unshift({ src, legenda, cat: 'Encontros', autor: short(u), nova: true, curtidas: 0 });
      if (S.role === 'membro') S.minhas.unshift({ src });
    });
    if (S.fotoFiltro !== 'Todas' && where === 'galeria') S.fotoFiltro = 'Todas';
    render();
    toast(arr.length === 1 ? 'Foto enviada. Ela já aparece na galeria e no seu perfil.' : `${arr.length} fotos enviadas. Elas já aparecem na galeria e no seu perfil.`);
  }
  function payPix() {
    const u = me(), late = u.status === 'atrasado';
    openModal('Pagar com Pix', `<p style="margin:0 0 6px">${late ? 'Mensalidade de novembro' : u.plano === 'Anual' ? 'Anuidade 2027' : 'Mensalidade de dezembro'}: <b>${brl(u.valor)}</b></p>
      <div class="qr">${ART.fakeQR()}</div>
      <label class="field"><span>Pix copia e cola</span><div class="copy-row"><input class="input" readonly value="00020126580014br.gov.bcb.pix-PROTOTIPO-BAVEG-SEM-VALOR"><button class="btn btn-ghost" data-action="copy">Copiar</button></div></label>
      <h3 style="font-size:1.35rem;margin:6px 0 8px">Como pagar</h3>
      <ol class="how-to">
        <li>Abra o aplicativo do seu banco no celular.</li>
        <li>Toque em Pix e escolha “Pagar com QR Code”. Se preferir, escolha “Pix Copia e Cola” e use o botão Copiar acima.</li>
        <li>Aponte a câmera para o código ou cole o código copiado.</li>
        <li>Confira se aparece o valor de ${brl(u.valor)} e o nome BaVeG, e confirme.</li>
      </ol>
      <p style="color:var(--cinza)">Assim que o banco confirma, a mensalidade fica em dia e o acesso é liberado sozinho, sem ninguém da diretoria precisar mexer.</p>
      <p class="demo-box">QR Code ilustrativo: não funciona para pagamento.<br><button class="btn btn-primary btn-sm" style="margin-top:10px" data-action="confirm-pay">Simular pagamento confirmado</button></p>`);
  }

  document.addEventListener('click', (e) => {
    const sc = e.target.closest('[data-scroll]');
    if (sc) { e.preventDefault(); const el = document.getElementById(sc.dataset.scroll); if (el) el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); return; }
    const t = e.target.closest('[data-action]');
    if (!t || t.tagName === 'FORM') return;
    const a = t.dataset.action, u = me();
    switch (a) {
      case 'close': closeModal(); break;
      case 'fs': S.fs = +t.dataset.v; store.set('fs', String(S.fs)); applyFs(); render(); toast(['Letra no tamanho normal.', 'Letra grande.', 'Letra maior.'][S.fs]); break;
      case 'whats': toast('No site real, este botão abre a conversa com a diretoria no WhatsApp.'); break;
      case 'doc': e.preventDefault(); docModal(t.dataset.doc); break;
      case 'logout': setRole('visitante'); break;
      case 'as-member': S.cad.step = 1; setRole('membro'); break;
      case 'forgot': toast('Enviamos um link para redefinir sua senha no seu e-mail.'); break;
      case 'fill-demo':
        Object.assign(S.cad.v, { nome: 'João da Silva Moraes', guerra: 'Moraes', nasc: '21/05/1983', cpf: '000.000.000-00', whats: '(42) 9 9000-0000', email: 'joao.moraes@email.com', posto: 'Cabo', ano: '2002', bateria: '1ª Bateria', situacao: 'Reserva', indicacao: '3º Sgt Sartori' });
        render(); break;
      case 'cad-back': S.cad.step = Math.max(1, S.cad.step - 1); render(); break;
      case 'like': {
        const p = findPost(t.dataset.id); p.curtiu = !p.curtiu; p.curtidas += p.curtiu ? 1 : -1; render(); break;
      }
      case 'focus-comment': { const i = document.getElementById('c-' + t.dataset.id); i && i.focus(); break; }
      case 'expand': S.expand[t.dataset.id] = true; render(); break;
      case 'hide-comment': {
        const p = findPost(t.dataset.id); p.comentarios.splice(+t.dataset.i, 1); render(); toast('Comentário ocultado. Só a diretoria pode ver o que foi ocultado.'); break;
      }
      case 'open-post-img': {
        const p = findPost(t.dataset.id), it = p.imagens[+t.dataset.i];
        lightbox(typeof it === 'string' ? { art: it } : it, p.titulo, p.autor); break;
      }
      case 'open-photo': {
        const i = +t.dataset.i, f = S.fotos[i];
        const extra = `<div class="only-b" style="display:grid;gap:10px;margin-top:6px"><button class="btn btn-ghost btn-sm" style="justify-self:start" data-action="like-photo" data-i="${i}">${ic('heart')}Curtir</button>
          <div class="comment"><span class="avatar">SP</span><div><div class="bubble"><b>3º Sgt Sartori</b>Que época boa!</div></div></div></div>
          <button class="btn btn-danger btn-sm only-dir" style="justify-self:start;margin-top:auto" data-action="remove-photo" data-i="${i}">Remover foto da galeria</button>`;
        lightbox(f, f.legenda, f.autor, extra); break;
      }
      case 'like-photo': { const f = S.fotos[+t.dataset.i]; f.curtidas = (f.curtidas != null ? f.curtidas : 8 + ((+t.dataset.i * 7) % 23)) + 1; t.disabled = true; t.innerHTML = ic('heart') + 'Curtido'; render(); break; }
      case 'remove-photo': S.fotos.splice(+t.dataset.i, 1); closeModal(); render(); toast('Foto removida da galeria.'); break;
      case 'foto-filtro': S.fotoFiltro = t.dataset.v; render(); break;
      case 'notifs': {
        S.notifLidas = true;
        openModal('Notificações', `<ul class="people">${S.notifs.map((n) => `<li><span class="avatar" style="background:var(--latao);color:var(--mato)">${ic('bell').replace('aria-hidden', 'style="width:18px;height:18px" aria-hidden')}</span><div class="who">${esc(n.texto)}<small>${esc(n.quando)}</small></div></li>`).join('')}</ul>`);
        render(); break;
      }
      case 'go-publish': S.painelTab = 'publicar'; location.hash = '#/painel'; break;
      case 'pix': payPix(); break;
      case 'copy': try { navigator.clipboard.writeText('PROTOTIPO-BAVEG'); } catch (err) { /* sem permissão */ } toast('Código copiado.'); break;
      case 'confirm-pay': {
        const late = u.status === 'atrasado';
        u.historico.unshift({ ref: late ? 'Novembro/2026' : u.plano === 'Anual' ? 'Anuidade 2027' : 'Dezembro/2026', pago: '30/11/2026', forma: 'Pix', valor: u.valor, status: 'Pago' });
        if (!late && u.plano !== 'Anual') u.proxima = '10/01/2027';
        u.status = 'em-dia'; closeModal(); render();
        toast(late ? 'Pagamento confirmado. Seu acesso foi liberado.' : 'Pagamento confirmado. Obrigado!', 4200); break;
      }
      case 'simulate-late': {
        u.status = 'atrasado'; u.historico = u.historico.filter((h) => h.ref !== 'Novembro/2026'); render();
        toast('Simulação: a mensalidade de novembro venceu. Abra o mural para ver o bloqueio.', 4500); break;
      }
      case 'boleto': toast('Boleto gerado. No site real, o PDF abre aqui.'); break;
      case 'forma':
        openModal('Forma de pagamento', `<div class="opt-cards">${['Pix', 'Boleto', 'Cartão'].map((o) => `<label class="opt-card"><input type="radio" name="nf" value="${o}" ${u.forma === o ? 'checked' : ''}><div><div class="t">${o}</div><div class="d">${{ Pix: 'Código novo a cada vencimento, confirmação na hora.', Boleto: 'Chega por e-mail alguns dias antes do vencimento.', 'Cartão': 'Cobrado automaticamente todo mês, sem precisar lembrar.' }[o]}</div></div></label>`).join('')}</div>
          <div class="form-actions"><button class="btn btn-ghost" data-action="close">Cancelar</button><button class="btn btn-primary" data-action="save-forma">Salvar forma de pagamento</button></div>`);
        break;
      case 'save-forma': { const c = $modal.querySelector('input[name="nf"]:checked'); if (c) u.forma = c.value; closeModal(); render(); toast('Forma de pagamento salva: ' + u.forma + '.'); break; }
      case 'plano':
        openModal('Mudar de plano', `<div class="opt-cards">${D.planos.map((p) => `<label class="opt-card"><input type="radio" name="np" value="${p.nome}" ${u.plano === p.nome ? 'checked' : ''}><div><div class="t">${p.nome}</div><div class="d">${p.nota}</div></div><div class="v">${brl(p.total).replace(',00', '')}</div></label>`).join('')}</div>
          <p style="color:var(--cinza);font-size:1rem;margin-top:12px">O novo plano começa a valer na próxima cobrança.</p>
          <div class="form-actions"><button class="btn btn-ghost" data-action="close">Cancelar</button><button class="btn btn-primary" data-action="save-plano">Mudar de plano</button></div>`);
        break;
      case 'save-plano': {
        const c = $modal.querySelector('input[name="np"]:checked');
        if (c) { const p = D.planos.find((x) => x.nome === c.value); u.plano = p.nome; u.valor = p.total; }
        closeModal(); render(); toast('Plano alterado para ' + u.plano.toLowerCase() + '. Vale a partir da próxima cobrança.'); break;
      }
      case 'delete-account':
        openModal('Excluir minha conta', `<p>Seus dados, suas fotos e seus comentários são apagados, e a cobrança da mensalidade é cancelada. Essa ação não pode ser desfeita.</p>
          <div class="form-actions"><button class="btn btn-ghost" data-action="close">Manter minha conta</button><button class="btn btn-danger" data-action="confirm-delete">Excluir minha conta</button></div>`);
        break;
      case 'confirm-delete': closeModal(); toast('No protótipo, nada é apagado. No site real, o pedido segue para a diretoria.', 4200); break;
      case 'tab': S.painelTab = t.dataset.v; if (t.dataset.f) S.memFiltro = t.dataset.f; render(); break;
      case 'mem-filtro': S.memFiltro = t.dataset.v; render(); break;
      case 'remind': toast('Lembrete de cobrança reenviado para ' + t.dataset.n + '.'); break;
      case 'member': {
        const m = S.membros.find((x) => x.nome === t.dataset.n);
        openModal(esc(m.posto + ' ' + m.nome), `<dl class="review"><div><dt>Turma</dt><dd>${m.turma}</dd></div><div><dt>Situação</dt><dd>${m.situacao}</dd></div><div><dt>Plano</dt><dd>${m.plano}</dd></div><div><dt>Mensalidade</dt><dd>${statusChip(m.status)}</dd></div></dl>
          <div class="form-actions"><button class="btn btn-ghost" data-action="set-status" data-n="${esc(m.nome)}" data-v="isento">Marcar como isento</button><button class="btn btn-danger" data-action="suspend" data-n="${esc(m.nome)}">Suspender acesso</button></div>`);
        break;
      }
      case 'set-status': { const m = S.membros.find((x) => x.nome === t.dataset.n); m.status = t.dataset.v; m.plano = '—'; closeModal(); render(); toast(m.nome + ' agora está isento da mensalidade.'); break; }
      case 'suspend': closeModal(); toast('Acesso de ' + t.dataset.n + ' suspenso. Ele vê um aviso para falar com a diretoria.'); break;
      case 'approve': {
        const p = S.pendentes.splice(+t.dataset.i, 1)[0];
        S.membros.push({ nome: p.nome, posto: p.posto, turma: p.turma, situacao: p.situacao, plano: 'Mensal', status: 'pendente' });
        render(); toast(`${p.posto} ${p.nome} aprovado. Ele recebeu um e-mail para pagar e entrar.`, 4200); break;
      }
      case 'reject': {
        const p = S.pendentes[+t.dataset.i];
        openModal('Recusar cadastro', `<p>Por que o cadastro de <b>${esc(p.nome)}</b> foi recusado? Ele recebe essa explicação por e-mail.</p>
          <label class="field"><span>Motivo</span><textarea class="input" id="motivo">Não encontramos registro do seu serviço no 26º GAC. Fale com a diretoria para revisarmos.</textarea></label>
          <div class="form-actions"><button class="btn btn-ghost" data-action="close">Voltar</button><button class="btn btn-danger" data-action="confirm-reject" data-i="${t.dataset.i}">Recusar cadastro</button></div>`);
        break;
      }
      case 'confirm-reject': { const p = S.pendentes.splice(+t.dataset.i, 1)[0]; closeModal(); render(); toast('Cadastro de ' + p.nome + ' recusado. Ele foi avisado por e-mail.'); break; }
      case 'export': {
        const head = 'Posto;Nome;Turma;Situação;Plano;Mensalidade\n';
        const rows = S.membros.map((m) => [m.posto, m.nome, m.turma, m.situacao, m.plano, m.status].join(';')).join('\n');
        const blob = new Blob(['﻿' + head + rows], { type: 'text/csv;charset=utf-8' });
        const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = 'membros-baveg-prototipo.csv';
        document.body.appendChild(link); link.click(); link.remove();
        toast('Planilha baixada com os membros da amostra.'); break;
      }
    }
  });

  document.addEventListener('submit', (e) => {
    const f = e.target, a = f.dataset.action; if (!a) return;
    e.preventDefault();
    const u = me();
    if (a === 'login') { setRole('membro'); toast('Bem-vindo de volta, Cb Ribeiro.'); return; }
    if (a === 'cad-next') {
      const req = Array.from(f.querySelectorAll('[required]'));
      let ok = true;
      req.forEach((el) => {
        const bad = el.type === 'checkbox' ? !el.checked : !String(el.value).trim();
        el.classList.toggle('err', bad); if (bad) ok = false;
      });
      if (!ok) { const first = f.querySelector('.err'); first && first.focus(); toast(S.cad.step === 4 ? 'Marque o aceite para enviar o cadastro.' : 'Preencha os campos destacados para continuar.'); return; }
      S.cad.step += 1; render(); window.scrollTo(0, 0);
      if (S.cad.step === 5) toast('Cadastro enviado para a diretoria.');
      return;
    }
    if (a === 'comment') {
      const inp = f.querySelector('input'), txt = inp.value.trim(); if (!txt) { inp.focus(); return; }
      const p = findPost(f.dataset.id);
      p.comentarios.push({ autor: short(u), texto: txt, quando: 'agora' });
      S.expand[p.id] = true; render();
      const ni = document.getElementById('c-' + p.id); ni && ni.focus();
      return;
    }
    if (a === 'save-profile') {
      const fd = new FormData(f);
      ['nome', 'guerra', 'posto', 'turma', 'telefone', 'email', 'cidade', 'situacao', 'sobre'].forEach((k) => { if (fd.get(k) != null) u[k] = fd.get(k); });
      render(); toast('Alterações salvas.'); return;
    }
    if (a === 'publish') {
      const fd = new FormData(f), titulo = String(fd.get('titulo') || '').trim(), texto = String(fd.get('texto') || '').trim();
      f.querySelectorAll('[required]').forEach((el) => el.classList.toggle('err', !el.value.trim()));
      if (!titulo || !texto) { toast('Escreva o título e o texto para publicar.'); return; }
      if (fd.get('fixar')) S.posts.forEach((p) => { p.fixado = false; });
      S.posts.unshift({ id: 'n' + Date.now(), fixado: !!fd.get('fixar'), autor: short(u), cargo: 'Presidente', quando: 'agora', titulo, texto,
        imagens: S.novoPost.img ? [{ src: S.novoPost.img }] : [], curtidas: 0, curtiu: false, comentarios: [], semComentarios: S.opt === 'b' && !fd.get('comentar') });
      S.focusPost = S.posts[0].id; S.novoPost.img = null; S.painelTab = 'geral';
      location.hash = '#/mural';
      toast(fd.get('email') ? 'Publicado no mural. Os membros foram avisados por e-mail.' : 'Publicado no mural.');
    }
  });

  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.closest('form[data-action="cad-next"]') && el.name) {
      S.cad.v[el.name] = el.type === 'checkbox' ? el.checked : el.value;
      if (el.classList.contains('err') && (el.type === 'checkbox' ? el.checked : el.value.trim())) el.classList.remove('err');
    }
    if (el.matches('[data-search]')) { S.busca = el.value; const tb = document.getElementById('mem-body'); if (tb) tb.innerHTML = membrosRows(); }
  });
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.closest('form[data-action="cad-next"]') && el.name && (el.type === 'radio' || el.type === 'checkbox' || el.tagName === 'SELECT')) {
      S.cad.v[el.name] = el.type === 'checkbox' ? el.checked : el.value;
      el.classList.remove('err');
    }
    if (el.matches('input[type="file"][data-upload]')) { addUploads(el.files, el.dataset.upload); el.value = ''; }
    if (el.matches('[data-action-change="show-pass"]')) { const pw = document.getElementById('senha'); if (pw) pw.type = el.checked ? 'text' : 'password'; }
  });

  /* ---------- início ---------- */
  render();
  let seen = false; try { seen = sessionStorage.getItem('baveg.hint') === '1'; sessionStorage.setItem('baveg.hint', '1'); } catch (e) { /* ignora */ }
  if (!seen) setTimeout(() => toast('Use a barra dourada no topo para ver o site como membro ou como diretoria.', 6500), 900);
})();
