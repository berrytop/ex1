# 가장 작은 수 찾기 함수 만들기
_Exported on 11/5/2025 at 16:44:12 GMT+9 from Cursor (2.0.34)_

---

**User**

숫자 배열에서 가장 작은 수를 찾는 함수를 만들어줘 

---

**Cursor**

I'll open `test.js` to see what's already there before adding the function.

Now I'll add a `findMin` function to `test.js` with basic validation and an example usage.

```javascript
function findMin(numbers) {
if (!Array.isArray(numbers)) {
throw new TypeError('findMin expects an array of numbers');
}
if (numbers.length === 0) {
throw new Error('Cannot find minimum of an empty array');
}
let min = Infinity;
for (const value of numbers) {
const num = Number(value);
if (Number.isNaN(num)) {
throw new TypeError('All elements must be numbers');
}
if (num < min) {
min = num;
}
}
return min;
}

// Example usage
// console.log(findMin([3, 1, -5, 10])); // -5

// Export for Node/CommonJS if needed
if (typeof module !== 'undefined') {
module.exports = { findMin };
}


```

함수 추가했어요. `test.js`에 `findMin(numbers)`를 구현했고, 기본 유효성 검사와 예시 사용 코드도 넣었습니다.

- 사용법 예:
```javascript
console.log(findMin([3, 1, -5, 10])); // -5
```

- 필요하면 `module.exports = { findMin }`로 내보내도록 처리해두었습니다.

- 변경 사항:
  - `test.js`: `findMin` 함수 구현, 예시 주석, CommonJS export 추가.

```javascript
console.log(findMin([3, 1, -5, 10])); // -5
```

---

**User**

매일 해야 할 일을 기록하는 Todo 앱을 만들고 싶어.

필요한 기능

- 할 일 입력하고 ‘추가’ 버튼을 클릭하면 목록에 추가

- 항목에는 체크박스가 있어서 체크박스를 클릭하면 내용 위로 취소선 표시

- 항목에는 ‘삭제’ 버튼이 있어서 삭제 버튼을 클릭하면 항목 삭제

- 앱을 다시 시작해도 기존 내용이 유지되도록 하기

사용 언어/프레임워크

- HTML, CSS, 바닐라 자바스크립트



---

**Cursor**

I'll create a simple Todo app with three files: `index.html`, `style.css`, and `app.js`, including add/toggle/delete features and localStorage persistence. Then I'll mark the tasks done.

```html
<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Todo App</title>
  <link rel="stylesheet" href="style.css">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Pretendard:wght@400;500;700&display=swap" rel="stylesheet">
  <script defer src="app.js"></script>
  <meta name="color-scheme" content="light dark">
  <meta name="theme-color" content="#4f46e5">
</head>
<body>
  <main class="container">
    <h1 class="title">오늘의 할 일</h1>

    <form id="todo-form" autocomplete="off" class="todo-form" aria-label="할 일 추가 폼">
      <input id="todo-input" class="todo-input" type="text" placeholder="할 일을 입력하세요" aria-label="할 일 입력">
      <button id="add-btn" class="add-btn" type="submit" aria-label="할 일 추가">추가</button>
    </form>

    <ul id="todo-list" class="todo-list" aria-live="polite"></ul>
  </main>
</body>
</html>


```

```css
:root {
  --bg: #0b0c10;
  --panel: #111827;
  --text: #e5e7eb;
  --muted: #9ca3af;
  --primary: #4f46e5;
  --danger: #ef4444;
  color-scheme: light dark;
}

* { box-sizing: border-box; }

html, body { height: 100%; }

body {
  margin: 0;
  font-family: "Pretendard", system-ui, -apple-system, Segoe UI, Roboto, Arial, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
  background: radial-gradient(1200px 600px at 80% 20%, rgba(79,70,229,0.18), transparent), var(--bg);
  color: var(--text);
  display: grid;
  place-items: start center;
}

.container {
  width: 100%;
  max-width: 720px;
  margin-top: 64px;
  background: linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.03));
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.35);
  padding: 24px;
  backdrop-filter: blur(8px);
}

.title {
  margin: 0 0 16px;
  font-size: 28px;
  font-weight: 700;
}

.todo-form { display: flex; gap: 8px; }

.todo-input {
  flex: 1;
  height: 44px;
  padding: 0 12px;
  border-radius: 10px;
  border: 1px solid rgba(255,255,255,0.2);
  background: rgba(17,24,39,0.6);
  color: var(--text);
}

.add-btn {
  height: 44px;
  padding: 0 16px;
  border-radius: 10px;
  border: 1px solid rgba(255,255,255,0.2);
  background: linear-gradient(180deg, rgba(79,70,229,0.9), rgba(79,70,229,0.7));
  color: white;
  cursor: pointer;
}

.todo-list {
  list-style: none;
  margin: 16px 0 0;
  padding: 0;
  display: grid;
  gap: 8px;
}

.todo-item {
  display: grid;
  grid-template-columns: 28px 1fr auto;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 10px;
  background: rgba(17,24,39,0.5);
}

.todo-text {
  word-break: break-word;
}

.todo-text.completed {
  text-decoration: line-through;
  color: var(--muted);
}

.delete-btn {
  background: transparent;
  border: 1px solid rgba(255,255,255,0.2);
  color: var(--danger);
  padding: 6px 10px;
  border-radius: 8px;
  cursor: pointer;
}

@media (max-width: 480px) {
  .container { margin: 24px; }
}


```

```javascript
(function () {
  const STORAGE_KEY = 'todos.v1';

  /** @type {{ id:number, text:string, completed:boolean }[]} */
  let todos = [];

  const form = document.getElementById('todo-form');
  const input = document.getElementById('todo-input');
  const list = document.getElementById('todo-list');

  function loadTodos() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(Boolean);
    } catch {
      return [];
    }
  }

  function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function createTodo(text) {
    return { id: Date.now(), text, completed: false };
  }

  function addTodo(text) {
    const value = String(text || '').trim();
    if (value.length === 0) return;
    todos.unshift(createTodo(value));
    saveTodos();
    render();
  }

  function toggleTodo(id) {
    const idx = todos.findIndex(t => t.id === id);
    if (idx === -1) return;
    todos[idx] = { ...todos[idx], completed: !todos[idx].completed };
    saveTodos();
    render();
  }

  function deleteTodo(id) {
    todos = todos.filter(t => t.id !== id);
    saveTodos();
    render();
  }

  function render() {
    list.innerHTML = '';
    for (const todo of todos) {
      const li = document.createElement('li');
      li.className = 'todo-item';
      li.dataset.id = String(todo.id);

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = !!todo.completed;
      checkbox.setAttribute('aria-label', '완료');

      const span = document.createElement('span');
      span.className = 'todo-text' + (todo.completed ? ' completed' : '');
      span.textContent = todo.text;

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

      li.appendChild(checkbox);
      li.appendChild(span);
      li.appendChild(del);
      list.appendChild(li);
    }
  }

  // Init
  todos = loadTodos();
  render();

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    addTodo(input.value);
    input.value = '';
    input.focus();
  });
})();


```

