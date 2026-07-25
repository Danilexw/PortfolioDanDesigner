
// ================= LUZ DE FUNDO (GLOW EFFECT COM DELAY) =================
const cursorGlow = document.getElementById('cursor-glow');

// Posição alvo (onde o mouse está)
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;

// Posição atual da luz
let glowX = mouseX;
let glowY = mouseY;

// Apenas capta a posição do mouse
document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

// Cria a animação orgânica com delay
function animateGlow() {
    // O valor '0.08' controla o delay. 
    // Quanto menor (ex: 0.05), mais "pesada" e lenta a luz fica. 
    // Quanto maior (ex: 0.2), mais rápida e grudada no mouse ela fica.
    glowX += (mouseX - glowX) * 0.03;
    glowY += (mouseY - glowY) * 0.03;
    
    cursorGlow.style.left = `${glowX}px`;
    cursorGlow.style.top = `${glowY}px`;
    
    requestAnimationFrame(animateGlow);
}
// Inicia o loop de animação
animateGlow();

// Efeito bônus: a luz fica mais forte e maior ao passar o mouse em links e botões
const links = document.querySelectorAll('a, button');
links.forEach(link => {
    link.addEventListener('mouseenter', () => {
        cursorGlow.style.width = '800px';
        cursorGlow.style.height = '800px';
        cursorGlow.style.background = 'radial-gradient(circle, rgba(0, 255, 65, 0.18) 0%, rgba(0, 255, 65, 0) 60%)';
    });
    link.addEventListener('mouseleave', () => {
        cursorGlow.style.width = '600px';
        cursorGlow.style.height = '600px';
        cursorGlow.style.background = 'radial-gradient(circle, rgba(0, 255, 65, 0.12) 0%, rgba(0, 255, 65, 0) 60%)';
    });
});

// ================= FILTRO DE PROJETOS =================
const filterBtns = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // 1. Remove a classe active de todos os botões e adiciona no clicado
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // 2. Pega o valor do filtro selecionado
        const filterValue = btn.getAttribute('data-filter');

        // 3. Mostra ou esconde os cards baseado na categoria
        projectCards.forEach(card => {
            const category = card.getAttribute('data-category');
            
            if (filterValue === 'todos' || filterValue === category) {
                card.style.display = 'flex';
                // Pequena animação para os cards que aparecem
                card.animate([
                    { opacity: 0, transform: 'scale(0.95)' },
                    { opacity: 1, transform: 'scale(1)' }
                ], { duration: 400, fill: 'forwards', easing: 'ease-out' });
            } else {
                card.style.display = 'none';
            }
        });
    });
});

// ================= MODAL DINÂMICO DE PROJETOS =================
const modal = document.getElementById('projectModal');
const closeModalBtn = document.querySelector('.close-modal');

// Elementos dentro do modal que serão alterados
const modalMainImage = document.getElementById('modalMainImage'); // Atualizado para a imagem principal
const modalThumbnails = document.getElementById('modalThumbnails'); // Novo container de miniaturas
const modalCat = document.getElementById('modalCategory');
const modalTitle = document.getElementById('modalTitle');
const modalDesc = document.getElementById('modalDesc');
const modalTagsContainer = document.getElementById('modalTags');

