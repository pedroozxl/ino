// ===========================
// FUNDO ROTATIVO
// ===========================

const fundos = [
    "fundos/fundo1.jpg",
    "fundos/fundo2.jpg",
    "fundos/fundo3.jpg",
    "fundos/fundo4.jpg",
    "fundos/fundo5.jpg",
    "fundos/fundo6.jpg",
    "fundos/fundo7.jpg",
    "fundos/fundo8.jpg",
    "fundos/fundo9.jpg",
    "fundos/fundo10.jpg",
];

const fundo = document.getElementById("fundo");
let indiceFundo = 0;

if (fundo) {
    fundo.style.backgroundImage = `url('${fundos[indiceFundo]}')`;

    setInterval(() => {
        fundo.style.opacity = 0;

        setTimeout(() => {
            indiceFundo = (indiceFundo + 1) % fundos.length;
            fundo.style.backgroundImage = `url('${fundos[indiceFundo]}')`;
            fundo.style.opacity = 1;
        }, 800);
    }, 7000);
}


// ===========================
// LOGO ROTATIVA (Irani / Porti)
// ===========================
// Coloque os arquivos de logo dentro da pasta "logo/".
// Se o nome do arquivo do logo Porti for diferente, ajuste abaixo.

const logos = [
    "logo/LogoIrani.png",
    "logo/porti.png"
];

const logoRotativo = document.getElementById("logoRotativo");
let indiceLogo = 0;

if (logoRotativo) {
    setInterval(() => {
        logoRotativo.style.opacity = 0;

        setTimeout(() => {
            indiceLogo = (indiceLogo + 1) % logos.length;
            logoRotativo.src = logos[indiceLogo];
            logoRotativo.style.opacity = 1;
        }, 500);
    }, 6000);
}


// ===========================
// SAUDAÇÃO (FIXA)
// ===========================

const dias = [
    "domingo", "segunda-feira", "terça-feira", "quarta-feira",
    "quinta-feira", "sexta-feira", "sábado"
];

const hoje = new Date();
const diaSemana = dias[hoje.getDay()];
const hora = hoje.getHours();

let saudacao;
if (hora < 12) {
    saudacao = "☀️ Bom dia";
} else if (hora < 18) {
    saudacao = "🌤 Boa tarde";
} else {
    saudacao = "🌙 Boa noite";
}

const elFraseDia = document.getElementById("fraseDia");

function exibirSaudacao() {
    if (!elFraseDia) return;
    elFraseDia.innerHTML = `${saudacao}! Hoje é <strong>${diaSemana}</strong>. Tenha um excelente trabalho!`;
}

exibirSaudacao();


// ===========================
// CLIMA — detecta a localização do computador/navegador
// ===========================
// Usa a geolocalização do navegador (com permissão do usuário) para
// buscar o clima do local onde a pessoa está de fato. Se a permissão
// for negada, não existir suporte, ou a busca falhar, cai no clima
// padrão de Cascavel (sede).

const apiKey = "7d7bfc2b8d8d7389361cbefbc7c46c20";
const CIDADE_PADRAO = "Cascavel,BR";

function iconeClima(descricao) {
    const desc = (descricao || "").toLowerCase();

    if (desc.includes("tempestade")) return "⛈️";
    if (desc.includes("chuvisco")) return "🌦️";
    if (desc.includes("chuva")) return "🌧️";
    if (desc.includes("neve")) return "❄️";
    if (desc.includes("neblina") || desc.includes("névoa") || desc.includes("bruma")) return "🌫️";
    if (desc.includes("nublado") || desc.includes("nuvens")) return "☁️";
    if (desc.includes("limpo")) return "☀️";

    return "🌤️";
}

function renderizarClima(dados) {
    const temperatura = Math.round(dados.main.temp);
    const descricao = dados.weather[0].description;
    const cidade = dados.name || "Local atual";

    const elClima = document.getElementById("clima");
    if (!elClima) return;

    elClima.innerHTML = `
        <span class="clima-icone">${iconeClima(descricao)}</span>
        <span class="clima-cidade">${cidade}</span>
        <span class="clima-divisor"></span>
        <span class="clima-temp">${temperatura}°C</span>
        <span class="clima-divisor"></span>
        <span class="clima-desc">${descricao}</span>
        <span class="clima-live" title="Atualizado agora"></span>
    `;
}

async function buscarClimaPorCoordenadas(lat, lon) {
    const resposta = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=pt_br`
    );
    if (!resposta.ok) throw new Error("Falha ao buscar clima por coordenadas");
    return resposta.json();
}

async function buscarClimaPorCidade(cidade) {
    const resposta = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(cidade)}&appid=${apiKey}&units=metric&lang=pt_br`
    );
    if (!resposta.ok) throw new Error("Falha ao buscar clima por cidade");
    return resposta.json();
}

function obterLocalizacaoNavegador() {
    return new Promise((resolve) => {
        if (!navigator.geolocation) {
            resolve(null);
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (posicao) => resolve({
                lat: posicao.coords.latitude,
                lon: posicao.coords.longitude
            }),
            () => resolve(null), // usuário negou permissão ou deu erro
            { timeout: 8000, maximumAge: 600000 }
        );
    });
}

