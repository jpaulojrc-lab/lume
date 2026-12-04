(function () {
  'use strict';

  var form = document.getElementById('composer');
  var input = document.getElementById('prompt');
  var thread = document.getElementById('thread');
  var inner = thread.querySelector('.thread__inner');
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var menuToggle = document.getElementById('menu-toggle');
  var sidebarClose = document.getElementById('sidebar-close');
  var scrim = document.getElementById('scrim');
  var sidebar = document.getElementById('sidebar');
  var sideItems = Array.prototype.slice.call(document.querySelectorAll('.side-item'));

  function replyFor(text) {
    var value = text.toLowerCase();
    var prefix = 'Simulação (exemplo): ';
    if (value.indexOf('cartão') !== -1 || value.indexOf('cartao') !== -1) {
      return prefix + 'nos dados fictícios, o cartão terminou o mês com R$ 1.284,00 em gastos. A maior parte foi em alimentação e transporte — posso detalhar qualquer categoria de exemplo.';
    }
    if (value.indexOf('conta') !== -1 || value.indexOf('banco') !== -1) {
      return prefix + '3 contas de exemplo, sincronizadas apenas nesta demonstração. Nenhuma conta real foi conectada.';
    }
    if (value.indexOf('economi') !== -1) {
      return prefix + 'nos dados fictícios, você já economizou 18% este mês. Um bom próximo passo de exemplo é reduzir pedidos de delivery para 2 por semana — isso pode economizar mais R$ 160,00 até o fim do mês.';
    }
    if (value.indexOf('invest') !== -1) {
      return prefix + 'com R$ 320,00 fictícios livres este mês, você poderia começar uma reserva de emergência. Os agentes de exemplo podem acompanhar esse objetivo ilustrativo.';
    }
    if (value.indexOf('delivery') !== -1 || value.indexOf('comida') !== -1) {
      return prefix + 'nos dados fictícios, você gastou R$ 486,00 com delivery este mês em 14 pedidos, 18% menos que no mês anterior.';
    }
    return prefix + 'analisei as transações de exemplo e encontrei um padrão ilustrativo: os gastos fictícios estão 18% menores que no mês passado. Quer que eu detalhe alguma categoria?';
  }

  function addMessage(text, fromUser) {
    var wrap = document.createElement('div');
    wrap.className = 'msg msg--' + (fromUser ? 'user' : 'lume');

    if (fromUser) {
      var userBubble = document.createElement('div');
      userBubble.className = 'bubble';
      userBubble.textContent = text;
      wrap.appendChild(userBubble);
    } else {
      var avatar = document.createElement('div');
      avatar.className = 'msg__avatar';
      avatar.setAttribute('aria-hidden', 'true');
      avatar.innerHTML = '<svg viewBox="0 0 32 32" fill="none"><path d="M10 7v18h13" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="23" cy="9" r="2.2" fill="currentColor"/></svg>';
      var body = document.createElement('div');
      body.className = 'msg__body';
      var name = document.createElement('div');
      name.className = 'msg__name';
      name.innerHTML = 'Lume <span>· agora</span>';
      var bubble = document.createElement('div');
      bubble.className = 'bubble';
      bubble.textContent = text;
      body.appendChild(name);
      body.appendChild(bubble);
      wrap.appendChild(avatar);
      wrap.appendChild(body);
    }

    inner.appendChild(wrap);
    thread.scrollTop = thread.scrollHeight;
  }

  function send(text) {
    var clean = String(text || '').trim();
    if (!clean) return;
    addMessage(clean, true);
    input.value = '';
    window.setTimeout(function () { addMessage(replyFor(clean), false); }, 250);
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    send(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () { send(chip.getAttribute('data-prompt')); });
  });

  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    sidebar.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  menuToggle.addEventListener('click', function () { setMenu(!document.body.classList.contains('menu-open')); });
  sidebarClose.addEventListener('click', function () { setMenu(false); menuToggle.focus(); });
  scrim.addEventListener('click', function () { setMenu(false); });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && document.body.classList.contains('menu-open')) {
      setMenu(false);
      menuToggle.focus();
    }
  });

  sideItems.forEach(function (item) {
    item.addEventListener('click', function () {
      sideItems.forEach(function (other) {
        other.classList.remove('is-active');
        other.removeAttribute('aria-current');
      });
      item.classList.add('is-active');
      item.setAttribute('aria-current', 'page');
      var label = item.textContent.trim();
      addMessage('Esta é uma demonstração visual. A seção ' + label + ' não contém dados reais.', false);
      if (window.matchMedia('(max-width: 760px)').matches) setMenu(false);
    });
  });
})();
