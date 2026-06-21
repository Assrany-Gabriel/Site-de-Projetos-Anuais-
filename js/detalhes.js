// ===== SOM NO HOVER + CLICK dos .Clicks =====
function attachSounds() {
    document.querySelectorAll('.Clicks').forEach(el => {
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

// ===== BOTÃO TEMA (b2) =====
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

// ===== LER ID DA QUERY STRING =====
window.addEventListener('load', function () {
    const params = new URLSearchParams(window.location.search);
    const id = parseInt(params.get('id'));
    const item = itens.find(i => i.id === id);

    if (!item) {
        document.getElementById('tituloItem').textContent = 'Item não encontrado';
        return;
    }

    document.getElementById('tituloItem').textContent = item.nome;

    // ===== SEÇÃO 1 - INFORMAÇÕES GERAIS =====
    const infoGeral = document.getElementById('infoGeral');
    infoGeral.innerHTML = `
        <img src="${item.imagem}" alt="${item.nome}" onerror="this.style.display='none'">
        <div class="detalhe-info">
            <h3>${item.nome}</h3>
            <p><strong>📝 Descrição:</strong> ${item.descricao}</p>
            <p><strong>🗂️ Categoria:</strong> ${item.categoria}</p>
            <p><strong>📅 Ano:</strong> ${item.ano}</p>
            <p><strong>⭐ Raridade:</strong> <span class="tag">${item.raridade}</span></p>
            <p><strong>🆔 ID:</strong> ${item.id}</p>
        </div>
    `;

    // ===== SEÇÃO 2 - FOTOS VINCULADAS =====
    const galeria = document.getElementById('galeriaFotos');
    if (item.fotos && item.fotos.length > 0) {
        item.fotos.forEach(foto => {
            const div = document.createElement('div');
            div.className = 'galeria-foto';
            div.innerHTML = `
                <img src="${foto.src}" alt="${foto.titulo}" onerror="this.style.display='none'">
                <p>${foto.titulo}</p>
            `;
            galeria.appendChild(div);
        });
    } else {
        galeria.innerHTML = '<p>Nenhuma foto vinculada.</p>';
    }

    attachSounds();
});
