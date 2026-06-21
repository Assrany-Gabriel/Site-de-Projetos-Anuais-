// ===== FUNÇÃO GLOBAL DE SOM (hover + click) =====
function attachSounds() {
    document.querySelectorAll('.Clicks').forEach(el => {
        // evita duplicar listeners
        if (el.dataset.soundAttached) return;
        el.dataset.soundAttached = 'true';

        el.addEventListener('mouseover', function () {
            const audio = new Audio('audio/chord7.mp3');
            audio.volume = 0.4;
            audio.play().catch(() => {});
        });

        el.addEventListener('click', function () {
            const audio = new Audio('audio/chord7.mp3');
            audio.volume = 0.6;
            audio.play().catch(() => {});
        });
    });
}

document.addEventListener('DOMContentLoaded', attachSounds);

// ===== BOTÃO DE ÁUDIO DE FUNDO =====
let audioTocando = false;
function toggleAudio() {
    const somFundo = document.getElementById('somFundo');
    const btn = document.getElementById('btnAudio');
    if (!somFundo) return;
    if (audioTocando) {
        somFundo.pause();
        if (btn) btn.textContent = '▶ Música';
        audioTocando = false;
    } else {
        somFundo.play();
        if (btn) btn.textContent = '⏸ Pausar';
        audioTocando = true;
    }
}

// ===== BOTÃO DARK THEME (b6) — som + troca wallpaper =====
const b6 = document.querySelector('.b6');
const som = document.getElementById('som');
let escuro = false;

if (b6) {
    b6.addEventListener('click', () => {
        if (som) { som.currentTime = 0; som.play().catch(() => {}); }
        if (escuro) {
            document.documentElement.style.backgroundImage = 'url("img/walpp.webp")';
            if (document.querySelector('header')) document.querySelector('header').style.backgroundColor = 'rgba(26, 121, 105, 0.596)';
            escuro = false;
        } else {
            document.documentElement.style.backgroundImage = 'url("img/Darktheme.webp")';
            if (document.querySelector('header')) document.querySelector('header').style.backgroundColor = 'rgba(26, 64, 121, 0.596)';
            escuro = true;
        }
    });
}

// ===== BOTÃO TEMA (b2 - acessibilidade) =====
const b2 = document.querySelector('.b2');
let temaEscuro = true;
if (b2) {
    b2.addEventListener('click', () => {
        if (temaEscuro) {
            document.documentElement.style.backgroundImage = 'url("img/Lighttheme.webp")';
            b2.classList.add('tema-escuro');
            temaEscuro = false;
        } else {
            document.documentElement.style.backgroundImage = 'url("img/Darktheme.webp")';
            b2.classList.remove('tema-escuro');
            temaEscuro = true;
        }
    });
}

// ===== CRUD - LISTA DE TAREFAS =====
function adicionarTarefa() {
    const input = document.getElementById('inputTarefa');
    if (!input) return;
    const texto = input.value.trim();
    if (texto === '') return;

    const li = document.createElement('li');
    li.innerHTML = `
        <span>${texto}</span>
        <div>
            <button class="Clicks" onclick="editarTarefa(this)">Editar</button>
            <button class="Clicks" onclick="removerTarefa(this)">Excluir</button>
        </div>
    `;
    document.getElementById('lista').appendChild(li);
    input.value = '';
    attachSounds(); // aplicar sons nos novos botões

    let tarefas = JSON.parse(localStorage.getItem('tarefas')) || [];
    tarefas.push(texto);
    localStorage.setItem('tarefas', JSON.stringify(tarefas));
}

function removerTarefa(botao) {
    botao.closest('li').remove();
    let tarefas = Array.from(document.querySelectorAll('#lista li span')).map(s => s.textContent);
    localStorage.setItem('tarefas', JSON.stringify(tarefas));
}

function editarTarefa(botao) {
    const li = botao.closest('li');
    const span = li.querySelector('span');
    const novoTexto = prompt('Editar tarefa:', span.textContent);
    if (novoTexto !== null && novoTexto.trim() !== '') {
        span.textContent = novoTexto.trim();
        let tarefas = Array.from(document.querySelectorAll('#lista li span')).map(s => s.textContent);
        localStorage.setItem('tarefas', JSON.stringify(tarefas));
    }
}

// ===== MAPEAMENTO: card id → página de destino =====
const destinosCards = {
    1: 'crud.html',          // Vista Acessibilidade → CRUD
    2: 'relogio.html',       // Vista Calendário → Relógio Brasília
    3: 'crud.html',          // Vista Console → CRUD (funcionalidade extra)
    4: 'detalhes.html?id=4', // Vista Firewall → detalhes
    5: 'https://web.whatsapp.com', // Vista Messenger → WhatsApp Web
    6: 'mapa/mapa.html',     // Vista Centro de Rede → Mapa
    7: 'detalhes.html?id=7', // Vista Meu Computador → detalhes
    8: 'pesquisa.html'       // Vista Pesquisa → Página de pesquisa
};

window.addEventListener('load', function () {
    // Carregar tarefas salvas
    const lista = document.getElementById('lista');
    if (lista) {
        let tarefas = JSON.parse(localStorage.getItem('tarefas')) || [];
        tarefas.forEach(texto => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span>${texto}</span>
                <div>
                    <button class="Clicks" onclick="editarTarefa(this)">Editar</button>
                    <button class="Clicks" onclick="removerTarefa(this)">Excluir</button>
                </div>
            `;
            lista.appendChild(li);
        });
    }

    // Gerar cards do JSON com destinos específicos
    const container = document.getElementById('containerCards');
    if (container && typeof itens !== 'undefined') {
        itens.forEach(item => {
            const destino = destinosCards[item.id] || `detalhes.html?id=${item.id}`;
            const isExternal = destino.startsWith('http');

            const card = document.createElement('div');
            card.className = 'card-item Clicks';
            card.setAttribute('role', 'button');
            card.setAttribute('tabindex', '0');

            // Badge de categoria extra
            const badgeMap = {
                1: '⚙️ CRUD',
                2: '🕐 Relógio',
                3: '⚙️ CRUD',
                5: '💬 Messenger',
                6: '🗺️ Mapa',
                8: '🔍 Pesquisa'
            };
            const badge = badgeMap[item.id] ? `<span class="card-badge">${badgeMap[item.id]}</span>` : '';

            card.innerHTML = `
                <img src="${item.imagem}" alt="${item.nome}" onerror="this.style.display='none'">
                <h3>${item.nome}</h3>
                <p>${item.descricao}</p>
                <p><strong>${item.categoria}</strong></p>
                ${badge}
            `;

            card.addEventListener('click', () => {
                new Audio('audio/chord7.mp3').play().catch(() => {});
                if (isExternal) {
                    window.open(destino, '_blank');
                } else {
                    window.location.href = destino;
                }
            });

            card.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' || e.key === ' ') card.click();
            });

            container.appendChild(card);
        });
    }

    // Aplicar sons em tudo
    attachSounds();
});
