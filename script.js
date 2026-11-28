

/* ==========================================
   VIDA EM ORDEM 3.3
   SISTEMA PRINCIPAL
========================================== */

const $ = id => document.getElementById(id);
const KEY = 'vida_em_ordem_v3';

let balanceVisible = true;

function emptyData() {
  return {
    transactions: [],
    bills: [],
    events: [],
    goals: [],
    habits: [],
    cards: [],
    routines: [],
    salary5: 0,
    salary20: 0
  };
}

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    const defaults = emptyData();

    if (!saved || typeof saved !== 'object') return defaults;

    Object.keys(defaults).forEach(key => {
      if (Array.isArray(defaults[key])) {
        if (!Array.isArray(saved[key])) saved[key] = [];
      } else if (saved[key] === undefined) {
        saved[key] = defaults[key];
      }
    });

    return { ...defaults, ...saved };
  } catch (error) {
    console.error('Erro ao carregar dados:', error);
    return emptyData();
  }
}

let data = loadData();


/* ==========================================
   FUNÇÕES AUXILIARES
========================================== */

function save() {
  localStorage.setItem(KEY, JSON.stringify(data));
  render();
}

function money(value) {
  return Number(value || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

function dateToday() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function formatDate(date) {
  if (!date) return '';

  return new Date(date + 'T12:00:00').toLocaleDateString('pt-BR');
}

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[c]);
}

function id() {
  return Date.now().toString(36) +
    Math.random().toString(36).slice(2);
}


/* ==========================================
   NAVEGAÇÃO
========================================== */

window.navigate = function(page) {
  document.querySelectorAll('.page').forEach(section => {
    section.classList.remove('active');
  });

  document.querySelectorAll('.nav-item').forEach(button => {
    button.classList.remove('active');
  });

  $(page)?.classList.add('active');

  document.querySelector(
    `.nav-item[data-page="${page}"]`
  )?.classList.add('active');

  window.scrollTo({ top: 0, behavior: 'smooth' });

  render();
};

document.querySelectorAll('.nav-item').forEach(button => {
  button.addEventListener('click', () => {
    navigate(button.dataset.page);
  });
});


/* ==========================================
   SALDO
========================================== */

window.toggleBalance = function() {
  balanceVisible = !balanceVisible;
  render();
};


/* ==========================================
   CADASTROS
========================================== */

function addTransaction(event) {
  event.preventDefault();

  data.transactions.push({
    id: id(),
    description: $('description').value.trim(),
    amount: Number($('amount').value),
    type: $('type').value,
    date: $('transactionDate').value
  });

  event.target.reset();
  $('transactionDate').value = dateToday();

  save();
}

function addBill(event) {
  event.preventDefault();

  data.bills.push({
    id: id(),
    name: $('billName').value.trim(),
    amount: Number($('billAmount').value),
    date: $('billDate').value,
    paid: false
  });

  event.target.reset();
  save();
}

function addEvent(event) {
  event.preventDefault();

  data.events.push({
    id: id(),
    name: $('eventName').value.trim(),
    date: $('eventDate').value,
    time: $('eventTime').value
  });

  event.target.reset();
  $('eventDate').value = dateToday();

  save();
}

function addGoal(event) {
  event.preventDefault();

  data.goals.push({
    id: id(),
    name: $('goalName').value.trim(),
    target: Number($('goalTarget').value),
    saved: 0
  });

  event.target.reset();
  save();
}

function addHabit(event) {
  event.preventDefault();

  const name = $('habitName').value.trim();

  if (!name) return;

  if (data.habits.some(h =>
    h.name.toLowerCase() === name.toLowerCase()
  )) {
    alert('Esse hábito já existe.');
    return;
  }

  data.habits.push({
    id: id(),
    name,
    completed: []
  });

  event.target.reset();
  save();
}

function addCard(event) {
  event.preventDefault();

  data.cards.push({
    id: id(),
    name: $('cardName').value.trim(),
    limit: Number($('cardLimit').value),
    closing: Number($('cardClosing').value),
    due: Number($('cardDue').value)
  });

  event.target.reset();
  save();
}

function saveSalary(event) {
  event.preventDefault();

  data.salary5 = Number($('salary5').value || 0);
  data.salary20 = Number($('salary20').value || 0);

  save();

  alert('Pagamentos salvos!');
}


/* ==========================================
   EXCLUSÃO CENTRAL
========================================== */

