// ================= TOPO: AS QUATRO FACES =================
(() => {
    // Cada face abre o projeto dela na janela que o site já tem
    document.querySelectorAll('.face').forEach(f => f.addEventListener('click', (e) => {
        const card = document.querySelector(`.project-card[data-modal-gallery*="/img/${f.dataset.abre}/"]`);
        if (!card) return; // segue o link para os projetos
        e.preventDefault();
        card.click();
    }));

    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;

    // Peças que se revezam em cada face, depois da que já está no HTML.
    // [arquivo em /img/capas/topo, pasta do projeto que abre no clique, 'video', 'desliza' ou 'motion']
    // 'desliza': arte mais larga que a face, passeia de um lado ao outro para aparecer inteira
    // 'motion': vídeo que também desliza, para o texto do motion não ficar cortado
    const PECAS = [
        [['natal-joias', 'adriana', 'video'], ['atta', 'reels', 'video'], ['juliana', 'juliana', 'video'], ['m-play', 'anim', 'motion'], ['bate-bola', 'reels', 'video'], ['presentes', 'adriana', 'video'], ['medico', 'medico', 'video'], ['m-volume', 'anim', 'motion'], ['look', 'reels', 'video'], ['adriana', 'adriana', 'video'], ['gabriel', 'reels', 'video'], ['sergio', 'sergio', 'video']],
        [['m-petiscos', 'lounge', 'motion'], ['point-bebidas', 'social', 'desliza'], ['historia-carnaval', 'galaxia', 'desliza'], ['m-trio', 'gps', 'motion'], ['big-baile', 'gps', 'desliza'], ['m-heineken', 'lounge', 'motion'], ['afterzinho-27', 'social', 'desliza'], ['paroquia', 'paroquia', 'desliza'], ['point-burger', 'social', 'desliza'], ['m-marca', 'lounge', 'motion'], ['pago-trap', 'gps', 'desliza'], ['rainha-promo', 'social', 'desliza'], ['lounge-tbt', 'social', 'desliza'], ['fidelis', 'social', 'desliza'], ['verao071', 'social', 'desliza'], ['duo', 'social', 'desliza'], ['fazae', 'fazae'], ['galaxia-natal', 'social', 'desliza'], ['caio', 'caiotips', 'desliza']],
        [['gps', 'gps', 'video'], ['m-emojis', 'gps', 'motion'], ['m-ps5', 'ps5', 'motion'], ['nescau', 'nescau', 'video'], ['m-sala', '3d', 'motion'], ['m-cd', '3d', 'motion']],
        [['lucia', 'ilustracoes'], ['james', 'concept'], ['shelby', 'ilustracoes'], ['biker', 'ilustracoes']]
    ];
    const RITMO = 1500; // troca uma face por vez; cada peça fica 4 x isso na tela

    // No celular as faces são pequenas: usa as versões leves da pasta /cel
    const PASTA = matchMedia('(max-width: 768px)').matches ? '/img/capas/topo/cel' : '/img/capas/topo';
    const area = document.querySelector('.faces');
    const faces = [...area.querySelectorAll('.face')].map((el, i) => {
        const base = document.createElement('span');
        base.className = 'peca';
        base.dataset.abre = el.dataset.abre;
        if ('desliza' in el.dataset) base.classList.add('desliza');
        const corte = el.querySelector('.face-corte');
        base.append(...corte.childNodes);
        corte.append(base);
        return { el, corte, pecas: [base, ...PECAS[i]], n: 0 };
    });

    const toca = (v) => {
        if (!v) return;
        if (!v.src) {
            v.src = PASTA.endsWith('/cel') ? `${PASTA}/${v.dataset.src.split('/').pop()}` : v.dataset.src;
            v.addEventListener('playing', () => v.classList.add('tocando'), { once: true });
        }
        v.play().catch(() => { /* fica a imagem */ });
    };
    const para = (v) => { if (v) v.pause(); };

    // Cria a peça só quando chega a vez dela, para não pesar a abertura do site
    const prepara = async (f, k) => {
        if (Array.isArray(f.pecas[k])) {
            const [arq, pasta, tipo] = f.pecas[k];
            const p = document.createElement('span');
            p.className = 'peca';
            p.dataset.abre = pasta;
            p.style.setProperty('--pos', '50%');
            if (tipo === 'desliza' || tipo === 'motion') p.classList.add('desliza');
            const img = new Image();
            img.alt = '';
            img.src = `${PASTA}/${arq}.webp`;
            p.append(img);
            if (tipo === 'video' || tipo === 'motion') {
                const v = document.createElement('video');
                v.muted = v.loop = v.playsInline = true;
                v.dataset.src = `${PASTA}/${arq}.mp4`;
                p.append(v);
            }
            f.pecas[k] = p;
        }
        await f.pecas[k].querySelector('img').decode();
        return f.pecas[k];
    };

    let vez = 0, relogio = 0, naTela = false, mouse = false, foco = false, trocando = false;
    const troca = async () => {
        if (trocando) return;
        trocando = true;
        const f = faces[vez++ % faces.length];
        const k = (f.n + 1) % f.pecas.length;
        try {
            const nova = await prepara(f, k);
            if (!relogio) return; // pausou enquanto a imagem carregava
            const velha = f.pecas[f.n];
            f.n = k;
            f.corte.append(nova);
            toca(nova.querySelector('video'));
            f.el.dataset.abre = nova.dataset.abre;
            const t = document.querySelector(`.project-card[data-modal-gallery*="/img/${nova.dataset.abre}/"] h4`);
            if (t) f.el.setAttribute('aria-label', t.textContent);
            // A peça nova desce com a borda na mesma inclinação da face
            const q = getComputedStyle(f.corte).getPropertyValue('--queda');
            await nova.animate([
                { clipPath: `polygon(0 calc(-1 * ${q}), 100% 0, 100% 0, 0 calc(-1 * ${q}))` },
                { clipPath: `polygon(0 calc(-1 * ${q}), 100% 0, 100% calc(100% + ${q}), 0 100%)` }
            ], { duration: 650, easing: 'cubic-bezier(0.65, 0, 0.2, 1)' }).finished;
            para(velha.querySelector('video'));
            velha.remove();
        } catch { /* imagem falhou: fica a atual e tenta a próxima face */ } finally { trocando = false; }
    };

    // Só roda à vista. Com o mouse ou o teclado em cima, para: a peça não muda na hora do clique.
    const confere = () => {
        const visivel = naTela && !document.hidden;
        faces.forEach(f => {
            const v = f.pecas[f.n].querySelector('video');
            if (visivel) toca(v); else para(v);
        });
        const roda = visivel && !mouse && !foco && !document.body.classList.contains('modal-open');
        if (roda && !relogio) relogio = setInterval(troca, RITMO);
        if (!roda && relogio) { clearInterval(relogio); relogio = 0; }
    };
    new IntersectionObserver(([e]) => { naTela = e.isIntersecting; confere(); }, { threshold: 0.15 }).observe(area);
    document.addEventListener('visibilitychange', confere);
    area.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { mouse = true; confere(); } });
    area.addEventListener('pointerleave', () => { mouse = false; confere(); });
    area.addEventListener('focusin', (e) => { foco = e.target.matches(':focus-visible'); confere(); });
    area.addEventListener('focusout', () => { foco = false; confere(); });
    new MutationObserver(confere).observe(document.body, { attributes: true, attributeFilter: ['class'] });
})();