- 방금 `index.html`, `style.css`, `app.js`를 추가해서 요구하신 기능을 갖춘 바닐라 JS Todo 앱을 만들었습니다. 바로 브라우저에서 `index.html`을 열어 사용하시면 됩니다.

### 사용 방법
- 입력창에 할 일을 입력하고 ‘추가’ 버튼(또는 Enter)을 누르면 목록에 추가됩니다.
- 각 항목의 체크박스를 클릭하면 내용에 취소선이 표시되고 다시 클릭하면 해제됩니다.
- 각 항목의 ‘삭제’ 버튼으로 해당 항목을 삭제할 수 있습니다.
- 모든 항목은 자동으로 localStorage에 저장되며, 브라우저를 닫았다가 다시 열어도 유지됩니다.

### 파일 구성
- `index.html`: 입력 폼, 추가 버튼, 목록 영역을 포함한 기본 마크업
- `style.css`: 레이아웃/버튼/완료 상태(취소선) 스타일
- `app.js`: 추가/체크 토글/삭제/저장-불러오기(localStorage) 로직

원하시면 다음도 바로 추가해 드릴게요:
- 완료 항목만/미완료 항목만 보기 필터
- 전체 삭제 버튼 및 완료 항목 일괄 삭제
- 드래그로 순서 변경 및 순서 저장

---

**User**

추가해줘

---

**Cursor**

I'll add filter buttons (전체/미완료/완료), 일괄 삭제(완료/전체) 버튼, 그리고 드래그로 순서 변경 기능을 구현하겠습니다. 먼저 할 일을 작업 목록에 추가하고, 바로 파일들을 수정할게요.

```html
<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Todo App</title>
  <link rel="stylesheet" href="style.css">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Pretendard:wght@400;500;700&display=swap" rel="stylesheet">
  <script defer src="app.js"></script>
  <meta name="color-scheme" content="light dark">
  <meta name="theme-color" content="#4f46e5">
</head>
<body>
  <main class="container">
    <h1 class="title">오늘의 할 일</h1>

    <form id="todo-form" autocomplete="off" class="todo-form" aria-label="할 일 추가 폼">
      <input id="todo-input" class="todo-input" type="text" placeholder="할 일을 입력하세요" aria-label="할 일 입력">
      <button id="add-btn" class="add-btn" type="submit" aria-label="할 일 추가">추가</button>
    </form>

    <section class="controls" aria-label="보기 및 삭제 컨트롤">
      <div class="filters" role="tablist" aria-label="필터">
        <button id="filter-all" class="filter-btn is-active" role="tab" aria-selected="true">전체</button>
        <button id="filter-active" class="filter-btn" role="tab" aria-selected="false">미완료</button>
        <button id="filter-completed" class="filter-btn" role="tab" aria-selected="false">완료</button>
      </div>
      <div class="actions">
        <button id="clear-completed" class="clear-btn" type="button">완료 항목 삭제</button>
        <button id="clear-all" class="clear-btn danger" type="button">전체 삭제</button>
      </div>
    </section>

    <ul id="todo-list" class="todo-list" aria-live="polite"></ul>
  </main>
</body>
</html>



```

```css
:root {
  --bg: #0b0c10;
  --panel: #111827;
  --text: #e5e7eb;
  --muted: #9ca3af;
  --primary: #4f46e5;
  --danger: #ef4444;
  color-scheme: light dark;
}

* { box-sizing: border-box; }

html, body { height: 100%; }

body {
  margin: 0;
  font-family: "Pretendard", system-ui, -apple-system, Segoe UI, Roboto, Arial, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
  background: radial-gradient(1200px 600px at 80% 20%, rgba(79,70,229,0.18), transparent), var(--bg);
  color: var(--text);
  display: grid;
  place-items: start center;
}

.container {
  width: 100%;
  max-width: 720px;
  margin-top: 64px;
  background: linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.03));
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.35);
  padding: 24px;
  backdrop-filter: blur(8px);
}

.title {
  margin: 0 0 16px;
  font-size: 28px;
  font-weight: 700;
}

.todo-form { display: flex; gap: 8px; }

.todo-input {
  flex: 1;
  height: 44px;
  padding: 0 12px;
  border-radius: 10px;
  border: 1px solid rgba(255,255,255,0.2);
  background: rgba(17,24,39,0.6);
  color: var(--text);
}

.add-btn {
  height: 44px;
  padding: 0 16px;
  border-radius: 10px;
  border: 1px solid rgba(255,255,255,0.2);
  background: linear-gradient(180deg, rgba(79,70,229,0.9), rgba(79,70,229,0.7));
  color: white;
  cursor: pointer;
}

.controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
}

.filters { display: inline-flex; gap: 6px; }

.filter-btn {
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px solid rgba(255,255,255,0.2);
  background: rgba(17,24,39,0.5);
  color: var(--text);
  cursor: pointer;
}

.filter-btn.is-active {
  background: linear-gradient(180deg, rgba(79,70,229,0.9), rgba(79,70,229,0.7));
  color: white;
}

.actions { display: inline-flex; gap: 6px; }

.clear-btn {
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px solid rgba(255,255,255,0.2);
  background: rgba(17,24,39,0.5);
  color: var(--text);
  cursor: pointer;
}

.clear-btn.danger { color: var(--danger); }

.todo-list {
  list-style: none;
  margin: 16px 0 0;
  padding: 0;
  display: grid;
  gap: 8px;
}

.todo-item {
  display: grid;
  grid-template-columns: 28px 1fr auto;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 10px;
  background: rgba(17,24,39,0.5);
}

.todo-text {
  word-break: break-word;
}

.todo-text.completed {
  text-decoration: line-through;
  color: var(--muted);
}

.delete-btn {
  background: transparent;
  border: 1px solid rgba(255,255,255,0.2);
  color: var(--danger);
  padding: 6px 10px;
  border-radius: 8px;
  cursor: pointer;
}

@media (max-width: 480px) {
  .container { margin: 24px; }
}



```

