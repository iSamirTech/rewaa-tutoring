import {useState, useEffect} from "react";
import {useTranslation} from "react-i18next";
import {Sun, Moon, Languages, LogOut} from "lucide-react";
import {useAuth} from "../context/AuthContext";
import {supabase} from "../lib/supabaseClient";
import logo from "../assets/logo.png";

function Header() {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? "dark" : "light";
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem('theme', theme);
  }, [theme]);
  
  const {t, i18n} = useTranslation();
  const {profile} = useAuth();

  return (
    <header className="flex items-center justify-between p-4 border-b border-border bg-card">
            <h1><img src={logo} alt={t("app.title")} className="h-9 w-auto dark:brightness-0 dark:invert" /></h1>

      <div className="flex items-center gap-2">

        {profile && (
          <>
            <span className="hidden md:inline text-muted">{profile.full_name}</span>
            <button
              onClick={() => supabase.auth.signOut()}
              aria-label={t("app.signOut")}
              className="flex items-center justify-center h-10 w-10 rounded bg-card border border-border"
            >
              <LogOut size={18} />
            </button>
          </>
        )}

        <button 
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label={t("app.toggleTheme")} 
            className="flex items-center justify-center h-10 w-10 rounded bg-card border border-border">
            {theme === "dark" ? <Sun size = {18} /> : <Moon size = {18} />}
        </button>
        <button 
            onClick={() => i18n.changeLanguage(i18n.language === "ar" ? "en" : "ar")} 
            className="flex items-center gap-2 h-10 px-4 py-2 rounded bg-card border border-border">
            <Languages size = {18} />
            {i18n.language === "ar" ? "English" : "العربية"}
        </button>
      </div>
    </header>
  );
}

export default Header;