async function carregarClima() {
    const elClima = document.getElementById("clima");
    if (elClima && !elClima.innerHTML) {
        elClima.innerHTML = "Carregando clima...";
    }

    try {
        const localizacao = await obterLocalizacaoNavegador();

        const dados = localizacao
            ? await buscarClimaPorCoordenadas(localizacao.lat, localizacao.lon)
            : await buscarClimaPorCidade(CIDADE_PADRAO);

        renderizarClima(dados);
    } catch (erro) {
        // se falhar (rede, permissão, etc.) tenta ao menos a cidade padrão
        try {
            const dadosPadrao = await buscarClimaPorCidade(CIDADE_PADRAO);
            renderizarClima(dadosPadrao);
        } catch (erro2) {
            const elClima2 = document.getElementById("clima");
            if (elClima2) elClima2.innerHTML = "Clima indisponível";
        }
    }
}

carregarClima();
setInterval(carregarClima, 600000); // atualiza a cada 10 minutos


// ===================================================
// AVISOS — qualquer pessoa pode adicionar, e aparecem
// para todos que acessarem o portal.
// ===================================================
//
// IMPORTANTE — leia antes de usar:
// Como este é um site estático (sem servidor/banco de dados próprio),
// para um aviso digitado por uma pessoa aparecer para TODAS as outras
// pessoas (em qualquer computador), os dados precisam ficar guardados
// em algum lugar compartilhado na internet, não só no navegador de
// quem digitou.
//
// Este código já está pronto para usar o serviço gratuito jsonblob.com
// (não exige cadastro) como esse "lugar compartilhado". Falta só um
// passo único de configuração:
//
//   1) Abra https://jsonblob.com/api/jsonBlob em uma ferramenta como
//      Postman, ou rode no console do navegador (F12):
//
//          fetch("https://jsonblob.com/api/jsonBlob", {
//              method: "POST",
//              headers: { "Content-Type": "application/json" },
//              body: "[]"
//          }).then(r => console.log(r.headers.get("Location")));
//
//   2) Isso vai imprimir uma URL parecida com:
//          https://jsonblob.com/api/jsonBlob/1234567890abcdef
//      Copie só a parte final (o ID, ex: "1234567890abcdef").
//
//   3) Cole esse ID na constante AVISOS_BLOB_ID logo abaixo.
//
// Enquanto o ID não for configurado, o sistema funciona apenas de
// forma local (localStorage) — ou seja, os avisos aparecem só no
// mesmo navegador/computador de quem cadastrou. Assim que o ID for
// preenchido, os avisos passam a ser realmente compartilhados entre
// todos os computadores.

const AVISOS_BLOB_ID = "019f66a7-749b-7a9e-96e4-7a3cef2b0260";
const AVISOS_URL = AVISOS_BLOB_ID ? `https://jsonblob.com/api/jsonBlob/${AVISOS_BLOB_ID}` : null;
const AVISOS_CHAVE_LOCAL = "avisosPortalIrani";

async function buscarAvisos() {
    if (AVISOS_URL) {
        try {
            const resposta = await fetch(AVISOS_URL, { cache: "no-store" });
            if (resposta.ok) {
                const dados = await resposta.json();
                return Array.isArray(dados) ? dados : [];
            }
        } catch (erro) {
            // sem conexão com o jsonblob — cai no armazenamento local
        }
    }

    try {
        const local = JSON.parse(localStorage.getItem(AVISOS_CHAVE_LOCAL));
        return Array.isArray(local) ? local : [];
    } catch (erro) {
        return [];
    }
}

async function salvarAvisos(lista) {
    if (AVISOS_URL) {
        try {
            const resposta = await fetch(AVISOS_URL, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(lista)
            });
            if (resposta.ok) return true;
        } catch (erro) {
            // se falhar, ainda guarda localmente como reserva
        }
    }

    localStorage.setItem(AVISOS_CHAVE_LOCAL, JSON.stringify(lista));
    return !AVISOS_URL; // true só quando estamos mesmo operando em modo local
}

let listaAvisosAtual = [];
let indiceAvisoExtra = 0;
let intervaloAvisoExtra = null;

const elAvisoExtra = document.getElementById("avisoExtra");

function atualizarFaixaAvisos(lista) {
    if (!elAvisoExtra) return;

    if (intervaloAvisoExtra) {
        clearInterval(intervaloAvisoExtra);
        intervaloAvisoExtra = null;
    }

    if (!lista || lista.length === 0) {
        elAvisoExtra.style.display = "none";
        elAvisoExtra.innerHTML = "";
        return;
    }

    elAvisoExtra.style.display = "inline-flex";
    indiceAvisoExtra = 0;

    function mostrarProximo() {
        elAvisoExtra.style.opacity = 0;
        setTimeout(() => {
            const aviso = lista[indiceAvisoExtra % lista.length];
            elAvisoExtra.innerHTML = `<span class="icone-sino">🔔</span> ${aviso.texto}`;
            elAvisoExtra.style.opacity = 1;
            indiceAvisoExtra++;
        }, 300);
    }

    mostrarProximo();

    if (lista.length > 1) {
        intervaloAvisoExtra = setInterval(mostrarProximo, 6000);
    }
}

