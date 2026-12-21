/*
 * Links das integrações existentes, num único lugar.
 * Valores lidos do site público em 11/12/2026. Confirmar antes de publicar.
 *
 * MODO_PREVIEW = true: os botões que levam a sistemas externos NÃO navegam.
 * Ao clicar, aparece um aviso mostrando para onde o botão vai em produção.
 * Na versão publicada, estes links serão definidos no servidor (PHP), em HTML.
 */
window.MEDIMED_PREVIEW = true;

window.MEDIMED_LINKS = {
  // Associado
  areaAssociado: "https://medimedsaude.com/app/area-do-associado",      // login CPF + senha (Intelek). Confirmar se /associado-v2/ substitui
  // Credenciado consulta se o associado está ativo (CPF)
  situacaoAssociado: "https://medimedsaude.com.br/situacao/",
  // Rede credenciada
  redeBusca: "https://medimedsaude.com/app/nova-rede-credenciada/inicio.php",
  redeEspecialidades: "https://medimedsaude.com.br/rede-credenciada-especialidades", // abriu em branco na verificação
  // Interno
  areaRestrita: "https://portalaviva.com/erp/erp/",
  // Contato
  whatsapp: "https://api.whatsapp.com/send?phone=5521999220029",
  // Formulários externos (Jotform)
  credenciamentoForm: "https://form.jotform.com/223415606037046",
  trabalheConosco: "https://form.jotform.com/232206547185658",
  // Afiliados (Lastlink): links não capturados. A CONFIRMAR
  afiliados: null,
  // Páginas legais do site atual (texto precisa ser migrado)
  termos: "https://www.medimedsaude.com/termos-e-condi%C3%A7%C3%B5es",
  privacidade: "https://www.medimedsaude.com/pol%C3%ADtica-de-privacidade",

  // Checkout Asaas da tabela nova (Titular e Titular + até 4 pessoas).
  // ATENÇÃO: enquanto a Medimed não enviar os links novos, aponta para os links
  // antigos Solo (titular) e Master (familia), que cobram os PREÇOS ANTIGOS.
  // Trocar antes de publicar.
  checkout: {
    anual:      { titular: "https://www.asaas.com/000/c/vgptdp5hs8mge2f9", familia: "https://www.asaas.com/000/c/1gnkl4fgcfn691ro" },
    trimestral: { titular: "https://www.asaas.com/000/c/tfdvyhuwo5igjhl8", familia: "https://www.asaas.com/000/c/bcuaewti0wonhzee" },
    mensal:     { titular: "https://www.asaas.com/000/c/bdcghiwfh11kjkrd", familia: "https://www.asaas.com/000/c/etkfkx5cvketxdvb" }
  },

  // Links antigos (Solo → Master), lidos do site atual em 11/12/2026. Só para referência.
  checkoutAntigo: {
    anual: {
      solo: "https://www.asaas.com/000/c/vgptdp5hs8mge2f9",
      duo: "https://www.asaas.com/000/c/817p629rhw8o3wn9",
      trio: "https://www.asaas.com/000/c/12qnbu22wblz98fw",
      tetra: "https://www.asaas.com/000/c/y6kspntfm5zkmztd",
      master: "https://www.asaas.com/000/c/1gnkl4fgcfn691ro"
    },
    trimestral: {
      solo: "https://www.asaas.com/000/c/tfdvyhuwo5igjhl8",
      duo: "https://www.asaas.com/000/c/dwge1vzt2bzgncsr",
      trio: "https://www.asaas.com/000/c/sd5uz7fijf3yq7vn",
      tetra: "https://www.asaas.com/000/c/3h7es4b92fqerzkz",
      master: "https://www.asaas.com/000/c/bcuaewti0wonhzee"
    },
    mensal: {
      solo: "https://www.asaas.com/000/c/bdcghiwfh11kjkrd",
      duo: "https://www.asaas.com/000/c/6o8quvd424m54ky8",
      trio: "https://www.asaas.com/000/c/z6l8vte3cj22q6ux",
      tetra: "https://www.asaas.com/000/c/ubdq64orwcwblq7m",
      master: "https://www.asaas.com/000/c/etkfkx5cvketxdvb"
    }
  }
};

/*
 * Medição e publicidade (LGPD): só carregam DEPOIS que a pessoa clica em "Aceitar"
 * no banner de cookies. Quem recusa não recebe nenhuma dessas tags.
 * No protótipo (MEDIMED_PREVIEW = true) nada é carregado.
 * GA4, Google Ads e os Pixels da Meta ficam configurados dentro do GTM, como hoje.
 */
window.MEDIMED_RASTREAMENTO = {
  gtm: "GTM-PVSRWLJ3"
};
