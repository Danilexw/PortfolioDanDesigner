// Preferências do usuário/dispositivo
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// localStorage pode falhar (aba anônima, bloqueio de cookies) — nunca deixa o site quebrar
const storage = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* ignora */ } }
};

const isVideo = (src) => /\.(mp4|webm|mov)$/i.test(src);

// ================= LUZ DE FUNDO (GLOW QUE SEGUE O MOUSE) =================
// Só roda em computador com mouse; no celular não existe cursor.
const cursorGlow = document.getElementById('cursor-glow');

if (cursorGlow && hasFinePointer && !prefersReducedMotion) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let glowX = mouseX;
    let glowY = mouseY;
    let rafId = null;

    // '0.03' controla o atraso: menor = mais lento/pesado, maior = mais grudado no mouse
    const EASE = 0.03;

    const animateGlow = () => {
        glowX += (mouseX - glowX) * EASE;
        glowY += (mouseY - glowY) * EASE;
        cursorGlow.style.transform = `translate(${glowX}px, ${glowY}px) translate(-50%, -50%)`;

        // Para o loop quando a luz alcança o mouse (economiza bateria/CPU)
        if (Math.abs(mouseX - glowX) > 0.5 || Math.abs(mouseY - glowY) > 0.5) {
            rafId = requestAnimationFrame(animateGlow);
        } else {
            rafId = null;
        }
    };

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        if (!rafId) rafId = requestAnimationFrame(animateGlow);
    });

    // A luz cresce ao passar o mouse em links e botões
    document.querySelectorAll('a, button, [role="button"]').forEach(el => {
        el.addEventListener('mouseenter', () => cursorGlow.classList.add('is-hover'));
        el.addEventListener('mouseleave', () => cursorGlow.classList.remove('is-hover'));
    });

    animateGlow();
} else if (cursorGlow) {
    cursorGlow.remove();
}

// ================= FILTRO DE PROJETOS =================
const filterBtns = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card:not([data-oculto])');
const moreBtn = document.getElementById('projectsMore');

// Em "Todos", mostra só os primeiros cards até a pessoa pedir o resto.
// Nos filtros de categoria aparece tudo daquela categoria.
const PROJECTS_LIMIT = 9;
let currentFilter = 'todos';
let showAll = false;

const applyProjectFilter = (animate) => {
    let visibleIndex = 0;
    projectCards.forEach(card => {
        const inFilter = currentFilter === 'todos' || currentFilter === card.dataset.category;
        const withinLimit = currentFilter !== 'todos' || showAll || visibleIndex < PROJECTS_LIMIT;
        const show = inFilter && withinLimit;
        const wasHidden = card.hidden;
        if (inFilter) visibleIndex++;
        card.hidden = !show;
        if (show && animate && wasHidden !== false && !prefersReducedMotion) {
            card.animate([
                { opacity: 0, transform: 'scale(0.95)' },
                { opacity: 1, transform: 'scale(1)' }
            ], { duration: 400, easing: 'ease-out' });
        }
    });
    if (moreBtn) {
        moreBtn.parentElement.hidden = currentFilter !== 'todos' || showAll || projectCards.length <= PROJECTS_LIMIT;
        moreBtn.setAttribute('aria-expanded', String(showAll));
    }
};

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => {
            b.classList.remove('active');
            b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');

        currentFilter = btn.dataset.filter;
        projectCards.forEach(card => { card.hidden = true; }); // re-anima os que voltarem
        applyProjectFilter(true);
    });
});

if (moreBtn) {
    moreBtn.addEventListener('click', () => {
        showAll = true;
        applyProjectFilter(true);
    });
}

applyProjectFilter(false);

// ================= MODAL DINÂMICO DE PROJETOS =================
const modal = document.getElementById('projectModal');
const closeModalBtn = modal.querySelector('.close-modal');
const modalMainMedia = document.getElementById('modalMainMedia');
const modalThumbnails = document.getElementById('modalThumbnails');
const modalCat = document.getElementById('modalCategory');
const modalTitle = document.getElementById('modalTitle');
const modalDesc = document.getElementById('modalDesc');
const modalTagsContainer = document.getElementById('modalTags');
const modalLink = document.getElementById('modalLink');

let lastFocusedCard = null;

// Lê "arquivo | miniatura | capa" (miniatura e capa são opcionais)
const parseGallery = (str) => (str || '')
    .split(',')
    .map(item => item.trim())
    .filter(Boolean)
    .map(item => {
        const [src, thumb, poster] = item.split('|').map(p => p.trim());
        return { src, thumb: thumb || null, poster: poster || thumb || null, video: isVideo(src) };
    });

