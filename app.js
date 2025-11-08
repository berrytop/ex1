(function () {
  const NOTIFY_KEY = 'todos.notify.v1';
  const API_BASE_URL = 'http://localhost:4000/api/todos';

  /** @type {{ id:number, text:string, completed:boolean, completedAt:string|null, dueAt:string|null }[]} */
  let todos = [];
  /** @type {'all'|'active'|'completed'} */
  let currentFilter = 'all';
  let sortByDue = false;
  let currentView = 'list'; // 'list' | 'week'

  const form = document.getElementById('todo-form');
  const input = document.getElementById('todo-input');
  const list = document.getElementById('todo-list');
  const dueInput = document.getElementById('todo-due');
  const filterAllBtn = document.getElementById('filter-all');
  const filterActiveBtn = document.getElementById('filter-active');
  const filterCompletedBtn = document.getElementById('filter-completed');
  const clearCompletedBtn = document.getElementById('clear-completed');
  const clearAllBtn = document.getElementById('clear-all');
  const sortDueBtn = document.getElementById('sort-due');
  const remainingEl = document.getElementById('remaining-count');
  const viewListBtn = document.getElementById('view-list');
  const viewWeekBtn = document.getElementById('view-week');
  const weekView = document.getElementById('week-view');

  // API 호출 함수
  async function apiRequest(method, url, body = null) {
    try {
      const options = {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
      };
      if (body) {
        options.body = JSON.stringify(body);
      }
      const response = await fetch(url, options);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      if (response.status === 204) {
        return null;
      }
      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  async function loadTodos() {
    try {
      const data = await apiRequest('GET', API_BASE_URL);
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('Failed to load todos:', error);
      alert('할 일 목록을 불러오는데 실패했습니다. 서버가 실행 중인지 확인해주세요.');
      return [];
    }
  }

  async function addTodo(text, dueAt) {
    const value = String(text || '').trim();
    if (value.length === 0) return;
    try {
      const newTodo = await apiRequest('POST', API_BASE_URL, {
        text: value,
        dueAt: dueAt || null,
      });
      await refreshTodos();
      return newTodo;
    } catch (error) {
      console.error('Failed to add todo:', error);
      alert('할 일 추가에 실패했습니다.');
    }
  }

  async function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    const nextCompleted = !todo.completed;
    try {
      await apiRequest('PATCH', `${API_BASE_URL}/${id}`, {
        completed: nextCompleted,
      });
      await refreshTodos();
    } catch (error) {
      console.error('Failed to toggle todo:', error);
      alert('할 일 상태 변경에 실패했습니다.');
    }
  }

  async function deleteTodo(id) {
    try {
      await apiRequest('DELETE', `${API_BASE_URL}/${id}`);
      await refreshTodos();
    } catch (error) {
      console.error('Failed to delete todo:', error);
      alert('할 일 삭제에 실패했습니다.');
    }
  }

  async function updateTodoText(id, text) {
    try {
      await apiRequest('PATCH', `${API_BASE_URL}/${id}`, { text });
      await refreshTodos();
    } catch (error) {
      console.error('Failed to update todo:', error);
      alert('할 일 수정에 실패했습니다.');
    }
  }

  async function clearCompleted() {
    const completedIds = todos.filter(t => t.completed).map(t => t.id);
    if (completedIds.length === 0) return;
    try {
      await Promise.all(completedIds.map(id => apiRequest('DELETE', `${API_BASE_URL}/${id}`)));
      await refreshTodos();
    } catch (error) {
      console.error('Failed to clear completed todos:', error);
      alert('완료된 할 일 삭제에 실패했습니다.');
    }
  }

  async function clearAll() {
    if (todos.length === 0) return;
    if (!confirm('정말 모든 할 일을 삭제하시겠습니까?')) return;
    try {
      await Promise.all(todos.map(t => apiRequest('DELETE', `${API_BASE_URL}/${t.id}`)));
      await refreshTodos();
    } catch (error) {
      console.error('Failed to clear all todos:', error);
      alert('전체 삭제에 실패했습니다.');
    }
  }

  async function refreshTodos() {
    todos = await loadTodos();
    render();
    updateStatus();
  }

  function setFilter(filter) {
    currentFilter = filter;
    updateFilterButtons();
    render();
  }

  function updateFilterButtons() {
    const map = {
      all: filterAllBtn,
      active: filterActiveBtn,
      completed: filterCompletedBtn,
    };
    for (const key of ['all','active','completed']) {
      const btn = map[key];
      if (!btn) continue;
      if (key === currentFilter) {
        btn.classList.add('is-active');
        btn.setAttribute('aria-selected', 'true');
      } else {
        btn.classList.remove('is-active');
        btn.setAttribute('aria-selected', 'false');
      }
    }
  }

  function render() {
    list.innerHTML = '';
    let visible = todos;
    if (currentFilter === 'active') visible = todos.filter(t => !t.completed);
    if (currentFilter === 'completed') visible = todos.filter(t => t.completed);

    if (sortByDue) {
      visible = visible.slice().sort((a, b) => {
        const aHas = !!a.dueAt; const bHas = !!b.dueAt;
        if (aHas && bHas) return new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime();
        if (aHas && !bHas) return -1;
        if (!aHas && bHas) return 1;
        return 0;
      });
    }

    for (const todo of visible) {
      const li = document.createElement('li');
      li.className = 'todo-item';
      li.dataset.id = String(todo.id);
      li.draggable = true;

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = !!todo.completed;
      checkbox.setAttribute('aria-label', '완료');

      const span = document.createElement('span');
      span.className = 'todo-text' + (todo.completed ? ' completed' : '');
      span.textContent = todo.text;
      span.addEventListener('dblclick', () => startEdit(todo.id, span));

      const time = document.createElement('span');
      time.className = 'todo-time';
      if (todo.completed && todo.completedAt) {
        const d = new Date(todo.completedAt);
        time.textContent = `완료: ${d.toLocaleString()}`;
      } else {
        time.textContent = '';
      }

      const due = document.createElement('span');
      due.className = 'todo-due-label';
      if (todo.dueAt) {
        const d = new Date(todo.dueAt);
        const now = new Date();
        const ms = d.getTime() - now.getTime();
        const isOverdue = !todo.completed && ms < 0;
        const isSoon = !todo.completed && ms >= 0 && ms <= 24 * 60 * 60 * 1000;
        due.textContent = `마감: ${d.toLocaleString()}`;
        if (isOverdue) due.classList.add('overdue');
        if (isSoon) due.classList.add('due-soon');
        if (isSoon) li.classList.add('due-soon');
      }

      const del = document.createElement('button');
      del.className = 'delete-btn';
      del.type = 'button';
      del.textContent = '삭제';

      checkbox.addEventListener('change', () => {
        toggleTodo(todo.id);
      });

      del.addEventListener('click', () => {
        deleteTodo(todo.id);
      });

      // Drag & Drop events
      li.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', String(todo.id));
        e.dataTransfer.effectAllowed = 'move';
      });
      li.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
      });
      li.addEventListener('drop', (e) => {
        e.preventDefault();
        const sourceId = Number(e.dataTransfer.getData('text/plain'));
        const targetId = todo.id;
        if (!sourceId || sourceId === targetId) return;
        reorderByIds(sourceId, targetId);
      });

      li.appendChild(checkbox);
      const textWrap = document.createElement('div');
      textWrap.appendChild(span);
      if (time.textContent) textWrap.appendChild(time);
      if (todo.dueAt) textWrap.appendChild(due);

      li.appendChild(textWrap);
      li.appendChild(del);
      list.appendChild(li);
    }

    updateStatus();
    if (currentView === 'week') renderWeek();
  }

  function startEdit(id, spanEl) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    const input = document.createElement('input');
    input.className = 'edit-input';
    input.type = 'text';
    input.value = todo.text;
    const commit = async () => {
      const next = input.value.trim();
      if (next && next !== todo.text) {
        await updateTodoText(id, next);
      } else {
        render();
      }
    };
    const cancel = () => { render(); };
    input.addEventListener('keydown', async (e) => {
      if (e.key === 'Enter') await commit();
      if (e.key === 'Escape') cancel();
    });
    input.addEventListener('blur', commit);
    spanEl.replaceWith(input);
    input.focus();
    input.select();
  }

  function updateStatus() {
    if (!remainingEl) return;
    const remaining = todos.filter(t => !t.completed).length;
    remainingEl.textContent = `남은 할 일: ${remaining}`;
  }

  function getStartOfWeek(d) {
    const date = new Date(d);
    const day = (date.getDay() + 6) % 7; // Monday=0
    date.setHours(0,0,0,0);
    date.setDate(date.getDate() - day);
    return date;
  }

  function renderWeek() {
    if (!weekView) return;
    weekView.innerHTML = '';
    const start = getStartOfWeek(new Date());
    const days = Array.from({ length: 7 }, (_, i) => new Date(start.getTime() + i * 86400000));
    const groups = days.map(d => ({ date: d, items: [] }));
    for (const t of todos) {
      if (!t.dueAt) continue;
      const due = new Date(t.dueAt);
      const idx = Math.floor((due.setHours(0,0,0,0) - start.getTime()) / 86400000);
      if (idx >= 0 && idx < 7) groups[idx].items.push(t);
    }
    const dayNames = ['월','화','수','목','금','토','일'];
    groups.forEach((g, i) => {
      const card = document.createElement('div');
      card.className = 'week-day';
      const title = document.createElement('div');
      title.className = 'week-day-title';
      title.textContent = `${dayNames[i]} ${g.date.getMonth()+1}/${g.date.getDate()}`;
      card.appendChild(title);
      g.items.sort((a,b)=> new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());
      for (const t of g.items) {
        const row = document.createElement('div');
        row.className = 'week-item';
        const time = new Date(t.dueAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        row.textContent = `${time} · ${t.text}`;
        card.appendChild(row);
      }
      weekView.appendChild(card);
    });
  }

  function loadNotified() {
    try { return JSON.parse(localStorage.getItem(NOTIFY_KEY) || '[]'); } catch { return []; }
  }
  function saveNotified(ids) {
    localStorage.setItem(NOTIFY_KEY, JSON.stringify(ids));
  }
  function checkNotifications() {
    if (!('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;
    const notified = new Set(loadNotified());
    const now = Date.now();
    const soonMs = 24 * 60 * 60 * 1000;
    let changed = false;
    for (const t of todos) {
      if (t.completed || !t.dueAt) continue;
      if (notified.has(t.id)) continue;
      const ms = new Date(t.dueAt).getTime() - now;
      if (ms <= soonMs && ms > 0) {
        new Notification('마감 임박', { body: `${t.text}\n마감: ${new Date(t.dueAt).toLocaleString()}` });
        notified.add(t.id);
        changed = true;
      }
    }
    if (changed) saveNotified([...notified]);
  }

  function reorderByIds(sourceId, targetId) {
    // 드래그 앤 드롭 순서 변경은 로컬에서만 처리 (DB에 순서 필드가 없으므로)
    const from = todos.findIndex(t => t.id === sourceId);
    const to = todos.findIndex(t => t.id === targetId);
    if (from === -1 || to === -1) return;
    const copy = todos.slice();
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    todos = copy;
    render();
  }

  // Init
  (async function init() {
    await refreshTodos();
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
    setInterval(checkNotifications, 60000);
  })();

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    let dueAt = null;
    if (dueInput && dueInput.value) {
      const ts = Date.parse(dueInput.value);
      if (!Number.isNaN(ts)) dueAt = new Date(ts).toISOString();
    }
    await addTodo(input.value, dueAt);
    input.value = '';
    if (dueInput) dueInput.value = '';
    input.focus();
  });

  // Filter buttons
  if (filterAllBtn) filterAllBtn.addEventListener('click', () => setFilter('all'));
  if (filterActiveBtn) filterActiveBtn.addEventListener('click', () => setFilter('active'));
  if (filterCompletedBtn) filterCompletedBtn.addEventListener('click', () => setFilter('completed'));

  // Clear actions
  if (clearCompletedBtn) clearCompletedBtn.addEventListener('click', clearCompleted);
  if (clearAllBtn) clearAllBtn.addEventListener('click', clearAll);

  // Sort by due
  if (sortDueBtn) sortDueBtn.addEventListener('click', () => {
    sortByDue = !sortByDue;
    sortDueBtn.classList.toggle('is-active', sortByDue);
    sortDueBtn.setAttribute('aria-pressed', sortByDue ? 'true' : 'false');
    render();
  });

  // View toggle
  function setView(next) {
    currentView = next;
    if (viewListBtn) {
      viewListBtn.classList.toggle('is-active', next === 'list');
      viewListBtn.setAttribute('aria-pressed', next === 'list' ? 'true' : 'false');
    }
    if (viewWeekBtn) {
      viewWeekBtn.classList.toggle('is-active', next === 'week');
      viewWeekBtn.setAttribute('aria-pressed', next === 'week' ? 'true' : 'false');
    }
    if (weekView) weekView.hidden = next !== 'week';
    if (list) list.style.display = next === 'list' ? '' : 'none';
    if (next === 'week') renderWeek();
  }
  if (viewListBtn) viewListBtn.addEventListener('click', () => setView('list'));
  if (viewWeekBtn) viewWeekBtn.addEventListener('click', () => setView('week'));
})();


