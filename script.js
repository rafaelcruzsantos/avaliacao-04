/* =========================================================
   Souk Sabores — interações
   1. Menu hambúrguer (mobile)
   2. Filtro de categorias
   3. Carrinho (adicionar, alterar quantidade, remover, total)
   4. Modal do carrinho
   5. Validação do formulário de pedido
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

  /* ---------- 1. Menu hambúrguer ---------- */
  const botaoMenu = document.querySelector(".menu-toggle");
  const menu = document.getElementById("menu");

  botaoMenu.addEventListener("click", () => {
    const aberto = botaoMenu.getAttribute("aria-expanded") === "true";
    botaoMenu.setAttribute("aria-expanded", String(!aberto));
    menu.classList.toggle("aberto", !aberto);
  });

  // Fecha o menu ao clicar em um link (mobile)
  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      botaoMenu.setAttribute("aria-expanded", "false");
      menu.classList.remove("aberto");
    });
  });

  /* ---------- 2. Filtro de categorias ---------- */
  const botoesFiltro = document.querySelectorAll(".filtro");
  const cartoes = document.querySelectorAll(".cartao");

  botoesFiltro.forEach((botao) => {
    botao.addEventListener("click", () => {
      const categoria = botao.dataset.filtro;

      botoesFiltro.forEach((b) => b.classList.remove("ativo"));
      botao.classList.add("ativo");

      cartoes.forEach((cartao) => {
        const mostrar = categoria === "todos" || cartao.dataset.categoria === categoria;
        cartao.classList.toggle("oculto", !mostrar);
      });
    });
  });

  /* ---------- 3. Carrinho ---------- */
  // Cada item: { nome, preco, quantidade }
  const carrinho = [];

  const contador = document.getElementById("contador");
  const listaItens = document.getElementById("itens-carrinho");
  const vazio = document.getElementById("carrinho-vazio");
  const totalEl = document.getElementById("total");

  const formatar = (valor) =>
    valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  function adicionarItem(nome, preco) {
    const existente = carrinho.find((item) => item.nome === nome);
    if (existente) {
      existente.quantidade += 1;
    } else {
      carrinho.push({ nome, preco, quantidade: 1 });
    }
    atualizarCarrinho();
  }

  function alterarQuantidade(nome, delta) {
    const item = carrinho.find((i) => i.nome === nome);
    if (!item) return;
    item.quantidade += delta;
    if (item.quantidade <= 0) {
      removerItem(nome);
      return;
    }
    atualizarCarrinho();
  }

  function removerItem(nome) {
    const indice = carrinho.findIndex((i) => i.nome === nome);
    if (indice >= 0) carrinho.splice(indice, 1);
    atualizarCarrinho();
  }

  function atualizarCarrinho() {
    // Limpa a lista e recria os itens
    listaItens.innerHTML = "";

    carrinho.forEach((item) => {
      const li = document.createElement("li");
      li.innerHTML = `
        <div>
          <strong>${item.nome}</strong><br>
          <small>${formatar(item.preco)} cada</small>
        </div>
        <div>
          <div class="item-controles">
            <button type="button" data-acao="menos" aria-label="Diminuir">−</button>
            <span>${item.quantidade}</span>
            <button type="button" data-acao="mais" aria-label="Aumentar">+</button>
          </div>
          <button type="button" class="item-remover" data-acao="remover">Remover</button>
        </div>
      `;

      li.querySelector('[data-acao="menos"]').addEventListener("click", () =>
        alterarQuantidade(item.nome, -1));
      li.querySelector('[data-acao="mais"]').addEventListener("click", () =>
        alterarQuantidade(item.nome, 1));
      li.querySelector('[data-acao="remover"]').addEventListener("click", () =>
        removerItem(item.nome));

      listaItens.appendChild(li);
    });

    const totalItens = carrinho.reduce((soma, i) => soma + i.quantidade, 0);
    const totalValor = carrinho.reduce((soma, i) => soma + i.quantidade * i.preco, 0);

    contador.textContent = totalItens;
    totalEl.textContent = formatar(totalValor);
    vazio.hidden = carrinho.length > 0;

    // Pequena animação no contador
    contador.classList.remove("pulsar");
    void contador.offsetWidth; // força reiniciar a animação
    contador.classList.add("pulsar");
  }

  // Botões "Adicionar" nos cartões
  document.querySelectorAll(".cartao").forEach((cartao) => {
    const botao = cartao.querySelector(".botao-add");
    const nome = cartao.dataset.nome;
    const preco = parseFloat(cartao.dataset.preco);

    botao.addEventListener("click", () => {
      adicionarItem(nome, preco);
      botao.textContent = "Adicionado ✓";
      botao.classList.add("adicionado");
      setTimeout(() => {
        botao.textContent = "Adicionar";
        botao.classList.remove("adicionado");
      }, 1200);
    });
  });

  /* ---------- 4. Modal do carrinho ---------- */
  const modal = document.getElementById("modal-carrinho");

  function abrirCarrinho() {
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    modal.querySelector(".fechar").focus();
  }

  function fecharCarrinho() {
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-abrir-carrinho]").forEach((botao) =>
    botao.addEventListener("click", abrirCarrinho));

  document.querySelectorAll("[data-fechar-carrinho]").forEach((el) =>
    el.addEventListener("click", fecharCarrinho));

  // Fecha com a tecla Esc
  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && !modal.hidden) fecharCarrinho();
  });

  // Finalizar pedido
  document.getElementById("finalizar").addEventListener("click", () => {
    if (carrinho.length === 0) {
      alert("Adicione pelo menos um item ao carrinho.");
      return;
    }
    alert("Pedido recebido! Em breve entraremos em contato.");
    carrinho.length = 0;
    atualizarCarrinho();
    fecharCarrinho();
  });

  /* ---------- 5. Validação do formulário ---------- */
  const formulario = document.getElementById("form-contato");
  const feedback = document.getElementById("feedback");

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();

    let valido = true;
    const campos = formulario.querySelectorAll("[required]");

    campos.forEach((campo) => {
      const grupo = campo.closest(".campo");
      const preenchido = campo.value.trim() !== "";
      grupo.classList.toggle("erro", !preenchido);
      if (!preenchido) valido = false;
    });

    if (!valido) {
      feedback.textContent = "Preencha os campos obrigatórios.";
      feedback.style.color = "#b3261e";
      return;
    }

    feedback.textContent = "Obrigado! Recebemos o seu contato.";
    feedback.style.color = "";
    formulario.reset();
  });

});
