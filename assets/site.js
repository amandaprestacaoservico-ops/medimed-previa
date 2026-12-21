(function () {
  "use strict";
  var LINKS = window.MEDIMED_LINKS || {};
  var PREVIEW = window.MEDIMED_PREVIEW !== false;

  function resolve(key) {
    return key.split(".").reduce(function (o, k) { return o && o[k]; }, LINKS) || null;
  }

  // Menu móvel
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("menu");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("aberto", !open);
    });
    // Ao escolher um item (âncora ou página), fecha o menu móvel.
    nav.addEventListener("click", function (ev) {
      if (!ev.target.closest("a")) return;
      toggle.setAttribute("aria-expanded", "false");
      nav.classList.remove("aberto");
    });
  }

  // Aviso de pré-visualização
  var toast = document.createElement("div");
  toast.className = "toast";
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");
  document.body.appendChild(toast);
  var timer;
  function avisar(msg) {
    toast.textContent = msg;
    toast.classList.add("visivel");
    clearTimeout(timer);
    timer = setTimeout(function () { toast.classList.remove("visivel"); }, 4500);
  }

  // ===== Cookies (LGPD) =====
  // Nada de medição/publicidade antes do "Aceitar". "Recusar" tem o mesmo peso.
  // A escolha fica salva neste navegador e pode ser trocada em "Preferências de cookies" (rodapé).
  var CHAVE_COOKIES = "medimed_cookies";
  var VERSAO_COOKIES = 1;
  function lerEscolha() {
    try {
      var v = JSON.parse(window.localStorage.getItem(CHAVE_COOKIES) || "null");
      return v && v.versao === VERSAO_COOKIES ? v.escolha : null;
    } catch (e) { return null; }
  }
  function salvarEscolha(escolha) {
    try {
      window.localStorage.setItem(CHAVE_COOKIES, JSON.stringify({ versao: VERSAO_COOKIES, escolha: escolha, data: new Date().toISOString() }));
    } catch (e) {}
  }
  var rastreamentoCarregado = false;
  function carregarRastreamento() {
    var cfg = window.MEDIMED_RASTREAMENTO || {};
    if (PREVIEW || rastreamentoCarregado || !cfg.gtm) return; // protótipo: nunca carrega
    rastreamentoCarregado = true;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(cfg.gtm);
    document.head.appendChild(s);
  }

  var banner = document.createElement("div");
  banner.className = "cookies";
  banner.setAttribute("role", "region");
  banner.setAttribute("aria-label", "Aviso de cookies");
  banner.hidden = true;
  var urlPrivacidade = resolve("privacidade");
  banner.innerHTML =
    '<div class="cookies-caixa">' +
      '<p class="cookies-titulo">Sua privacidade</p>' +
      '<p class="cookies-texto">Usamos cookies essenciais para o site funcionar. Com a sua permissão, também usamos cookies de medição e publicidade (Google e Meta) para entender o uso do site e melhorar nossos anúncios. ' +
      'Você pode mudar sua escolha quando quiser em “Preferências de cookies”, no rodapé. ' +
      '<a class="cookies-link" data-link="privacidade"' + (urlPrivacidade ? "" : ' href="#"') + '>Política de privacidade</a>.</p>' +
      '<div class="cookies-botoes">' +
        '<button type="button" class="btn cookies-recusar" data-cookies-escolha="recusado">Recusar</button>' +
        '<button type="button" class="btn cookies-aceitar" data-cookies-escolha="aceito">Aceitar</button>' +
      "</div>" +
    "</div>";
  document.body.appendChild(banner);

  function mostrarBanner() {
    banner.hidden = false;
    document.body.classList.add("com-cookies");
  }
  function esconderBanner() {
    banner.hidden = true;
    document.body.classList.remove("com-cookies");
  }
  banner.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-cookies-escolha]");
    if (!b) return;
    var escolha = b.getAttribute("data-cookies-escolha");
    var anterior = lerEscolha();
    salvarEscolha(escolha);
    esconderBanner();
    if (escolha === "aceito") {
      carregarRastreamento();
      if (PREVIEW) avisar("Protótipo: você aceitou. No site publicado, só agora o Google Tag Manager (GA4, Google Ads e Pixels da Meta) seria carregado.");
    } else {
      if (PREVIEW) avisar("Protótipo: você recusou. Nenhuma ferramenta de medição ou publicidade é carregada.");
      // retirar um aceite anterior exige recarregar para descarregar as tags já ativas
      if (anterior === "aceito" && rastreamentoCarregado) window.location.reload();
    }
  });
  document.addEventListener("click", function (ev) {
    if (ev.target.closest("[data-cookies]")) { ev.preventDefault(); mostrarBanner(); }
  });

  var escolhaSalva = lerEscolha();
  if (escolhaSalva === "aceito") carregarRastreamento();
  else if (escolhaSalva === null) mostrarBanner();

  // Links de integração: data-link="chave" ou data-link="checkout.anual.solo"
  document.querySelectorAll("[data-link]").forEach(function (el) {
    var key = el.getAttribute("data-link");
    var url = resolve(key);
    el.href = url || "#";
    el.title = url ? "Em produção: " + url : "Destino a confirmar";
    el.addEventListener("click", function (ev) {
      if (!PREVIEW && url) return;
      ev.preventDefault();
      avisar(url ? "Protótipo: em produção este botão abre " + url : "Protótipo: destino deste botão ainda precisa ser confirmado pela Medimed.");
    });
  });

  // Busca da rede na home: leva ao sistema de busca existente
  document.querySelectorAll("form[data-busca-rede]").forEach(function (f) {
    f.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var destino = resolve("redeBusca");
      var tipo = f.elements.tipo.options[f.elements.tipo.selectedIndex];
      var termos = [tipo.value ? tipo.text : "", f.elements.busca.value.trim(), f.elements.local.value.trim()].filter(Boolean).join(" · ");
      if (!PREVIEW && destino) { window.location.href = destino; return; }
      avisar("Protótipo: em produção a busca abre " + (destino || "o sistema da rede") + (termos ? " com: " + termos : "") + ".");
    });
  });

  // Formulários do protótipo não enviam nada
  document.querySelectorAll("form[data-preview]").forEach(function (f) {
    f.addEventListener("submit", function (ev) {
      ev.preventDefault();
      avisar("Protótipo: este formulário ainda não envia dados. Destino a definir.");
    });
  });

  // Como funciona interativo: clique, deslize (celular) ou role a página (computador)
  document.querySelectorAll("[data-etapas]").forEach(function (box) {
    var cartoes = Array.prototype.slice.call(box.querySelectorAll(".etapa"));
    var nos = Array.prototype.slice.call(box.querySelectorAll(".etapa-no"));
    var lista = box.querySelector(".etapas-cartoes");
    var total = cartoes.length;
    var desk = window.matchMedia("(min-width: 900px)");
    var reduz = window.matchMedia("(prefers-reduced-motion: reduce)");
    var atual = 0;
    var manual = null;

    function marcar(n) {
      if (n === atual) return;
      atual = n;
      box.setAttribute("data-ativa", String(n));
      box.style.setProperty("--prog", ((n - 1) / (total - 1)) * 100 + "%");
      cartoes.forEach(function (c, i) {
        c.classList.toggle("feita", i < n);
        c.classList.toggle("atual", i === n - 1);
      });
      nos.forEach(function (b, i) {
        b.classList.toggle("feita", i < n);
        b.classList.toggle("atual", i === n - 1);
        if (i === n - 1) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
      });
    }

    function ir(n) {
      manual = window.scrollY;
      marcar(n);
      if (!desk.matches) {
        var c = cartoes[n - 1];
        lista.scrollTo({ left: c.offsetLeft - (lista.clientWidth - c.offsetWidth) / 2, behavior: reduz.matches ? "auto" : "smooth" });
      }
    }

    nos.forEach(function (b, i) {
      b.addEventListener("click", function () { mexeuEm = Date.now(); ir(i + 1); });
      b.addEventListener("keydown", function (ev) {
        var alvo = ev.key === "ArrowRight" ? i + 1 : ev.key === "ArrowLeft" ? i - 1 : null;
        if (alvo === null || alvo < 0 || alvo >= total) return;
        ev.preventDefault();
        nos[alvo].focus();
        ir(alvo + 1);
      });
    });
    cartoes.forEach(function (c, i) { c.addEventListener("click", function () { mexeuEm = Date.now(); ir(i + 1); }); });

    // Computador: as etapas acendem conforme a seção sobe na tela
    function pelaRolagem() {
      if (!desk.matches || tocando) return;
      if (manual !== null && Math.abs(window.scrollY - manual) < 160) return;
      manual = null;
      var topo = box.getBoundingClientRect().top;
      var ini = window.innerHeight * 0.85, fim = window.innerHeight * 0.2;
      var p = Math.max(0, Math.min(1, (ini - topo) / (ini - fim)));
      marcar(Math.min(total, 1 + Math.floor(p * total)));
    }
    var pedido = false;
    window.addEventListener("scroll", function () {
      if (pedido) return;
      pedido = true;
      window.requestAnimationFrame(function () { pedido = false; pelaRolagem(); });
    }, { passive: true });

    // Celular: o cartão no centro do carrossel vira a etapa ativa
    var espera, mexeuEm = 0;
    ["touchstart", "pointerdown", "wheel"].forEach(function (ev) {
      lista.addEventListener(ev, function () { mexeuEm = Date.now(); }, { passive: true });
    });
    lista.addEventListener("scroll", function () {
      if (desk.matches) return;
      clearTimeout(espera);
      espera = setTimeout(function () {
        var centro = lista.scrollLeft + lista.clientWidth / 2, melhor = 0, dist = Infinity;
        cartoes.forEach(function (c, i) {
          var d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - centro);
          if (d < dist) { dist = d; melhor = i; }
        });
        marcar(melhor + 1);
      }, 60);
    }, { passive: true });

    // Vídeo: enquanto toca, acende a etapa que está sendo explicada
    var fig = box.parentNode.querySelector("[data-video-etapas]");
    var video = fig && fig.querySelector("video");
    var tocando = false;
    if (video) {
      var tempos = (video.getAttribute("data-tempos") || "").split(",").map(Number);
      var play = fig.querySelector(".video-play");
      video.removeAttribute("controls"); // sem barra de controles nem botão de mudo
      video.muted = false;
      var pausaNossa = false, usuarioPausou = false;

      function tocar() {
        video.muted = false;
        var t = video.play();
        // O navegador bloqueou o som (a pessoa ainda não tocou na página):
        // começa mudo e o som liga no primeiro toque/clique/tecla.
        if (t && t.catch) t.catch(function () {
          video.muted = true;
          var t2 = video.play();
          if (t2 && t2.catch) t2.catch(function () {});
        });
      }
      // Celulares só liberam som se o vídeo for iniciado dentro de um toque.
      // No primeiro toque em qualquer lugar da página, o vídeo é "destravado"
      // (toca e pausa em silêncio). Depois disso ele pode começar sozinho com som.
      var destravado = false, destravando = false, acabouDeLigar = false;
      var SILENCIO = 7.3; // trecho sem fala do vídeo (7,26 s a 7,75 s), usado para destravar o som
      function gesto(ev) {
        if (!video.paused && video.muted) { video.muted = false; acabouDeLigar = fig.contains(ev.target); destravado = true; return; }
        if (destravado || !video.paused) { destravado = true; return; }
        destravado = true;
        if (fig.contains(ev.target)) return; // o play do próprio vídeo já é um toque válido
        destravando = true;
        video.muted = false;
        try { video.currentTime = SILENCIO; } catch (e) {}
        var t = video.play();
        var feito = false;
        var fim = function () {
          if (feito) return;
          feito = true;
          pausaNossa = !video.paused;
          video.pause();
          video.currentTime = 0;
          video.muted = false;
          destravando = false;
          // se o vídeo já está na tela, começa agora com som
          var r = fig.getBoundingClientRect();
          if (!reduz.matches && !usuarioPausou && r.top < window.innerHeight * 0.75 && r.bottom > window.innerHeight * 0.25) tocar();
        };
        // termina no que vier primeiro: o play confirmar ou 350 ms (vídeo ainda carregando)
        setTimeout(fim, 350);
        if (t && t.then) t.then(fim, fim); else fim();
      }
      ["pointerdown", "pointerup", "touchend", "click", "keydown"].forEach(function (ev) { document.addEventListener(ev, gesto, true); });

      play.addEventListener("click", function () { usuarioPausou = false; tocar(); });
      // Tocar no vídeo pausa ou continua (o toque que liga o som não pausa)
      video.addEventListener("click", function () {
        if (acabouDeLigar) { acabouDeLigar = false; return; }
        if (video.paused) { usuarioPausou = false; tocar(); } else { video.pause(); }
      });
      video.addEventListener("play", function () { if (destravando) return; tocando = true; fig.classList.add("tocando"); fig.classList.remove("pausado"); });
      video.addEventListener("ended", function () { tocando = false; fig.classList.remove("tocando"); });
      video.addEventListener("pause", function () {
        tocando = false;
        if (!pausaNossa) { usuarioPausou = true; if (!video.ended) fig.classList.remove("tocando"); }
        pausaNossa = false;
      });

      // Começa sozinho quando a seção aparece na tela e pausa quando sai
      if ("IntersectionObserver" in window && !reduz.matches) {
        new IntersectionObserver(function (entradas) {
          entradas.forEach(function (e) {
            if (e.isIntersecting) {
              if (usuarioPausou || !video.paused || video.ended) return;
              tocar();
            } else if (!video.paused) {
              pausaNossa = true;
              video.pause();
            }
          });
        }, { threshold: 0.55 }).observe(fig);
      }
      video.addEventListener("timeupdate", function () {
        if (destravando) return;
        var n = 1;
        tempos.forEach(function (t, i) { if (video.currentTime >= t) n = i + 1; });
        if (n === atual) return;
        // se a pessoa mexeu no carrossel, o vídeo só acende a etapa, sem arrastar o carrossel
        if (Date.now() - mexeuEm < 8000) marcar(n); else ir(n);
      });
    }

    box.classList.add("ativo");
    marcar(1);
    pelaRolagem();
  });

  // Cartões de preço no celular: bolinhas do carrossel (2 cartões por página)
  document.querySelectorAll(".grade-precos").forEach(function (grade) {
    var cartoes = grade.querySelectorAll(".opcao");
    var paginas = Math.ceil(cartoes.length / 2);
    var pontos = document.createElement("div");
    pontos.className = "precos-pontos";
    for (var i = 0; i < paginas; i++) {
      (function (pg) {
        var b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-label", "Ver cartões " + (pg * 2 + 1) + (cartoes[pg * 2 + 1] ? " e " + (pg * 2 + 2) : ""));
        b.addEventListener("click", function () {
          grade.scrollTo({ left: cartoes[pg * 2].offsetLeft - parseFloat(getComputedStyle(grade).paddingLeft), behavior: "smooth" });
        });
        pontos.appendChild(b);
      })(i);
    }
    grade.parentNode.insertBefore(pontos, grade.nextSibling);
    function marca() {
      var max = grade.scrollWidth - grade.clientWidth;
      var pg = max > 0 ? Math.round((grade.scrollLeft / max) * (paginas - 1)) : 0;
      Array.prototype.forEach.call(pontos.children, function (b, i) { b.setAttribute("aria-current", String(i === pg)); });
    }
    grade.addEventListener("scroll", marca, { passive: true });
    marca();
    // a bolinha acompanha o painel visível
    new MutationObserver(function () { pontos.hidden = grade.hidden; }).observe(grade, { attributes: true, attributeFilter: ["hidden"] });
    pontos.hidden = grade.hidden;
  });

  // Abas de forma de pagamento (página de preços)
  var abas = document.querySelectorAll("[data-periodo]");
  abas.forEach(function (aba) {
    aba.addEventListener("click", function () {
      var p = aba.getAttribute("data-periodo");
      abas.forEach(function (a) { a.setAttribute("aria-selected", String(a === aba)); });
      document.querySelectorAll("[data-painel]").forEach(function (painel) {
        painel.hidden = painel.getAttribute("data-painel") !== p;
      });
      document.dispatchEvent(new CustomEvent("medimed:periodo", { detail: p }));
    });
  });

  // Simulador: quanto fica para cada pessoa (1 = Essencial; 2 a 5 = Plus; 6+ = Plus + pessoas a mais)
  document.querySelectorAll("[data-simulador]").forEach(function (sim) {
    var precos = JSON.parse(sim.getAttribute("data-precos"));
    var MAX = 20;
    var n = 1;
    var periodo = "anual";
    var selecionada = document.querySelector('[data-periodo][aria-selected="true"]');
    if (selecionada) periodo = selecionada.getAttribute("data-periodo");
    var el = function (s) { return sim.querySelector(s); };
    var brl = function (c) { return "R$ " + (c / 100).toFixed(2).replace(".", ","); };

    function calcular() {
      var p = precos[periodo];
      var total = n === 1 ? p.titular : p.familia + Math.max(0, n - 5) * p.extra;
      return {
        total: total,
        porPessoa: Math.round(total / n),
        cartao: n === 1 ? "Cartão Essencial" : n <= 5 ? "Cartão Plus" : "Cartão Plus + " + (n - 5) + (n - 5 === 1 ? " pessoa a mais" : " pessoas a mais"),
        chave: "checkout." + periodo + "." + (n === 1 ? "titular" : "familia"),
        periodo: periodo === "anual" ? brl(total * 12) + " por ano" : periodo === "trimestral" ? brl(total * 3) + " por trimestre" : "Cobrança mensal"
      };
    }
    function mostrar() {
      var r = calcular();
      el("[data-sim-n]").textContent = n;
      el("[data-sim-rotulo]").textContent = n === 1 ? "pessoa" : "pessoas";
      el("[data-sim-cartao]").textContent = r.cartao;
      el("[data-sim-pp]").textContent = brl(r.porPessoa);
      el("[data-sim-total]").textContent = brl(r.total);
      el("[data-sim-periodo]").textContent = r.periodo;
      el("[data-sim-forma]").textContent = periodo;
      el('[data-sim="-"]').disabled = n <= 1;
      el('[data-sim="+"]').disabled = n >= MAX;
      var url = resolve(r.chave);
      el("[data-sim-escolher]").href = url || "#";
    }
    sim.querySelectorAll("[data-sim]").forEach(function (b) {
      b.addEventListener("click", function () {
        n = Math.min(MAX, Math.max(1, n + (b.getAttribute("data-sim") === "+" ? 1 : -1)));
        mostrar();
      });
    });
    el("[data-sim-escolher]").addEventListener("click", function (ev) {
      var r = calcular();
      var url = resolve(r.chave);
      var extra = n > 5 ? " Inclua as " + (n - 5) + " pessoa(s) a mais no checkout." : "";
      if (!PREVIEW && url) return; // em produção segue para o checkout
      ev.preventDefault();
      avisar(url ? "Protótipo: em produção abre o checkout do " + r.cartao.replace("Cartão ", "").split(" +")[0] + " (" + periodo + ")." + extra : "Protótipo: link do checkout ainda não definido.");
    });
    document.addEventListener("medimed:periodo", function (ev) { periodo = ev.detail; mostrar(); });
    mostrar();
  });
})();