window.removeItem = function(collection, itemId) {
  const allowed = [
    'transactions',
    'bills',
    'events',
    'goals',
    'habits',
    'cards'
  ];

  if (!allowed.includes(collection)) {
    console.error('Categoria inválida:', collection);
    return;
  }

  if (!Array.isArray(data[collection])) {
    alert('Não foi possível localizar essa lista.');
    return;
  }

  const exists = data[collection].some(item =>
    String(item.id) === String(itemId)
  );

  if (!exists) {
    alert('Registro não encontrado.');
    return;
  }

  if (!confirm('Tem certeza de que deseja excluir este registro?')) {
    return;
  }

  data[collection] = data[collection].filter(item =>
    String(item.id) !== String(itemId)
  );

  save();

  console.log('Registro excluído:', collection, itemId);
};


/* ==========================================
   EXCLUSÃO DE ROTINAS
========================================== */

window.removeRoutine = function(itemId) {
  if (!Array.isArray(data.routines)) return;

  const exists = data.routines.some(item =>
    String(item.id) === String(itemId)
  );

  if (!exists) {
    alert('Atividade não encontrada.');
    return;
  }

  if (!confirm('Deseja realmente excluir esta atividade?')) {
    return;
  }

  data.routines = data.routines.filter(item =>
    String(item.id) !== String(itemId)
  );

  save();
};


/* ==========================================
   AÇÕES DOS REGISTROS
========================================== */

window.toggleBill = function(itemId) {
  const bill = data.bills.find(item =>
    String(item.id) === String(itemId)
  );

  if (!bill) return;

  bill.paid = !bill.paid;
  save();
};

window.addGoalMoney = function(itemId) {
  const goal = data.goals.find(item =>
    String(item.id) === String(itemId)
  );

  if (!goal) return;

  const amount = Number(
    prompt('Quanto deseja adicionar à meta?')
  );

  if (!Number.isFinite(amount) || amount <= 0) return;

  goal.saved = Number(goal.saved || 0) + amount;

  save();
};

window.toggleHabit = function(itemId) {
  const habit = data.habits.find(item =>
    String(item.id) === String(itemId)
  );

  if (!habit) return;

  const today = dateToday();

  habit.completed ||= [];

  habit.completed = habit.completed.includes(today)
    ? habit.completed.filter(date => date !== today)
    : [...habit.completed, today];

  save();
};


/* ==========================================
   RENDER - MOVIMENTAÇÕES
========================================== */

function renderTransactions() {
  const sorted = [...data.transactions].sort((a, b) =>
    (b.date || '').localeCompare(a.date || '')
  );

  const html = sorted.map(t => `
    <div class="entry">
      <div>
        <strong>${escapeHTML(t.description)}</strong>
        <small>${formatDate(t.date)}</small>
      </div>

      <div>
        <strong class="${t.type === 'income' ? 'positive' : 'negative'}">
          ${t.type === 'income' ? '+' : '-'} ${money(t.amount)}
        </strong>

        <button onclick="removeItem('transactions','${t.id}')">
          Excluir
        </button>
      </div>
    </div>
  `).join('') ||
    '<p class="muted">Nenhuma movimentação cadastrada.</p>';

  if ($('transactionsList')) {
    $('transactionsList').innerHTML = html;
  }

  if ($('recentTransactions')) {
    $('recentTransactions').innerHTML = sorted.slice(0, 4).map(t => `
      <div class="entry">
        <div>
          <strong>${escapeHTML(t.description)}</strong>
          <small>${formatDate(t.date)}</small>
        </div>

        <strong class="${t.type === 'income' ? 'positive' : 'negative'}">
          ${t.type === 'income' ? '+' : '-'}${money(t.amount)}
        </strong>
      </div>
    `).join('') ||
      '<p class="muted">Suas movimentações aparecerão aqui.</p>';
  }
}


/* ==========================================
   RENDER - CONTAS
========================================== */

function renderBills() {
  if (!$('billsList')) return;

  $('billsList').innerHTML = data.bills.map(b => `
    <div class="entry">
      <div>
        <strong>${escapeHTML(b.name)}</strong>
        <small>
          ${formatDate(b.date)} · ${b.paid ? 'Paga' : 'Pendente'}
        </small>
        <strong>${money(b.amount)}</strong>
      </div>

      <div>
        <button onclick="toggleBill('${b.id}')">
          ${b.paid ? 'Desfazer' : 'Pagar'}
        </button>

        <button onclick="removeItem('bills','${b.id}')">
          Excluir
        </button>
      </div>
    </div>
  `).join('') ||
    '<p class="muted">Nenhuma conta cadastrada.</p>';
}