projectCards.forEach(card => {
    card.addEventListener('click', () => {
        // Verifica qual idioma está ativo no momento do clique
        const lang = localStorage.getItem('siteLanguage') || 'pt';
        
        // 1. Extrai as informações puxando a versão correta (PT ou EN)
        // Se o idioma for 'en' e existir o atributo em inglês, ele usa. Se não, usa o padrão em português.
        const title = (lang === 'en' && card.getAttribute('data-modal-title-en')) ? card.getAttribute('data-modal-title-en') : card.getAttribute('data-modal-title');
        const cat = (lang === 'en' && card.getAttribute('data-modal-cat-en')) ? card.getAttribute('data-modal-cat-en') : card.getAttribute('data-modal-cat');
        const desc = (lang === 'en' && card.getAttribute('data-modal-desc-en')) ? card.getAttribute('data-modal-desc-en') : card.getAttribute('data-modal-desc');
        
        const techString = card.getAttribute('data-modal-tech');
        const galleryString = card.getAttribute('data-modal-gallery');

        // 2. Injeta essas informações de texto no HTML do Modal
        modalTitle.textContent = title;
        modalCat.textContent = cat;
        modalDesc.textContent = desc;

  // ================= 3. Lógica da Galeria com Thumbnails Personalizadas =================
modalThumbnails.innerHTML = ''; // Limpa as miniaturas do projeto anterior

if (galleryString) {
    const rawItems = galleryString.split(',').map(item => item.trim());
    
    if (rawItems.length > 0) {
        // Função inteligente para separar o Vídeo da Imagem de Capa
        const extractMedia = (str) => {
            if (str.includes('|')) {
                const parts = str.split('|');
                return { src: parts[0].trim(), thumb: parts[1].trim() };
            }
            return { src: str, thumb: null };
        };

        const firstMedia = extractMedia(rawItems[0]);
        const isFirstVideo = firstMedia.src.endsWith('.mp4') || firstMedia.src.endsWith('.mov') || firstMedia.src.endsWith('.webm');

        let modalMainMedia = document.getElementById('modalMainMedia');
        if (!modalMainMedia) {
            modalMainMedia = document.createElement('div');
            modalMainMedia.id = 'modalMainMedia';
            if (modalMainImage && modalMainImage.parentNode) {
                modalMainImage.parentNode.replaceChild(modalMainMedia, modalMainImage);
            }
        }

        const renderMedia = (mediaObj, videoCheck) => {
            modalMainMedia.innerHTML = '';
            if (videoCheck) {
                const video = document.createElement('video');
                video.src = mediaObj.src;
                if (mediaObj.thumb) video.poster = mediaObj.thumb; // Coloca a capa no player principal
                video.controls = true;
                video.autoplay = true;
                video.style.width = '100%';
                video.style.height = 'auto';
                video.style.maxHeight = '60vh';
                video.style.display = 'block';
                video.style.backgroundColor = '#000';
                modalMainMedia.appendChild(video);
            } else {
                const img = document.createElement('img');
                img.src = mediaObj.src;
                img.id = 'modalMainImage';
                img.style.width = '100%';
                img.style.height = 'auto';
                img.style.maxHeight = '65vh';
                img.style.objectFit = 'contain';
                img.style.display = 'block';
                modalMainMedia.appendChild(img);
            }
        };

        renderMedia(firstMedia, isFirstVideo);

        // Cria as miniaturas dinamicamente
        rawItems.forEach((itemStr, index) => {
            const mediaObj = extractMedia(itemStr);
            const isItemVideo = mediaObj.src.endsWith('.mp4') || mediaObj.src.endsWith('.mov') || mediaObj.src.endsWith('.webm');
            
            const thumb = document.createElement('div');
            
            // Estilos estruturais da miniatura
            thumb.style.width = '70px';
            thumb.style.height = '70px';
            thumb.style.borderRadius = '12px';
            thumb.style.cursor = 'pointer';
            thumb.style.opacity = '0.4';
            thumb.style.border = '2px solid transparent';
            thumb.style.overflow = 'hidden';
            thumb.style.display = 'flex';
            thumb.style.alignItems = 'center';
            thumb.style.justifyContent = 'center';
            thumb.style.transition = 'all 0.3s ease';
            
            // A CORREÇÃO DA BORDA PRETA AQUI 👇
            thumb.style.backgroundColor = 'transparent';

            // Aplica a capa correta baseada no que foi passado no HTML
            if (mediaObj.thumb) {
                thumb.style.backgroundImage = `url('${mediaObj.thumb}')`;
                thumb.style.backgroundSize = 'cover';
                thumb.style.backgroundPosition = 'center';
                
                // Adiciona um ícone de play translúcido em cima da foto
                if (isItemVideo) {
                    thumb.innerHTML = '<span style="color: rgba(255,255,255,0.8); font-size: 24px; text-shadow: 0 2px 4px rgba(0,0,0,0.8);">▶</span>';
                }
            } else if (isItemVideo) {
                // Se esqueceu de colocar o | no HTML, usa o botão cinza como "fallback"
                thumb.style.color = '#fff';
                thumb.style.fontSize = '0.75rem';
                thumb.style.fontWeight = 'bold';
                thumb.innerText = '▶ Vídeo';
            } else {
                // Se for uma imagem normal
                thumb.style.backgroundImage = `url('${mediaObj.src}')`;
                thumb.style.backgroundSize = 'cover';
                thumb.style.backgroundPosition = 'center';
            }

            if (index === 0) thumb.classList.add('active');

            thumb.addEventListener('click', () => {
                renderMedia(mediaObj, isItemVideo);
                document.querySelectorAll('.modal-thumbnails div').forEach(t => t.classList.remove('active'));
                thumb.classList.add('active');
            });

            modalThumbnails.appendChild(thumb);
        });
    }
}

        // 4. Cria as tags separadamente baseadas no texto (separado por |)
        modalTagsContainer.innerHTML = ''; // Limpa as tags antigas
        techString.split('|').forEach(tech => {
            const span = document.createElement('span');
            span.textContent = tech.trim();
            modalTagsContainer.appendChild(span);
        });

        // 5. Abre o modal
        modal.classList.add('active');
    });
});