```javascript
(function () {
  const STORAGE_KEY = 'todos.v1';

  /** @type {{ id:number, text:string, completed:boolean }[]} */
  let todos = [];
  /** @type {'all'|'active'|'completed'} */
  let currentFilter = 'all';

  const form = document.getElementById('todo-form');
  const input = document.getElementById('todo-input');
  const list = document.getElementById('todo-list');
  const filterAllBtn = document.getElementById('filter-all');
  const filterActiveBtn = document.getElementById('filter-active');
  const filterCompletedBtn = document.getElementById('filter-completed');
  const clearCompletedBtn = document.getElementById('clear-completed');
  const clearAllBtn = document.getElementById('clear-all');

  function loadTodos() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(Boolean);
    } catch {
      return [];
    }
  }

  function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function createTodo(text) {
    return { id: Date.now(), text, completed: false };
  }

  function addTodo(text) {
    const value = String(text || '').trim();
    if (value.length === 0) return;
    todos.unshift(createTodo(value));
    saveTodos();
    render();
  }

  function toggleTodo(id) {
    const idx = todos.findIndex(t => t.id === id);
    if (idx === -1) return;
    todos[idx] = { ...todos[idx], completed: !todos[idx].completed };
    saveTodos();
    render();
  }

  function deleteTodo(id) {
    todos = todos.filter(t => t.id !== id);
    saveTodos();
    render();
  }

  function clearCompleted() {
    todos = todos.filter(t => !t.completed);
    saveTodos();
    render();
  }

  function clearAll() {
    todos = [];
    saveTodos();
    render();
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
      li.appendChild(span);
      li.appendChild(del);
      list.appendChild(li);
    }
  }

  function reorderByIds(sourceId, targetId) {
    const from = todos.findIndex(t => t.id === sourceId);
    const to = todos.findIndex(t => t.id === targetId);
    if (from === -1 || to === -1) return;
    const copy = todos.slice();
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    todos = copy;
    saveTodos();
    render();
  }

  // Init
  todos = loadTodos();
  render();

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    addTodo(input.value);
    input.value = '';
    input.focus();
  });

  // Filter buttons
  if (filterAllBtn) filterAllBtn.addEventListener('click', () => setFilter('all'));
  if (filterActiveBtn) filterActiveBtn.addEventListener('click', () => setFilter('active'));
  if (filterCompletedBtn) filterCompletedBtn.addEventListener('click', () => setFilter('completed'));

  // Clear actions
  if (clearCompletedBtn) clearCompletedBtn.addEventListener('click', clearCompleted);
  if (clearAllBtn) clearAllBtn.addEventListener('click', clearAll);
})();



```

- 필터(전체/미완료/완료), 완료 항목 삭제/전체 삭제 버튼, 드래그로 순서 변경까지 추가했습니다. `index.html`을 다시 열면 바로 사용 가능합니다.

### 바뀐 점
- 필터 버튼: `전체`, `미완료`, `완료` 보기 전환
- 삭제 버튼: `완료 항목 삭제`, `전체 삭제`
- 드래그 앤 드롭: 항목을 드래그해 순서 변경, 순서도 저장됨

원하시면 항목 편집(더블클릭으로 내용 수정), 항목 개수 표시, 키보드 접근성 강화도 바로 추가해 드릴게요.

---

**User**

전체적인 색감을 좀더 밝은색으로

---

**Cursor**

I'll brighten the theme by updating `style.css` colors (backgrounds, text, borders) to a lighter palette while keeping structure unchanged. Then I'll save the edits.

I updated the theme to a brighter palette by modifying `style.css` variables and related background/border colors while keeping layout intact. Now I’ll apply the edits.

```css
:root {
  --bg: #f7f8fb;
  --panel: #ffffff;
  --text: #111827;
  --muted: #6b7280;
  --primary: #4f46e5;
  --danger: #ef4444;
  color-scheme: light dark;
}

* { box-sizing: border-box; }

html, body { height: 100%; }

body {
  margin: 0;
  font-family: "Pretendard", system-ui, -apple-system, Segoe UI, Roboto, Arial, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
  background: radial-gradient(1200px 600px at 80% 20%, rgba(79,70,229,0.08), transparent), var(--bg);
  color: var(--text);
  display: grid;
  place-items: start center;
}

.container {
  width: 100%;
  max-width: 720px;
  margin-top: 64px;
  background: var(--panel);
  border: 1px solid rgba(0,0,0,0.08);
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.08);
  padding: 24px;
  backdrop-filter: blur(8px);
}

.title {
  margin: 0 0 16px;
  font-size: 28px;
  font-weight: 700;
}

.todo-form { display: flex; gap: 8px; }

.todo-input {
  flex: 1;
  height: 44px;
  padding: 0 12px;
  border-radius: 10px;
  border: 1px solid rgba(0,0,0,0.12);
  background: #ffffff;
  color: var(--text);
}

.add-btn {
  height: 44px;
  padding: 0 16px;
  border-radius: 10px;
  border: 1px solid rgba(255,255,255,0.2);
  background: linear-gradient(180deg, rgba(79,70,229,0.9), rgba(79,70,229,0.7));
  color: white;
  cursor: pointer;
}

.controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
}

.filters { display: inline-flex; gap: 6px; }

.filter-btn {
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px solid rgba(0,0,0,0.12);
  background: #ffffff;
  color: var(--text);
  cursor: pointer;
}

.filter-btn.is-active {
  background: linear-gradient(180deg, rgba(79,70,229,0.9), rgba(79,70,229,0.7));
  color: white;
}

.actions { display: inline-flex; gap: 6px; }

.clear-btn {
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px solid rgba(0,0,0,0.12);
  background: #ffffff;
  color: var(--text);
  cursor: pointer;
}

.clear-btn.danger { color: var(--danger); }

.todo-list {
  list-style: none;
  margin: 16px 0 0;
  padding: 0;
  display: grid;
  gap: 8px;
}

.todo-item {
  display: grid;
  grid-template-columns: 28px 1fr auto;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid rgba(0,0,0,0.08);
  border-radius: 10px;
  background: #ffffff;
}

.todo-text {
  word-break: break-word;
}

.todo-text.completed {
  text-decoration: line-through;
  color: var(--muted);
}

.delete-btn {
  background: transparent;
  border: 1px solid rgba(0,0,0,0.12);
  color: var(--danger);
  padding: 6px 10px;
  border-radius: 8px;
  cursor: pointer;
}

@media (max-width: 480px) {
  .container { margin: 24px; }
}



```

- 전체 테마를 밝게 바꿨습니다. 배경은 라이트 톤, 패널/항목/버튼은 흰색 베이스, 텍스트는 진한 색으로 조정했습니다. `style.css`만 수정했으니 `index.html`을 새로고침해 보세요.

주요 변경
- 색 변수: `--bg`를 밝은 회색, `--panel`을 흰색, `--text`를 진한 회색으로
- 배경: 라이트 그라디언트 유지하면서 채도 낮춤
- 카드/입력/버튼/항목: 배경을 흰색, 경계선은 연한 회색으로
- 그림자: 더 부드럽게 낮춤

더 원하시는 톤(예: 파스텔/완전 화이트/따뜻한 톤) 있으면 말씀 주세요.

---

**User**

할일의 완료 날짜와 시간을 추가해줘

---

**Cursor**

I'll add a completed timestamp to each todo: update the data model, set/clear it when toggling, render a small date-time next to completed items, and style it subtly. Now I'll make the code changes.