function renderizarListaAvisos(lista) {
    const ul = document.getElementById("listaAvisosAtuais");
    if (!ul) return;

    ul.innerHTML = "";

    if (!lista || lista.length === 0) {
        ul.innerHTML = '<li class="lista-avisos-vazia">Nenhum aviso publicado no momento.</li>';
        return;
    }

    lista
        .slice()
        .sort((a, b) => (b.data || "").localeCompare(a.data || ""))
        .forEach((aviso) => {
            const li = document.createElement("li");

            const span = document.createElement("span");
            span.textContent = aviso.texto;

            const botaoRemover = document.createElement("button");
            botaoRemover.type = "button";
            botaoRemover.className = "remover-aviso";
            botaoRemover.textContent = "✕";
            botaoRemover.title = "Remover aviso";
            botaoRemover.addEventListener("click", async () => {
                listaAvisosAtual = listaAvisosAtual.filter((a) => a.id !== aviso.id);
                await salvarAvisos(listaAvisosAtual);
                renderizarListaAvisos(listaAvisosAtual);
                atualizarFaixaAvisos(listaAvisosAtual);
            });

            li.appendChild(span);
            li.appendChild(botaoRemover);
            ul.appendChild(li);
        });
}

function mostrarStatusAvisos(texto, tipo) {
    const el = document.getElementById("statusAvisos");
    if (!el) return;
    el.textContent = texto;
    el.className = "msg-consulta " + tipo;
    el.style.display = "block";
    setTimeout(() => {
        el.style.display = "none";
    }, 3500);
}

const botaoAvisos = document.getElementById("botaoAvisos");
const painelAvisos = document.getElementById("painelAvisos");
const fecharPainelAvisos = document.getElementById("fecharPainelAvisos");
const formNovoAviso = document.getElementById("formNovoAviso");
const textoNovoAviso = document.getElementById("textoNovoAviso");

if (botaoAvisos && painelAvisos) {
    botaoAvisos.addEventListener("click", async () => {
        painelAvisos.classList.add("aberto");
        listaAvisosAtual = await buscarAvisos();
        renderizarListaAvisos(listaAvisosAtual);
    });
}

if (fecharPainelAvisos && painelAvisos) {
    fecharPainelAvisos.addEventListener("click", () => {
        painelAvisos.classList.remove("aberto");
    });
}

if (formNovoAviso && textoNovoAviso) {
    formNovoAviso.addEventListener("submit", async (e) => {
        e.preventDefault();

        const texto = textoNovoAviso.value.trim();
        if (texto.length === 0) return;

        const botaoPublicar = formNovoAviso.querySelector("button[type='submit']");
        if (botaoPublicar) botaoPublicar.disabled = true;

        const novoAviso = {
            id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
            texto,
            data: new Date().toISOString()
        };

        listaAvisosAtual = [...listaAvisosAtual, novoAviso];

        const salvouCompartilhado = await salvarAvisos(listaAvisosAtual);

        textoNovoAviso.value = "";
        renderizarListaAvisos(listaAvisosAtual);
        atualizarFaixaAvisos(listaAvisosAtual);

        if (AVISOS_URL) {
            mostrarStatusAvisos("Aviso publicado para todos com sucesso!", "sucesso");
        } else {
            mostrarStatusAvisos(
                "Aviso salvo neste computador. Configure o AVISOS_BLOB_ID no arquivo JS para que apareça em todos os computadores.",
                "info"
            );
        }

        if (botaoPublicar) botaoPublicar.disabled = false;
    });
}

// carrega os avisos assim que a página abre, para já exibir na faixa
(async function inicializarAvisos() {
    listaAvisosAtual = await buscarAvisos();
    atualizarFaixaAvisos(listaAvisosAtual);
})();

// verifica periodicamente se alguém publicou um aviso novo
setInterval(async () => {
    const lista = await buscarAvisos();
    const mudou = JSON.stringify(lista) !== JSON.stringify(listaAvisosAtual);
    listaAvisosAtual = lista;

    if (mudou) {
        atualizarFaixaAvisos(lista);
        if (painelAvisos && painelAvisos.classList.contains("aberto")) {
            renderizarListaAvisos(lista);
        }
    }
}, 30000);


// ===========================
// INTERATIVIDADE DOS CARDS (APP)
// ===========================

