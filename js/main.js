/* ============================================================
   LUMIÈRE · Interações
   ============================================================ */

(function () {
  'use strict';

  const $  = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => Array.from(ctx.querySelectorAll(s));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none)').matches;

  const WHATSAPP = '5511999999999';   // ← trocar pelo número real do salão

  /* ============================================================
     1 · PRELOADER
     ============================================================ */
  (function preloader() {
    const el   = $('#preloader');
    const bar  = $('#preloaderBar');
    if (!el) return;

    let pct = 0;
    const tick = setInterval(() => {
      pct = Math.min(100, pct + Math.random() * 18);
      bar.style.width = pct + '%';
      if (pct >= 100) clearInterval(tick);
    }, 130);

    const finish = () => {
      clearInterval(tick);
      bar.style.width = '100%';
      setTimeout(() => {
        el.classList.add('is-done');
        document.body.classList.add('is-ready');
      }, 380);
    };

    // não deixa o preloader preso se algum recurso externo demorar
    window.addEventListener('load', () => setTimeout(finish, 500));
    setTimeout(finish, 3200);
  })();

  /* ============================================================
     2 · TÍTULO DO HERO — reveal letra a letra
     ============================================================ */
  (function splitTitle() {
    $$('#heroTitle .line').forEach((line, li) => {
      const text = line.dataset.text || '';
      line.textContent = '';
      [...text].forEach((ch, ci) => {
        const span = document.createElement('span');
        span.className = 'char';
        span.textContent = ch === ' ' ? ' ' : ch;
        span.style.transitionDelay = (0.55 + li * 0.13 + ci * 0.032) + 's';
        line.appendChild(span);
      });
    });
  })();

  /* ============================================================
     3 · CURSOR CUSTOMIZADO
     ============================================================ */
  (function cursor() {
    if (isTouch) return;
    const ring = $('#cursor'), dot = $('#cursorDot');
    if (!ring || !dot) return;

    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;

    window.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
    }, { passive: true });

    (function follow() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
      requestAnimationFrame(follow);
    })();

    // delegação: funciona também para cards criados depois
    document.addEventListener('mouseover', e => {
      if (e.target.closest('[data-cursor="link"], a, button')) ring.classList.add('is-hover');
    });
    document.addEventListener('mouseout', e => {
      if (e.target.closest('[data-cursor="link"], a, button')) ring.classList.remove('is-hover');
    });
  })();

  /* ============================================================
     4 · NAV — sticky, scroll spy, menu mobile, barra de progresso
     ============================================================ */
  (function nav() {
    const bar     = $('#scrollBar');
    const navEl   = $('#nav');
    const burger  = $('#burger');
    const links   = $('#navLinks');
    const fabTop  = $('#fabTop');
    const anchors = $$('.nav__link');
    const sections = anchors
      .map(a => $(a.getAttribute('href')))
      .filter(Boolean);

    function onScroll() {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';

      navEl.classList.toggle('is-stuck', y > 60);
      fabTop.classList.toggle('is-visible', y > window.innerHeight * 0.8);

      // seção ativa: a última cujo topo já passou de 35% da viewport
      let current = sections[0];
      for (const s of sections) {
        if (s.getBoundingClientRect().top <= window.innerHeight * 0.35) current = s;
      }
      if (current) {
        anchors.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + current.id));
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    function closeMenu() {
      links.classList.remove('is-open');
      burger.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('is-locked');
    }

    burger.addEventListener('click', () => {
      const open = links.classList.toggle('is-open');
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('is-locked', open);
    });

    links.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
    window.addEventListener('resize', () => { if (window.innerWidth > 860) closeMenu(); });

    fabTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));
    $('#year').textContent = new Date().getFullYear();
  })();

  /* ============================================================
     5 · SCROLL REVEAL
     Blocos criados por JS (equipe, FAQ) nascem depois deste bloco,
     por isso `observarReveal` fica exposto para registrá-los também —
     sem isso eles ficariam invisíveis para sempre.
     ============================================================ */
  let observarReveal = els => els.forEach(el => el.classList.add('is-in'));

  (function reveal() {
    const items = $$('.reveal');
    if (!('IntersectionObserver' in window) || reduced) {
      items.forEach(el => el.classList.add('is-in'));
      return;   // observarReveal segue revelando na hora
    }
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry, i) => {
        if (!entry.isIntersecting) return;
        // escalona irmãos que entram juntos, para não aparecerem em bloco
        setTimeout(() => entry.target.classList.add('is-in'), i * 90);
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px' });

    items.forEach(el => io.observe(el));
    observarReveal = els => els.forEach(el => io.observe(el));
  })();

  /* ============================================================
     6 · CONTADORES ANIMADOS
     ============================================================ */
  (function counters() {
    const nums = $$('[data-count]');
    if (!nums.length) return;

    function run(el) {
      const target  = parseFloat(el.dataset.count);
      const suffix  = el.dataset.suffix || '';
      const decimal = el.dataset.decimal ? parseInt(el.dataset.decimal, 10) : 0;
      const dur = 1900;
      const t0 = performance.now();

      function frame(now) {
        const t = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - t, 3);         // easeOutCubic
        let value = target * eased;
        // "49" com 1 decimal vira 4,9 — nota média
        if (decimal) value = value / Math.pow(10, decimal);
        el.textContent = (decimal
          ? value.toFixed(decimal).replace('.', ',')
          : Math.floor(value).toLocaleString('pt-BR')) + (t === 1 ? suffix : '');
        if (t < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }

    if (reduced || !('IntersectionObserver' in window)) {
      nums.forEach(run);
      return;
    }
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        run(e.target);
        obs.unobserve(e.target);
      });
    }, { threshold: 0.25 });
    nums.forEach(n => io.observe(n));
  })();

  /* ============================================================
     7 · TILT 3D (cartão do "Sobre")
     ============================================================ */
  (function tilt() {
    if (isTouch || reduced) return;
    $$('[data-tilt]').forEach(wrap => {
      const card = $('.tilt3d', wrap);
      if (!card) return;

      wrap.addEventListener('mousemove', e => {
        const r = wrap.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width  - 0.5;
        const py = (e.clientY - r.top)  / r.height - 0.5;
        card.style.transform =
          `perspective(1100px) rotateY(${px * 17}deg) rotateX(${-py * 17}deg)`;
      });
      wrap.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1100px) rotateY(0) rotateX(0)';
      });
    });
  })();

  /* ============================================================
     8 · BRILHO QUE SEGUE O MOUSE (cards de serviço)
     ============================================================ */
  (function spotlight() {
    if (isTouch) return;
    $$('.service').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  })();

  /* ============================================================
     9 · BOTÕES MAGNÉTICOS
     ============================================================ */
  (function magnetic() {
    if (isTouch || reduced) return;
    $$('.magnetic').forEach(btn => {
      btn.addEventListener('mousemove', e => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * 0.22}px, ${y * 0.32}px)`;
      });
      btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });
  })();

  /* ============================================================
     9.1 · EQUIPE
     Para usar fotos: troque `foto: null` por 'img/camila.jpg'.
     ============================================================ */
  const EQUIPE = [
    {
      nome: 'Camila Vasconcelos', papel: 'Colorista sênior', foto: null,
      bio: 'Especialista em loiros e correção de cor. Formada pela L\'Oréal Academy de Paris.',
      tags: ['Loiros', 'Balayage', 'Correção'],
      grad: 'linear-gradient(140deg,#c9a06a,#f0d8b4)'
    },
    {
      nome: 'Renata Toledo', papel: 'Visagista', foto: null,
      bio: 'Desenha o corte a partir do formato do rosto e da rotina de cada cliente.',
      tags: ['Corte', 'Visagismo', 'Curly'],
      grad: 'linear-gradient(140deg,#b06f78,#e9bcbc)'
    },
    {
      nome: 'Beto Ferraz', papel: 'Terapeuta capilar', foto: null,
      bio: 'Cuida de couro cabeludo sensível, queda e reconstrução de fios danificados.',
      tags: ['Tratamento', 'Reconstrução'],
      grad: 'linear-gradient(140deg,#8d6a4f,#dcc0a4)'
    },
    {
      nome: 'Sofia Marques', papel: 'Nail designer & maquiadora', foto: null,
      bio: 'Manicure russa, alongamento em fibra e maquiagem para noivas e formandas.',
      tags: ['Unhas', 'Maquiagem', 'Noivas'],
      grad: 'linear-gradient(140deg,#a9814f,#f0d8b4)'
    }
  ];

  (function equipe() {
    const box = $('#team');
    if (!box) return;

    EQUIPE.forEach(m => {
      const el = document.createElement('article');
      el.className = 'member reveal';
      const visual = m.foto
        ? `<img src="${m.foto}" alt="${m.nome}" style="width:100%;height:100%;object-fit:cover">`
        : `<div class="member__initial" style="background:${m.grad}">${m.nome.charAt(0)}</div>`;

      el.innerHTML = `
        <div class="member__photo" style="background:linear-gradient(160deg,#221d18,#0e0c0a)">${visual}</div>
        <div class="member__body">
          <h4>${m.nome}</h4>
          <p class="member__role">${m.papel}</p>
          <p class="member__bio">${m.bio}</p>
          <div class="member__tags">${m.tags.map(t => `<span>${t}</span>`).join('')}</div>
          <button class="member__btn" data-cursor="link">Agendar com ${m.nome.split(' ')[0]}</button>
        </div>`;

      // leva o nome do profissional para o formulário e rola até ele
      $('.member__btn', el).addEventListener('click', () => {
        const campo = $('#profissional');
        if (campo) campo.value = m.nome;
        const alvo = $('#contato');
        window.scrollTo({
          top: alvo.getBoundingClientRect().top + window.scrollY - 68,
          behavior: reduced ? 'auto' : 'smooth'
        });
        setTimeout(() => $('#nome')?.focus({ preventScroll: true }), reduced ? 0 : 800);
      });

      box.appendChild(el);
    });

    observarReveal($$('.member', box));
  })();

  /* ============================================================
     9.2 · RESULTADOS — comparador antes/depois
     Para usar fotos: troque os gradientes por "url('img/antes-1.jpg')".
     ============================================================ */
  const RESULTADOS = [
    {
      aba: 'Loiro platinado',
      titulo: 'De castanho escuro a loiro platinado',
      texto: 'Três sessões de descoloração gradual com reconstrução entre elas. Zero quebra no comprimento.',
      antes: 'linear-gradient(150deg,#2a211a 0%,#4a3728 55%,#1a1410 100%)',
      depois: 'linear-gradient(150deg,#6b6f9c 0%,#e3e0ee 45%,#f5efe4 78%,#9a8f7d 100%)'
    },
    {
      aba: 'Balayage',
      titulo: 'Balayage iluminado sem marcação',
      texto: 'Mechas pintadas à mão livre para um crescimento natural — sem a linha dura da raiz.',
      antes: 'linear-gradient(150deg,#231a14 0%,#3d2c1f 55%,#181210 100%)',
      depois: 'linear-gradient(150deg,#4a361f 0%,#c9a06a 48%,#f0d8b4 80%,#2b2015 100%)'
    },
    {
      aba: 'Reconstrução',
      titulo: 'Reconstrução de fios elastizados',
      texto: 'Cabelo com química acumulada e pontas emborrachadas. Protocolo de seis semanas.',
      antes: 'linear-gradient(150deg,#2b2622 0%,#524a42 55%,#1c1917 100%)',
      depois: 'linear-gradient(150deg,#3a2a1c 0%,#a9814f 45%,#e6c79a 78%,#221810 100%)'
    }
  ];

  (function beforeAfter() {
    const ba = $('#ba');
    if (!ba) return;

    const paneB = $('#baBefore'), paneA = $('#baAfter');
    const range = $('#baRange'), tabsBox = $('#baTabs'), caption = $('#baCaption');
    let atual = 0;

    function setPos(pct) {
      const v = Math.max(0, Math.min(100, pct));
      ba.style.setProperty('--pos', v + '%');
      if (range.value != v) range.value = v;
    }

    function load(i) {
      atual = i;
      const r = RESULTADOS[i];
      paneB.style.background = r.antes;
      paneA.style.background = r.depois;
      paneB.style.backgroundSize = paneA.style.backgroundSize = 'cover';
      paneB.style.backgroundPosition = paneA.style.backgroundPosition = 'center';
      caption.innerHTML = `<h4>${r.titulo}</h4><p>${r.texto}</p>`;
      tabs.forEach((t, k) => t.classList.toggle('is-active', k === i));

      // pequena animação: revela o "depois" e volta ao meio
      if (reduced) { setPos(50); return; }
      setPos(88);
      setTimeout(() => setPos(50), 520);
    }

    const tabs = RESULTADOS.map((r, i) => {
      const b = document.createElement('button');
      b.textContent = r.aba;
      b.setAttribute('data-cursor', 'link');
      b.addEventListener('click', () => load(i));
      tabsBox.appendChild(b);
      return b;
    });

    // arrastar com mouse ou dedo
    let dragging = false;
    const posFromX = clientX => {
      const r = ba.getBoundingClientRect();
      setPos(((clientX - r.left) / r.width) * 100);
    };

    ba.addEventListener('pointerdown', e => {
      dragging = true;
      ba.setPointerCapture(e.pointerId);
      posFromX(e.clientX);
    });
    ba.addEventListener('pointermove', e => {
      if (dragging) posFromX(e.clientX);
      else if (!isTouch) posFromX(e.clientX);   // no desktop, segue o mouse sem precisar clicar
    });
    ba.addEventListener('pointerup', e => {
      dragging = false;
      if (ba.hasPointerCapture(e.pointerId)) ba.releasePointerCapture(e.pointerId);
    });
    ba.addEventListener('pointercancel', () => { dragging = false; });

    // acessibilidade: setas do teclado pelo input range
    range.addEventListener('input', () => setPos(parseFloat(range.value)));

    load(0);
    setPos(50);
  })();

  /* ============================================================
     10 · PRODUTOS — carrossel coverflow 3D
     ============================================================ */
  const PRODUTOS = [
    {
      nome: 'Sérum Reconstrutor Ouro Líquido',
      tag: 'Best-seller',
      preco: 'R$ 189',
      desc: 'Óleo seco de argan e queratina hidrolisada que sela as cutículas e devolve brilho de espelho. Duas gotas nas pontas úmidas — não pesa e não deixa oleoso.',
      grad: 'linear-gradient(150deg,#4a361f 0%,#c9a06a 45%,#f0d8b4 75%,#2b2015 100%)'
    },
    {
      nome: 'Máscara Nutrição Profunda 48h',
      tag: 'Cabelos secos',
      preco: 'R$ 145',
      desc: 'Manteiga de karité e ceramidas vegetais em uma máscara de alta densidade. Recupera fios castigados por descoloração em três aplicações.',
      grad: 'linear-gradient(150deg,#3a2430 0%,#b06f78 45%,#e9bcbc 78%,#241820 100%)'
    },
    {
      nome: 'Shampoo Matizador Platinum',
      tag: 'Loiros',
      preco: 'R$ 128',
      desc: 'Pigmento violeta de liberação gradual que neutraliza o amarelado sem ressecar. Seguro para uso semanal em loiros claros e grisalhos.',
      grad: 'linear-gradient(150deg,#241f33 0%,#6b6f9c 45%,#c4c8e8 78%,#161320 100%)'
    },
    {
      nome: 'Leave-in Protetor Térmico',
      tag: 'Proteção',
      preco: 'R$ 96',
      desc: 'Barreira térmica até 230 °C com filtro UV. Indispensável para quem usa prancha ou secador com frequência.',
      grad: 'linear-gradient(150deg,#1e3029 0%,#5f9b83 45%,#bfe3d2 78%,#12201a 100%)'
    },
    {
      nome: 'Ampola SOS Pré-Química',
      tag: 'Tratamento',
      preco: 'R$ 74',
      desc: 'Aplicada antes da coloração, protege a fibra capilar e reduz a quebra em até 82%. Usamos essa mesma ampola no salão.',
      grad: 'linear-gradient(150deg,#3a2a1c 0%,#a9814f 45%,#e6c79a 78%,#221810 100%)'
    },
    {
      nome: 'Óleo Corporal Aveludado',
      tag: 'Corpo',
      preco: 'R$ 112',
      desc: 'Blend de amêndoas doces e vitamina E com toque seco e fragrância amadeirada suave. Absorção imediata, sem resíduo.',
      grad: 'linear-gradient(150deg,#33241c 0%,#8d6a4f 45%,#dcc0a4 78%,#1d1511 100%)'
    }
  ];

  (function coverflow() {
    const stage = $('#cfStage');
    if (!stage) return;

    const dotsBox = $('#cfDots');
    const detail  = $('#cfDetail');
    const elName  = $('#cfName'), elDesc = $('#cfDesc'), elPrice = $('#cfPrice');
    const n = PRODUTOS.length;
    let active = 0;
    let autoplay = null;

    // monta cards
    const cards = PRODUTOS.map((p, i) => {
      const card = document.createElement('article');
      card.className = 'cf-card';
      card.dataset.index = i;
      card.setAttribute('data-cursor', 'link');
      card.innerHTML = `
        <div class="cf-card__bg" style="background:${p.grad}"></div>
        <div class="cf-card__veil"></div>
        <div class="cf-card__shine"></div>
        <span class="cf-card__tag">${p.tag}</span>
        <div class="cf-card__body">
          <h4>${p.nome}</h4>
          <span>${p.preco}</span>
        </div>`;
      card.addEventListener('click', () => {
        if (parseInt(card.dataset.index, 10) === active) return;
        go(i);
      });
      stage.appendChild(card);
      return card;
    });

    // dots
    const dots = PRODUTOS.map((_, i) => {
      const b = document.createElement('button');
      b.setAttribute('aria-label', 'Produto ' + (i + 1));
      b.setAttribute('data-cursor', 'link');
      b.addEventListener('click', () => go(i));
      dotsBox.appendChild(b);
      return b;
    });

    /** menor distância circular entre i e active: -n/2 … n/2 */
    function offsetOf(i) {
      return ((i - active + n + n / 2) % n) - Math.floor(n / 2);
    }

    function layout() {
      cards.forEach((card, i) => {
        const o = offsetOf(i);
        const abs = Math.abs(o);
        const hidden = abs > 2;

        card.style.transform =
          `translateX(${o * 56}%) ` +
          `translateZ(${-abs * 165}px) ` +
          `rotateY(${-o * 38}deg) ` +
          `scale(${1 - abs * 0.05})`;
        card.style.opacity = hidden ? '0' : String(1 - abs * 0.28);
        card.style.filter  = abs ? `brightness(${1 - abs * 0.22})` : 'none';
        card.style.zIndex  = String(50 - abs);
        card.style.pointerEvents = hidden ? 'none' : 'auto';
        card.classList.toggle('is-active', o === 0);
      });

      dots.forEach((d, i) => d.classList.toggle('is-active', i === active));
    }

    function paintDetail() {
      const p = PRODUTOS[active];
      detail.classList.add('is-swap');
      setTimeout(() => {
        elName.textContent  = p.nome;
        elDesc.textContent  = p.desc;
        elPrice.textContent = p.preco;
        detail.classList.remove('is-swap');
      }, 220);
    }

    function go(i) {
      active = (i + n) % n;
      layout();
      paintDetail();
      restart();
    }
    const next = () => go(active + 1);
    const prev = () => go(active - 1);

    $('#cfNext').addEventListener('click', next);
    $('#cfPrev').addEventListener('click', prev);

    // teclado quando o carrossel está visível
    document.addEventListener('keydown', e => {
      const r = $('#coverflow').getBoundingClientRect();
      if (r.top > window.innerHeight || r.bottom < 0) return;
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft')  prev();
    });

    // arrastar / deslizar
    (function drag() {
      const zone = $('#coverflow');
      let startX = null, done = false;

      const begin = x => { startX = x; done = false; stopAuto(); };
      const move  = x => {
        if (startX === null || done) return;
        const dx = x - startX;
        if (Math.abs(dx) > 55) { dx < 0 ? next() : prev(); done = true; }
      };
      const end = () => { startX = null; restart(); };

      zone.addEventListener('mousedown', e => begin(e.clientX));
      window.addEventListener('mousemove', e => move(e.clientX));
      window.addEventListener('mouseup', end);
      zone.addEventListener('touchstart', e => begin(e.touches[0].clientX), { passive: true });
      zone.addEventListener('touchmove',  e => move(e.touches[0].clientX),  { passive: true });
      zone.addEventListener('touchend', end);
    })();

    function stopAuto() { clearInterval(autoplay); autoplay = null; }
    function restart() {
      stopAuto();
      if (reduced) return;
      autoplay = setInterval(() => { if (!document.hidden) next(); }, 5200);
    }

    $('#coverflow').addEventListener('mouseenter', stopAuto);
    $('#coverflow').addEventListener('mouseleave', restart);

    // botão "Quero esse" → WhatsApp com o produto escolhido
    $('#cfBuy').addEventListener('click', () => {
      const p = PRODUTOS[active];
      const msg = `Olá! Tenho interesse no produto *${p.nome}* (${p.preco}). Ainda está disponível?`;
      window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    });

    // primeira pintura sem a animação de troca
    elName.textContent  = PRODUTOS[0].nome;
    elDesc.textContent  = PRODUTOS[0].desc;
    elPrice.textContent = PRODUTOS[0].preco;
    layout();
    restart();
  })();

  /* ============================================================
     11 · DEPOIMENTOS — prisma hexagonal 3D
     ============================================================ */
  const DEPOIMENTOS = [
    {
      texto: 'Cheguei com o cabelo destruído de uma descoloração malfeita em outro lugar. A Camila reconstruiu fio por fio ao longo de três sessões — hoje eu consigo usar solto de novo. Chorei quando vi o resultado.',
      nome: 'Marina Albuquerque', papel: 'cliente desde 2019'
    },
    {
      texto: 'O que me conquistou foi o diagnóstico. Ninguém nunca tinha olhado meu couro cabeludo antes de aplicar nada. Aqui eles explicam cada passo e você entende o que está pagando.',
      nome: 'Juliana Reis', papel: 'cliente desde 2021'
    },
    {
      texto: 'Fiz minha maquiagem e meu penteado de noiva com a equipe. Chegaram no horário, o clima era leve e a maquiagem aguentou catorze horas de festa e muito choro. Impecável.',
      nome: 'Beatriz Contarini', papel: 'noiva · 2024'
    },
    {
      texto: 'Sou homem e sempre me senti deslocado em salão. Aqui não. Corte certeiro, conversa boa e nunca esperei mais de cinco minutos. Virei cliente fixo de quinze em quinze dias.',
      nome: 'Rafael Nunes', papel: 'cliente desde 2022'
    },
    {
      texto: 'O balayage que fizeram em mim durou seis meses bonito. E o mais importante: o cabelo não quebrou nada. Vale cada centavo pela técnica e pelos produtos que usam.',
      nome: 'Letícia Moraes', papel: 'cliente desde 2020'
    },
    {
      texto: 'Levo minha mãe de 78 anos toda semana. O carinho e a paciência que têm com ela não têm preço. É muito mais que um salão de beleza.',
      nome: 'Patrícia Duarte', papel: 'cliente desde 2018'
    }
  ];

  (function cube() {
    const cube = $('#cube');
    if (!cube) return;

    const dotsBox = $('#cubeDots');
    const n = DEPOIMENTOS.length;          // 6 faces = prisma hexagonal
    const step = 360 / n;
    let active = 0;
    let auto = null;
    let turns = 0;                          // rotação acumulada: gira sempre pro mesmo lado

    const faces = DEPOIMENTOS.map((d, i) => {
      const face = document.createElement('div');
      face.className = 'cube__face';
      face.innerHTML = `
        <div class="cube__quote">”</div>
        <p class="cube__text">${d.texto}</p>
        <div class="cube__who">
          <div class="cube__av">${d.nome.charAt(0)}</div>
          <div>
            <h5>${d.nome}</h5>
            <span>${d.papel}</span>
            <div class="cube__stars">★★★★★</div>
          </div>
        </div>`;
      cube.appendChild(face);
      return face;
    });

    const dots = DEPOIMENTOS.map((_, i) => {
      const b = document.createElement('button');
      b.setAttribute('aria-label', 'Depoimento ' + (i + 1));
      b.setAttribute('data-cursor', 'link');
      b.addEventListener('click', () => go(i));
      dotsBox.appendChild(b);
      return b;
    });

    /** apótema do prisma: distância do centro até cada face */
    function apothem() {
      const w = cube.getBoundingClientRect().width;
      return (w / 2) / Math.tan(Math.PI / n);
    }

    function place() {
      const d = apothem();
      faces.forEach((f, i) => {
        f.style.transform = `rotateY(${i * step}deg) translateZ(${d}px)`;
      });
      spin();
    }

    function spin() {
      cube.style.transform = `translateZ(${-apothem()}px) rotateY(${-turns * step}deg)`;
      const idx = ((turns % n) + n) % n;
      faces.forEach((f, i) => f.classList.toggle('is-front', i === idx));
      dots.forEach((b, i) => b.classList.toggle('is-active', i === idx));
      active = idx;
    }

    function go(i) {
      // caminho mais curto até a face i, preservando a rotação acumulada
      const cur = ((turns % n) + n) % n;
      let diff = i - cur;
      if (diff >  n / 2) diff -= n;
      if (diff < -n / 2) diff += n;
      turns += diff;
      spin();
      restart();
    }
    const next = () => { turns++; spin(); restart(); };
    const prev = () => { turns--; spin(); restart(); };

    $('#cubeNext').addEventListener('click', next);
    $('#cubePrev').addEventListener('click', prev);

    function stopAuto() { clearInterval(auto); auto = null; }
    function restart() {
      stopAuto();
      if (reduced) return;
      auto = setInterval(() => { if (!document.hidden) { turns++; spin(); } }, 6000);
    }

    const wrap = $('.cube-wrap');
    wrap.addEventListener('mouseenter', stopAuto);
    wrap.addEventListener('mouseleave', restart);

    // arrastar horizontalmente para girar
    let sx = null, used = false;
    wrap.addEventListener('touchstart', e => { sx = e.touches[0].clientX; used = false; stopAuto(); }, { passive: true });
    wrap.addEventListener('touchmove', e => {
      if (sx === null || used) return;
      const dx = e.touches[0].clientX - sx;
      if (Math.abs(dx) > 50) { dx < 0 ? next() : prev(); used = true; }
    }, { passive: true });
    wrap.addEventListener('touchend', () => { sx = null; restart(); });

    let t;
    window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(place, 140); });

    place();
    restart();
  })();

  /* ============================================================
     11.1 · FAQ — acordeão acessível
     ============================================================ */
  const PERGUNTAS = [
    {
      q: 'Preciso agendar com quanto tempo de antecedência?',
      a: 'Para corte e escova, costumamos ter horário na mesma semana. Para coloração, mechas e noivas, recomendamos de duas a três semanas — são procedimentos longos e a agenda dessas profissionais fecha antes.'
    },
    {
      q: 'Quanto tempo demora uma coloração?',
      a: 'Depende do ponto de partida. Retoque de raiz leva cerca de 2 horas. Mechas e transformações de loiro podem levar de 4 a 6 horas. Avisamos a estimativa no diagnóstico, antes de começar, para você se organizar.'
    },
    {
      q: 'Vocês fazem avaliação antes do procedimento?',
      a: 'Sim, e é gratuita. Analisamos o fio, o couro cabeludo e o histórico de química. Se identificarmos que o cabelo não está em condição de receber o procedimento naquele dia, falamos com honestidade e montamos um plano.'
    },
    {
      q: 'Quais formas de pagamento vocês aceitam?',
      a: 'Dinheiro, Pix, cartão de débito e crédito em até 3 vezes sem juros. Pacotes de tratamento podem ser parcelados em até 6 vezes.'
    },
    {
      q: 'Tem estacionamento no local?',
      a: 'Temos convênio com o estacionamento ao lado, com valor reduzido para clientes — é só pedir o selo na recepção. A rua também tem vaga azul.'
    },
    {
      q: 'Posso remarcar ou cancelar?',
      a: 'Claro. Pedimos apenas o aviso com no mínimo 24 horas para conseguirmos oferecer o horário a outra pessoa. É só mandar mensagem no WhatsApp.'
    }
  ];

  (function faq() {
    const box = $('#faq');
    if (!box) return;

    PERGUNTAS.forEach((item, i) => {
      const el = document.createElement('div');
      el.className = 'faq__item reveal';
      el.innerHTML = `
        <button class="faq__q" aria-expanded="false" aria-controls="faq-a-${i}" data-cursor="link">
          <span>${item.q}</span>
          <span class="faq__ico" aria-hidden="true"></span>
        </button>
        <div class="faq__a" id="faq-a-${i}" role="region">
          <div><p>${item.a}</p></div>
        </div>`;

      $('.faq__q', el).addEventListener('click', function () {
        const abrindo = !el.classList.contains('is-open');
        // sanfona: só uma aberta por vez
        $$('.faq__item', box).forEach(o => {
          o.classList.remove('is-open');
          $('.faq__q', o).setAttribute('aria-expanded', 'false');
        });
        if (abrindo) {
          el.classList.add('is-open');
          this.setAttribute('aria-expanded', 'true');
        }
      });

      box.appendChild(el);
    });

    observarReveal($$('.faq__item', box));
  })();

  /* ============================================================
     12 · FORMULÁRIO — máscara, validação e envio via WhatsApp
     ============================================================ */
  (function form() {
    const form = $('#form');
    if (!form) return;

    const btn   = $('#submitBtn');
    const toast = $('#toast');
    const tel   = $('#tel');
    const data  = $('#data');

    // data mínima = hoje
    const hoje = new Date();
    data.min = hoje.toISOString().split('T')[0];

    // máscara de telefone (11) 99999-9999
    tel.addEventListener('input', () => {
      let v = tel.value.replace(/\D/g, '').slice(0, 11);
      if (v.length > 6)      v = `(${v.slice(0,2)}) ${v.slice(2,7)}-${v.slice(7)}`;
      else if (v.length > 2) v = `(${v.slice(0,2)}) ${v.slice(2)}`;
      else if (v.length > 0) v = `(${v}`;
      tel.value = v;
    });

    /* ---- horários conforme o dia da semana ---- */
    // 0=domingo … 6=sábado. Fechado domingo e segunda.
    const EXPEDIENTE = {
      2: [9, 20], 3: [9, 20], 4: [9, 20], 5: [9, 20],   // terça a sexta
      6: [9, 18]                                        // sábado
    };
    const slotsBox = $('#slots');
    const horaInput = $('#hora');

    function montarHorarios() {
      horaInput.value = '';
      slotsBox.innerHTML = '';

      if (!data.value) {
        slotsBox.innerHTML = '<p class="slots__hint">Escolha uma data para ver os horários livres.</p>';
        return;
      }

      // 'YYYY-MM-DD' interpretado como data local, não UTC
      const [ano, mes, dia] = data.value.split('-').map(Number);
      const d = new Date(ano, mes - 1, dia);
      const faixa = EXPEDIENTE[d.getDay()];

      if (!faixa) {
        slotsBox.innerHTML = '<p class="slots__closed">Fechado nesse dia — atendemos de terça a sábado.</p>';
        return;
      }

      const [ini, fim] = faixa;
      const agora = new Date();
      const hoje = d.toDateString() === agora.toDateString();

      for (let h = ini; h < fim; h++) {
        for (const m of [0, 30]) {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'slot';
          b.textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
          b.setAttribute('data-cursor', 'link');
          // no dia de hoje, some com o que já passou
          if (hoje && (h < agora.getHours() || (h === agora.getHours() && m <= agora.getMinutes()))) {
            b.disabled = true;
          }
          b.addEventListener('click', () => {
            $$('.slot', slotsBox).forEach(s => s.classList.remove('is-active'));
            b.classList.add('is-active');
            horaInput.value = b.textContent;
            $('.field:has(#hora)')?.classList.remove('has-error');
          });
          slotsBox.appendChild(b);
        }
      }
    }

    data.addEventListener('change', montarHorarios);
    montarHorarios();

    const RULES = {
      nome:    v => v.trim().length >= 3 || 'Digite seu nome completo.',
      tel:     v => v.replace(/\D/g, '').length >= 10 || 'Informe um WhatsApp válido com DDD.',
      email:   v => !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Esse e-mail não parece válido.',
      servico: v => !!v || 'Escolha um serviço.',
      data:    v => !!v || 'Escolha uma data.',
      hora:    v => !!v || 'Escolha um horário disponível.'
    };

    function validate(field) {
      const rule = RULES[field.name];
      if (!rule) return true;
      const result = rule(field.value);
      const wrap = field.closest('.field');
      const err  = $(`[data-err="${field.name}"]`, wrap);

      if (result === true) {
        wrap.classList.remove('has-error');
        return true;
      }
      wrap.classList.add('has-error');
      if (err) err.textContent = result;
      return false;
    }

    // revalida enquanto o usuário corrige — mas só depois do primeiro erro
    form.addEventListener('input', e => {
      const f = e.target;
      if (f.name && f.closest('.field')?.classList.contains('has-error')) validate(f);
    });
    form.addEventListener('change', e => { if (e.target.name) validate(e.target); });

    form.addEventListener('submit', e => {
      e.preventDefault();

      const fields = ['nome', 'tel', 'email', 'servico', 'data', 'hora'].map(n => form.elements[n]);
      const ok = fields.map(validate).every(Boolean);

      if (!ok) {
        const primeiroErro = $('.field.has-error', form);
        const foco = $('input:not([type="hidden"]), select', primeiroErro || form);
        foco?.focus();
        primeiroErro?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
        return;
      }

      btn.classList.add('is-loading');

      setTimeout(() => {
        const f = form.elements;
        const dataBR = f.data.value.split('-').reverse().join('/');
        const linhas = [
          'Olá! Gostaria de agendar um horário no Lumière.',
          '',
          `*Nome:* ${f.nome.value.trim()}`,
          `*WhatsApp:* ${f.tel.value}`,
          f.email.value.trim() ? `*E-mail:* ${f.email.value.trim()}` : null,
          `*Serviço:* ${f.servico.value}`,
          f.profissional.value ? `*Profissional:* ${f.profissional.value}` : null,
          `*Data desejada:* ${dataBR} às ${f.hora.value}`,
          f.msg.value.trim() ? `*Observação:* ${f.msg.value.trim()}` : null
        ].filter(Boolean);

        window.open(
          `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(linhas.join('\n'))}`,
          '_blank', 'noopener'
        );

        btn.classList.remove('is-loading');
        form.reset();
        $$('.field').forEach(f => f.classList.remove('has-error'));
        montarHorarios();   // limpa os horários junto com o resto

        toast.classList.add('is-visible');
        setTimeout(() => toast.classList.remove('is-visible'), 5000);
      }, 800);
    });
  })();

  /* ============================================================
     13 · ROLAGEM SUAVE COMPENSANDO O HEADER FIXO
     ============================================================ */
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute('href');
    if (id === '#' || id.length < 2) return;
    const target = document.querySelector(id);
    if (!target) return;

    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - 68;
    window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
  });

})();