```javascript
(function () {
  const STORAGE_KEY = 'todos.v1';

  /** @type {{ id:number, text:string, completed:boolean, completedAt:string|null }[]} */
  let todos = [];
  /** @type {'all'|'active'|'completed'} */
  let currentFilter = 'all';

  const form = document.getElementById('todo-form');
  const input = document.getElementById('todo-input');
  const list = document.getElementById('todo-list');
  const filterAllBtn = document.getElementById('filter-all');
  const filterActiveBtn = document.getElementById('filter-active');
  const filterCompletedBtn = document.getElementById('filter-completed');
  const clearCompletedBtn = document.getElementById('clear-completed');
  const clearAllBtn = document.getElementById('clear-all');

  function loadTodos() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(Boolean);
    } catch {
      return [];
    }
  }

  function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function createTodo(text) {
    return { id: Date.now(), text, completed: false, completedAt: null };
  }

  function addTodo(text) {
    const value = String(text || '').trim();
    if (value.length === 0) return;
    todos.unshift(createTodo(value));
    saveTodos();
    render();
  }

  function toggleTodo(id) {
    const idx = todos.findIndex(t => t.id === id);
    if (idx === -1) return;
    const nextCompleted = !todos[idx].completed;
    todos[idx] = {
      ...todos[idx],
      completed: nextCompleted,
      completedAt: nextCompleted ? new Date().toISOString() : null,
    };
    saveTodos();
    render();
  }

  function deleteTodo(id) {
    todos = todos.filter(t => t.id !== id);
    saveTodos();
    render();
  }

  function clearCompleted() {
    todos = todos.filter(t => !t.completed);
    saveTodos();
    render();
  }

  function clearAll() {
    todos = [];
    saveTodos();
    render();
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

      const time = document.createElement('span');
      time.className = 'todo-time';
      if (todo.completed && todo.completedAt) {
        const d = new Date(todo.completedAt);
        time.textContent = `완료: ${d.toLocaleString()}`;
      } else {
        time.textContent = '';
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

      li.appendChild(textWrap);
      li.appendChild(del);
      list.appendChild(li);
    }
  }

  function reorderByIds(sourceId, targetId) {
    const from = todos.findIndex(t => t.id === sourceId);
    const to = todos.findIndex(t => t.id === targetId);
    if (from === -1 || to === -1) return;
    const copy = todos.slice();
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    todos = copy;
    saveTodos();
    render();
  }

  // Init
  todos = loadTodos();
  render();

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    addTodo(input.value);
    input.value = '';
    input.focus();
  });

  // Filter buttons
  if (filterAllBtn) filterAllBtn.addEventListener('click', () => setFilter('all'));
  if (filterActiveBtn) filterActiveBtn.addEventListener('click', () => setFilter('active'));
  if (filterCompletedBtn) filterCompletedBtn.addEventListener('click', () => setFilter('completed'));

  // Clear actions
  if (clearCompletedBtn) clearCompletedBtn.addEventListener('click', clearCompleted);
  if (clearAllBtn) clearAllBtn.addEventListener('click', clearAll);
})();



```

```css
:root {
  --bg: #f7f8fb;
  --panel: #ffffff;
  --text: #111827;
  --muted: #6b7280;
  --primary: #4f46e5;
  --danger: #ef4444;
  color-scheme: light dark;
}

* { box-sizing: border-box; }

html, body { height: 100%; }

body {
  margin: 0;
  font-family: "Pretendard", system-ui, -apple-system, Segoe UI, Roboto, Arial, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
  background: radial-gradient(1200px 600px at 80% 20%, rgba(79,70,229,0.08), transparent), var(--bg);
  color: var(--text);
  display: grid;
  place-items: start center;
}

.container {
  width: 100%;
  max-width: 720px;
  margin-top: 64px;
  background: var(--panel);
  border: 1px solid rgba(0,0,0,0.08);
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.08);
  padding: 24px;
  backdrop-filter: blur(8px);
}

.title {
  margin: 0 0 16px;
  font-size: 28px;
  font-weight: 700;
}

.todo-form { display: flex; gap: 8px; }

.todo-input {
  flex: 1;
  height: 44px;
  padding: 0 12px;
  border-radius: 10px;
  border: 1px solid rgba(0,0,0,0.12);
  background: #ffffff;
  color: var(--text);
}

.add-btn {
  height: 44px;
  padding: 0 16px;
  border-radius: 10px;
  border: 1px solid rgba(255,255,255,0.2);
  background: linear-gradient(180deg, rgba(79,70,229,0.9), rgba(79,70,229,0.7));
  color: white;
  cursor: pointer;
}

.controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
}

.filters { display: inline-flex; gap: 6px; }

.filter-btn {
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px solid rgba(0,0,0,0.12);
  background: #ffffff;
  color: var(--text);
  cursor: pointer;
}

.filter-btn.is-active {
  background: linear-gradient(180deg, rgba(79,70,229,0.9), rgba(79,70,229,0.7));
  color: white;
}

.actions { display: inline-flex; gap: 6px; }

.clear-btn {
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px solid rgba(0,0,0,0.12);
  background: #ffffff;
  color: var(--text);
  cursor: pointer;
}

.clear-btn.danger { color: var(--danger); }

.todo-list {
  list-style: none;
  margin: 16px 0 0;
  padding: 0;
  display: grid;
  gap: 8px;
}

.todo-item {
  display: grid;
  grid-template-columns: 28px 1fr auto;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid rgba(0,0,0,0.08);
  border-radius: 10px;
  background: #ffffff;
}

.todo-text {
  word-break: break-word;
}

.todo-text.completed {
  text-decoration: line-through;
  color: var(--muted);
}

.todo-time {
  display: block;
  font-size: 12px;
  color: var(--muted);
  margin-top: 2px;
}

.delete-btn {
  background: transparent;
  border: 1px solid rgba(0,0,0,0.12);
  color: var(--danger);
  padding: 6px 10px;
  border-radius: 8px;
  cursor: pointer;
}

@media (max-width: 480px) {
  .container { margin: 24px; }
}



```

- 완료 체크 시 완료한 날짜/시간이 표시되도록 업데이트했습니다. 체크 해제하면 시간도 제거됩니다. 기존/신규 항목 모두 로컬스토리지에 `completedAt`이 함께 저장됩니다.

변경 사항
- `app.js`
  - 모델에 `completedAt`(ISO 문자열 또는 null) 추가
  - 토글 시 `completedAt`을 현재 시각으로 설정/해제
  - 렌더 시 완료된 항목에 `완료: YYYY.MM.DD HH:MM:SS` 형식(브라우저 로케일)에 맞춰 표시
- `style.css`
  - `todo-time` 스타일 추가: 작은 글씨, 은은한 색상, 줄바꿈 표시

원하시면 시간 표시 형식을 고정 포맷(예: 2025-11-05 14:30)으로 바꾸거나, 생성 시간(createdAt)도 함께 보이게 할 수 있어요.

---

**User**

할 일을 입력할때 완료 기한을 같이 등록 할수 있게 해줘

