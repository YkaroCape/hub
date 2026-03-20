// ── RECOLHER/EXPANDIR PAINÉIS ──
function alternarPainel(id){
  const cartao = document.getElementById(id);
  cartao.classList.toggle('recolhido');
}

// ── RELÓGIO ──
function atualizarRelogio(){
  const agora = new Date();
  document.getElementById('horario').textContent =
    String(agora.getHours()).padStart(2,'0') + ':' +
    String(agora.getMinutes()).padStart(2,'0') + ':' +
    String(agora.getSeconds()).padStart(2,'0');
  document.getElementById('dataAtual').textContent =
    String(agora.getDate()).padStart(2,'0') + '/' +
    String(agora.getMonth()+1).padStart(2,'0') + '/' +
    agora.getFullYear() + ' — BRT';
}
setInterval(atualizarRelogio, 1000); atualizarRelogio();

// ── CONTADOR DE ÚLTIMO ACESSO ──
let minutosDesdeUltimoAcesso = 0;
setInterval(() => {
  minutosDesdeUltimoAcesso++;
  document.getElementById('ultimoAcesso').textContent = minutosDesdeUltimoAcesso + ' MIN ATRÁS';
}, 60000);

// ── PONTEIRO PERSONALIZADO ──
const eDispositivoTouch = window.matchMedia('(hover:none)').matches;
const ponteiro     = document.getElementById('ponteiro');
const ponteiroAnel = document.getElementById('ponteiro-anel');
let mousePosX = 0, mousePosY = 0, anelPosX = 0, anelPosY = 0;

if(!eDispositivoTouch){
  document.addEventListener('mousemove', e => {
    mousePosX = e.clientX;
    mousePosY = e.clientY;
    ponteiro.style.left = mousePosX + 'px';
    ponteiro.style.top  = mousePosY + 'px';
    document.getElementById('coordenadas').textContent =
      'X:' + String(mousePosX).padStart(4,'0') +
      ' Y:' + String(mousePosY).padStart(4,'0');
  });

  // animação suavizada do anel
  (function animarAnel(){
    anelPosX += (mousePosX - anelPosX) * .11;
    anelPosY += (mousePosY - anelPosY) * .11;
    ponteiroAnel.style.left = anelPosX + 'px';
    ponteiroAnel.style.top  = anelPosY + 'px';
    requestAnimationFrame(animarAnel);
  })();

  // efeito hover nos elementos interativos
  document.querySelectorAll('.no-acesso:not(.no-desativado), .usuario-chip, .item-suporte, .cartao-destaque, .cabecalho-painel').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('hov'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('hov'));
  });

  // dica flutuante (tooltip)
  const dicaFlutuante = document.getElementById('dica-flutuante');
  document.querySelectorAll('[data-tip]').forEach(elemento => {
    elemento.addEventListener('mouseenter', () => {
      dicaFlutuante.textContent = elemento.dataset.tip;
      dicaFlutuante.classList.add('visivel');
    });
    elemento.addEventListener('mousemove', e => {
      dicaFlutuante.style.left = (e.clientX + 16) + 'px';
      dicaFlutuante.style.top  = (e.clientY - 10) + 'px';
    });
    elemento.addEventListener('mouseleave', () => dicaFlutuante.classList.remove('visivel'));
  });
}

// ── CANVAS DE PARTÍCULAS ──
const telaFundo = document.getElementById('tela-fundo');
const contexto  = telaFundo.getContext('2d');

function ajustarTamanhoTela(){
  telaFundo.width  = innerWidth;
  telaFundo.height = innerHeight;
}
ajustarTamanhoTela();
window.addEventListener('resize', ajustarTamanhoTela);

const TOTAL_PARTICULAS = eDispositivoTouch ? 32 : 68;
const particulas = Array.from({ length: TOTAL_PARTICULAS }, () => ({
  x:  Math.random() * innerWidth,
  y:  Math.random() * innerHeight,
  vx: (Math.random() - .5) * .38,
  vy: (Math.random() - .5) * .38,
  r:  Math.random() * 1.4 + .4,
  a:  Math.random() * .35 + .1
}));

