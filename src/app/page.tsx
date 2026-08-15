"use client";

import { useState, useEffect } from "react";

type Todo = {
  id: string;
  text: string;
  completed: boolean;
  starCount: number; // 0〜5 の数値で管理
  createdAt: string;
};

const GAS_URL = process.env.NEXT_PUBLIC_GAS_URL || "";

const QUICK_EMOJIS = [
  { label: "📚 勉強", text: "📚 勉強" },
  { label: "💼 会議", text: "💼 会議" },
  { label: "🛒 買い物", text: "🛒 買い物" },
  { label: "🏃 運動", text: "🏃 運動" },
  { label: "🧹 掃除", text: "🧹 掃除" },
  { label: "✉️ メール送信", text: "✉️ メール送信" },
];

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedTask, setSelectedTask] = useState<string | null>(null);

  useEffect(() => {
    if (!GAS_URL) return;
    setLoading(true);
    fetch(GAS_URL)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setTodos(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("GAS読み込みエラー:", err);
        setLoading(false);
      });
  }, []);

  const saveToGAS = async (newTodos: Todo[]) => {
    if (!GAS_URL) return;
    try {
      await fetch(GAS_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify(newTodos),
      });
    } catch (err) {
      console.error("GAS保存エラー:", err);
    }
  };

  const addTodo = (textToAdd?: string) => {
    const text = textToAdd || inputText;
    if (!text.trim()) return;

    const newTodo: Todo = {
      id: Date.now().toString(),
      text: text.trim(),
      completed: false,
      starCount: 0,
      createdAt: new Date().toLocaleString("ja-JP"),
    };

    const updated = [...todos, newTodo];
    setTodos(updated);
    setInputText("");
    saveToGAS(updated);
  };

  const toggleComplete = (id: string) => {
    const updated = todos.map((todo) =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    setTodos(updated);
    saveToGAS(updated);
  };

  // 星の数を 0 -> 1 -> 2 -> 3 -> 4 -> 5 -> 0 と順に切り替える
  const cycleStar = (id: string) => {
    const updated = todos.map((todo) => {
      if (todo.id === id) {
        const currentCount = todo.starCount || 0;
        const nextCount = (currentCount + 1) % 6;
        return { ...todo, starCount: nextCount };
      }
      return todo;
    });
    setTodos(updated);
    saveToGAS(updated);
  };

  const deleteTodo = (id: string) => {
    const updated = todos.filter((todo) => todo.id !== id);
    setTodos(updated);
    saveToGAS(updated);
  };

  // 常に5個の星を表示（例: 0個なら「☆☆☆☆☆」、3個なら「★★★☆☆」）
  const renderStars = (count: number = 0) => {
    return "★".repeat(count) + "☆".repeat(5 - count);
  };

  return (
    <main className="min-h-screen bg-slate-100 p-4 md:p-8 text-gray-800">
      <div className="max-w-3xl mx-auto space-y-6">
        
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              📝 高機能タスク管理アプリ
            </h1>
            {GAS_URL ? (
              <span className="text-xs bg-green-100 text-green-700 font-semibold px-2.5 py-1 rounded-full">
                🟢 スプレッドシート連携中
              </span>
            ) : (
              <span className="text-xs bg-yellow-100 text-yellow-700 font-semibold px-2.5 py-1 rounded-full">
                ⚠️ GAS URL未設定
              </span>
            )}
          </div>

          <div className="mb-4">
            <p className="text-xs font-bold text-gray-500 mb-2">⚡ ワンタップクイック追加</p>
            <div className="flex flex-wrap gap-2">
              {QUICK_EMOJIS.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => addTodo(item.text)}
                  className="bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-medium px-3 py-1.5 rounded-full transition shadow-sm active:scale-95"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2 mb-6">
            <input
              type="text"
              className="flex-1 border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="新しいタスクを入力..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTodo()}
            />
            <button
              onClick={() => addTodo()}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-xl transition shadow-sm text-sm"
            >
              追加
            </button>
          </div>

          {loading && <p className="text-center text-sm text-gray-500 py-4">同期中...</p>}

          <ul className="space-y-2.5">
            {todos.map((todo) => (
              <li key={todo.id} className="flex items-center justify-between p-3.5 rounded-xl border border-gray-200 bg-white">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => toggleComplete(todo.id)}
                    className="w-4 h-4 rounded text-blue-600 cursor-pointer"
                  />
                  <span className={`text-sm truncate ${todo.completed ? "line-through text-gray-400" : "text-gray-800"}`}>
                    {todo.text}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setSelectedTask(todo.text)}
                    className="text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-medium px-2.5 py-1.5 rounded-lg"
                  >
                    💡 攻略・検索
                  </button>
                  
                  {/* ★5段階調整ボタン（常に5桁の星を表示） */}
                  <button
                    onClick={() => cycleStar(todo.id)}
                    className="text-xs font-bold text-amber-500 bg-amber-50 hover:bg-amber-100 px-2 py-1.5 rounded-lg border border-amber-200 transition tracking-widest"
                    title="クリックで星の数を変更"
                  >
                    {renderStars(todo.starCount)}
                  </button>

                  <button onClick={() => deleteTodo(todo.id)} className="text-red-500 text-xs px-1.5 py-1">
                    削除
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 border border-indigo-100">
          <h2 className="text-base font-bold text-indigo-900 mb-3">
            🤖 タスク攻略アドバイス＆検索アシスタント
          </h2>
          {selectedTask ? (
            <div className="space-y-3">
              <div className="bg-indigo-50 p-3 rounded-xl text-sm">
                <p className="font-semibold text-indigo-900">対象: 「{selectedTask}」</p>
                <p className="text-gray-600 text-xs mt-1">💡 アドバイス：まずは5分だけ取り組む「ポモドーロ」でハードルを下げてスタートしましょう！</p>
              </div>
              <div className="flex gap-2">
                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(selectedTask + " やり方")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-red-600 text-white text-xs px-3 py-2 rounded-lg font-medium"
                >
                  ▶️ YouTube解説動画
                </a>
                <a
                  href={`https://www.google.com/search?q=${encodeURIComponent(selectedTask + " コツ")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-blue-600 text-white text-xs px-3 py-2 rounded-lg font-medium"
                >
                  🔍 Google検索
                </a>
              </div>
            </div>
          ) : (
            <p className="text-xs text-gray-500">タスクの「💡 攻略・検索」ボタンを押すとヒントと動画リンクが表示されます。</p>
          )}
        </div>

      </div>
    </main>
  );
}