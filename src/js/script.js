// ── ZERYON CAMERA — main.js ──

const celular      = document.querySelector('.celular');
const viewfinder   = document.getElementById('viewfinder');
const fotoPreview  = document.getElementById('fotoPreview');
const focoBox      = document.getElementById('focoBox');
const gridFoco     = document.getElementById('gridFoco');
const flashOverlay = document.getElementById('flashOverlay');
const zoomHud      = document.getElementById('zoomHud');
const recBadge     = document.getElementById('recBadge');
const countdown    = document.getElementById('countdown');
const liveTime     = document.getElementById('liveTime');
const statusTime   = document.querySelector('.status-time');

const btnCaptura   = document.getElementById('btnCaptura');
const btnGirar     = document.getElementById('btnGirar');
const btnFlash     = document.getElementById('btnFlash');
const btnConfig    = document.getElementById('btnConfig');
const imgConfig    = document.getElementById('imgConfig');
const modosBtns    = document.querySelectorAll('.modo-btn');
const zoomBtns     = document.querySelectorAll('.zoom-btn');
const perfilBtns   = document.querySelectorAll('.perfil-btn');
const opcoesQuestionario = document.querySelectorAll('.opcao');
const perfilSugerido = document.getElementById('perfilSugerido');
const btnAplicarPerfil = document.getElementById('btnAplicarPerfil');

// ── Estado ──
let modoAtual   = 'foto';
let flashAtivo  = true;
let gravando    = false;
let zoomAtual   = 1;
let segundos    = 0;
let timerInterval = null;
let perfilAtual = 'perfil-padrao';
const perfis = {
    'perfil-padrao': 'Padrao',
    'perfil-vibrante': 'Vibrante',
    'perfil-natural': 'Natural',
    'perfil-ceu': 'Ceu Azul',
    'perfil-pb': 'Preto e Branco'
};

function updateStatusTime() {
    if (!statusTime) return;

    const agora = new Date();
    const h = String(agora.getHours()).padStart(2, '0');
    const m = String(agora.getMinutes()).padStart(2, '0');
    statusTime.textContent = `${h}:${m}`;
}

// ── Timer ao vivo ──
function startTimer() {
    segundos = 0;
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        segundos++;
        const m = String(Math.floor(segundos / 60)).padStart(2, '0');
        const s = String(segundos % 60).padStart(2, '0');
        liveTime.textContent = `${m}:${s}`;
    }, 1000);
}

updateStatusTime();
setInterval(updateStatusTime, 30000);
startTimer();

function aplicarPerfil(profile) {
    perfilAtual = profile;
    Object.keys(perfis).forEach(nome => celular.classList.remove(nome));
    celular.classList.add(profile);

    perfilBtns.forEach(btn => {
        btn.classList.toggle('ativo', btn.dataset.profile === profile);
    });

    if (perfilSugerido) {
        perfilSugerido.textContent = perfis[profile];
    }
}

perfilBtns.forEach(btn => {
    btn.addEventListener('click', () => aplicarPerfil(btn.dataset.profile));
});

opcoesQuestionario.forEach(opcao => {
    opcao.addEventListener('click', () => {
        const grupo = opcao.closest('.opcoes-questionario');
        grupo.querySelectorAll('.opcao').forEach(item => item.classList.remove('ativa'));
        opcao.classList.add('ativa');
        aplicarPerfil(opcao.dataset.profile);
    });
});