function obterCentro(el){
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

function desenharFrame(timestamp){
  contexto.clearRect(0, 0, telaFundo.width, telaFundo.height);

  // mover e desenhar partículas
  particulas.forEach(p => {
    p.x += p.vx; p.y += p.vy;
    if(p.x < 0 || p.x > telaFundo.width)  p.vx *= -1;
    if(p.y < 0 || p.y > telaFundo.height) p.vy *= -1;
    if(!eDispositivoTouch){
      const dx = mousePosX - p.x, dy = mousePosY - p.y;
      const distMouse = Math.hypot(dx, dy);
      if(distMouse < 170){ p.vx += dx * .0001; p.vy += dy * .0001; }
    }
    const velocidade = Math.hypot(p.vx, p.vy);
    if(velocidade > 1.05){ p.vx /= velocidade; p.vy /= velocidade; }
  });

  // linhas entre partículas próximas — verde
  for(let i = 0; i < particulas.length; i++){
    for(let j = i + 1; j < particulas.length; j++){
      const dist = Math.hypot(particulas[i].x - particulas[j].x, particulas[i].y - particulas[j].y);
      if(dist < 110){
        contexto.strokeStyle = `rgba(0,200,80,${(1 - dist/110) * .18})`;
        contexto.lineWidth = .6;
        contexto.beginPath();
        contexto.moveTo(particulas[i].x, particulas[i].y);
        contexto.lineTo(particulas[j].x, particulas[j].y);
        contexto.stroke();
      }
    }
    // linha do mouse até partícula — verde brilhante
    if(!eDispositivoTouch){
      const distMouse = Math.hypot(particulas[i].x - mousePosX, particulas[i].y - mousePosY);
      if(distMouse < 160){
        contexto.strokeStyle = `rgba(0,255,136,${(1 - distMouse/160) * .32})`;
        contexto.lineWidth = .9;
        contexto.beginPath();
        contexto.moveTo(particulas[i].x, particulas[i].y);
        contexto.lineTo(mousePosX, mousePosY);
        contexto.stroke();
      }
    }
    // ponto da partícula — verde neon
    contexto.beginPath();
    contexto.arc(particulas[i].x, particulas[i].y, particulas[i].r, 0, Math.PI * 2);
    contexto.fillStyle = `rgba(0,230,100,${particulas[i].a})`;
    contexto.fill();
  }

  // linhas animadas entre hub e nós — verde com brilho
  const hubEl       = document.getElementById('hub-central');
  const nosDeAcesso = [...document.querySelectorAll('.no-acesso')];
  const centroHub   = obterCentro(hubEl);

  nosDeAcesso.forEach((no, i) => {
    const centroNo    = obterCentro(no);
    const eDesativado = no.classList.contains('no-desativado');
    const opacidade   = eDesativado ? .07 : .45;

    contexto.save();
    contexto.setLineDash([6, 8]);
    contexto.lineDashOffset = -(timestamp / 55) % 14;

    const gradienteLinha = contexto.createLinearGradient(centroHub.x, centroHub.y, centroNo.x, centroNo.y);
    gradienteLinha.addColorStop(0,   `rgba(0,200,80,${opacidade})`);
    gradienteLinha.addColorStop(.5,  `rgba(0,255,136,${opacidade * .8})`);
    gradienteLinha.addColorStop(1,   `rgba(0,180,60,${opacidade * .4})`);

    contexto.strokeStyle = gradienteLinha;
    contexto.lineWidth   = eDesativado ? .6 : 1.2;
    contexto.beginPath();
    contexto.moveTo(centroHub.x, centroHub.y);
    contexto.lineTo(centroNo.x, centroNo.y);
    contexto.stroke();
    contexto.restore();

    // ponto de energia percorrendo a linha — verde brilhante
    if(!eDesativado){
      const progresso = ((timestamp / 950 + i * .27) % 1);
      const px = centroHub.x + (centroNo.x - centroHub.x) * progresso;
      const py = centroHub.y + (centroNo.y - centroHub.y) * progresso;
      contexto.save();
      contexto.beginPath();
      contexto.arc(px, py, 2.5, 0, Math.PI * 2);
      contexto.fillStyle   = 'rgba(0,255,136,.95)';
      contexto.shadowBlur  = 10;
      contexto.shadowColor = 'rgba(0,255,136,.9)';
      contexto.fill();
      contexto.restore();
    }
  });

  // linhas do mouse ao hub e aos nós ativos — verde suave
  if(!eDispositivoTouch){
    const distHub = Math.hypot(mousePosX - centroHub.x, mousePosY - centroHub.y);
    if(distHub < 340){
      const alpha = (1 - distHub / 340) * .22;
      contexto.save();
      contexto.setLineDash([3, 9]);
      contexto.strokeStyle = `rgba(0,200,80,${alpha})`;
      contexto.lineWidth   = .8;
      contexto.beginPath();
      contexto.moveTo(centroHub.x, centroHub.y);
      contexto.lineTo(mousePosX, mousePosY);
      contexto.stroke();
      contexto.restore();
    }
    nosDeAcesso.forEach(no => {
      if(no.classList.contains('no-desativado')) return;
      const centroNo = obterCentro(no);
      const distNo   = Math.hypot(mousePosX - centroNo.x, mousePosY - centroNo.y);
      if(distNo < 145){
        const alpha = (1 - distNo / 145) * .38;
        contexto.save();
        contexto.strokeStyle = `rgba(0,255,136,${alpha})`;
        contexto.lineWidth   = 1;
        contexto.beginPath();
        contexto.moveTo(centroNo.x, centroNo.y);
        contexto.lineTo(mousePosX, mousePosY);
        contexto.stroke();
        contexto.restore();
      }
    });
  }

  requestAnimationFrame(desenharFrame);
}
requestAnimationFrame(desenharFrame);