---

**Cursor**

I'll add a due date/time input to the form, store it as `dueAt` in the todo model, render it beneath each item, and highlight overdue items. Now updating the HTML, CSS, and JS.

```html
<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Todo App</title>
  <link rel="stylesheet" href="style.css">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Pretendard:wght@400;500;700&display=swap" rel="stylesheet">
  <script defer src="app.js"></script>
  <meta name="color-scheme" content="light dark">
  <meta name="theme-color" content="#4f46e5">
</head>
<body>
  <main class="container">
    <h1 class="title">오늘의 할 일</h1>

    <form id="todo-form" autocomplete="off" class="todo-form" aria-label="할 일 추가 폼">
      <input id="todo-input" class="todo-input" type="text" placeholder="할 일을 입력하세요" aria-label="할 일 입력">
      <input id="todo-due" class="todo-due" type="datetime-local" aria-label="완료 기한">
      <button id="add-btn" class="add-btn" type="submit" aria-label="할 일 추가">추가</button>
    </form>

    <section class="controls" aria-label="보기 및 삭제 컨트롤">
      <div class="filters" role="tablist" aria-label="필터">
        <button id="filter-all" class="filter-btn is-active" role="tab" aria-selected="true">전체</button>
        <button id="filter-active" class="filter-btn" role="tab" aria-selected="false">미완료</button>
        <button id="filter-completed" class="filter-btn" role="tab" aria-selected="false">완료</button>
      </div>
      <div class="actions">
        <button id="clear-completed" class="clear-btn" type="button">완료 항목 삭제</button>
        <button id="clear-all" class="clear-btn danger" type="button">전체 삭제</button>
      </div>
    </section>

    <ul id="todo-list" class="todo-list" aria-live="polite"></ul>
  </main>
</body>
</html>



```

```css
:root {
  --bg: #f7f8fb;
  --panel: #ffffff;
  --text: #111827;
  --muted: #6b7280;
  --primary: #4f46e5;
  --danger: #ef4444;
  color-scheme: light dark;
}

* { box-sizing: border-box; }

html, body { height: 100%; }

body {
  margin: 0;
  font-family: "Pretendard", system-ui, -apple-system, Segoe UI, Roboto, Arial, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
  background: radial-gradient(1200px 600px at 80% 20%, rgba(79,70,229,0.08), transparent), var(--bg);
  color: var(--text);
  display: grid;
  place-items: start center;
}

.container {
  width: 100%;
  max-width: 720px;
  margin-top: 64px;
  background: var(--panel);
  border: 1px solid rgba(0,0,0,0.08);
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.08);
  padding: 24px;
  backdrop-filter: blur(8px);
}

.title {
  margin: 0 0 16px;
  font-size: 28px;
  font-weight: 700;
}

.todo-form { display: flex; gap: 8px; }

.todo-input {
  flex: 1;
  height: 44px;
  padding: 0 12px;
  border-radius: 10px;
  border: 1px solid rgba(0,0,0,0.12);
  background: #ffffff;
  color: var(--text);
}

.todo-due {
  height: 44px;
  padding: 0 10px;
  border-radius: 10px;
  border: 1px solid rgba(0,0,0,0.12);
  background: #ffffff;
  color: var(--text);
}

.add-btn {
  height: 44px;
  padding: 0 16px;
  border-radius: 10px;
  border: 1px solid rgba(255,255,255,0.2);
  background: linear-gradient(180deg, rgba(79,70,229,0.9), rgba(79,70,229,0.7));
  color: white;
  cursor: pointer;
}

.controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
}

.filters { display: inline-flex; gap: 6px; }

.filter-btn {
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px solid rgba(0,0,0,0.12);
  background: #ffffff;
  color: var(--text);
  cursor: pointer;
}

.filter-btn.is-active {
  background: linear-gradient(180deg, rgba(79,70,229,0.9), rgba(79,70,229,0.7));
  color: white;
}

.actions { display: inline-flex; gap: 6px; }

.clear-btn {
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px solid rgba(0,0,0,0.12);
  background: #ffffff;
  color: var(--text);
  cursor: pointer;
}

.clear-btn.danger { color: var(--danger); }

.todo-list {
  list-style: none;
  margin: 16px 0 0;
  padding: 0;
  display: grid;
  gap: 8px;
}

.todo-item {
  display: grid;
  grid-template-columns: 28px 1fr auto;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid rgba(0,0,0,0.08);
  border-radius: 10px;
  background: #ffffff;
}

.todo-text {
  word-break: break-word;
}

.todo-text.completed {
  text-decoration: line-through;
  color: var(--muted);
}

.todo-time {
  display: block;
  font-size: 12px;
  color: var(--muted);
  margin-top: 2px;
}

.todo-due-label {
  display: block;
  font-size: 12px;
  color: var(--muted);
  margin-top: 2px;
}

.todo-due-label.overdue { color: var(--danger); }

.delete-btn {
  background: transparent;
  border: 1px solid rgba(0,0,0,0.12);
  color: var(--danger);
  padding: 6px 10px;
  border-radius: 8px;
  cursor: pointer;
}

@media (max-width: 480px) {
  .container { margin: 24px; }
}



```

```javascript
(function () {
  const STORAGE_KEY = 'todos.v1';

  /** @type {{ id:number, text:string, completed:boolean, completedAt:string|null, dueAt:string|null }[]} */
  let todos = [];
  /** @type {'all'|'active'|'completed'} */
  let currentFilter = 'all';

  const form = document.getElementById('todo-form');
  const input = document.getElementById('todo-input');
  const list = document.getElementById('todo-list');
  const dueInput = document.getElementById('todo-due');
  const filterAllBtn = document.getElementById('filter-all');
  const filterActiveBtn = document.getElementById('filter-active');
  const filterCompletedBtn = document.getElementById('filter-completed');
  const clearCompletedBtn = document.getElementById('clear-completed');
  const clearAllBtn = document.getElementById('clear-all');

  function loadTodos() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(Boolean);
    } catch {
      return [];
    }
  }

  function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function createTodo(text, dueAt) {
    return { id: Date.now(), text, completed: false, completedAt: null, dueAt };
  }

  function addTodo(text, dueAt) {
    const value = String(text || '').trim();
    if (value.length === 0) return;
    todos.unshift(createTodo(value, dueAt || null));
    saveTodos();
    render();
  }

  function toggleTodo(id) {
    const idx = todos.findIndex(t => t.id === id);
    if (idx === -1) return;
    const nextCompleted = !todos[idx].completed;
    todos[idx] = {
      ...todos[idx],
      completed: nextCompleted,
      completedAt: nextCompleted ? new Date().toISOString() : null,
    };
    saveTodos();
    render();
  }

  function deleteTodo(id) {
    todos = todos.filter(t => t.id !== id);
    saveTodos();
    render();
  }

  function clearCompleted() {
    todos = todos.filter(t => !t.completed);
    saveTodos();
    render();
  }

  function clearAll() {
    todos = [];
    saveTodos();
    render();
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
        const isOverdue = !todo.completed && d.getTime() < now.getTime();
        due.textContent = `마감: ${d.toLocaleString()}`;
        if (isOverdue) due.classList.add('overdue');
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
  }

  function reorderByIds(sourceId, targetId) {
    const from = todos.findIndex(t => t.id === sourceId);
    const to = todos.findIndex(t => t.id === targetId);
    if (from === -1 || to === -1) return;
    const copy = todos.slice();
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    todos = copy;
    saveTodos();
    render();
  }

  // Init
  todos = loadTodos();
  render();

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    let dueAt = null;
    if (dueInput && dueInput.value) {
      const ts = Date.parse(dueInput.value);
      if (!Number.isNaN(ts)) dueAt = new Date(ts).toISOString();
    }
    addTodo(input.value, dueAt);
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
})();



```

