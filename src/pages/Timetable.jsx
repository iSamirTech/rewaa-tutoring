import {useState, useEffect} from "react";
import {useTranslation} from "react-i18next";
import {Link} from "react-router-dom";
import {ChevronLeft, ChevronRight} from "lucide-react";
import {supabase} from "../lib/supabaseClient";
import {useAuth} from "../context/AuthContext";
import {getMonday, addDays, formatDay, formatTime, formatWeek} from "../lib/dates";
import LessonForm from "../components/LessonForm";

const columns = "id, starts_at, ends_at, location, status, enrolments(subject, students(full_name), profiles(full_name))";

function Timetable() {
    const {t, i18n} = useTranslation();
    const {profile} = useAuth();
    const [monday, setMonday] = useState(() => getMonday(new Date()));
    const [lessons, setLessons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [hasError, setHasError] = useState(false);
    const [showForm, setShowForm] = useState(false);

    const canEdit = profile?.role === "admin" || profile?.role === "teacher";
    const weekDays = [0, 1, 2, 3, 4, 5, 6].map((number) => addDays(monday, number));

    useEffect(() => {
        async function loadLessons() {
            const {data, error} = await supabase
                .from("lessons")
                .select(columns)
                .gte("starts_at", monday.toISOString())
                .lt("starts_at", addDays(monday, 7).toISOString())
                .order("starts_at");

            setHasError(Boolean(error));
            setLessons(data ?? []);
            setLoading(false);
        }
        loadLessons();
    }, [monday]);

    function showWeek(date) {
        setLoading(true);
        setMonday(getMonday(date));
    }

    function handleSaved(startsAt) {
        setShowForm(false);
        showWeek(startsAt);
    }

        return (
        <>
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">{t("pages.timetable")}</h2>
                {canEdit && (
                    <button onClick={() => setShowForm(true)} className="h-9 px-3 rounded bg-primary text-background text-sm font-bold">
                        + {t("lessons.add")}
                    </button>
                )}
            </div>

            {showForm && <LessonForm onSaved={handleSaved} onCancel={() => setShowForm(false)} />}

            <div className="flex items-center justify-between p-2 mb-4 rounded-lg bg-card border border-border">
                <button disabled={loading} onClick={() => showWeek(addDays(monday, -7))} aria-label={t("lessons.previousWeek")} className="p-2">
                    <ChevronLeft size={20} className="rtl:rotate-180" />
                </button>
                <span className="font-bold">{formatWeek(monday, i18n.language)}</span>
                <button disabled={loading} onClick={() => showWeek(addDays(monday, 7))} aria-label={t("lessons.nextWeek")} className="p-2">
                    <ChevronRight size={20} className="rtl:rotate-180" />
                </button>
            </div>

            {loading && <p>{t("students.loading")}</p>}
            {hasError && <p className="text-red-500">{t("lessons.failed")}</p>}
            {!loading && !hasError && lessons.length === 0 && <p>{t("lessons.empty")}</p>}

            {!loading && weekDays.map((day) => {
                const dayLessons = lessons.filter((lesson) => new Date(lesson.starts_at).toDateString() === day.toDateString());
                if (dayLessons.length === 0) return null;

                return (
                    <section key={day.toDateString()} className="mb-6">
                        <h3 className="font-bold mb-2">{formatDay(day, i18n.language)}</h3>
                        <ul className="space-y-2">
                            {dayLessons.map((lesson) => (
                                <li key={lesson.id}>
                                    <Link to={"/lessons/" + lesson.id} className="block p-4 rounded-lg bg-card border border-border">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-muted">
                                                {formatTime(lesson.starts_at, i18n.language)} – {formatTime(lesson.ends_at, i18n.language)}
                                            </span>
                                            <span className={`px-3 py-1 rounded-full bg-border text-xs ${lesson.status === "postponed" ? "text-red-500" : ""}`}>
                                                {t("lessons." + lesson.status)}
                                            </span>
                                        </div>
                                        <p className="font-bold">
                                            {lesson.enrolments.students.full_name} · {t("subjects." + lesson.enrolments.subject)} · {lesson.enrolments.profiles.full_name} · {t("lessons." + lesson.location)}
                                        </p>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </section>
                );
            })}
        </>
    );
}

export default Timetable;