document.querySelectorAll('.app').forEach((el, i) => {
    el.style.setProperty('--i', i); // efeito cascata na entrada

    const abrir = document.createElement('span');
    abrir.className = 'abrir';
    abrir.textContent = '↗';
    el.appendChild(abrir);

    // efeito 3D acompanhando o mouse
    el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centroX = rect.width / 2;
        const centroY = rect.height / 2;
        const rotX = ((y - centroY) / centroY) * -8;
        const rotY = ((x - centroX) / centroX) * 8;

        el.style.transform = `translateY(-10px) scale(1.06) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    });

    el.addEventListener('mouseleave', () => {
        el.style.transform = '';
    });

    // efeito de ondulação (ripple) ao clicar
    el.addEventListener('click', (e) => {
        const rect = el.getBoundingClientRect();
        const tamanho = Math.max(rect.width, rect.height);

        const ripple = document.createElement('span');
        ripple.className = 'ripple';
        ripple.style.width = ripple.style.height = tamanho + 'px';
        ripple.style.left = (e.clientX - rect.left - tamanho / 2) + 'px';
        ripple.style.top = (e.clientY - rect.top - tamanho / 2) + 'px';

        el.appendChild(ripple);
        setTimeout(() => ripple.remove(), 650);
    });
});


// ===================================================
// PESQUISA INTELIGENTE (BrasilAPI + CNPJá + ViaCEP)
// ===================================================

// ---- Utilitários ----

function apenasNumeros(valor) {
    return (valor || '').toString().replace(/\D/g, '');
}

function mascararCEP(valor) {
    valor = apenasNumeros(valor).slice(0, 8);
    return valor.replace(/^(\d{5})(\d)/, '$1-$2');
}

function formatarData(dataIso) {
    if (!dataIso) return '';
    const partes = dataIso.split('-');
    return partes.length === 3 ? `${partes[2]}/${partes[1]}/${partes[0]}` : dataIso;
}

function formatarMoeda(valor) {
    if (valor === undefined || valor === null || valor === '') return '';
    const numero = Number(valor);
    if (isNaN(numero)) return valor;
    return numero.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function definirValorCampo(id, valor) {
    const campo = document.getElementById(id);
    if (campo) campo.value = valor || '';
}

function mostrarMensagem(idElemento, texto, tipo = 'info') {
    const el = document.getElementById(idElemento);
    if (!el) return;
    el.textContent = texto;
    el.className = 'msg-consulta ' + tipo;
    el.style.display = 'block';
}

function esconderMensagem(idElemento) {
    const el = document.getElementById(idElemento);
    if (!el) return;
    el.style.display = 'none';
    el.textContent = '';
}

function fecharDropdown() {
    const dropdown = document.getElementById('dropdownEndereco');
    if (!dropdown) return;
    dropdown.classList.remove('aberto');
    dropdown.innerHTML = '';
}


// ---- Seletor do tipo de consulta (abas CEP / CNPJ) ----

const blocoCep = document.getElementById('blocoCep');
const blocoCnpj = document.getElementById('blocoCnpj');
const radiosTipoConsulta = document.querySelectorAll('input[name="tipoConsulta"]');

function aplicarTipoConsulta(tipo) {
    blocoCep.style.display = tipo === 'cep' ? 'flex' : 'none';
    blocoCnpj.style.display = tipo === 'cnpj' ? 'flex' : 'none';

    esconderMensagem('mensagemCep');
    esconderMensagem('mensagemCnpj');
    fecharDropdown();
}

radiosTipoConsulta.forEach(radio => {
    radio.addEventListener('change', (e) => {
        if (e.target.checked) aplicarTipoConsulta(e.target.value);
    });
});

// estado inicial (CEP selecionado por padrão)
aplicarTipoConsulta(
    document.querySelector('input[name="tipoConsulta"]:checked')?.value || 'cep'
);


// ---- Consultas às APIs ----

async function consultarCEP(cep) {
    try {
        const resposta = await fetch(`https://brasilapi.com.br/api/cep/v1/${cep}`);

        if (!resposta.ok) {
            mostrarMensagem('mensagemCep', 'CEP não encontrado. Verifique o número informado.', 'erro');
            return null;
        }

        return await resposta.json();
    } catch (erro) {
        mostrarMensagem('mensagemCep', 'Não foi possível consultar o CEP no momento. Tente novamente mais tarde.', 'erro');
        return null;
    }
}

// ---- CNPJ: BrasilAPI (1ª tentativa) + CNPJá (fallback) ----

// Chave da API comercial da CNPJá (https://api.cnpja.com)
const CNPJA_API_KEY = "d473ed08-5c92-4572-88fb-2419b3f8140b-7c92e9bd-e7e1-4bce-8789-fc2f2ff77ece";

// Consulta silenciosa à BrasilAPI: não exibe mensagens de erro,
// apenas informa se deu certo e, se não, qual foi o status HTTP.
async function consultarCNPJBrasilAPI(cnpj) {
    try {
        const resposta = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${cnpj}`);

        if (!resposta.ok) {
            return { ok: false, status: resposta.status };
        }

        const dados = await resposta.json();
        return { ok: true, dados };
    } catch (erro) {
        return { ok: false, status: null };
    }
}

// Converte o retorno da CNPJá (api.cnpja.com/office/:cnpj) para o
// mesmo formato de campos usado pela BrasilAPI, para que o restante
// do código (preencherCnpj) funcione sem alterações.
function normalizarCnpja(dados) {
    const telefone = (dados.phones && dados.phones[0])
        ? `${dados.phones[0].area}${dados.phones[0].number}`
        : '';

    const email = (dados.emails && dados.emails[0])
        ? dados.emails[0].address
        : '';

    return {
        razao_social: dados.company?.name,
        nome_fantasia: dados.alias,
        descricao_situacao_cadastral: dados.status?.text,
        data_inicio_atividade: dados.founded,
        natureza_juridica: dados.company?.nature?.text,
        capital_social: dados.company?.equity,
        cnae_fiscal_descricao: dados.mainActivity?.text,
        ddd_telefone_1: telefone,
        email: email,
        cep: dados.address?.zip,
        logradouro: dados.address?.street,
        numero: dados.address?.number,
        complemento: dados.address?.details,
        bairro: dados.address?.district,
        municipio: dados.address?.city,
        uf: dados.address?.state
    };
}

// Consulta silenciosa à CNPJá: mesma lógica, sem exibir mensagens.
async function consultarCNPJCnpja(cnpj) {
    try {
        const resposta = await fetch(`https://api.cnpja.com/office/${cnpj}`, {
            headers: {
                Authorization: CNPJA_API_KEY
            }
        });

        if (!resposta.ok) {
            return { ok: false, status: resposta.status };
        }

        const dadosBrutos = await resposta.json();
        return { ok: true, dados: normalizarCnpja(dadosBrutos) };
    } catch (erro) {
        return { ok: false, status: null };
    }
}