// ================= FUNÇÃO PARA FECHAR E PARAR O VÍDEO =================
const fecharModal = () => {
    modal.classList.remove('active'); // Esconde o modal
    
    // Procura se tem algum vídeo rodando dentro do modal e pausa
    const videoPrincipal = document.querySelector('#modalMainMedia video');
    if (videoPrincipal) {
        videoPrincipal.pause();
        videoPrincipal.currentTime = 0; // Zera o vídeo para quando abrir de novo
    }
};

// Lógica para fechar o modal no botão "X"
closeModalBtn.addEventListener('click', fecharModal);

// Lógica para fechar o modal clicando fora da caixa
modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        fecharModal();
    }
});

// ================= REVEAL AO SCROLL (FADE IN CAINDO) =================
const revealElements = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        // Quando o elemento entra na tela
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
        } 
        // Quando o elemento sai da tela (anima novamente ao voltar)
        else {
            entry.target.classList.remove('active');
        }
    });
}, { 
    threshold: 0.1, // Dispara quando 10% do elemento estiver visível
    rootMargin: "0px 0px -50px 0px" // Dá um pequeno atraso para a animação começar
});

// Observa todos os elementos com a classe .reveal
revealElements.forEach(el => {
    revealObserver.observe(el);
});

// ================= EFEITO SPOTLIGHT (GLOW SEGUINDO O MOUSE) =================
const cards = document.querySelectorAll('.edu-item, .exp-card, .project-card');

cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left; // Posição X dentro do card
        const y = e.clientY - rect.top;  // Posição Y dentro do card
        
        // Passa as posições para as variáveis do CSS
        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
    });
});

// ================= LÓGICA DO BOTÃO DE E-MAIL =================
const emailBtn = document.querySelector('.social-icon.email');
const toast = document.getElementById('toast-copiado');

if (emailBtn && toast) {
    emailBtn.addEventListener('click', () => {
        // Copia o e-mail para a área de transferência
        navigator.clipboard.writeText('dandesignerr.fx@gmail.com').then(() => {
            // Mostra o aviso
            toast.classList.add('show');
            
            // Tira o aviso depois de 3 segundos
            setTimeout(() => {
                toast.classList.remove('show');
            }, 3000);
        });
    });
}
// ================= SISTEMA DE TRADUÇÃO =================
const langToggleDesktop = document.getElementById('lang-toggle');
const langToggleMobile = document.getElementById('lang-toggle-mobile');
const elementsToTranslate = document.querySelectorAll('.translate');

// Pega tanto as bandeiras do PC quanto as do Mobile
const labelsPt = document.querySelectorAll('.lang-pt, .lang-pt-mobile');
const labelsEn = document.querySelectorAll('.lang-en, .lang-en-mobile');

const currentLang = localStorage.getItem('siteLanguage') || 'pt';

const setLanguage = (lang) => {
    // Traduz os textos
    elementsToTranslate.forEach(el => {
        if (el.dataset[lang]) {
            el.innerHTML = el.dataset[lang];
        }
    });

    // Ajusta o visual de ambos os botões (PC e Mobile)
    if (lang === 'en') {
        if(langToggleDesktop) langToggleDesktop.checked = true;
        if(langToggleMobile) langToggleMobile.checked = true;
        labelsEn.forEach(l => l.classList.add('active'));
        labelsPt.forEach(l => l.classList.remove('active'));
    } else {
        if(langToggleDesktop) langToggleDesktop.checked = false;
        if(langToggleMobile) langToggleMobile.checked = false;
        labelsPt.forEach(l => l.classList.add('active'));
        labelsEn.forEach(l => l.classList.remove('active'));
    }
    
    localStorage.setItem('siteLanguage', lang);
};

setLanguage(currentLang);

// Ouve o clique no botão do Desktop
if (langToggleDesktop) {
    langToggleDesktop.addEventListener('change', (e) => {
        setLanguage(e.target.checked ? 'en' : 'pt');
    });
}

// Ouve o clique no botão do Mobile
if (langToggleMobile) {
    langToggleMobile.addEventListener('change', (e) => {
        setLanguage(e.target.checked ? 'en' : 'pt');
    });
}