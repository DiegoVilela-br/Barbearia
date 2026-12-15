// main.js — Navalha & Estilo

// Animação de entrada: cada seção surge quando entra na tela.
const observador = new IntersectionObserver((entradas) => {
  entradas.forEach((entrada) => {
    if (entrada.isIntersecting) {
      entrada.target.classList.add('visivel');
      observador.unobserve(entrada.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.revelar').forEach((secao) => {
  observador.observe(secao);
});

// Agendamento: cada botão abre o WhatsApp com a mensagem pronta.
// Número vazio = demonstração; com cliente real, entra o número aqui.
const WHATSAPP_NUMERO = '';

document.querySelectorAll('.agendar').forEach((botao) => {
  botao.addEventListener('click', () => {
    const mensagem = `Olá! Vim pelo site da Navalha & Estilo e quero agendar: ${botao.dataset.servico}. Quais horários você tem?`;
    const url = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagem)}`;
    window.open(url, '_blank', 'noopener');
  });
});