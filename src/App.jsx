import {useEffect} from 'react';
import {useTranslation} from "react-i18next";
import {Routes, Route} from "react-router-dom";
import Header from "./components/Header";
import NavBar from "./components/NavBar";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Payments from "./pages/Payments";
import LessonDetails from "./pages/LessonDetails";
import Timetable from "./pages/Timetable";
import Students from "./pages/Students";

function App() {
  const {i18n} = useTranslation();

  useEffect(() => {
    document.documentElement.lang = i18n.language;
    document.documentElement.dir = i18n.dir(i18n.language);
  }, [i18n, i18n.language]);

  return (
    <div className="min-h-screen">
      <Header />
      <div className="md:flex">
        <NavBar />
        <main className="flex-1 p-6 pb-24 md:pb-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/login" element={<Login />} />
            <Route path="/payments" element={<Payments />} />
            <Route path="/lessons/:id" element={<LessonDetails />} />
            <Route path="/timetable" element={<Timetable />} />
            <Route path="/students" element={<Students />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;