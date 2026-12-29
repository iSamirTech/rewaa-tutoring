import {useTranslation} from "react-i18next";
import {useState, useEffect} from "react";
import {Link, useParams, useNavigate} from "react-router-dom";
import {supabase} from "../lib/supabaseClient";
import {formatDay, formatTime, isMoreThanOneDayAway, hasStarted} from "../lib/dates";
import {ArrowLeft} from "lucide-react";
import {useAuth} from "../context/AuthContext";
import LessonForm from "../components/LessonForm";
import LessonRecord from "../components/LessonRecord";
import ConfirmButton from "../components/ConfirmButton";

const columns = "id, enrolment_id, starts_at, ends_at, location, status, enrolments(subject, students(full_name), profiles(full_name))";

function LessonDetails() {
    const {t, i18n} = useTranslation();
    const {id} = useParams();
    const navigate = useNavigate();
    const {profile} = useAuth();
    const [lesson, setLesson] = useState(null);
    const [hasError, setHasError] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [version, setVersion] = useState(0);

    useEffect(() => {
        async function loadLesson() {
            const {data, error} = await supabase
                .from("lessons")
                .select(columns)
                .eq("id", id)
                .single();

            if (error) setHasError(true);
            else setLesson(data);
        }
        loadLesson();
    }, [id, version]);

    function handleSaved() {
        setShowForm(false);
        setVersion(version + 1);
    }

    async function handlePostpone() {
        const {data, error} = await supabase
            .from("lessons")
            .update({status: "postponed"})
            .eq("id", id)
            .select(columns)
            .single();

        if (error) setHasError(true);
        else setLesson(data);
    }

    async function handleDelete() {
        const {error} = await supabase
            .from("lessons")
            .delete()
            .eq("id", id);

        if (error) setHasError(true);
        else navigate("/timetable");
    }

    if (hasError) return <p className="text-red-500">{t("lessons.failed")}</p>;
    if (!lesson) return <p>{t("students.loading")}</p>;

    const isStaff = profile?.role === "admin" || profile?.role === "teacher";
    const canChange = isStaff && lesson.status === "scheduled" && isMoreThanOneDayAway(lesson.starts_at);
    const canMove = isStaff && (canChange || lesson.status === "postponed");
    const canRecord = isStaff && lesson.status !== "postponed" && hasStarted(lesson.starts_at);

    return (
        <>
            <Link to="/timetable" className="inline-flex items-center gap-2 text-sm text-muted font-bold">
                <ArrowLeft size={16} className="rtl:rotate-180" />
                {t("lessons.back")}
            </Link>

            <h2 className="text-2xl font-bold my-3">{t("pages.lessonDetails")}</h2>

            <div className="flex justify-between items-start p-4 mb-6 rounded-lg bg-card border border-border">
                <div className="space-y-2">
                    <p>{lesson.enrolments.students.full_name}</p>
                    <p>{t("subjects." + lesson.enrolments.subject)} · {lesson.enrolments.profiles.full_name}</p>
                    <p>{formatDay(lesson.starts_at, i18n.language)} · {formatTime(lesson.starts_at, i18n.language)} – {formatTime(lesson.ends_at, i18n.language)}</p>
                    <p>{t("lessons.place")}: {t("lessons." + lesson.location)}</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-border text-xs">{t("lessons." + lesson.status)}</span>
            </div>

            {canMove && !showForm && (
                <button onClick={() => setShowForm(true)} className="w-full h-11 mb-2 rounded border border-border font-bold">
                    {t("lessons.changeTime")}
                </button>
            )}

            {showForm && <LessonForm lesson={lesson} onSaved={handleSaved} onCancel={() => setShowForm(false)} />}

            {canChange && (
                <div className="flex gap-2 mb-6">
                    <button onClick={handlePostpone} className="flex-1 h-11 rounded bg-primary text-background font-bold">
                        {t("lessons.postpone")}
                    </button>
                    <ConfirmButton label={t("students.delete")} question={t("lessons.confirmDelete")} onConfirm={handleDelete}
                        className="flex-1 h-11 rounded bg-red-500/10 text-red-500 font-bold" />
                </div>
            )}

            {canRecord && <LessonRecord lesson={lesson} onSaved={handleSaved} />}
        </>
    );
}

export default LessonDetails;