- 입력 폼에 `완료 기한`을 선택할 수 있는 `datetime-local` 입력을 추가했고, 제출 시 `dueAt`으로 저장되며 목록에 표시됩니다. 기한이 지났지만 완료되지 않은 항목은 빨간색으로 표시됩니다.

변경 사항
- `index.html`: 폼에 `id="todo-due"` 입력 추가
- `style.css`: `todo-due` 입력 스타일, `todo-due-label` 및 `overdue` 스타일 추가
- `app.js`:
  - 모델에 `dueAt`(ISO 문자열 또는 null) 추가
  - 제출 시 `todo-due` 값을 읽어 ISO로 저장
  - 렌더 시 `마감: YYYY.MM.DD HH:MM` 표기, 미완료+지남이면 `overdue` 적용

원하면 마감 임박(예: 24시간 이내) 노란색 표시, 마감순 정렬, 또는 마감 알림(브라우저 알림)도 추가해 드릴게요.

---

**User**

추가해줘

---

**Cursor**

I'll add a "마감순" 정렬 버튼과 마감 임박(24시간 이내) 강조 표시를 구현하겠습니다. 먼저 할 일을 작업 목록에 추가하고, 바로 파일들을 수정할게요.

```html
<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Todo App</title>
  <link rel="stylesheet" href="style.css">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Pretendard:wght@400;500;700&display=swap" rel="stylesheet">
  <script defer src="app.js"></script>
  <meta name="color-scheme" content="light dark">
  <meta name="theme-color" content="#4f46e5">
</head>
<body>
  <main class="container">
    <h1 class="title">오늘의 할 일</h1>

    <form id="todo-form" autocomplete="off" class="todo-form" aria-label="할 일 추가 폼">
      <input id="todo-input" class="todo-input" type="text" placeholder="할 일을 입력하세요" aria-label="할 일 입력">
      <input id="todo-due" class="todo-due" type="datetime-local" aria-label="완료 기한">
      <button id="add-btn" class="add-btn" type="submit" aria-label="할 일 추가">추가</button>
    </form>

    <section class="controls" aria-label="보기 및 삭제 컨트롤">
      <div class="filters" role="tablist" aria-label="필터">
        <button id="filter-all" class="filter-btn is-active" role="tab" aria-selected="true">전체</button>
        <button id="filter-active" class="filter-btn" role="tab" aria-selected="false">미완료</button>
        <button id="filter-completed" class="filter-btn" role="tab" aria-selected="false">완료</button>
      </div>
      <div class="actions">
        <button id="sort-due" class="filter-btn" type="button" aria-pressed="false">마감순</button>
        <button id="clear-completed" class="clear-btn" type="button">완료 항목 삭제</button>
        <button id="clear-all" class="clear-btn danger" type="button">전체 삭제</button>
      </div>
    </section>

    <ul id="todo-list" class="todo-list" aria-live="polite"></ul>
  </main>
</body>
</html>



```

```css
:root {
  --bg: #f7f8fb;
  --panel: #ffffff;
  --text: #111827;
  --muted: #6b7280;
  --primary: #4f46e5;
  --danger: #ef4444;
  color-scheme: light dark;
}

* { box-sizing: border-box; }

html, body { height: 100%; }

body {
  margin: 0;
  font-family: "Pretendard", system-ui, -apple-system, Segoe UI, Roboto, Arial, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
  background: radial-gradient(1200px 600px at 80% 20%, rgba(79,70,229,0.08), transparent), var(--bg);
  color: var(--text);
  display: grid;
  place-items: start center;
}

.container {
  width: 100%;
  max-width: 720px;
  margin-top: 64px;
  background: var(--panel);
  border: 1px solid rgba(0,0,0,0.08);
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.08);
  padding: 24px;
  backdrop-filter: blur(8px);
}

.title {
  margin: 0 0 16px;
  font-size: 28px;
  font-weight: 700;
}

.todo-form { display: flex; gap: 8px; }

.todo-input {
  flex: 1;
  height: 44px;
  padding: 0 12px;
  border-radius: 10px;
  border: 1px solid rgba(0,0,0,0.12);
  background: #ffffff;
  color: var(--text);
}

.todo-due {
  height: 44px;
  padding: 0 10px;
  border-radius: 10px;
  border: 1px solid rgba(0,0,0,0.12);
  background: #ffffff;
  color: var(--text);
}

.add-btn {
  height: 44px;
  padding: 0 16px;
  border-radius: 10px;
  border: 1px solid rgba(255,255,255,0.2);
  background: linear-gradient(180deg, rgba(79,70,229,0.9), rgba(79,70,229,0.7));
  color: white;
  cursor: pointer;
}

.controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
}

.filters { display: inline-flex; gap: 6px; }

.filter-btn {
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px solid rgba(0,0,0,0.12);
  background: #ffffff;
  color: var(--text);
  cursor: pointer;
}

.filter-btn.is-active {
  background: linear-gradient(180deg, rgba(79,70,229,0.9), rgba(79,70,229,0.7));
  color: white;
}

.actions { display: inline-flex; gap: 6px; }

.clear-btn {
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px solid rgba(0,0,0,0.12);
  background: #ffffff;
  color: var(--text);
  cursor: pointer;
}

.clear-btn.danger { color: var(--danger); }

.todo-list {
  list-style: none;
  margin: 16px 0 0;
  padding: 0;
  display: grid;
  gap: 8px;
}

.todo-item {
  display: grid;
  grid-template-columns: 28px 1fr auto;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid rgba(0,0,0,0.08);
  border-radius: 10px;
  background: #ffffff;
}

.todo-text {
  word-break: break-word;
}

.todo-text.completed {
  text-decoration: line-through;
  color: var(--muted);
}

.todo-time {
  display: block;
  font-size: 12px;
  color: var(--muted);
  margin-top: 2px;
}

.todo-due-label {
  display: block;
  font-size: 12px;
  color: var(--muted);
  margin-top: 2px;
}

.todo-due-label.overdue { color: var(--danger); }

.todo-due-label.due-soon { color: #d97706; }

.todo-item.due-soon {
  border-color: rgba(217, 119, 6, 0.45);
  box-shadow: 0 0 0 2px rgba(217, 119, 6, 0.15) inset;
}

.delete-btn {
  background: transparent;
  border: 1px solid rgba(0,0,0,0.12);
  color: var(--danger);
  padding: 6px 10px;
  border-radius: 8px;
  cursor: pointer;
}

@media (max-width: 480px) {
  .container { margin: 24px; }
}



```

