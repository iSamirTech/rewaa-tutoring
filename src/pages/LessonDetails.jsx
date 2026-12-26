import {useTranslation} from "react-i18next";
import {useState, useEffect} from "react";
import {Link, useParams} from "react-router-dom";
import {supabase} from "../lib/supabaseClient";
import {formatDay, formatTime} from "../lib/dates";
import {ArrowLeft} from "lucide-react";

const columns = "id, starts_at, ends_at, location, status, enrolments(subject, students(full_name), profiles(full_name))";

function LessonDetails() {
    const {t, i18n} = useTranslation();
    const {id} = useParams();
    const [lesson, setLesson] = useState(null);
    const [hasError, setHasError] = useState(false);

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
    }, [id]);

    if (hasError) return <p className="text-red-500">{t("lessons.failed")}</p>;
    if (!lesson) return <p>{t("students.loading")}</p>;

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
        </>
    );
}

export default LessonDetails;