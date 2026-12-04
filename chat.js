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

  var db = null;
  var userId = null;
  var sampleMessages = Array.prototype.slice.call(inner.querySelectorAll('.msg'));

  sampleMessages.forEach(function (node) { node.setAttribute('data-sample', 'true'); });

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

  /* ---------- Integração opcional com o Supabase (modo local preservado) ---------- */

  function whenSupabaseReady(callback, attempts) {
    var client = window.lumeSupabase;
    if (typeof client !== 'undefined' || attempts <= 0) {
      callback(client || null);
      return;
    }
    window.setTimeout(function () { whenSupabaseReady(callback, attempts - 1); }, 100);
  }

  function thenable(promise, onSuccess, onError) {
    if (!promise || typeof promise.then !== 'function') return;
    try {
      promise.then(function (result) {
        try { onSuccess(result); } catch (error) { /* erro silencioso */ }
      }, function () {
        if (onError) { try { onError(); } catch (error) { /* erro silencioso */ } }
      });
    } catch (error) { /* erro silencioso */ }
  }

  function quietly(fn) {
    try { return fn(); } catch (error) { return null; }
  }

  function safeImageUrl(url, fallback) {
    if (typeof url !== 'string' || !url) return fallback;
    var base = quietly(function () { return String((db && db.supabaseUrl) || ''); }) || '';
    if (base && url.indexOf(base) === 0) return url;
    if (url.charAt(0) === '/' && url.charAt(1) !== '/') return url;
    return fallback;
  }

  function onAuthenticated(user) {
    userId = user && user.id ? user.id : null;
    loadMessages();
    loadPanel();
  }

  function tryAnonymous(auth) {
    if (!auth || typeof auth.signInAnonymously !== 'function') return null;
    var result = quietly(function () { return auth.signInAnonymously(); });
    thenable(result, function (response) {
      var user = response && response.data ? response.data.user : null;
      if (user && user.id) onAuthenticated(user);
    });
    return result;
  }

  function connect() {
    whenSupabaseReady(function (client) {
      if (!client || !client.auth) return; // sem banco: modo local
      db = client;
      var auth = client.auth;
      if (typeof auth.getUser !== 'function') { tryAnonymous(auth); return; }
      var result = quietly(function () { return auth.getUser(); });
      thenable(result, function (response) {
        var user = response && response.data ? response.data.user : null;
        if (user && user.id) onAuthenticated(user);
        else tryAnonymous(auth);
      }, function () { tryAnonymous(auth); });
      if (!result) tryAnonymous(auth);
    }, 50);
  }

  function loadMessages() {
    if (!db || typeof db.from !== 'function') return;
    var query = quietly(function () {
      return db.from('messages_lume')
        .select('id, role, content, created_at')
        .order('created_at', { ascending: true })
        .limit(200);
    });
    thenable(query, function (response) {
      var rows = response && response.data ? response.data : [];
      if (!rows.length) return; // mantém as mensagens de exemplo
      sampleMessages.forEach(function (node) {
        if (node.parentNode) node.parentNode.removeChild(node);
      });
      rows.forEach(function (row) { addMessage(row.content, row.role === 'user'); });
    });
  }

  function makeImage(url, fallback) {
    var img = document.createElement('img');
    img.src = safeImageUrl(url, fallback);
    img.alt = '';
    return img;
  }

  function loadTransactions() {
    var query = quietly(function () {
      return db.from('transactions_lume')
        .select('description, category, occurred_on, amount_cents, logo_url')
        .order('occurred_on', { ascending: false })
        .limit(6);
    });
    thenable(query, function (response) {
      var rows = response && response.data ? response.data : [];
      if (!rows.length) return;
      var card = document.querySelector('.insights-panel .panel-card');
      if (!card) return;
      Array.prototype.slice.call(card.querySelectorAll('.tx')).forEach(function (node) {
        if (node.parentNode) node.parentNode.removeChild(node);
      });
      rows.forEach(function (row, index) {
        var tx = document.createElement('div');
        tx.className = 'tx';
        var info = document.createElement('div');
        var strong = document.createElement('strong');
        strong.textContent = row.description || 'Transação';
        var span = document.createElement('span');
        span.textContent = [row.category, row.occurred_on].filter(Boolean).join(' · ');
        var amount = document.createElement('b');
        var cents = Math.abs(Number(row.amount_cents || 0)) / 100;
        amount.textContent = '− R$ ' + cents.toFixed(2).replace('.', ',');
        info.appendChild(strong);
        info.appendChild(span);
        tx.appendChild(makeImage(row.logo_url, 'assets/tx-logo-' + ((index % 2) + 1) + '.webp'));
        tx.appendChild(info);
        tx.appendChild(amount);
        card.appendChild(tx);
      });
    });
  }

  function loadInsights() {
    var query = quietly(function () {
      return db.from('insights_lume')
        .select('title, description, image_url, metric_pct')
        .limit(6);
    });
    thenable(query, function (response) {
      var rows = response && response.data ? response.data : [];
      if (!rows.length) return;
      var card = document.querySelectorAll('.insights-panel .panel-card')[1];
      if (!card) return;
      Array.prototype.slice.call(card.querySelectorAll('.insight-card')).forEach(function (node) {
        if (node.parentNode) node.parentNode.removeChild(node);
      });
      rows.forEach(function (row, index) {
        var item = document.createElement('div');
        item.className = 'insight-card';
        var info = document.createElement('div');
        var strong = document.createElement('strong');
        strong.textContent = (row.title || 'Insight') + (row.metric_pct != null ? ' · ' + row.metric_pct + '%' : '');
        var span = document.createElement('span');
        span.textContent = row.description || 'Demonstração visual com dados do Supabase.';
        info.appendChild(strong);
        info.appendChild(span);
        item.appendChild(makeImage(row.image_url, 'assets/insights.webp'));
        item.appendChild(info);
        card.appendChild(item);
      });
    });
  }

  function loadAgents() {
    var query = quietly(function () {
      return db.from('agents_lume').select('name, action, avatar_url').limit(10);
    });
    thenable(query, function (response) {
      var rows = response && response.data ? response.data : [];
      if (!rows.length) return;
      var panel = document.querySelector('.insights-panel');
      var cards = panel ? panel.querySelectorAll('.panel-card') : [];
      var card = document.querySelector('#agents-from-supabase');
      if (!card) {
        card = document.createElement('section');
        card.className = 'panel-card';
        card.id = 'agents-from-supabase';
        var heading = document.createElement('h2');
        heading.textContent = 'Agentes (EXEMPLO / SUPABASE)';
        card.appendChild(heading);
        if (panel) panel.insertBefore(card, cards[2] || null);
      }
      Array.prototype.slice.call(card.querySelectorAll('.agent-chip')).forEach(function (node) {
        if (node.parentNode) node.parentNode.removeChild(node);
      });
      rows.forEach(function (row, index) {
        var chip = document.createElement('span');
        chip.className = 'agent-chip';
        var strong = document.createElement('strong');
        strong.textContent = row.name || 'Agente';
        chip.appendChild(makeImage(row.avatar_url, 'assets/agent-' + ['marie', 'einstein', 'galileu'][index % 3] + '.webp'));
        chip.appendChild(strong);
        chip.appendChild(document.createTextNode(' · ' + (row.action || 'ativo')));
        card.appendChild(chip);
      });
    });
  }

  function loadPanel() {
    if (!db || typeof db.from !== 'function') return;
    loadTransactions();
    loadInsights();
    loadAgents();
  }

  function persistMessage(text) {
    if (!db || typeof db.from !== 'function') return;
    var result = quietly(function () {
      return db.from('messages_lume').insert({
        profile_id: userId || null,
        role: 'user',
        content: text
      });
    });
    thenable(result, function () { /* gravado */ });
  }

  function send(text) {
    var clean = String(text || '').trim();
    if (!clean) return;
    addMessage(clean, true);
    persistMessage(clean);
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

  connect();
})();
