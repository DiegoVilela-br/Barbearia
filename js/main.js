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

// Cartões de serviço levam ao agendamento em etapas, já com o serviço escolhido.
document.querySelectorAll('.agendar').forEach((botao) => {
  botao.addEventListener('click', () => {
    const opcoes = document.querySelectorAll('#opcoes-servico .opcao');
    opcoes.forEach((opcao) => {
      if (opcao.textContent.startsWith(botao.dataset.servico)) opcao.click();
    });
    document.getElementById('agendar').scrollIntoView({ behavior: 'smooth' });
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

// ---------- Agendamento em etapas ----------
const SERVICOS = [
    { nome: 'Corte clássico', preco: 45, duracao: 40 },
    { nome: 'Barba desenhada', preco: 35, duracao: 30 },
    { nome: 'Corte + barba', preco: 70, duracao: 60 },
    { nome: 'Pigmentação', preco: 50, duracao: 30 },
];
const BARBEIROS = ['Lucas Ferreira', 'Gabriel Santos', 'Rafael Lima', 'Matheus Alves'];

const escolha = { servico: null, barbeiro: null, dia: null, hora: null };

function atualizarResumo() {
    document.getElementById('resumo-servico').textContent =
        escolha.servico ? `${escolha.servico.nome} · ${escolha.servico.duracao} min` : '—';
    document.getElementById('resumo-barbeiro').textContent = escolha.barbeiro || '—';
    document.getElementById('resumo-quando').textContent =
        escolha.dia && escolha.hora ? `${escolha.dia.rotulo} às ${escolha.hora}` : '—';
    document.getElementById('resumo-total').textContent =
        escolha.servico ? `R$ ${escolha.servico.preco}` : 'R$ 0';
    document.getElementById('confirmar').disabled =
        !(escolha.servico && escolha.barbeiro && escolha.dia && escolha.hora);
}

function criarOpcoes(idContainer, itens, rotulo, aoEscolher) {
    const container = document.getElementById(idContainer);
    itens.forEach((item) => {
        const botao = document.createElement('button');
        botao.type = 'button';
        botao.className = 'opcao';
        botao.textContent = rotulo(item);
        botao.addEventListener('click', () => {
            container.querySelectorAll('.opcao').forEach((b) => b.classList.remove('selecionada'));
            botao.classList.add('selecionada');
            aoEscolher(item);
            atualizarResumo();
        });
        container.appendChild(botao);
    });
}

criarOpcoes('opcoes-servico', SERVICOS,
    (s) => `${s.nome} · R$ ${s.preco}`,
    (s) => { escolha.servico = s; });

criarOpcoes('opcoes-barbeiro', BARBEIROS,
    (b) => b,
    (b) => { escolha.barbeiro = b; });

function gerarDias() {
    const dias = [];
    const hoje = new Date();
    for (let i = 0; dias.length < 6 && i < 14; i++) {
        const data = new Date(hoje);
        data.setDate(hoje.getDate() + i);
        const horario = HORARIOS[data.getDay()];
        if (!horario) continue; // domingo e segunda: fechado
        const nomeDia = NOMES_DIAS[data.getDay()];
        const rotulo = i === 0 ? 'hoje' : i === 1 ? 'amanhã' : nomeDia;
        dias.push({
            data,
            horario,
            rotulo: `${rotulo}, ${data.getDate()}/${data.getMonth() + 1}`,
        });
    }
    return dias;
}

function mostrarHoras(dia) {
    const container = document.getElementById('opcoes-hora');
    container.innerHTML = '';
    const agora = new Date();
    const horas = [];
    for (let h = dia.horario.abre; h < dia.horario.fecha; h++) {
        const ehHoje = dia.data.toDateString() === agora.toDateString();
        if (ehHoje && h <= agora.getHours()) continue; // não oferece hora que já passou
        horas.push(`${h}:00`);
    }
    criarOpcoes('opcoes-hora', horas, (h) => h, (h) => { escolha.hora = h; });
}

criarOpcoes('opcoes-dia', gerarDias(),
    (d) => d.rotulo,
    (d) => { escolha.dia = d; escolha.hora = null; mostrarHoras(d); });

document.getElementById('confirmar').addEventListener('click', () => {
    const mensagem =
        `Olá! Vim pelo site da Navalha & Estilo e quero agendar:\n` +
        `Serviço: ${escolha.servico.nome} (R$ ${escolha.servico.preco})\n` +
        `Barbeiro: ${escolha.barbeiro}\n` +
        `Quando: ${escolha.dia.rotulo} às ${escolha.hora}\n` +
        `Pode confirmar esse horário?`;
    const url = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagem)}`;
    window.open(url, '_blank', 'noopener');
});

// Mapa dorme até o toque, para não prender a rolagem da página.
const mapa = document.querySelector('.mapa');
mapa.addEventListener('click', () => mapa.classList.add('ativo'));
mapa.addEventListener('mouseleave', () => mapa.classList.remove('ativo'));

// Instagram (demonstração, sem perfil real)
document.getElementById('instagram').addEventListener('click', () => {
    alert('Demonstração — num site real, este botão abriria o Instagram da barbearia.');
});