// Legenda da mídia aberta (só nos cards com data-modal-captions, uma por item, separadas por |)
const modalCaption = document.getElementById('modalCaption');

const renderMedia = (media, autoplay) => {
    modalMainMedia.innerHTML = '';
    modalCaption.textContent = media.caption || '';
    modalCaption.hidden = !media.caption;
    // Pranchas com legenda são todas horizontais: ocupam a largura toda, sem faixas nas laterais
    modalMainMedia.classList.toggle('largura-total', !!media.caption);
    // Vídeo vertical: a própria capa, desfocada, preenche as laterais no lugar do preto
    modalMainMedia.classList.toggle('com-fundo', media.video && !!media.poster);
    modalMainMedia.style.setProperty('--capa', media.video && media.poster ? `url("${media.poster}")` : 'none');

    if (media.video) {
        const video = document.createElement('video');
        video.src = media.src;
        if (media.poster) video.poster = media.poster;
        video.controls = true;
        video.playsInline = true;
        video.preload = 'metadata';
        // A capa aparece primeiro; o vídeo só toca quando a pessoa der play
        // (ou ao trocar de vídeo pelas miniaturas, que já é um clique explícito)
        video.autoplay = autoplay;
        modalMainMedia.appendChild(video);
    } else {
        const img = document.createElement('img');
        img.src = media.src;
        img.alt = media.caption || modalTitle.textContent;
        img.decoding = 'async';
        modalMainMedia.appendChild(img);
    }
};

const pauseModalVideo = () => {
    const video = modalMainMedia.querySelector('video');
    if (video) {
        video.pause();
        video.removeAttribute('src');
        video.load(); // interrompe o download do vídeo
    }
};

const openModal = (card) => {
    const lang = storage.get('siteLanguage') || 'pt';
    const pick = (key) => (lang === 'en' && card.dataset[key + 'En']) || card.dataset[key];

    modalTitle.textContent = pick('modalTitle');
    modalCat.textContent = pick('modalCat');
    modalDesc.textContent = pick('modalDesc');

    // Galeria
    const items = parseGallery(card.dataset.modalGallery);
    const captions = (pick('modalCaptions') || '').split('|');
    items.forEach((media, i) => { media.caption = (captions[i] || '').trim(); });
    if (!items.length) modalCaption.hidden = true;
    modalThumbnails.innerHTML = '';

    if (items.length) {
        renderMedia(items[0], false);

        if (items.length > 1) {
            items.forEach((media, index) => {
                const thumb = document.createElement('button');
                thumb.type = 'button';
                thumb.className = 'modal-thumb' + (index === 0 ? ' active' : '');
                thumb.setAttribute('aria-label', `${media.video ? 'Vídeo' : 'Imagem'} ${index + 1}`);

                const preview = media.thumb || (!media.video ? media.src : null);
                if (preview) {
                    thumb.style.backgroundImage = `url("${preview}")`;
                } else {
                    thumb.classList.add('no-preview');
                }
                if (media.video) thumb.classList.add('is-video');

                thumb.addEventListener('click', () => {
                    pauseModalVideo();
                    renderMedia(media, true);
                    modalThumbnails.querySelectorAll('.modal-thumb').forEach(t => t.classList.remove('active'));
                    thumb.classList.add('active');
                    // Traz as próximas miniaturas para dentro da fita
                    modalThumbnails.scrollTo({ left: thumb.offsetLeft - modalThumbnails.offsetLeft - (modalThumbnails.clientWidth - thumb.offsetWidth) / 2, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
                });

                modalThumbnails.appendChild(thumb);
            });
        }
    }

    // Tags
    modalTagsContainer.innerHTML = '';
    (card.dataset.modalTech || '').split('|').forEach(tech => {
        const span = document.createElement('span');
        span.textContent = tech.trim();
        modalTagsContainer.appendChild(span);
    });

    // Link do projeto (só aparece quando o card tem data-modal-link)
    if (modalLink) {
        const url = card.dataset.modalLink;
        modalLink.hidden = !url;
        if (url) {
            modalLink.href = url;
            // Rótulo do botão: padrão "Acessar site", ou o do card (ex.: "Ver no Instagram")
            const label = modalLink.querySelector('.translate');
            label.dataset.pt = card.dataset.modalLinkPt || 'Acessar site';
            label.dataset.en = card.dataset.modalLinkEn || 'Visit website';
            label.textContent = lang === 'en' ? label.dataset.en : label.dataset.pt;
        }
    }

    lastFocusedCard = card;
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    modal.querySelector('.modal-content').scrollTop = 0;
    closeModalBtn.focus({ preventScroll: true });
};

const closeModal = () => {
    if (!modal.classList.contains('active')) return;
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    pauseModalVideo();
    if (lastFocusedCard) lastFocusedCard.focus({ preventScroll: true });
};

projectCards.forEach(card => {
    card.addEventListener('click', () => openModal(card));
    // Abre também pelo teclado (Enter ou Espaço)
    card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openModal(card);
        }
    });
});

