// Promoção: quem se cadastra até 31/01/2027 (Bahia) ganha 30 dias. Depois volta a 7 sozinho.
// O prazo de verdade é definido no banco (profiles.trial_ate); aqui só mudam os textos.
window.DIAS_TESTE = Date.now() < Date.parse('2027-02-01T00:00:00-03:00') ? 30 : 7;
if (window.DIAS_TESTE !== 7) {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    if (n.parentNode.nodeName !== 'SCRIPT') n.nodeValue = n.nodeValue.replace(/\b7 dias\b/g, window.DIAS_TESTE + ' dias');
  }
}