```javascript
(function () {
  const STORAGE_KEY = 'todos.v1';

  /** @type {{ id:number, text:string, completed:boolean, completedAt:string|null, dueAt:string|null }[]} */
  let todos = [];
  /** @type {'all'|'active'|'completed'} */
  let currentFilter = 'all';
  let sortByDue = false;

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

  function loadTodos() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(Boolean);
    } catch {
      return [];
    }
  }

  function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function createTodo(text, dueAt) {
    return { id: Date.now(), text, completed: false, completedAt: null, dueAt };
  }

  function addTodo(text, dueAt) {
    const value = String(text || '').trim();
    if (value.length === 0) return;
    todos.unshift(createTodo(value, dueAt || null));
    saveTodos();
    render();
  }

  function toggleTodo(id) {
    const idx = todos.findIndex(t => t.id === id);
    if (idx === -1) return;
    const nextCompleted = !todos[idx].completed;
    todos[idx] = {
      ...todos[idx],
      completed: nextCompleted,
      completedAt: nextCompleted ? new Date().toISOString() : null,
    };
    saveTodos();
    render();
  }

  function deleteTodo(id) {
    todos = todos.filter(t => t.id !== id);
    saveTodos();
    render();
  }

  function clearCompleted() {
    todos = todos.filter(t => !t.completed);
    saveTodos();
    render();
  }

  function clearAll() {
    todos = [];
    saveTodos();
    render();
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
  }

  function reorderByIds(sourceId, targetId) {
    const from = todos.findIndex(t => t.id === sourceId);
    const to = todos.findIndex(t => t.id === targetId);
    if (from === -1 || to === -1) return;
    const copy = todos.slice();
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    todos = copy;
    saveTodos();
    render();
  }

  // Init
  todos = loadTodos();
  render();

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    let dueAt = null;
    if (dueInput && dueInput.value) {
      const ts = Date.parse(dueInput.value);
      if (!Number.isNaN(ts)) dueAt = new Date(ts).toISOString();
    }
    addTodo(input.value, dueAt);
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
})();



```

- 완료 기한과 함께 더 편하게 사용할 수 있도록 두 가지를 추가했습니다.
  - 마감순 정렬: 상단 우측에 ‘마감순’ 버튼을 눌러 기한 있는 항목을 빠른 순서대로 볼 수 있어요. 다시 누르면 해제됩니다.
  - 마감 임박 강조: 24시간 이내로 다가온 항목은 주황색 강조(보더/텍스트)로 표시됩니다. 기한이 지나면 빨간색(연체) 표시 유지됩니다.

변경 사항
- `index.html`: `마감순` 버튼 추가(`id="sort-due"`)
- `style.css`: 임박 표시(`due-soon`) 스타일과 항목 강조 추가
- `app.js`: 정렬 토글 상태 관리, 마감 기준 정렬 로직, 임박 판정(24시간) 및 강조 처리

다음 중 원하시는 걸 말씀해 주세요. 바로 추가하겠습니다:
- 항목 텍스트 더블클릭 편집
- 남은 할 일 개수 표시
- 마감 임박 알림(브라우저 알림)
- 캘린더/주간 보기

---

**User**

위 항목 모두 추가해줘

---

**Cursor**

I'll add inline edit on double-click, a remaining count indicator, due-soon browser notifications, and a simple weekly calendar view with a view toggle. I'll modify `index.html`, `style.css`, and `app.js`, then mark each task complete.

```html
<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Todo App</title>
  <link rel="stylesheet" href="style.css">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Pretendard:wght@400;500;700&display=swap" rel="stylesheet">
  <script defer src="app.js"></script>
  <meta name="color-scheme" content="light dark">
  <meta name="theme-color" content="#4f46e5">
</head>
<body>
  <main class="container">
    <h1 class="title">오늘의 할 일</h1>

    <form id="todo-form" autocomplete="off" class="todo-form" aria-label="할 일 추가 폼">
      <input id="todo-input" class="todo-input" type="text" placeholder="할 일을 입력하세요" aria-label="할 일 입력">
      <input id="todo-due" class="todo-due" type="datetime-local" aria-label="완료 기한">
      <button id="add-btn" class="add-btn" type="submit" aria-label="할 일 추가">추가</button>
    </form>

    <section class="controls" aria-label="보기 및 삭제 컨트롤">
      <div class="filters" role="tablist" aria-label="필터">
        <button id="filter-all" class="filter-btn is-active" role="tab" aria-selected="true">전체</button>
        <button id="filter-active" class="filter-btn" role="tab" aria-selected="false">미완료</button>
        <button id="filter-completed" class="filter-btn" role="tab" aria-selected="false">완료</button>
      </div>
      <div class="actions">
        <button id="sort-due" class="filter-btn" type="button" aria-pressed="false">마감순</button>
        <button id="clear-completed" class="clear-btn" type="button">완료 항목 삭제</button>
        <button id="clear-all" class="clear-btn danger" type="button">전체 삭제</button>
      </div>
    </section>

    <section class="status-bar" aria-live="polite">
      <span id="remaining-count">남은 할 일: 0</span>
      <div class="view-toggle">
        <button id="view-list" class="filter-btn is-active" type="button" aria-pressed="true">리스트</button>
        <button id="view-week" class="filter-btn" type="button" aria-pressed="false">주간</button>
      </div>
    </section>

    <ul id="todo-list" class="todo-list" aria-live="polite"></ul>
    <section id="week-view" class="week-view" hidden aria-label="주간 보기"></section>
  </main>
</body>
</html>



```