// Orquestra a consulta: 1ª tentativa BrasilAPI, se falhar tenta CNPJá.
// Só exibe mensagem de erro se as duas falharem.
async function consultarCNPJ(cnpj) {
    const resultadoBrasilApi = await consultarCNPJBrasilAPI(cnpj);
    if (resultadoBrasilApi.ok) {
        return resultadoBrasilApi.dados;
    }

    const resultadoCnpja = await consultarCNPJCnpja(cnpj);
    if (resultadoCnpja.ok) {
        return resultadoCnpja.dados;
    }

    // Ambas as fontes falharam: escolhe a mensagem mais adequada
    if (resultadoBrasilApi.status === 404 && resultadoCnpja.status === 404) {
        mostrarMensagem('mensagemCnpj', 'CNPJ não encontrado. Verifique o número informado.', 'erro');
    } else if (resultadoCnpja.status === 401 || resultadoCnpja.status === 403) {
        mostrarMensagem('mensagemCnpj', 'Falha de autenticação na consulta de CNPJ. Verifique a chave da API.', 'erro');
    } else if (resultadoCnpja.status === 429) {
        mostrarMensagem('mensagemCnpj', 'O limite de consultas da API foi atingido. Aguarde alguns minutos e tente novamente.', 'erro');
    } else {
        mostrarMensagem('mensagemCnpj', 'Não foi possível consultar o CNPJ no momento. Tente novamente mais tarde.', 'erro');
    }

    return null;
}


async function consultarEndereco(uf, cidade, rua) {
    try {
        const url = `https://viacep.com.br/ws/${encodeURIComponent(uf)}/${encodeURIComponent(cidade)}/${encodeURIComponent(rua)}/json/`;
        const resposta = await fetch(url);

        if (!resposta.ok) {
            mostrarMensagem('mensagemCep', 'Não foi possível consultar o endereço informado.', 'erro');
            return [];
        }

        const dados = await resposta.json();

        if (!Array.isArray(dados) || dados.length === 0) {
            mostrarMensagem('mensagemCep', 'Nenhum endereço encontrado para a pesquisa informada.', 'erro');
            return [];
        }

        return dados;
    } catch (erro) {
        mostrarMensagem('mensagemCep', 'Não foi possível consultar o endereço no momento. Tente novamente mais tarde.', 'erro');
        return [];
    }
}


// ---- Bloco: CEP / Endereço ----

const CAMPOS_CEP = ['cepResultado', 'logradouro', 'numero', 'complemento', 'bairro', 'municipio', 'uf'];

function limparCamposCep() {
    CAMPOS_CEP.forEach(id => definirValorCampo(id, ''));
}

function limparColunaCep() {
    limparCamposCep();
    definirValorCampo('cepInput', '');
    esconderMensagem('mensagemCep');
    fecharDropdown();
}

// Interpreta "UF, Cidade, Rua". Se UF/Cidade não forem informados,
// assume Cascavel-PR (sede da empresa) para viabilizar a consulta ao ViaCEP.
function interpretarEndereco(texto) {
    const partes = texto.split(',').map(p => p.trim()).filter(Boolean);

    if (partes.length >= 3) {
        return { uf: partes[0], cidade: partes[1], rua: partes.slice(2).join(', ') };
    }
    if (partes.length === 2) {
        return { uf: 'PR', cidade: partes[0], rua: partes[1] };
    }
    return { uf: 'PR', cidade: 'Cascavel', rua: partes[0] || texto };
}

function preencherCep(dadosCep) {
    definirValorCampo('cepResultado', mascararCEP(dadosCep.cep));
    definirValorCampo('logradouro', dadosCep.street);
    definirValorCampo('bairro', dadosCep.neighborhood);
    definirValorCampo('municipio', dadosCep.city);
    definirValorCampo('uf', dadosCep.state);
}

function preencherEndereco(item) {
    definirValorCampo('cepResultado', mascararCEP(item.cep));
    definirValorCampo('logradouro', item.logradouro);
    definirValorCampo('complemento', item.complemento);
    definirValorCampo('bairro', item.bairro);
    definirValorCampo('municipio', item.localidade);
    definirValorCampo('uf', item.uf);
}

function mostrarResultadosEndereco(lista) {
    const dropdown = document.getElementById('dropdownEndereco');
    if (!dropdown) return;

    dropdown.innerHTML = '';

    if (!lista || lista.length === 0) {
        dropdown.innerHTML = '<div class="dropdown-vazio">Nenhum endereço encontrado.</div>';
        dropdown.classList.add('aberto');
        return;
    }

    lista.forEach(item => {
        const linha = document.createElement('div');
        linha.className = 'dropdown-item';
        linha.innerHTML =
            `<strong>${item.cep}</strong> — ${item.logradouro || 'Sem logradouro'}` +
            `<br>${item.bairro || ''} — ${item.localidade || ''}/${item.uf || ''}`;

        linha.addEventListener('click', () => {
            limparCamposCep();
            preencherEndereco(item);
            mostrarMensagem('mensagemCep', 'Endereço selecionado com sucesso.', 'sucesso');
            fecharDropdown();
        });

        dropdown.appendChild(linha);
    });

    dropdown.classList.add('aberto');
}