if (btnAplicarPerfil) {
    btnAplicarPerfil.addEventListener('click', () => {
        aplicarPerfil(perfilAtual);
        celular.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
}

// ── Clique no viewfinder → foco ──
viewfinder.addEventListener('click', (e) => {
    const rect = viewfinder.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    focoBox.style.left = `${x}px`;
    focoBox.style.top  = `${y}px`;
    focoBox.classList.remove('ativo', 'focado');

    // força reflow p/ reiniciar animação
    void focoBox.offsetWidth;
    focoBox.classList.add('ativo');

    // Simula foco confirmado
    setTimeout(() => focoBox.classList.add('focado'), 500);

    // Mostra grid brevemente
    gridFoco.classList.add('visivel');
    setTimeout(() => gridFoco.classList.remove('visivel'), 1800);

    // Esconde após um tempo
    setTimeout(() => focoBox.classList.remove('ativo', 'focado'), 3000);
});

// ── Botão de captura ──
btnCaptura.addEventListener('click', () => {
    if (modoAtual === 'video') {
        toggleGravacao();
        return;
    }
    dispararFoto();
});

function dispararFoto() {
    // Flash visual
    if (flashAtivo) {
        flashOverlay.classList.remove('disparar');
        void flashOverlay.offsetWidth;
        flashOverlay.classList.add('disparar');
    }

    // Efeito de "captura" na imagem
    fotoPreview.style.transform = 'scale(0.97)';
    setTimeout(() => fotoPreview.style.transform = 'scale(1)', 150);

    // Animação de zoom no botão de miniatura via CSS
    document.querySelector('.miniatura-img').style.transition = 'transform 0.15s ease';
    document.querySelector('.miniatura-img').style.transform = 'scale(0.85)';
    setTimeout(() => {
        document.querySelector('.miniatura-img').style.transform = 'scale(1)';
    }, 200);
}

function toggleGravacao() {
    gravando = !gravando;
    recBadge.classList.toggle('visivel', gravando);

    if (gravando) {
        celular.classList.add('modo-video-gravando');
    } else {
        celular.classList.remove('modo-video-gravando');
    }
}

// ── Modos de câmera ──
modosBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        modosBtns.forEach(b => b.classList.remove('ativo'));
        btn.classList.add('ativo');

        const modo = btn.dataset.modo;
        modoAtual = modo;

        // Remove classes de modo do celular
        celular.classList.remove('modo-noite', 'modo-retrato', 'modo-video');

        if (modo === 'noite') celular.classList.add('modo-noite');
        if (modo === 'retrato') celular.classList.add('modo-retrato');
        if (modo === 'video') celular.classList.add('modo-video');

        // Para gravação ao sair do modo video
        if (modo !== 'video' && gravando) {
            toggleGravacao();
        }

        // Animação de transição do preview
        fotoPreview.style.opacity = '0.6';
        fotoPreview.style.transform = 'scale(1.04)';
        setTimeout(() => {
            fotoPreview.style.opacity = '1';
            fotoPreview.style.transform = 'scale(1)';
        }, 250);
    });
});

// ── Zoom ──
zoomBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        zoomBtns.forEach(b => b.classList.remove('ativo'));
        btn.classList.add('ativo');

        zoomAtual = parseFloat(btn.dataset.zoom);
        zoomHud.textContent = `${zoomAtual}x`;

        // Animação de zoom na imagem
        const scale = zoomAtual < 1 ? 0.9 : zoomAtual > 1 ? 1.0 + (zoomAtual - 1) * 0.08 : 1;
        fotoPreview.style.transition = 'transform 0.4s ease';
        fotoPreview.style.transform = `scale(${scale})`;
        fotoPreview.style.transformOrigin = 'center center';

        // Mostra o zoom HUD brevemente
        zoomHud.style.opacity = '1';
        setTimeout(() => zoomHud.style.opacity = '0.6', 1500);
    });
});

// ── Flash toggle ──
btnFlash.addEventListener('click', () => {
    flashAtivo = !flashAtivo;
    btnFlash.classList.toggle('flash-off', !flashAtivo);

    // Troca ícone
    const imgFlash = document.getElementById('imgFlash');
    imgFlash.src = flashAtivo
        ? './src/assets/flashBranco.png'
        : './src/assets/flashPreto.png';

    // Feedback visual
    btnFlash.style.background = flashAtivo
        ? 'rgba(245,197,24,0.2)'
        : 'rgba(0,0,0,0.4)';
    setTimeout(() => {
        btnFlash.style.background = flashAtivo
            ? 'rgba(245,197,24,0.1)'
            : 'rgba(0,0,0,0.4)';
    }, 400);
});

// ── Configurações: rotação do ícone ──
btnConfig.addEventListener('click', () => {
    imgConfig.classList.remove('spin');
    void imgConfig.offsetWidth;
    imgConfig.classList.add('spin');
    setTimeout(() => imgConfig.classList.remove('spin'), 600);
});

// ── Girar câmera ──
btnGirar.addEventListener('click', () => {
    if (btnGirar.classList.contains('girando')) return;

    btnGirar.classList.add('girando');

    // Efeito de flip na imagem
    fotoPreview.style.transition = 'transform 0.25s ease, filter 0.25s ease';
    fotoPreview.style.transform = 'scaleX(-1) scale(1.05)';
    fotoPreview.style.filter = 'brightness(0.4)';

    setTimeout(() => {
        fotoPreview.style.filter = 'brightness(1)';
        fotoPreview.style.transform = 'scaleX(-1)';
    }, 250);

    setTimeout(() => {
        fotoPreview.style.transform = 'scaleX(1)';
        btnGirar.classList.remove('girando');
    }, 600);
});

// ── Paralax sutil no hover do celular ──
document.addEventListener('mousemove', (e) => {
    const rect = celular.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / window.innerWidth;
    const dy = (e.clientY - cy) / window.innerHeight;

    celular.style.transform = `
        perspective(900px)
        rotateY(${dx * 6}deg)
        rotateX(${-dy * 4}deg)
        scale(1.015)
    `;
});

document.addEventListener('mouseleave', () => {
    celular.style.transform = 'perspective(900px) rotateY(0) rotateX(0) scale(1)';
});

celular.style.transition = 'transform 0.1s ease-out';
