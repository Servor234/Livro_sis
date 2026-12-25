const SUPABASE_URL = "https://qizkjwumyuroueontzcm.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_V_fub11-4M0ntDhv7ZDc9g_y2HkC4Xl";

const TABELA = "livro";

async function carregarDados() {
    const container = document.getElementById("listar");
    if (!container) return;

    container.textContent = "Carregando...";

    try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/${TABELA}?select=*`, {
            method: "GET",
            headers: {
                apikey: SUPABASE_PUBLISHABLE_KEY,
                "Content-Type": "application/json",
            },
        });

        if (!response.ok) {
            const erroTexto = await response.text();
            throw new Error(`Erro ${response.status}: ${erroTexto}`);
        }

        const dados = await response.json();
        renderizarLista(container, dados);
    } catch (erro) {
        console.error("Erro ao buscar dados do Supabase:", erro);
        container.textContent = `Não foi possível carregar os dados: ${erro.message}`;
    }
}

async function confirmar(id) {
    const hoje = new Date().toLocaleDateString("en-CA");

    const response = await fetch(
        `${SUPABASE_URL}/rest/v1/${TABELA}?id=eq.${encodeURIComponent(id)}`,
        {
            method: "PATCH",
            headers: {
                apikey: SUPABASE_PUBLISHABLE_KEY,
                "Content-Type": "application/json",
                Prefer: "return=minimal",
            },
            body: JSON.stringify({
                lido: true,
                fim: hoje
            })
        }
    );

    if (!response.ok) {
        throw new Error(await response.text());
    }

    await carregarDados();
}

function criarLinhaInfo(rotulo, valor) {
    const linha = document.createElement("p");
    linha.className = "card-text mb-1 text-break";

    const label = document.createElement("span");
    label.className = "text-muted";
    label.textContent = `${rotulo}: `;

    linha.appendChild(label);
    linha.appendChild(document.createTextNode(valor));
    return linha;
}

function urlImagemValida(url) {
    if (typeof url !== "string") return false;
    const limpa = url.trim();
    return /^https?:\/\//i.test(limpa) || limpa.startsWith("Assets/");
}

function renderizarLista(container, dados) {
    container.replaceChildren();

    if (!Array.isArray(dados) || dados.length === 0) {
        const aviso = document.createElement("p");
        aviso.className = "text-muted text-center py-4";
        aviso.textContent = "Nenhum registro encontrado.";
        container.appendChild(aviso);
        return;
    }

    dados.sort((a, b) => a.id - b.id);

    dados.forEach((item) => {
        const card = document.createElement("div");
        card.className = "card shadow-sm w-100";

        const body = document.createElement("div");
        body.className = "card-body";

        const titulo = document.createElement("h5");
        titulo.className = "card-header mb-0 text-break";
        titulo.textContent = item.nome ?? "";
        card.appendChild(titulo);

        const conteudo = document.createElement("div");
        conteudo.className = "livro-conteudo";

        if (urlImagemValida(item.imagem)) {
            const capa = document.createElement("img");
            capa.className = "livro-capa rounded border";
            capa.src = item.imagem.trim();
            capa.alt = item.nome ? `Capa de ${item.nome}` : "Capa do livro";
            capa.loading = "lazy";
            capa.addEventListener("error", () => {
                capa.remove();
            });
            conteudo.appendChild(capa);
        }

        const info = document.createElement("div");
        info.className = "livro-info";

        if (item.serie) {
            info.appendChild(criarLinhaInfo("Série", item.serie));
        }

        if (item.lugar) {
            info.appendChild(criarLinhaInfo("Lugar", item.lugar));
        }

        info.appendChild(criarLinhaInfo("Releitura", item.releitura ? "Sim" : "Não"));
        info.appendChild(criarLinhaInfo("Lido", item.lido ? "Sim" : "Não"));

        if (item.lido && item.fim) {
            info.appendChild(criarLinhaInfo("Data", item.fim));
        }

        conteudo.appendChild(info);
        body.appendChild(conteudo);

        const acoes = document.createElement("div");
        acoes.className = "acoes-livro";

        if (!item.lido) {
            const butao = document.createElement("button");
            butao.className = "btn btn-success";
            butao.textContent = "Confirmar leitura";

            butao.addEventListener("click", async () => {
                butao.disabled = true;
                try {
                    await confirmar(item.id);
                } catch (erro) {
                    console.error("Erro ao confirmar leitura:", erro);
                    alert(`Não foi possível confirmar leitura: ${erro.message}`);
                    butao.disabled = false;
                }
            });
            acoes.appendChild(butao);
        }

        const mudar = document.createElement("button");
        mudar.className = "btn btn-outline-primary";
        mudar.textContent = "Atualizar";

        mudar.addEventListener("click", () => {
            window.location.href = `add.html?id=${encodeURIComponent(item.id)}`;
        });

        const deletar = document.createElement("button");
        deletar.className="btn-solid theme-danger";
        deletar.textContent="Remover"

        deletar.addEventListener("click", async () =>{
            const resp= await fetch(`${SUPABASE_URL}/rest/v1/${TABELA}?id=eq.${encodeURIComponent(item.id)}`,{
                method:"DELETE",
                headers:{
                    "apikey":SUPABASE_PUBLISHABLE_KEY,
                    "Autorization": `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
                    "Content-Type":"application/json"
                }
            });
            await carregarDados();
    });

        acoes.appendChild(mudar);
        acoes.appendChild(deletar);
        body.appendChild(acoes);
        card.appendChild(body);
        container.appendChild(card);
    });
}

const bot = document.getElementById("botao");

if (bot) {
    bot.addEventListener("click", () => {
        window.location.href = "add.html";
    });
}

async function carregarDados2(dado) {
    const container = document.getElementById("listar");
    if (!container) return;

    container.textContent = "Carregando...";

    try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/${TABELA}?serie=ilike.${encodeURIComponent(dado)}&select=*`, {
            method: "GET",
            headers: {
                apikey: SUPABASE_PUBLISHABLE_KEY,
                "Content-Type": "application/json",
            },
        });

        if (!response.ok) {
            const erroTexto = await response.text();
            throw new Error(`Erro ${response.status}: ${erroTexto}`);
        }

        const dados = await response.json();
        renderizarLista(container, dados);
    } catch (erro) {
        console.error("Erro ao buscar dados do Supabase:", erro);
        container.textContent = `Não foi possível carregar os dados: ${erro.message}`;
    }
}

async function carregar2(){
    const ar=document.getElementById("nome").value;
    
    carregarDados2(ar);
}

const bost=document.getElementById("clicar");

bost.addEventListener("click", carregar2);

document.addEventListener("DOMContentLoaded", carregarDados);
