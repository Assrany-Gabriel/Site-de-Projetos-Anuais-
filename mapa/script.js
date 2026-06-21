// Configuração Segura dos Mapas (Basemaps)
const camadasMapa = {
    padrao: L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OSM' }),
    escuro: L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', { maxZoom: 20, attribution: '&copy; CARTO' }),
    satelite: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { attribution: '&copy; Esri' })
};

// Inicialização Global Controlada
let map;
let listaDePins = JSON.parse(localStorage.getItem('ciclovia_pins')) || [];
let camadaMarcadores;
let modoAtual = 'pin-alerta'; 
let pontosNovaRota = [];
let linhaNovaRota = null;

const estilosMarcadores = {
    'pin-alerta': { titulo: "⚠️ Registrar Alerta" },
    'pin-bomba': { titulo: "⛽ Instalação de Bomba" }
};

// Inicializa tudo somente quando o DOM estiver pronto
document.addEventListener("DOMContentLoaded", () => {
    
    // 1. Criação do Objeto do Mapa
    map = L.map('map', {
        center: [-19.9320, -43.9380], // Belo Horizonte
        zoom: 13,
        layers: [camadasMapa.padrao]
    });

    camadaMarcadores = L.layerGroup().addTo(map);

    // Renderiza Pins Salvos no Início
    renderizarTodosOsPins();

    // 2. Evento de Clique Geral no Mapa
    map.on('click', (e) => {
        const { lat, lng } = e.latlng;

        // Se estiver no modo traçar rota
        if (modoAtual === 'rota') {
            pontosNovaRota.push([lat, lng]);
            if (!linhaNovaRota) {
                linhaNovaRota = L.polyline(pontosNovaRota, { color: '#00e575', weight: 5, opacity: 0.85 }).addTo(map);
            } else {
                linhaNovaRota.setLatLngs(pontosNovaRota);
            }
            return;
        }

        // Se estiver no modo de inserção de Pins
        const tituloModo = estilosMarcadores[modoAtual]?.titulo || "Registrar Ponto";
        const popupForm = `
            <div style="min-width: 140px;">
                <h4 style="margin:0; font-size:13px;">${tituloModo}</h4>
                <select id="sel-gravidade" class="popup-select">
                    <option value="normal">Normal (Verde)</option>
                    <option value="medio">Médio (Amarelo)</option>
                    <option value="grave">Grave (Vermelho)</option>
                </select>
                <button id="btn-salvar" class="btn-aero" style="width:100%; padding:4px; font-size:11px; margin-top:5px;">Salvar Ponto</button>
            </div>
        `;

        L.popup().setLatLng([lat, lng]).setContent(popupForm).openOn(map);

        // Listener dinâmico para o botão de salvar de dentro do popup
        setTimeout(() => {
            const btnSalvar = document.getElementById('btn-salvar');
            if (btnSalvar) {
                btnSalvar.addEventListener('click', () => {
                    const gravidade = document.getElementById('sel-gravidade').value;
                    listaDePins.push({ lat, lng, tipo: modoAtual, gravidade: gravidade });
                    localStorage.setItem('ciclovia_pins', JSON.stringify(listaDePins));
                    renderizarTodosOsPins();
                    map.closePopup();
                });
            }
        }, 100);
    });

    // 3. Gerenciamento dos Botões Estilo de Mapa (Basemaps)
    document.querySelectorAll('.btn-layer').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.btn-layer').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            Object.values(camadasMapa).forEach(layer => map.removeLayer(layer));
            camadasMapa[btn.getAttribute('data-map')].addTo(map);
        });
    });

    // 4. Alternar entre Ferramentas Laterais
    const btnClearRoute = document.getElementById('btn-clear-route');
    document.querySelectorAll('.btn-tool').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.btn-tool').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            modoAtual = btn.getAttribute('data-mode');
            document.getElementById('current-mode').textContent = `Modo: ${btn.textContent.trim()}`;

            if (modoAtual === 'rota') {
                btnClearRoute.style.display = 'block';
            } else {
                pontosNovaRota = [];
                linhaNovaRota = null;
                btnClearRoute.style.display = 'none';
            }
        });
    });

    if (btnClearRoute) {
        btnClearRoute.addEventListener('click', () => {
            if (linhaNovaRota) map.removeLayer(linhaNovaRota);
            pontosNovaRota = [];
            linhaNovaRota = null;
            btnClearRoute.style.display = 'none';
        });
    }

    // 5. Configuração dos Checkboxes de Filtros
    ['filter-grave', 'filter-medio', 'filter-normal'].forEach(id => {
        document.getElementById(id).addEventListener('change', renderizarTodosOsPins);
    });

    // 6. Botão de Geolocalização Operacional
    const btnGeo = document.getElementById('btn-geo');
    btnGeo.addEventListener('click', () => {
        if (!navigator.geolocation) return alert("Sem suporte à geolocalização.");
        btnGeo.textContent = "Buscando...";

        navigator.geolocation.getCurrentPosition(
            (p) => {
                map.setView([p.coords.latitude, p.coords.longitude], 16);
                L.marker([p.coords.latitude, p.coords.longitude]).addTo(map).bindPopup("🔵 Você está aqui!").openPopup();
                btnGeo.textContent = "📍 Minha Posição";
            },
            () => { alert("Não foi possível obter localização."); btnGeo.textContent = "📍 Minha Posição"; }
        );
    });

    // 7. Barra de Busca Ativa (Nominatim API)
    const inputBusca = document.getElementById('address-input');
    const btnBusca = document.getElementById('btn-search');

    async function realizarPesquisa() {
        const q = inputBusca.value.trim();
        if (!q) return;
        btnBusca.textContent = "⏳";

        try {
            const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=1`);
            const dados = await res.json();
            if (dados && dados.length > 0) {
                map.setView([dados[0].lat, dados[0].lon], 15);
                L.marker([dados[0].lat, dados[0].lon]).addTo(map).bindPopup(`🔍 <b>Resultado:</b><br>${dados[0].display_name}`).openPopup();
            } else { alert("Endereço não localizado."); }
        } catch { alert("Erro ao conectar com o serviço de busca."); }
        finally { btnBusca.textContent = "🔍"; }
    }
    
    btnBusca.addEventListener('click', realizarPesquisa);
    inputBusca.addEventListener('keypress', (e) => { if (e.key === 'Enter') realizarPesquisa(); });

    // Correção final de tamanho em lote
    setTimeout(() => { map.invalidateSize(); }, 400);
});

// Função Auxiliar de Renderização das Camadas de Pins
function renderizarTodosOsPins() {
    if (!camadaMarcadores) return;
    camadaMarcadores.clearLayers();

    const filtros = {
        grave: document.getElementById('filter-grave').checked,
        medio: document.getElementById('filter-medio').checked,
        normal: document.getElementById('filter-normal').checked
    };

    listaDePins.forEach((item, index) => {
        if (!filtros[item.gravidade]) return;

        // Criação estrutural do pin colorido
        const icon = L.divIcon({
            className: 'custom-icon-container',
            html: `<div class="custom-pin pin-${item.gravidade}"></div>`,
            iconSize: [24, 24], iconAnchor: [12, 24], popupAnchor: [0, -24]
        });

        const marker = L.marker([item.lat, item.lng], { icon: icon });
        const labelTipo = item.tipo === 'pin-alerta' ? '⚠️ Alerta' : '⛽ Bomba de Ar';
        
        marker.bindPopup(`
            <div style="text-align: center;">
                <strong>${labelTipo}</strong><br>
                <span style="font-size: 11px">Gravidade: ${item.gravidade.toUpperCase()}</span><br>
                <span style="font-size: 10px; color: #ef4444; display:block; margin-top:5px;">💡 Clique duplo para apagar</span>
            </div>
        `);

        // Evento de exclusão estável com duplo clique
        marker.on('dblclick', () => {
            listaDePins.splice(index, 1);
            localStorage.setItem('ciclovia_pins', JSON.stringify(listaDePins));
            renderizarTodosOsPins();
        });

        camadaMarcadores.addLayer(marker);
    });
}