/* ==========================================
   RENDER - AGENDA
========================================== */

function renderEvents() {
  if (!$('calendar')) return;

  const events = [...data.events].sort((a, b) =>
    ((a.date || '') + (a.time || '')).localeCompare(
      (b.date || '') + (b.time || '')
    )
  );

  $('calendar').innerHTML = events.map(e => `
    <div class="calendar-day">
      <div>
        <strong>${escapeHTML(e.name)}</strong>
        <br>
        <small>
          ${formatDate(e.date)} · ${escapeHTML(e.time || 'Sem horário')}
        </small>
      </div>

      <button class="small-button"
        onclick="removeItem('events','${e.id}')">
        Excluir
      </button>
    </div>
  `).join('') ||
    '<p class="muted">Nenhum compromisso agendado.</p>';
}


/* ==========================================
   RENDER - METAS
========================================== */

function renderGoals() {
  if (!$('goalsList')) return;

  $('goalsList').innerHTML = data.goals.map(g => {
    const target = Number(g.target || 0);
    const saved = Number(g.saved || 0);

    const percent = target > 0
      ? Math.min(100, saved / target * 100)
      : 0;

    return `
      <div class="panel">
        <div class="entry">
          <strong>${escapeHTML(g.name)}</strong>

          <button onclick="removeItem('goals','${g.id}')">
            Excluir
          </button>
        </div>

        <div class="progress">
          <span style="width:${percent}%"></span>
        </div>

        <small class="muted">
          ${money(saved)} de ${money(target)} · ${percent.toFixed(0)}%
        </small>

        <button class="primary-button"
          style="width:100%;margin-top:13px"
          onclick="addGoalMoney('${g.id}')">
          Adicionar valor
        </button>
      </div>
    `;
  }).join('') ||
    '<p class="muted">Você ainda não possui metas.</p>';
}


/* ==========================================
   RENDER - HÁBITOS
========================================== */

function renderHabits() {
  if (!$('habitsList')) return;

  $('habitsList').innerHTML = data.habits.map(h => {
    const checked = (h.completed || []).includes(dateToday());

    return `
      <div class="check-row">
        <input
          type="checkbox"
          ${checked ? 'checked' : ''}
          id="habit-${h.id}"
          onchange="toggleHabit('${h.id}')"
        >

        <label for="habit-${h.id}">
          ${escapeHTML(h.name)}
        </label>

        <button class="small-button"
          onclick="removeItem('habits','${h.id}')">
          ×
        </button>
      </div>
    `;
  }).join('') ||
    '<p class="muted">Adicione seu primeiro hábito.</p>';
}


/* ==========================================
   RENDER - CARTÕES
========================================== */

function renderCards() {
  if (!$('cardsList')) return;

  $('cardsList').innerHTML = data.cards.map(c => `
    <div class="panel">
      <div class="entry">
        <strong>${escapeHTML(c.name)}</strong>

        <button onclick="removeItem('cards','${c.id}')">
          Excluir
        </button>
      </div>

      <p class="muted">Limite: ${money(c.limit)}</p>

      <p class="muted">
        Fechamento: dia ${c.closing} · Vencimento: dia ${c.due}
      </p>
    </div>
  `).join('') ||
    '<p class="muted">Nenhum cartão cadastrado.</p>';
}


/* ==========================================
   RENDER - ESTATÍSTICAS
========================================== */