```css
:root {
  --bg: #f7f8fb;
  --panel: #ffffff;
  --text: #111827;
  --muted: #6b7280;
  --primary: #4f46e5;
  --danger: #ef4444;
  color-scheme: light dark;
}

* { box-sizing: border-box; }

html, body { height: 100%; }

body {
  margin: 0;
  font-family: "Pretendard", system-ui, -apple-system, Segoe UI, Roboto, Arial, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
  background: radial-gradient(1200px 600px at 80% 20%, rgba(79,70,229,0.08), transparent), var(--bg);
  color: var(--text);
  display: grid;
  place-items: start center;
}

.container {
  width: 100%;
  max-width: 720px;
  margin-top: 64px;
  background: var(--panel);
  border: 1px solid rgba(0,0,0,0.08);
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.08);
  padding: 24px;
  backdrop-filter: blur(8px);
}

.title {
  margin: 0 0 16px;
  font-size: 28px;
  font-weight: 700;
}

.todo-form { display: flex; gap: 8px; }

.todo-input {
  flex: 1;
  height: 44px;
  padding: 0 12px;
  border-radius: 10px;
  border: 1px solid rgba(0,0,0,0.12);
  background: #ffffff;
  color: var(--text);
}

.todo-due {
  height: 44px;
  padding: 0 10px;
  border-radius: 10px;
  border: 1px solid rgba(0,0,0,0.12);
  background: #ffffff;
  color: var(--text);
}

.add-btn {
  height: 44px;
  padding: 0 16px;
  border-radius: 10px;
  border: 1px solid rgba(255,255,255,0.2);
  background: linear-gradient(180deg, rgba(79,70,229,0.9), rgba(79,70,229,0.7));
  color: white;
  cursor: pointer;
}

.controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
}

.status-bar {
  margin-top: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: var(--muted);
}

.view-toggle { display: inline-flex; gap: 6px; }

.filters { display: inline-flex; gap: 6px; }

.filter-btn {
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px solid rgba(0,0,0,0.12);
  background: #ffffff;
  color: var(--text);
  cursor: pointer;
}

.filter-btn.is-active {
  background: linear-gradient(180deg, rgba(79,70,229,0.9), rgba(79,70,229,0.7));
  color: white;
}

.actions { display: inline-flex; gap: 6px; }

.clear-btn {
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px solid rgba(0,0,0,0.12);
  background: #ffffff;
  color: var(--text);
  cursor: pointer;
}

.clear-btn.danger { color: var(--danger); }

.todo-list {
  list-style: none;
  margin: 16px 0 0;
  padding: 0;
  display: grid;
  gap: 8px;
}

.todo-item {
  display: grid;
  grid-template-columns: 28px 1fr auto;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid rgba(0,0,0,0.08);
  border-radius: 10px;
  background: #ffffff;
}

.edit-input {
  width: 100%;
  height: 32px;
  padding: 0 8px;
  border-radius: 8px;
  border: 1px solid rgba(0,0,0,0.12);
}

.todo-text {
  word-break: break-word;
}

.todo-text.completed {
  text-decoration: line-through;
  color: var(--muted);
}

.todo-time {
  display: block;
  font-size: 12px;
  color: var(--muted);
  margin-top: 2px;
}

.todo-due-label {
  display: block;
  font-size: 12px;
  color: var(--muted);
  margin-top: 2px;
}

.todo-due-label.overdue { color: var(--danger); }

.todo-due-label.due-soon { color: #d97706; }

.todo-item.due-soon {
  border-color: rgba(217, 119, 6, 0.45);
  box-shadow: 0 0 0 2px rgba(217, 119, 6, 0.15) inset;
}

.week-view {
  margin-top: 16px;
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8px;
}

.week-day {
  background: #ffffff;
  border: 1px solid rgba(0,0,0,0.08);
  border-radius: 10px;
  padding: 8px;
}

.week-day-title {
  font-size: 12px;
  color: var(--muted);
  margin-bottom: 6px;
}

.week-item {
  font-size: 13px;
  margin: 4px 0;
}

.delete-btn {
  background: transparent;
  border: 1px solid rgba(0,0,0,0.12);
  color: var(--danger);
  padding: 6px 10px;
  border-radius: 8px;
  cursor: pointer;
}

@media (max-width: 480px) {
  .container { margin: 24px; }
}



```

```javascript
(function () {
  const STORAGE_KEY = 'todos.v1';
  const NOTIFY_KEY = 'todos.notify.v1';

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

  function loadTodos() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(Boolean);
    } catch {
      return [];
    }
  }

  function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function createTodo(text, dueAt) {
    return { id: Date.now(), text, completed: false, completedAt: null, dueAt };
  }

  function addTodo(text, dueAt) {
    const value = String(text || '').trim();
    if (value.length === 0) return;
    todos.unshift(createTodo(value, dueAt || null));
    saveTodos();
    render();
  }

  function toggleTodo(id) {
    const idx = todos.findIndex(t => t.id === id);
    if (idx === -1) return;
    const nextCompleted = !todos[idx].completed;
    todos[idx] = {
      ...todos[idx],
      completed: nextCompleted,
      completedAt: nextCompleted ? new Date().toISOString() : null,
    };
    saveTodos();
    render();
  }

  function deleteTodo(id) {
    todos = todos.filter(t => t.id !== id);
    saveTodos();
    render();
  }

  function clearCompleted() {
    todos = todos.filter(t => !t.completed);
    saveTodos();
    render();
  }

  function clearAll() {
    todos = [];
    saveTodos();
    render();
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
    const commit = () => {
      const next = input.value.trim();
      if (next && next !== todo.text) {
        todo.text = next;
        saveTodos();
      }
      render();
    };
    const cancel = () => { render(); };
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') commit();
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
    const from = todos.findIndex(t => t.id === sourceId);
    const to = todos.findIndex(t => t.id === targetId);
    if (from === -1 || to === -1) return;
    const copy = todos.slice();
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    todos = copy;
    saveTodos();
    render();
  }

  // Init
  todos = loadTodos();
  render();
  updateStatus();
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission().catch(() => {});
  }
  setInterval(checkNotifications, 60000);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    let dueAt = null;
    if (dueInput && dueInput.value) {
      const ts = Date.parse(dueInput.value);
      if (!Number.isNaN(ts)) dueAt = new Date(ts).toISOString();
    }
    addTodo(input.value, dueAt);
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



```

- 요청하신 네 가지 기능을 모두 추가했습니다: 더블클릭 편집, 남은 개수 표시, 마감 임박 알림, 주간 보기.

사용 방법
- 텍스트 더블클릭 → 인라인 편집(Enter 저장, Esc 취소, 포커스 아웃 저장)
- 상단 상태바에 남은 할 일 수 자동 갱신
- 브라우저 알림 허용 시 마감 24시간 이내 항목 알림(중복 방지)
- ‘리스트/주간’ 토글로 주간 캘린더 보기 전환(월~일, 마감시간 순)

파일 변경
- `index.html`: 상태바(남은 수, 보기 토글), 주간 뷰 컨테이너 추가
- `style.css`: 편집 입력창, 상태바, 주간 뷰(7열 그리드) 스타일 추가
- `app.js`:
  - 인라인 편집 로직(`dblclick` → 입력, Enter/Blur 저장, Esc 취소)
  - 남은 개수 갱신 `updateStatus()`
  - 알림 권한 요청 및 1분마다 임박(24h) 체크, 중복 방지 저장소 사용
  - 주간 뷰 렌더링(이번 주 월~일, 마감 시간 기준 정렬), 보기 토글

원하면 알림 기준 시간(예: 1시간/6시간)이나 주간 시작 요일(일/월)도 변경해 드릴게요.

