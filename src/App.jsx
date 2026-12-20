import {useEffect} from 'react';
import {useTranslation} from "react-i18next";
import Header from "./components/Header";

function App() {
  const {t, i18n} = useTranslation();

  useEffect(() => {
    document.documentElement.lang = i18n.language;
    document.documentElement.dir = i18n.dir(i18n.language);
  }, [i18n, i18n.language]);

  return (
  <div className="min-h-screen">
    <Header />
    <main className="p-6">
      <p>{t("app.welcome")}</p>
    </main>
  </div>
  );
}

export default App;