function renderStatistics() {
  const now = new Date();
  const months = [];

  for (let i = 5; i >= 0; i--) {
    const d = new Date(
      now.getFullYear(),
      now.getMonth() - i,
      1
    );

    const key =
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

    const income = data.transactions
      .filter(t => t.type === 'income' && (t.date || '').startsWith(key))
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    const expense = data.transactions
      .filter(t => t.type === 'expense' && (t.date || '').startsWith(key))
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    months.push({
      label: d.toLocaleDateString('pt-BR', { month: 'short' }),
      income,
      expense
    });
  }

  const max = Math.max(
    1,
    ...months.flatMap(m => [m.income, m.expense])
  );

  if ($('chart')) {
    $('chart').innerHTML = `
      <div style="display:flex;gap:15px;font-size:11px;margin-bottom:15px">
        <span class="positive">● Entradas</span>
        <span class="negative">● Saídas</span>
      </div>

      ${months.map(m => `
        <div style="margin-bottom:17px">
          <small>${escapeHTML(m.label)}</small>

          <div style="display:flex;gap:4px;height:9px;margin:6px 0">
            <div style="
              background:var(--green);
              width:${m.income / max * 100}%;
              border-radius:5px">
            </div>

            <div style="
              background:var(--red);
              width:${m.expense / max * 100}%;
              border-radius:5px">
            </div>
          </div>

          <small class="muted">
            ${money(m.income)} / ${money(m.expense)}
          </small>
        </div>
      `).join('')}
    `;
  }

  const totalIncome = data.transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const totalExpenses = data.transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  if ($('totalIncome')) {
    $('totalIncome').textContent = money(totalIncome);
  }

  if ($('totalExpenses')) {
    $('totalExpenses').textContent = money(totalExpenses);
  }
}


/* ==========================================
   RENDER - PAINEL PRINCIPAL
========================================== */

function renderDashboard() {
  const income = data.transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const expense = data.transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const balance = income - expense;

  if ($('balance')) {
    $('balance').textContent =
      balanceVisible ? money(balance) : '••••••';
  }

  if ($('income')) $('income').textContent = money(income);
  if ($('expenses')) $('expenses').textContent = money(expense);

  if ($('pending')) {
    $('pending').textContent =
      data.bills.filter(b => !b.paid).length;
  }

  if ($('goalsCount')) {
    $('goalsCount').textContent = data.goals.length;
  }

  const completed = data.habits.filter(h =>
    (h.completed || []).includes(dateToday())
  ).length;

  if ($('habitsCount')) {
    $('habitsCount').textContent =
      `${completed}/${data.habits.length}`;
  }

  const today = new Date();
  const day = today.getDate();

  const next = day < 5 ? 5 : day < 20 ? 20 : 5;

  const month = next === 5 && day >= 20
    ? new Date(today.getFullYear(), today.getMonth() + 1, 1)
    : today;

  const nextDate = new Date(
    month.getFullYear(),
    month.getMonth(),
    next
  );

  const currentDate = new Date(
    today.getFullYear(),
    today.getMonth(),
    day
  );

  const days = Math.ceil(
    (nextDate - currentDate) / 86400000
  );

  if ($('nextPay')) {
    $('nextPay').textContent = `${days} dias`;
  }

  if ($('today')) {
    $('today').textContent = today.toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    });
  }

  if ($('monthLabel')) {
    $('monthLabel').textContent = today.toLocaleDateString('pt-BR', {
      month: 'long',
      year: 'numeric'
    });
  }
}


/* ==========================================
   DASHBOARD - GRÁFICO
========================================== */

function renderDashboardChart() {
  if (!$('dashboardChart')) return;

  const now = new Date();
  const months = [];

  for (let i = 5; i >= 0; i--) {
    const d = new Date(
      now.getFullYear(),
      now.getMonth() - i,
      1
    );

    const key =
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

    const income = data.transactions
      .filter(t => t.type === 'income' && (t.date || '').startsWith(key))
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    const expense = data.transactions
      .filter(t => t.type === 'expense' && (t.date || '').startsWith(key))
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    months.push({
      label: d.toLocaleDateString('pt-BR', {
        month: 'short'
      }).replace('.', ''),
      income,
      expense
    });
  }

  const max = Math.max(
    1,
    ...months.flatMap(m => [m.income, m.expense])
  );

  $('dashboardChart').innerHTML = months.map(m => `
    <div class="chart-month">
      <small>${escapeHTML(m.label)}</small>

      <div class="chart-bars">
        <div class="chart-bar income"
          style="width:${Math.max(1, m.income / max * 100)}%">
        </div>

        <div class="chart-bar expense"
          style="width:${Math.max(1, m.expense / max * 100)}%">
        </div>

        <div class="chart-values">
          <span>${money(m.income)}</span>
          <span>${money(m.expense)}</span>
        </div>
      </div>
    </div>
  `).join('');
}


/* ==========================================
   DASHBOARD - PRÓXIMAS CONTAS
========================================== */

