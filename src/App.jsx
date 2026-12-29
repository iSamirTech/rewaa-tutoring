import {useEffect} from 'react';
import {useTranslation} from "react-i18next";
import {Routes, Route} from "react-router-dom";
import {useAuth} from "./context/AuthContext";
import Header from "./components/Header";
import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Payments from "./pages/Payments";
import LessonDetails from "./pages/LessonDetails";
import Timetable from "./pages/Timetable";
import Students from "./pages/Students";

function App() {
  const {i18n} = useTranslation();
  const {userId} = useAuth();

  useEffect(() => {
    document.documentElement.lang = i18n.language;
    document.documentElement.dir = i18n.dir(i18n.language);
  }, [i18n, i18n.language]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-1 md:flex">
        {userId && <NavBar />}
        <main className="flex-1 p-6 pb-24 md:pb-6">
          <Routes>
            <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/login" element={<Login />} />
            <Route path="/payments" element={<ProtectedRoute adminOnly><Payments /></ProtectedRoute>} />
            <Route path="/lessons/:id" element={<ProtectedRoute><LessonDetails /></ProtectedRoute>} />
            <Route path="/timetable" element={<ProtectedRoute><Timetable /></ProtectedRoute>} />
            <Route path="/students" element={<ProtectedRoute><Students /></ProtectedRoute>} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;