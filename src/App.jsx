import {useState, useEffect} from 'react';
import {useTranslation} from "react-i18next";

function App() {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? "dark" : "light";
  });

  const {t, i18n} = useTranslation();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = i18n.language;
    document.documentElement.dir = i18n.dir(i18n.language);
  }, [i18n, i18n.language]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-primary">{t('app.title')}</h1>
      <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="mt-4 px-4 py-2 rounded bg-card border border-border">
        {t("app.toggleTheme")}
      </button>
      <p className="text-muted mt-2">{t("app.current")}: {t(`app.${theme}`)}</p>

      <button onClick={() => i18n.changeLanguage(i18n.language === "ar" ? "en" : "ar")} className="mt-4 px-4 py-2 rounded bg-card border border-border">
        {i18n.language === "ar" ? "English" : "العربية"}
      </button>
    </div>
  );
}

export default App;