closeModalBtn.addEventListener('click', closeModal);

// Fecha clicando fora da caixa
modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
});

// Fecha com Esc e mantém o foco do Tab dentro do modal
document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('active')) return;

    if (e.key === 'Escape') {
        closeModal();
    } else if (e.key === 'Tab') {
        const focusables = modal.querySelectorAll('button, video[controls], a[href]');
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    }
});

// ================= REVEAL AO SCROLL (FADE IN CAINDO) =================
const revealElements = document.querySelectorAll('.reveal');

if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach(el => el.classList.add('active'));
} else {
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            // Anima ao entrar e "reseta" ao sair, para animar de novo ao voltar
            entry.target.classList.toggle('active', entry.isIntersecting);
        });
    }, {
        // Limite por posição na tela (e não por % do elemento): seções muito altas,
        // como #projetos aberta no celular, nunca chegam a 10% visíveis e sumiam.
        threshold: 0,
        rootMargin: '0px 0px -10% 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));
}

// ================= EFEITO SPOTLIGHT (BORDA ACENDE ONDE O MOUSE ESTÁ) =================
if (hasFinePointer) {
    document.querySelectorAll('.edu-card, .exp-card, .project-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
            card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
        });
    });
}

// ================= BOTÃO DE E-MAIL (COPIA + ABRE O APP DE E-MAIL) =================
const EMAIL = 'dandesignerr.fx@gmail.com';
const toast = document.getElementById('toast-copiado');
let toastTimer = null;

document.querySelectorAll('a[href^="mailto:"]').forEach(link => {
    link.addEventListener('click', () => {
        if (!navigator.clipboard || !toast) return;
        navigator.clipboard.writeText(EMAIL).then(() => {
            toast.classList.add('show');
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
        }).catch(() => { /* sem permissão de copiar: o mailto ainda funciona */ });
    });
});

// ================= SISTEMA DE TRADUÇÃO =================
const langToggles = document.querySelectorAll('#lang-toggle, #lang-toggle-mobile');
const elementsToTranslate = document.querySelectorAll('.translate');
const labelsPt = document.querySelectorAll('.lang-pt, .lang-pt-mobile');
const labelsEn = document.querySelectorAll('.lang-en, .lang-en-mobile');

const setLanguage = (lang) => {
    elementsToTranslate.forEach(el => {
        if (el.dataset[lang]) el.innerHTML = el.dataset[lang];
    });

    const isEn = lang === 'en';
    document.documentElement.lang = isEn ? 'en' : 'pt-BR';
    langToggles.forEach(t => { t.checked = isEn; });
    labelsEn.forEach(l => l.classList.toggle('active', isEn));
    labelsPt.forEach(l => l.classList.toggle('active', !isEn));
    closeModalBtn.setAttribute('aria-label', isEn ? 'Close' : 'Fechar');

    storage.set('siteLanguage', lang);
    document.dispatchEvent(new Event('idioma')); // motion.js refaz o texto palavra por palavra
};

setLanguage(storage.get('siteLanguage') || 'pt');

langToggles.forEach(toggle => {
    toggle.addEventListener('change', (e) => setLanguage(e.target.checked ? 'en' : 'pt'));
});

// ================= BARRAS DE SKILL (geradas a partir de data-level) =================
document.querySelectorAll('.skill-item[data-level]').forEach(item => {
    const level = Math.max(0, Math.min(5, parseInt(item.dataset.level, 10) || 0));
    const bar = document.createElement('div');
    bar.className = 'bar-container';
    bar.setAttribute('role', 'img');
    bar.setAttribute('aria-label', `${level}/5`);
    for (let i = 0; i < 5; i++) {
        const block = document.createElement('div');
        block.className = 'bar-block' + (i < level ? ' filled' : '');
        bar.appendChild(block);
    }
    item.appendChild(bar);
});