// ================= NOME QUE TROCA DE FONTE =================
(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !document.fonts || !('IntersectionObserver' in window)) return;
    const FONTES = [
        ['UnifrakturCook', 700, 'normal'], ['Press Start 2P', 400, 'normal'], ['Yellowtail', 400, 'normal'], ['Rubik Wet Paint', 400, 'normal'], ['Limelight', 400, 'normal'], ['Bangers', 400, 'normal'], ['Metal Mania', 400, 'normal'], ['Shrikhand', 400, 'normal'], ['Sedgwick Ave Display', 400, 'normal'],
        null // null = a fonte do site
    ];
    let k = -1, relogio = 0, visivel = false;
    const pinta = () => {
        const nome = document.querySelector('.hero-desc .nome');
        if (!nome) return;
        const f = FONTES[k];
        let i = nome.querySelector('i');
        if (!f) { nome.classList.remove('troca'); if (i) i.remove(); return; }
        if (!i) {
            i = document.createElement('i');
            i.setAttribute('aria-hidden', 'true');
            i.textContent = 'Danilo';
            nome.append(i);
        }
        nome.classList.add('troca');
        const base = parseFloat(getComputedStyle(nome).fontSize);
        i.style.cssText = `font: ${f[2]} ${f[1]} ${base}px/1 "${f[0]}"; transform: none`;
        // Mesma largura em todas as fontes, com limite para nenhuma ficar enorme
        const t = Math.min(base * 1.5, base * nome.offsetWidth / i.offsetWidth);
        i.style.fontSize = `${t}px`;
        // Assenta as letras na mesma linha de base do texto
        const linha = document.createElement('b');
        linha.style.cssText = 'display:inline-block;width:0;height:0';
        const chao = (el) => { el.append(linha); const y = linha.getBoundingClientRect().bottom; linha.remove(); return y; };
        const dy = chao(nome) - chao(i);
        i.style.transform = `translate(-50%, ${dy}px)`;
    };
    const passo = () => { k = (k + 1) % FONTES.length; pinta(); };
    const confere = () => {
        const roda = visivel && !document.hidden;
        if (roda && !relogio) relogio = setInterval(passo, 320);
        if (!roda && relogio) { clearInterval(relogio); relogio = 0; }
    };
    Promise.all(FONTES.filter(Boolean).map(([n, p, e]) => document.fonts.load(`${e} ${p} 20px "${n}"`, 'Danilo'))).then(() => {
        new IntersectionObserver(([e]) => { visivel = e.isIntersecting; confere(); }).observe(document.querySelector('.hero-desc'));
        document.addEventListener('visibilitychange', confere);
        document.addEventListener('idioma', () => { if (k >= 0) pinta(); });
    }).catch(() => { /* sem as fontes, fica o nome normal */ });
})();
