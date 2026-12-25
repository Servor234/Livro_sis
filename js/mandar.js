const SUPABASE_URL = "https://qizkjwumyuroueontzcm.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_V_fub11-4M0ntDhv7ZDc9g_y2HkC4Xl";
const TABELA = "livro";

const parametros = new URLSearchParams(window.location.search);
const id = parametros.get("id");

const but = document.getElementById("Mandar");

if (but) {
  but.addEventListener("click", async () => {
    const nome = document.getElementById("Nome").value.trim();
    const serie = document.getElementById("Serie").value.trim();
    const releitura = document.getElementById("Leitura").checked;
    const lugar = document.getElementById("Lugar").value.trim();
    const imagem = document.getElementById("Foto").value.trim();

    but.disabled = true;

    const ehEdicao = Boolean(id);
    const url = ehEdicao ? `${SUPABASE_URL}/rest/v1/${TABELA}?id=eq.${encodeURIComponent(id)}` : `${SUPABASE_URL}/rest/v1/${TABELA}`;

    try {
      const response = await fetch(url, {
        method: ehEdicao ? "PATCH" : "POST",
        headers: {
          apikey: SUPABASE_PUBLISHABLE_KEY,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          nome,
          serie,
          releitura,
          imagem,
          lido: false,
          lugar
        }),
      });

      if (!response.ok) {
        const erroTexto = await response.text();
        throw new Error(`Erro ${response.status}: ${erroTexto}`);
      }

      window.location.href = "index.html";
    } catch (erro) {
      console.error("Erro ao salvar livro no Supabase:", erro);
      alert(`Não foi possível salvar o livro: ${erro.message}`);
      but.disabled = false;
    }
  });
}

async function carregarLivro(livroId) {
  try {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/${TABELA}?id=eq.${encodeURIComponent(livroId)}&select=*`,
      {
        method: "GET",
        headers: {
          apikey: SUPABASE_PUBLISHABLE_KEY,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      const erroTexto = await response.text();
      throw new Error(`Erro ${response.status}: ${erroTexto}`);
    }

    const dados = await response.json();

    if (!Array.isArray(dados) || dados.length === 0) {
      throw new Error("Livro não encontrado");
    }

    const livro = dados[0];

    document.getElementById("Nome").value = livro.nome ?? "";
    document.getElementById("Serie").value = livro.serie ?? "";
    document.getElementById("Lugar").value = livro.lugar ?? "";
    document.getElementById("Foto").value = livro.imagem ?? "";
    document.getElementById("Leitura").checked = Boolean(livro.releitura);
  } catch (erro) {
    console.error("Erro ao carregar livro:", erro);
    alert(`Não foi possível carregar o livro: ${erro.message}`);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  if (id) {
    carregarLivro(id);
  }
});


document.addEventListener("DOMContentLoaded", () => {
  if (id) {
    carregarLivro(id);
  }
});