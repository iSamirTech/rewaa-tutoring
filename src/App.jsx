import { useState, useEffect} from 'react';

function App() {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? "dark" : "light";
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem('theme', theme);
  }, [theme]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-primary">Rewaa</h1>
      <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="mt-4 px-4 py-2 rounded bg-card border border-border">
        Switch theme
      </button>
      <p className="text-muted mt-2">Current: {theme}</p>
    </div>
  );
}

export default App;