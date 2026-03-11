import { useState, useMemo } from "react";

const PRIORITIES = ["高", "中", "低"];
const CATEGORIES = ["仕事", "プライベート", "買い物", "勉強", "その他"];

function formatDate(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function isOverdue(dateStr) {
  if (!dateStr) return false;
  return new Date(dateStr) < new Date(new Date().toDateString());
}

function openGoogleCalendar(todo) {
  const title = encodeURIComponent(todo.text);
  const date = todo.deadline ? todo.deadline.replace(/-/g, "") : "";
  const details = encodeURIComponent(`カテゴリ: ${todo.category} / 優先度: ${todo.priority}`);
  const endDate = date
    ? (() => {
        const d = new Date(todo.deadline);
        d.setDate(d.getDate() + 1);
        return d.toISOString().split("T")[0].replace(/-/g, "");
      })()
    : "";
  const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${date}/${endDate}&details=${details}`;
  window.open(url, "_blank");
}

export default function TodoApp() {
  const [todos, setTodos] = useState([
    { id: 1, text: "サンプルタスク", done: false, priority: "中", category: "仕事", deadline: "", createdAt: Date.now() }
  ]);
  const [input, setInput] = useState("");
  const [priority, setPriority] = useState("中");
  const [category, setCategory] = useState("仕事");
  const [deadline, setDeadline] = useState("");
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("全て");
  const [filterPri, setFilterPri] = useState("全て");
  const [filterDone, setFilterDone] = useState("全て");
  const [sortBy, setSortBy] = useState("作成順");
  const [darkMode, setDarkMode] = useState(false);

  const addTodo = () => {
    if (input.trim() === "") return;
    setTodos([...todos, {
      id: Date.now(), text: input.trim(), done: false,
      priority, category, deadline, createdAt: Date.now()
    }]);
    setInput(""); setDeadline("");
  };

  const toggleTodo = (id) => setTodos(todos.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const deleteTodo = (id) => setTodos(todos.filter(t => t.id !== id));
  const clearDone = () => setTodos(todos.filter(t => !t.done));

  const priorityOrder = { "高": 0, "中": 1, "低": 2 };
  const filtered = useMemo(() => {
    return todos
      .filter(t => filterCat === "全て" || t.category === filterCat)
      .filter(t => filterPri === "全て" || t.priority === filterPri)
      .filter(t => filterDone === "全て" || (filterDone === "未完了" ? !t.done : t.done))
      .filter(t => t.text.includes(search))
      .sort((a, b) => {
        if (sortBy === "期限順") return (a.deadline || "9999") > (b.deadline || "9999") ? 1 : -1;
        if (sortBy === "優先度順") return priorityOrder[a.priority] - priorityOrder[b.priority];
        return a.createdAt - b.createdAt;
      });
  }, [todos, filterCat, filterPri, filterDone, search, sortBy]);

  const priColor = { "高": "#ff4d4d", "中": "#f5a623", "低": "#4caf50" };

  const bg = darkMode ? "#1a1a2e" : "#f0f4ff";
  const card = darkMode ? "#16213e" : "#ffffff";
  const text = darkMode ? "#e0e0e0" : "#2d2d2d";
  const sub = darkMode ? "#a0a0c0" : "#888";
  const border = darkMode ? "#0f3460" : "#e0e0e0";
  const inputBg = darkMode ? "#0f3460" : "#f8f9ff";

  return (
    <div style={{ minHeight: "100vh", background: bg, padding: "24px 16px", fontFamily: "'Hiragino Sans', 'Meiryo', sans-serif", transition: "all 0.3s", color: text }}>
      <div style={{ maxWidth: 560, margin: "0 auto" }}>

        {/* ヘッダー */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, letterSpacing: "-0.5px" }}>📝 ToDoリスト</h1>
            <p style={{ margin: "4px 0 0", fontSize: 13, color: sub }}>{todos.filter(t => !t.done).length}件 残り</p>
          </div>
          <button onClick={() => setDarkMode(!darkMode)} style={{ background: darkMode ? "#e0e0e0" : "#1a1a2e", color: darkMode ? "#1a1a2e" : "#fff", border: "none", borderRadius: 20, padding: "8px 16px", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>
            {darkMode ? "☀️ ライト" : "🌙 ダーク"}
          </button>
        </div>

        {/* 入力エリア */}
        <div style={{ background: card, borderRadius: 16, padding: 20, marginBottom: 16, boxShadow: "0 2px 12px rgba(0,0,0,0.08)", border: `1px solid ${border}` }}>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && addTodo()}
            placeholder="タスクを入力..."
            style={{ width: "100%", padding: "12px 14px", borderRadius: 10, border: `1px solid ${border}`, fontSize: 15, background: inputBg, color: text, boxSizing: "border-box", outline: "none", marginBottom: 12 }}
          />
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
            <select value={priority} onChange={e => setPriority(e.target.value)} style={{ flex: 1, minWidth: 80, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: inputBg, color: text, fontSize: 13 }}>
              {PRIORITIES.map(p => <option key={p}>{p}</option>)}
            </select>
            <select value={category} onChange={e => setCategory(e.target.value)} style={{ flex: 2, minWidth: 100, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: inputBg, color: text, fontSize: 13 }}>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
            <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} style={{ flex: 2, minWidth: 120, padding: "8px 10px", borderRadius: 8, border: `1px solid ${border}`, background: inputBg, color: text, fontSize: 13 }} />
          </div>
          <button onClick={addTodo} style={{ width: "100%", padding: "12px", background: "linear-gradient(135deg, #667eea, #764ba2)", color: "white", border: "none", borderRadius: 10, cursor: "pointer", fontSize: 15, fontWeight: 700, letterSpacing: "0.5px" }}>
            ＋ 追加
          </button>
        </div>

        {/* フィルター・検索 */}
        <div style={{ background: card, borderRadius: 16, padding: 16, marginBottom: 16, boxShadow: "0 2px 12px rgba(0,0,0,0.08)", border: `1px solid ${border}` }}>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="🔍 タスクを検索..."
            style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${border}`, fontSize: 14, background: inputBg, color: text, boxSizing: "border-box", outline: "none", marginBottom: 10 }}
          />
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {["全て", ...CATEGORIES].map(c => (
              <button key={c} onClick={() => setFilterCat(c)} style={{ padding: "5px 12px", borderRadius: 20, border: `1px solid ${border}`, background: filterCat === c ? "#667eea" : inputBg, color: filterCat === c ? "white" : text, cursor: "pointer", fontSize: 12, fontWeight: 600 }}>{c}</button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
            {["全て", "高", "中", "低"].map(p => (
              <button key={p} onClick={() => setFilterPri(p)} style={{ padding: "5px 12px", borderRadius: 20, border: `1px solid ${border}`, background: filterPri === p ? "#667eea" : inputBg, color: filterPri === p ? "white" : text, cursor: "pointer", fontSize: 12, fontWeight: 600 }}>{p}</button>
            ))}
            <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
              {["全て", "未完了", "完了"].map(d => (
                <button key={d} onClick={() => setFilterDone(d)} style={{ padding: "5px 12px", borderRadius: 20, border: `1px solid ${border}`, background: filterDone === d ? "#667eea" : inputBg, color: filterDone === d ? "white" : text, cursor: "pointer", fontSize: 12, fontWeight: 600 }}>{d}</button>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", gap: 6, marginTop: 8, alignItems: "center" }}>
            <span style={{ fontSize: 12, color: sub }}>並び替え:</span>
            {["作成順", "期限順", "優先度順"].map(s => (
              <button key={s} onClick={() => setSortBy(s)} style={{ padding: "5px 12px", borderRadius: 20, border: `1px solid ${border}`, background: sortBy === s ? "#764ba2" : inputBg, color: sortBy === s ? "white" : text, cursor: "pointer", fontSize: 12, fontWeight: 600 }}>{s}</button>
            ))}
          </div>
        </div>

        {/* タスク一覧 */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {filtered.length === 0 && (
            <div style={{ textAlign: "center", padding: 40, color: sub, fontSize: 15 }}>タスクがありません 🎉</div>
          )}
          {filtered.map(todo => (
            <div key={todo.id} style={{ background: card, borderRadius: 14, padding: "14px 16px", display: "flex", alignItems: "center", gap: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.06)", border: `1px solid ${border}`, opacity: todo.done ? 0.6 : 1, transition: "all 0.2s" }}>
              <input type="checkbox" checked={todo.done} onChange={() => toggleTodo(todo.id)} style={{ width: 18, height: 18, cursor: "pointer", accentColor: "#667eea" }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 15, textDecoration: todo.done ? "line-through" : "none", color: text, fontWeight: 500 }}>{todo.text}</div>
                <div style={{ display: "flex", gap: 6, marginTop: 5, flexWrap: "wrap", alignItems: "center" }}>
                  <span style={{ fontSize: 11, background: priColor[todo.priority] + "22", color: priColor[todo.priority], padding: "2px 8px", borderRadius: 10, fontWeight: 700 }}>
                    ● {todo.priority}
                  </span>
                  <span style={{ fontSize: 11, background: inputBg, color: sub, padding: "2px 8px", borderRadius: 10 }}>{todo.category}</span>
                  {todo.deadline && (
                    <span style={{ fontSize: 11, color: isOverdue(todo.deadline) && !todo.done ? "#ff4d4d" : sub, fontWeight: isOverdue(todo.deadline) ? 700 : 400 }}>
                      📅 {formatDate(todo.deadline)}{isOverdue(todo.deadline) && !todo.done ? " 期限切れ" : ""}
                    </span>
                  )}
                </div>
              </div>
              {/* Googleカレンダーボタン */}
              {todo.deadline && (
                <button
                  onClick={() => openGoogleCalendar(todo)}
                  title="Googleカレンダーに追加"
                  style={{ background: "none", border: `1px solid ${border}`, borderRadius: 8, cursor: "pointer", fontSize: 16, padding: "4px 8px", color: sub, whiteSpace: "nowrap" }}
                >
                  📅
                </button>
              )}
              <button onClick={() => deleteTodo(todo.id)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18, color: sub, padding: "4px", borderRadius: 8, lineHeight: 1 }}>🗑</button>
            </div>
          ))}
        </div>

        {/* 完了一括削除 */}
        {todos.some(t => t.done) && (
          <button onClick={clearDone} style={{ width: "100%", marginTop: 16, padding: "12px", background: "none", color: "#ff4d4d", border: "2px solid #ff4d4d", borderRadius: 12, cursor: "pointer", fontSize: 14, fontWeight: 700 }}>
            ✓ 完了タスクをまとめて削除
          </button>
        )}
      </div>
    </div>
  );
}