async function executarPesquisaCep() {
    esconderMensagem('mensagemCep');
    fecharDropdown();

    const campoPesquisa = document.getElementById('cepInput');
    const texto = (campoPesquisa.value || '').trim();

    if (texto.length === 0) return;

    const somenteNumeros = apenasNumeros(texto);
    const contemLetras = /[A-Za-zÀ-ÿ]/.test(texto);

    const botao = document.getElementById('cepBtn');
    const textoOriginal = botao.textContent;
    botao.disabled = true;
    botao.textContent = 'Pesquisando...';

    try {
        if (!contemLetras && somenteNumeros.length === 8) {
            const dados = await consultarCEP(somenteNumeros);

            if (dados) {
                limparCamposCep();
                preencherCep(dados);
                mostrarMensagem('mensagemCep', 'Endereço encontrado com sucesso (pesquisa por CEP).', 'sucesso');
            }
        } else if (contemLetras) {
            const partes = interpretarEndereco(texto);
            const lista = await consultarEndereco(partes.uf, partes.cidade, partes.rua);

            if (lista.length > 0) mostrarResultadosEndereco(lista);
        } else {
            mostrarMensagem('mensagemCep', 'Digite um CEP válido (8 dígitos) ou um endereço com o nome da rua.', 'erro');
        }
    } catch (erro) {
        mostrarMensagem('mensagemCep', 'Não foi possível concluir a pesquisa no momento. Tente novamente mais tarde.', 'erro');
    } finally {
        botao.disabled = false;
        botao.textContent = textoOriginal;
    }
}


// ---- Bloco: CNPJ ----

const CAMPOS_CNPJ = [
    'razaoSocial', 'nomeFantasia', 'situacaoCadastral', 'dataAbertura',
    'naturezaJuridica', 'capitalSocial', 'cnaePrincipal', 'telefone', 'email',
    'cepCnpj', 'logradouroCnpj', 'numeroCnpj', 'complementoCnpj',
    'bairroCnpj', 'municipioCnpj', 'ufCnpj'
];

function limparCamposCnpj() {
    CAMPOS_CNPJ.forEach(id => definirValorCampo(id, ''));
}

function limparColunaCnpj() {
    limparCamposCnpj();
    definirValorCampo('cnpjInput', '');
    esconderMensagem('mensagemCnpj');
}

function preencherCnpj(dados) {
    definirValorCampo('razaoSocial', dados.razao_social);
    definirValorCampo('nomeFantasia', dados.nome_fantasia);
    definirValorCampo('situacaoCadastral', dados.descricao_situacao_cadastral);
    definirValorCampo('dataAbertura', formatarData(dados.data_inicio_atividade));
    definirValorCampo('naturezaJuridica', dados.natureza_juridica);
    definirValorCampo('capitalSocial', formatarMoeda(dados.capital_social));
    definirValorCampo('cnaePrincipal', dados.cnae_fiscal_descricao);
    definirValorCampo('telefone', dados.ddd_telefone_1);
    definirValorCampo('email', dados.email);
    definirValorCampo('cepCnpj', mascararCEP(dados.cep));
    definirValorCampo('logradouroCnpj', dados.logradouro);
    definirValorCampo('numeroCnpj', dados.numero);
    definirValorCampo('complementoCnpj', dados.complemento);
    definirValorCampo('bairroCnpj', dados.bairro);
    definirValorCampo('municipioCnpj', dados.municipio);
    definirValorCampo('ufCnpj', dados.uf);
}

async function executarPesquisaCnpj() {
    esconderMensagem('mensagemCnpj');

    const campoPesquisa = document.getElementById('cnpjInput');
    const texto = (campoPesquisa.value || '').trim();

    if (texto.length === 0) return;

    const cnpj = apenasNumeros(texto);

    if (cnpj.length !== 14) {
        mostrarMensagem('mensagemCnpj', 'Digite um CNPJ válido com 14 dígitos.', 'erro');
        return;
    }

    const botao = document.getElementById('cnpjBtn');
    const textoOriginal = botao.textContent;
    botao.disabled = true;
    botao.textContent = 'Pesquisando...';

    try {
        const dados = await consultarCNPJ(cnpj);

        if (dados) {
            limparCamposCnpj();
            preencherCnpj(dados);
            mostrarMensagem('mensagemCnpj', 'Empresa encontrada com sucesso.', 'sucesso');
        }
    } catch (erro) {
        mostrarMensagem('mensagemCnpj', 'Não foi possível concluir a pesquisa no momento. Tente novamente mais tarde.', 'erro');
    } finally {
        botao.disabled = false;
        botao.textContent = textoOriginal;
    }
}


// ---- Eventos ----

const cepInput = document.getElementById('cepInput');
const cepBtn = document.getElementById('cepBtn');
const limparCepBtn = document.getElementById('limparCepBtn');

const cnpjInput = document.getElementById('cnpjInput');
const cnpjBtn = document.getElementById('cnpjBtn');
const limparCnpjBtn = document.getElementById('limparCnpjBtn');

if (cepBtn) cepBtn.addEventListener('click', executarPesquisaCep);
if (cepInput) {
    cepInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            executarPesquisaCep();
        }
    });
}
if (limparCepBtn) limparCepBtn.addEventListener('click', limparColunaCep);

if (cnpjBtn) cnpjBtn.addEventListener('click', executarPesquisaCnpj);
if (cnpjInput) {
    cnpjInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            executarPesquisaCnpj();
        }
    });
}
if (limparCnpjBtn) limparCnpjBtn.addEventListener('click', limparColunaCnpj);