function renderUpcomingBills() {
  if (!$('upcomingBills')) return;

  const bills = data.bills
    .filter(b => !b.paid)
    .sort((a, b) =>
      (a.date || '').localeCompare(b.date || '')
    )
    .slice(0, 4);

  $('upcomingBills').innerHTML = bills.map(b => `
    <div class="entry">
      <div>
        <strong>${escapeHTML(b.name)}</strong>
        <small>Vencimento: ${formatDate(b.date)}</small>
      </div>

      <strong class="negative">${money(b.amount)}</strong>
    </div>
  `).join('') ||
    '<p class="muted">Tudo tranquilo! Nenhuma conta pendente.</p>';
}


/* ==========================================
   DASHBOARD - PRÓXIMOS COMPROMISSOS
========================================== */

function renderUpcomingEvents() {
  if (!$('upcomingEvents')) return;

  const today = dateToday();

  const events = data.events
    .filter(e => e.date >= today)
    .sort((a, b) =>
      (a.date + (a.time || '00:00')).localeCompare(
        b.date + (b.time || '00:00')
      )
    )
    .slice(0, 4);

  $('upcomingEvents').innerHTML = events.map(e => `
    <div class="entry">
      <div>
        <strong>${escapeHTML(e.name)}</strong>
        <small>
          ${formatDate(e.date)} · ${escapeHTML(e.time || 'Sem horário')}
        </small>
      </div>

      <span class="version">AGENDA</span>
    </div>
  `).join('') ||
    '<p class="muted">Nenhum compromisso futuro cadastrado.</p>';
}


/* ==========================================
   ATUALIZAÇÃO GERAL
   APENAS UMA FUNÇÃO RENDER
========================================== */

function render() {
  renderDashboard();
  renderTransactions();
  renderBills();
  renderEvents();
  renderGoals();
  renderHabits();
  renderCards();
  renderStatistics();

  renderDashboardChart();
  renderUpcomingBills();
  renderUpcomingEvents();

  if ($('salary5')) {
    $('salary5').value = data.salary5 || '';
  }

  if ($('salary20')) {
    $('salary20').value = data.salary20 || '';
  }
}

window.exportBackup = function() {
  const blob = new Blob(
    [JSON.stringify(data, null, 2)],
    { type: 'application/json' }
  );

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');

  a.href = url;
  a.download = 'vida-em-ordem-backup.json';
  a.click();

  URL.revokeObjectURL(url);
};

$('importFile')?.addEventListener('change', async event => {
  const file = event.target.files[0];

  if (!file) return;

  try {
    const imported = JSON.parse(await file.text());

    const keys = [
      'transactions',
      'bills',
      'events',
      'goals',
      'habits',
      'cards'
    ];

    if (
      !imported ||
      !keys.every(key => Array.isArray(imported[key]))
    ) {
      throw new Error('Backup inválido');
    }

    if (!confirm(
      'A importação substituirá seus dados atuais. Continuar?'
    )) {
      return;
    }

    data = {
      ...emptyData(),
      ...imported
    };

    save();

    alert('Backup restaurado!');
  } catch (error) {
    console.error(error);
    alert('Não foi possível importar esse arquivo.');
  } finally {
    event.target.value = '';
  }
});


/* ==========================================
   APAGAR TODOS OS DADOS
========================================== */

window.clearData = function() {
  if (!confirm(
    'ATENÇÃO: isso apagará todos os seus dados. Deseja continuar?'
  )) return;

  if (!confirm(
    'Tem certeza? Essa ação não pode ser desfeita.'
  )) return;

  localStorage.removeItem(KEY);
  location.reload();
};


/* ==========================================
   INICIALIZAÇÃO DOS FORMULÁRIOS
========================================== */

$('transactionForm')?.addEventListener('submit', addTransaction);
$('billForm')?.addEventListener('submit', addBill);
$('eventForm')?.addEventListener('submit', addEvent);
$('goalForm')?.addEventListener('submit', addGoal);
$('habitForm')?.addEventListener('submit', addHabit);
$('cardForm')?.addEventListener('submit', addCard);
$('salaryForm')?.addEventListener('submit', saveSalary);

if ($('transactionDate')) {
  $('transactionDate').value = dateToday();
}

if ($('eventDate')) {
  $('eventDate').value = dateToday();
}


/* ==========================================
   SERVICE WORKER
========================================== */




/* ==========================================
   INICIALIZAÇÃO FINAL
========================================== */

render();

console.log('Vida em Ordem 3.3 iniciado com sucesso.');
