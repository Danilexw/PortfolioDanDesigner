// ================= CAMADA DE MOVIMENTO =================
// Tudo aqui é enfeite: sem este arquivo (ou com "reduzir movimento") o site funciona igual.
(() => {
    const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => [...r.querySelectorAll(s)];
    const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const SUAVE = 'cubic-bezier(0.16, 1, 0.3, 1)';

    // ---------- Pílula do filtro ----------
    const filtros = $('.project-filters');
    if (filtros) {
        const pilula = document.createElement('span');
        pilula.className = 'pilula';
        pilula.setAttribute('aria-hidden', 'true');
        filtros.prepend(pilula);
        filtros.classList.add('com-pilula');
        const mover = () => {
            const b = $('.filter-btn.active', filtros);
            if (!b) return;
            pilula.style.width = `${b.offsetWidth}px`;
            pilula.style.height = `${b.offsetHeight}px`;
            pilula.style.transform = `translate(${b.offsetLeft}px, ${b.offsetTop}px)`;
        };
        filtros.addEventListener('click', mover);
        new ResizeObserver(mover).observe(filtros);
        $$('.filter-btn', filtros).forEach(b => new ResizeObserver(mover).observe(b));
        mover();
    }

    // ---------- Vídeos das capas: só tocam à vista e com a rolagem parada ----------
    if ('IntersectionObserver' in window) {
        const naTela = new Set();
        let parou = 0;
        const toca = () => { parou = 0; naTela.forEach(v => { if (!reduzir) v.play().catch(() => { /* fica a capa */ }); }); };
        const obs = new IntersectionObserver((l) => l.forEach(({ isIntersecting, target: v }) => {
            if (isIntersecting) { naTela.add(v); clearTimeout(parou); parou = setTimeout(toca, 180); } else { naTela.delete(v); v.pause(); }
        }));
        $$('.thumb-video').forEach(v => { v.autoplay = false; v.pause(); obs.observe(v); });
        addEventListener('scroll', () => {
            if (!parou) naTela.forEach(v => v.pause());
            clearTimeout(parou);
            parou = setTimeout(toca, 180);
        }, { passive: true });
    }

    // ---------- Cabeçalho: compacto ao rolar e seção atual marcada ----------
    const nav = $('.liquid-nav');
    const links = $$('.nav-links > a[href^="#"]:not([hidden])', nav);
    const secoes = links.map(a => $(a.getAttribute('href')));
    const pintaNav = () => {
        nav.classList.toggle('compacto', scrollY > 40);
        const meio = innerHeight * 0.4;
        let atual = -1;
        secoes.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= meio) atual = i; });
        links.forEach((a, i) => a.classList.toggle('atual', i === atual));
    };

    // ================= GUIA NO CELULAR =================
    const cel = window.matchMedia('(max-width: 768px)');
    const grade = $('.projects-grid');
    const modal = $('#projectModal');
    const caixa = $('.modal-content', modal);

    // Carrossel: contador, barra e destaque do card central
    const carrossel = (trilho, seletor, sempre) => {
        const ligado = () => sempre || cel.matches;
        const guia = document.createElement('div');
        guia.className = 'guia';
        guia.setAttribute('aria-hidden', 'true');
        guia.innerHTML = '<span></span><i><b></b></i>';
        trilho.after(guia);
        let espera = 0;
        let volta = null;
        let vai = null;
        if (sempre) {
            // Setas e arrastar com o mouse (no computador)
            const seta = (lado, pt, en, d) => {
                const b = document.createElement('button');
                b.type = 'button';
                b.className = 'seta';
                b.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
                const rotulo = () => b.setAttribute('aria-label', document.documentElement.lang === 'en' ? en : pt);
                rotulo();
                document.addEventListener('idioma', rotulo);
                b.addEventListener('click', () => {
                    const c = $(seletor + ':not([hidden])', trilho);
                    trilho.scrollBy({ left: lado * (c.offsetWidth + parseFloat(getComputedStyle(trilho).columnGap)), behavior: reduzir ? 'instant' : 'smooth' });
                });
                return b;
            };
            volta = seta(-1, 'Anterior', 'Previous', 'M15 5l-7 7 7 7');
            vai = seta(1, 'Próximo', 'Next', 'M9 5l7 7-7 7');
            const linha = document.createElement('div');
            linha.className = 'guia-linha';
            guia.replaceWith(linha);
            linha.append(volta, guia, vai);

            let puxa = null;
            trilho.addEventListener('pointerdown', (e) => {
                if (e.pointerType !== 'mouse' || e.button || e.target.closest('a')) return;
                puxa = { x: e.clientX, de: trilho.scrollLeft };
            });
            addEventListener('pointermove', (e) => {
                if (!puxa) return;
                const dx = e.clientX - puxa.x;
                if (Math.abs(dx) > 4) trilho.classList.add('puxando');
                trilho.scrollLeft = puxa.de - dx;
            });
            const larga = (e) => {
                if (!puxa) return;
                const dx = e.clientX - puxa.x;
                const { de } = puxa;
                puxa = null;
                if (!trilho.classList.contains('puxando')) return;
                const passo = $(seletor + ':not([hidden])', trilho).offsetWidth + parseFloat(getComputedStyle(trilho).columnGap);
                const anda = Math.abs(dx) > 60 ? Math.sign(-dx) * Math.max(1, Math.round(Math.abs(dx) / passo)) : 0;
                trilho.scrollTo({ left: (Math.round(de / passo) + anda) * passo, behavior: reduzir ? 'instant' : 'smooth' });
                setTimeout(() => trilho.classList.remove('puxando'), 600); // religa o encaixe depois de chegar
            };
            addEventListener('pointerup', larga);
            addEventListener('pointercancel', larga);
            trilho.addEventListener('dragstart', (e) => e.preventDefault());
        }
        const pinta = () => {
            espera = 0;
            const cards = $$(seletor, trilho).filter(c => c.offsetWidth);
            if (!ligado() || !cards.length) { cards.forEach(c => { c.style.scale = ''; }); return; }
            const centro = trilho.scrollLeft + trilho.clientWidth / 2;
            let perto = 0, menor = Infinity;
            cards.forEach((c, i) => {
                const d = Math.abs(c.offsetLeft - trilho.offsetLeft + c.offsetWidth / 2 - centro);
                if (d < menor) { menor = d; perto = i; }
                c.style.scale = cel.matches && !reduzir ? 1 - 0.07 * limita(d / c.offsetWidth) : '';
            });
            $('span', guia).textContent = `${perto + 1} / ${cards.length}`;
            $('b', guia).style.transform = `scaleX(${(perto + 1) / cards.length})`;
            if (volta) {
                volta.disabled = trilho.scrollLeft < 4;
                vai.disabled = trilho.scrollLeft > trilho.scrollWidth - trilho.clientWidth - 4;
            }
        };
        const pedePinta = () => { if (!espera) espera = requestAnimationFrame(pinta); };
        trilho.addEventListener('scroll', pedePinta, { passive: true });
        new ResizeObserver(pedePinta).observe(trilho);
        new MutationObserver(pedePinta).observe(trilho, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
        pinta();

        // Na primeira vez, o trilho dá um empurrãozinho para mostrar que arrasta
        if (!reduzir && 'IntersectionObserver' in window) {
            const dica = new IntersectionObserver(([e]) => {
                if (!e.isIntersecting || !ligado()) return;
                dica.disconnect();
                if (trilho.scrollLeft > 4) return;
                $$(seletor, trilho).filter(c => c.offsetWidth).slice(0, 2).forEach(c => c.animate(
                    [{ translate: '0' }, { translate: '-46px', offset: 0.45 }, { translate: '0' }],
                    { duration: 1100, delay: 900, easing: 'ease-in-out' }));
            }, { threshold: 0.6 });
            dica.observe(trilho);
        }
    };
    carrossel(grade, '.project-card');
    carrossel($('.exp-cards-container'), '.exp-card', true);
    if (filtros) filtros.addEventListener('click', (e) => {
        const b = e.target.closest('.filter-btn');
        if (!b || !cel.matches) return;
        grade.scrollTo({ left: 0, behavior: 'instant' });
        filtros.scrollTo({ left: b.offsetLeft - (filtros.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' });
    });

    // Menu de baixo mostra onde a pessoa está; idioma some ao descer
    const dock = $$('.mobile-pill-nav .nav-item:not([hidden])');
    const idioma = $('.mobile-lang-pill');
    let antes = scrollY;
    const menu = $('.mobile-pill-nav');
    const pintaCelular = () => {
        if (!cel.matches) return;
        menu.classList.toggle('espera', scrollY < innerHeight * 0.3);
        const meio = innerHeight * 0.5;
        let atual = null;
        dock.forEach(a => { if ($(a.getAttribute('href')).getBoundingClientRect().top <= meio) atual = a; });
        dock.forEach(a => a.classList.toggle('atual', a === atual));
        if (Math.abs(scrollY - antes) > 6) {
            idioma.classList.toggle('some', scrollY > antes && scrollY > 80);
            antes = scrollY;
        }
    };
    addEventListener('scroll', pintaCelular, { passive: true });
    pintaCelular();

    // ---------- Projeto aberto: próximo, trocar foto arrastando e fechar puxando para baixo ----------
    let ultimo = null;
    const proximo = $('#modalNext');
    const visiveis = () => $$('.project-card:not([data-oculto])').filter(c => !c.hidden);
    const seguinte = () => { const v = visiveis(); return v[(v.indexOf(ultimo) + 1) % v.length]; };
    const nomeSeguinte = () => { const c = seguinte(); if (c) $('b', proximo).textContent = $('h4', c).textContent; };
    document.addEventListener('click', (e) => {
        const c = e.target.closest('.project-card');
        if (c) { ultimo = c; nomeSeguinte(); }
    }, true);
    document.addEventListener('keydown', (e) => {
        const c = e.target.closest('.project-card');
        if (c) { ultimo = c; nomeSeguinte(); }
    }, true);
    proximo.addEventListener('click', () => {
        const c = seguinte();
        if (!c) return;
        const v = $('video', modal);
        if (v) v.pause();
        c.click();
        if (cel.matches) grade.scrollTo({ left: c.offsetLeft - grade.offsetLeft - (grade.clientWidth - c.offsetWidth) / 2, behavior: 'instant' });
        if (!reduzir) $$('.modal-gallery-section, .modal-body', caixa).forEach((el, i) => el.animate(
            [{ opacity: 0, transform: 'translateX(50px)' }, { opacity: 1, transform: 'none' }],
            { duration: 600, delay: i * 60, easing: SUAVE, fill: 'backwards' }));
    });

    let toque = null;
    caixa.addEventListener('touchstart', (e) => {
        if (e.touches.length > 1) { toque = null; return; }
        const t = e.touches[0];
        const v = e.target.closest('video');
        const barra = v && t.clientY > v.getBoundingClientRect().bottom - 70; // barra de tempo do vídeo
        toque = { x: t.clientX, y: t.clientY, t: e.timeStamp, topo: caixa.scrollTop <= 0, foto: !!e.target.closest('.modal-main-media') && !barra, fita: !!e.target.closest('.modal-thumbnails'), eixo: barra ? 'nada' : '', dy: 0, dx: 0 };
    }, { passive: true });
    caixa.addEventListener('touchmove', (e) => {
        if (!toque || !cel.matches) return;
        if (e.touches.length > 1) { caixa.style.transform = caixa.style.transition = ''; toque = null; return; }
        toque.dx = e.touches[0].clientX - toque.x;
        toque.dy = e.touches[0].clientY - toque.y;
        if (!toque.eixo && Math.hypot(toque.dx, toque.dy) > 8) {
            if (Math.abs(toque.dx) > Math.abs(toque.dy)) toque.eixo = toque.foto ? 'foto' : 'nada';
            else toque.eixo = toque.topo && toque.dy > 0 && !toque.fita ? 'fecha' : 'nada';
        }
        if (toque.eixo === 'fecha' || toque.eixo === 'foto') e.preventDefault();
        if (toque.eixo === 'fecha') {
            caixa.style.transition = 'none';
            caixa.style.transform = `translateY(${Math.max(0, toque.dy)}px)`;
        }
    }, { passive: false });
    const solta = (e) => {
        if (!toque) return;
        const { eixo, dx, dy, t } = toque;
        toque = null;
        caixa.style.transition = caixa.style.transform = '';
        if (e.type === 'touchcancel') return;
        if (eixo === 'fecha' && (dy > 120 || (dy > 40 && dy / (e.timeStamp - t) > 0.6))) $('.close-modal', modal).click();
        if (eixo === 'foto' && Math.abs(dx) > 45) {
            const m = $$('.modal-thumb', modal);
            const alvo = m[m.findIndex(x => x.classList.contains('active')) + (dx < 0 ? 1 : -1)];
            if (!alvo) return;
            alvo.click();
            alvo.parentElement.scrollTo({ left: alvo.offsetLeft - 80, behavior: 'smooth' });
            const nova = $('.modal-main-media > *', modal);
            if (nova && !reduzir) nova.animate([{ transform: `translateX(${dx < 0 ? 70 : -70}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 450, easing: SUAVE });
        }
    };
    caixa.addEventListener('touchend', solta);
    caixa.addEventListener('touchcancel', solta);

    if (reduzir) {
        addEventListener('scroll', pintaNav, { passive: true });
        pintaNav();
        return;
    }

    // ---------- Entrada dos itens ----------
    const itens = $$('.section-header, .about-text, .stat-box, .edu-title, .edu-card, .skills-header-wrapper, .category-title, .skill-item, .exp-card, .project-filters, .project-card:not([data-oculto]), .contact-badge, .contact-title, .contact-subtitle, .social-icon, .contact-email');
    if ('IntersectionObserver' in window) {
        const entra = new IntersectionObserver((lista) => {
            let n = 0;
            lista.forEach(({ isIntersecting, target: el }) => {
                if (!isIntersecting) return;
                entra.unobserve(el);
                el.classList.remove('mv-espera');
                const atraso = Math.min(n++, 8) * 70;
                el.animate([
                    { opacity: 0, transform: 'translateY(44px) scale(0.97)' },
                    { opacity: 1, transform: 'none' }
                ], { duration: 900, delay: atraso, easing: SUAVE, fill: 'backwards' });
                if (el.classList.contains('stat-box')) conta($('h3', el), atraso);
                $$('.bar-block.filled, .edu-semestres .feito, .edu-semestres .agora', el).forEach((b, i) => b.animate(
                    [{ transform: 'scaleX(0)', transformOrigin: 'left' }, { transform: 'none', transformOrigin: 'left' }],
                    { duration: 450, delay: atraso + 250 + i * 110, easing: SUAVE, fill: 'backwards' }));
            });
        }, { rootMargin: '0px 0px -8% 0px' });
        itens.forEach(el => { el.classList.add('mv-espera'); entra.observe(el); });
    }

    // Números que contam até o valor
    function conta(h, atraso) {
        const fim = parseInt(h.textContent, 10);
        const sufixo = h.textContent.replace(/^\d+/, '');
        if (!fim) return;
        const t0 = performance.now() + atraso;
        const passo = (t) => {
            const p = limita((t - t0) / 1100);
            h.textContent = Math.round(fim * (1 - Math.pow(1 - p, 3))) + sufixo;
            if (p < 1) requestAnimationFrame(passo);
        };
        requestAnimationFrame(passo);
    }

    // Topo: textos e foto entram em sequência
    $$('.hero-title, .hero-desc, .hero-buttons').forEach((el, i) => el.animate([
        { opacity: 0, transform: 'translateY(30px)', filter: 'blur(12px)' },
        { opacity: 1, transform: 'none', filter: 'blur(0)' }
    ], { duration: 1200, delay: 120 + i * 130, easing: SUAVE, fill: 'backwards' }));

    // ---------- Texto que acende palavra por palavra ----------
    let palavras = [];
    const quebra = () => {
        $$('.about-text p').forEach(p => {
            const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
            const nos = [];
            while (w.nextNode()) nos.push(w.currentNode);
            nos.forEach(no => {
                const f = document.createDocumentFragment();
                no.data.split(/(\s+)/).forEach(t => {
                    if (!t.trim()) { f.append(t); return; }
                    const s = document.createElement('span');
                    s.className = 'pl';
                    s.textContent = t;
                    f.append(s);
                });
                no.replaceWith(f);
            });
        });
        palavras = $$('.about-text .pl');
        pede();
    };

    // ---------- Movimento ligado à rolagem ----------
    const hero = $('.hero');
    const heroCx = $('.hero-container');
    const empilhado = matchMedia('(max-width: 1024px)');
    const texto = $('.about-text');
    const edu = $('.education');
    const fotos = $$('.exp-image img');
    let pedido = 0;

    const quadro = () => {
        pedido = 0;
        const vh = innerHeight;
        // Primeiro lê todas as posições, depois escreve: misturar os dois obriga o navegador a recalcular a página várias vezes por quadro
        const t = texto.getBoundingClientRect();
        const e = edu.getBoundingClientRect();
        const alturaHero = hero.offsetHeight;
        const rFotos = fotos.map(img => img.parentElement.getBoundingClientRect());
        pintaNav();

        // Topo empilhado (celular e tablet): as artes ficam embaixo, então não some ao rolar
        if (empilhado.matches) {
            heroCx.style.scale = heroCx.style.translate = heroCx.style.opacity = '';
        } else if (scrollY < alturaHero) {
            const p = limita(scrollY / (alturaHero * 0.85));
            heroCx.style.scale = 1 - p * 0.12;
            heroCx.style.translate = `0 ${p * 70}px`;
            heroCx.style.opacity = 1 - p;
        }

        if (palavras.length && t.top < vh * 1.2 && t.bottom > -vh) {
            const p = limita((vh * 0.88 - t.top) / (t.height + vh * 0.28));
            const n = p * (palavras.length + 8);
            palavras.forEach((s, i) => {
                const o = (0.22 + 0.78 * limita((n - i) / 8)).toFixed(2);
                if (s._o !== o) { s._o = o; s.style.setProperty('--o', o); } // só mexe na palavra que mudou
            });
        }

        if (e.top < vh && e.bottom > 0) edu.style.scale = 0.9 + 0.1 * limita((vh - e.top) / (vh * 0.6));

        fotos.forEach((img, i) => {
            const r = rFotos[i];
            if (r.top < vh && r.bottom > 0) img.style.translate = `0 ${((r.top + r.height / 2) / vh - 0.5) * 44}px`;
        });
    };
    const pede = () => { if (!pedido) pedido = requestAnimationFrame(quadro); };
    addEventListener('scroll', pede, { passive: true });
    addEventListener('resize', pede);
    document.addEventListener('idioma', quebra);
    quebra();

    // ---------- Mouse: cards inclinam, botões puxam ----------
    if (mouse) {
        $$('.project-card, .edu-card').forEach(c => {
            c.addEventListener('mousemove', (ev) => {
                const r = c.getBoundingClientRect();
                c.style.setProperty('--ry', `${((ev.clientX - r.left) / r.width - 0.5) * 9}deg`);
                c.style.setProperty('--rx', `${(0.5 - (ev.clientY - r.top) / r.height) * 7}deg`);
            });
        });
        $$('.btn, .social-icon').forEach(b => {
            b.addEventListener('mousemove', (ev) => {
                const r = b.getBoundingClientRect();
                b.style.transform = `translate(${(ev.clientX - r.left - r.width / 2) * 0.22}px, ${(ev.clientY - r.top - r.height / 2) * 0.3}px)`;
            });
            b.addEventListener('mouseleave', () => { b.style.transform = ''; });
        });
    }

    // ---------- O modal cresce a partir do card clicado ----------
    let aberto = false;
    new MutationObserver(() => {
        const agora = modal.classList.contains('active');
        if (agora === aberto) return;
        aberto = agora;
        const card = ultimo;
        if (!agora || !card || cel.matches) return; // no celular ele sobe como folha
        const r = card.getBoundingClientRect();
        const w = caixa.offsetWidth;
        const x = r.left + r.width / 2 - innerWidth / 2;
        const y = r.top + r.height / 2 - innerHeight / 2;
        caixa.animate([
            { transform: `translate(${x}px, ${y}px) scale(${r.width / w})`, opacity: 0.3 },
            { transform: 'none', opacity: 1 }
        ], { duration: 650, easing: SUAVE });
    }).observe(modal, { attributes: true, attributeFilter: ['class'] });
})();
