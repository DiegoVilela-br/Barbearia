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

// Horário de funcionamento: 0 = domingo ... 6 = sábado. null = fechado.
const HORARIOS = [
  null,                 // domingo
  null,                 // segunda
  { abre: 9, fecha: 19 },
  { abre: 9, fecha: 19 },
  { abre: 9, fecha: 19 },
  { abre: 9, fecha: 19 },
  { abre: 8, fecha: 17 }, // sábado
];
const NOMES_DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

function atualizarStatus() {
  const agora = new Date();
  const hoje = HORARIOS[agora.getDay()];
  const horaAtual = agora.getHours() + agora.getMinutes() / 60;
  const status = document.getElementById('status-horario');

  if (hoje && horaAtual >= hoje.abre && horaAtual < hoje.fecha) {
    status.textContent = `Aberto agora · fecha às ${hoje.fecha}h`;
    status.className = 'status aberto';
    return;
  }

  // Fechado: procura o próximo dia de funcionamento.
  for (let i = 0; i < 7; i++) {
    const dia = HORARIOS[(agora.getDay() + i) % 7];
    if (dia && (i > 0 || horaAtual < dia.abre)) {
      const quando = i === 0 ? 'hoje' : i === 1 ? 'amanhã' : NOMES_DIAS[(agora.getDay() + i) % 7];
      status.textContent = `Fechado no momento · abre ${quando} às ${dia.abre}h`;
      break;
    }
  }
  status.className = 'status fechado';
}

atualizarStatus();
setInterval(atualizarStatus, 60000);

// compartilhar.js — botão de compartilhar o site

const botaoCompartilhar = document.getElementById('compartilhar');
const statusCompartilhar = document.getElementById('compartilhar-status');

botaoCompartilhar.addEventListener('click', async () => {
  const dados = {
    title: 'Burger Haven',
    text: 'Conheça a Burger Haven — hambúrgueres artesanais!',
    url: window.location.href,
  };

  if (navigator.share) {
    try {
      await navigator.share(dados);
    } catch {
      // A pessoa fechou a janela sem compartilhar: não é erro.
    }
  } else {
    await navigator.clipboard.writeText(dados.url);
    statusCompartilhar.textContent = 'Link copiado!';
    setTimeout(() => { statusCompartilhar.textContent = ''; }, 3000);
  }
});