// fecha o dropdown de endereço ao clicar fora do campo de pesquisa
document.addEventListener('click', (e) => {
    const container = document.querySelector('.campo-pesquisa-container');
    if (container && !container.contains(e.target)) {
        fecharDropdown();
    }
});


// ===================================================
// BOTÃO FLUTUANTE: aparece quando a seção "Consultas"
// não está visível na tela e some ao chegar até ela.
// ===================================================

const botaoConsultas = document.getElementById('botaoConsultas');
const secaoConsultas = document.getElementById('secaoConsultas');

if (botaoConsultas && secaoConsultas) {
    botaoConsultas.addEventListener('click', () => {
        secaoConsultas.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    const observerConsultas = new IntersectionObserver((entradas) => {
        entradas.forEach(entrada => {
            botaoConsultas.classList.toggle('visivel', !entrada.isIntersecting);
        });
    }, { threshold: 0.15 });

    observerConsultas.observe(secaoConsultas);
}


// ===================================================
// CHATBOT FLUTUANTE (FAQ do portal)
// ===================================================

(function () {

    const botaoChat = document.getElementById('chatbotBotao');
    const janelaChat = document.getElementById('chatbotJanela');
    const fecharChat = document.getElementById('chatbotFechar');
    const elMensagens = document.getElementById('chatbotMensagens');
    const elSugestoes = document.getElementById('chatbotSugestoes');
    const formChat = document.getElementById('chatbotForm');
    const inputChat = document.getElementById('chatbotInput');

    if (!botaoChat || !janelaChat || !formChat) return;

    // ---- Base de conhecimento (FAQ) ----
    // Cada entrada tem: palavras-chave para reconhecer a pergunta,
    // o texto da resposta (aceita HTML simples) e, opcionalmente,
    // chips de sugestão para continuar a conversa.
    const baseConhecimento = [
        {
            id: 'cep',
            chaves: ['cep', 'endereco', 'endereço', 'rua', 'logradouro', 'viacep'],
            resposta: 'Para consultar um <strong>CEP ou endereço</strong>, use o card "Consultas" no menu lateral: escolha a aba 📍 <strong>CEP / Endereço</strong>, digite o CEP (8 dígitos) ou o nome da rua e clique em Pesquisar. Se aparecerem várias opções, é só clicar na desejada para preencher os campos automaticamente.'
        },
        {
            id: 'cnpj',
            chaves: ['cnpj', 'empresa', 'razao social', 'razão social', 'consulta empresa'],
            resposta: 'Para consultar um <strong>CNPJ</strong>, vá até o card "Consultas", selecione a aba 🏢 <strong>CNPJ</strong>, digite os 14 dígitos e clique em Pesquisar. Os dados da empresa (razão social, situação cadastral, endereço, etc.) são preenchidos automaticamente.'
        },

        {
    id: 'chamado',
    chaves: [
        'chamado',
        'ajuda',
        'problema',
        'resolucao',
        'resolução',
        'erro'
    ],
    resposta:
        'Para abrir um chamado com a equipe de TI basta ir ao topo da página e clicar na opção <strong>ABRA SEU CHAMADO AQUI</strong> e redigir o e-mail descrevendo detalhadamente o problema.'
},
        {
            id: 'contato',
            chaves: [
                 'suporte', 'ajuda tecnica', 'ajuda técnica', 'ti', 'problema no sistema', 'meajuda',
                'infraestrutura', 'infra', 'computador', 'impressora', 'internet', 'rede', 'telefonia',
                'equipamento', 'wifi', 'wi-fi', 'cftv'
            ],
            resposta:
                'Olá! Para solicitações relacionadas a <strong>sistemas</strong>, entre em contato com a equipe de Suporte de Sistemas pelo número <strong>(45) 99913-0365</strong>.<br><br>' +
                'Exemplos:<br>' +
                '• FLEX<br>' +
                '• WRPDV<br>' +
                '• Cadastro de usuários<br>' +
                '• Permissões de acesso<br>' +
                '• Erros em sistemas<br>' +
                '• Dúvidas operacionais de sistemas<br><br>' +
                'Caso a solicitação seja relacionada à <strong>infraestrutura</strong> (computadores, impressoras, internet, rede, telefonia, equipamentos, Wi-Fi ou CFTV), entre em contato com a equipe de Infraestrutura pelo número <strong>(45) 3333-7079</strong>.'
        },
        {
            id: 'apps',
            chaves: ['aplicativo', 'aplicativos', 'app', 'apps', 'sistema', 'sistemas', 'link', 'links', 'favoritos'],
            resposta: 'Todos os sistemas usados no dia a dia ficam na seção <strong>Favoritos</strong> e <strong>Demais aplicativos</strong>, na página inicial (WhatsApp, Outlook, ErCard, Mercafácil, Senior, SPC, Zeeppay, Fiserv, Clubi, entre outros). É só clicar no ícone do sistema que deseja acessar.'
        },
        {
            id: 'clima',
            chaves: ['clima', 'tempo', 'temperatura', 'previsao', 'previsão'],
            resposta: 'O clima atual fica sempre visível no topo da página, ao lado do menu, e é atualizado automaticamente a cada 10 minutos. Ele é calculado com base na localização do computador que está acessando o portal (mediante permissão do navegador).'
        },
        {
            id: 'aviso',
            chaves: ['aviso', 'avisos', 'comunicado', 'notificacao', 'notificação'],
            resposta: 'Os avisos importantes aparecem em destaque na barra superior do site. Qualquer pessoa pode publicar um novo aviso clicando em <strong>"📢 Adicionar aviso"</strong>, no topo da página.'
        },
        {
            id: 'contato',
            chaves: ['contato', 'email', 'e-mail', 'falar com alguem', 'falar com alguém'],
            resposta: 'Você pode entrar em contato pelo e-mail <a href="mailto:meajuda@grupoirani.com.br">meajuda@grupoirani.com.br</a>, disponível também no topo do portal.'
        },
        {
            id: 'saudacao',
            chaves: ['oi', 'ola', 'olá', 'bom dia', 'boa tarde', 'boa noite', 'eae', 'e ai', 'e aí'],
            resposta: 'Olá! 👋 Eu sou o assistente virtual do Portal Irani. Posso te ajudar a encontrar informações sobre consulta de CEP, CNPJ, abertura de chamados e os aplicativos do portal. O que você precisa?'
        },
        {
            id: 'obrigado',
            chaves: ['obrigado', 'obrigada', 'valeu', 'blz', 'beleza', 'ok'],
            resposta: 'Por nada! Se precisar de mais alguma coisa, é só chamar. 😊'
        }
    ];

    const respostaPadrao =
        'Não encontrei uma resposta exata para isso ainda. Posso ajudar com: consulta de <strong>CEP</strong>, consulta de <strong>CNPJ</strong>, como abrir um <strong>chamado</strong> ou onde encontrar os <strong>aplicativos</strong> do portal. Se preferir, use o botão "Abra Seu chamado aqui" para falar com o suporte.';

    const sugestoesIniciais = [
        { texto: '📍 Consultar CEP', pergunta: 'Como consultar um CEP?' },
        { texto: '🏢 Consultar CNPJ', pergunta: 'Como consultar um CNPJ?' },
        { texto: '🔔 Como Abrir chamado', pergunta: 'Como abro um chamado?' },
        { texto: '📞 Setor Infraestrutura', pergunta: 'Contato setor de Infraestrutura?' },

    ];

    function normalizar(texto) {
        return (texto || '')
            .toString()
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '') // remove acentos
            .trim();
    }

    function encontrarResposta(pergunta) {
        const textoNormalizado = normalizar(pergunta);

        for (const item of baseConhecimento) {
            const encontrou = item.chaves.some(chave => textoNormalizado.includes(normalizar(chave)));
            if (encontrou) return item.resposta;
        }

        return respostaPadrao;
    }

    function rolarParaFinal() {
        elMensagens.scrollTop = elMensagens.scrollHeight;
    }

    function adicionarMensagem(texto, autor) {
        const bolha = document.createElement('div');
        bolha.className = `chatbot-msg ${autor}`;
        bolha.innerHTML = texto;
        elMensagens.appendChild(bolha);
        rolarParaFinal();
        return bolha;
    }

    function mostrarDigitando() {
        const bolha = document.createElement('div');
        bolha.className = 'chatbot-msg bot digitando';
        bolha.innerHTML = '<span></span><span></span><span></span>';
        elMensagens.appendChild(bolha);
        rolarParaFinal();
        return bolha;
    }

    function renderizarSugestoes(lista) {
        elSugestoes.innerHTML = '';
        lista.forEach(sugestao => {
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'chatbot-chip';
            chip.textContent = sugestao.texto;
            chip.addEventListener('click', () => enviarPergunta(sugestao.pergunta));
            elSugestoes.appendChild(chip);
        });
    }

    function enviarPergunta(texto) {
        const pergunta = (texto || '').trim();
        if (pergunta.length === 0) return;

        adicionarMensagem(escaparHtml(pergunta), 'usuario');
        elSugestoes.innerHTML = '';
        inputChat.value = '';

        const bolhaDigitando = mostrarDigitando();

        setTimeout(() => {
            bolhaDigitando.remove();
            const resposta = encontrarResposta(pergunta);
            adicionarMensagem(resposta, 'bot');
            renderizarSugestoes(sugestoesIniciais);
        }, 500 + Math.random() * 400);
    }

    function escaparHtml(texto) {
        const div = document.createElement('div');
        div.textContent = texto;
        return div.innerHTML;
    }

    let conversaIniciada = false;

    function iniciarConversa() {
        if (conversaIniciada) return;
        conversaIniciada = true;

        adicionarMensagem(
            'Olá! 👋 Eu sou o assistente virtual do Portal Irani. Posso te ajudar com consultas de CEP/CNPJ, chamados e aplicativos. Escolha uma opção abaixo ou digite sua dúvida:',
            'bot'
        );
        renderizarSugestoes(sugestoesIniciais);
    }

    function abrirChat() {
        janelaChat.classList.add('aberta');
        botaoChat.classList.add('aberto');
        iniciarConversa();
        setTimeout(() => inputChat.focus(), 200);
    }

    function fecharChatFn() {
        janelaChat.classList.remove('aberta');
        botaoChat.classList.remove('aberto');
    }

    botaoChat.addEventListener('click', () => {
        const estaAberta = janelaChat.classList.contains('aberta');
        if (estaAberta) {
            fecharChatFn();
        } else {
            abrirChat();
        }
    });

    if (fecharChat) fecharChat.addEventListener('click', fecharChatFn);

    formChat.addEventListener('submit', (e) => {
        e.preventDefault();
        enviarPergunta(inputChat.value);
    });

})();