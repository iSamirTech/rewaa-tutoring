import {useTranslation} from "react-i18next";
import {useState, useEffect} from "react";
import {Link} from "react-router-dom";
import {supabase} from "../lib/supabaseClient";
import {useAuth} from "../context/AuthContext";
import {addDays, formatDay, formatTime, isMoreThanOneWeekAgo, getMonthStart} from "../lib/dates";
import {getStatus} from "../lib/payments";
import {loadFamilies} from "../lib/families";

const lessonColumns = "id, starts_at, location, enrolments(subject, students(full_name))";

function Dashboard() {
    const {t, i18n} = useTranslation();
    const {profile} = useAuth();
    const [lessons, setLessons] = useState([]);
    const [makeUps, setMakeUps] = useState(0);
    const [overdue, setOverdue] = useState(0);
    const [loading, setLoading] = useState(true);
    const [hasError, setHasError] = useState(false);
    const [unpaid, setUnpaid] = useState(0);
    const isAdmin = profile?.role === "admin";

    useEffect(() => {
        async function loadData() {
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            // Get lessons between today and tomorrow's midnights without postponed lessons (sorted by earliest)
            const lessonResult = await supabase
                .from("lessons")
                .select(lessonColumns)
                .neq("status", "postponed")
                .gte("starts_at", today.toISOString())
                .lt("starts_at", addDays(today, 1).toISOString())
                .order("starts_at");
            
            // Get postponed lessons that need to be rescheduled
            const makeUpResult = await supabase
                .from("lessons")
                .select("id")
                .eq("status", "postponed");

            // Check which homework isn't done with lesson date
            const homeworkResult = await supabase
                .from("lesson_records")
                .select("id, lessons(starts_at)")
                .eq("homework_done", false)
                .neq("homework", "");
            
            if (lessonResult.error || makeUpResult.error || homeworkResult.error) {
                setHasError(true);
            } else {
                const late = homeworkResult.data.filter((record) => isMoreThanOneWeekAgo(record.lessons.starts_at));
                setLessons(lessonResult.data);
                setMakeUps(makeUpResult.data.length);
                setOverdue(late.length);
            }
            setLoading(false);
        }
        loadData();
    }, []);

    useEffect(() => {
        async function loadUnpaid() {
            const result = await loadFamilies(getMonthStart(new Date()));
            const notPaid = result.families.filter((family) => getStatus(family.owed, family.paid) !== "paid");
            
            if (result.hasError) setHasError(true);
            else setUnpaid(notPaid.length);
        }
        if (isAdmin) loadUnpaid();
    }, [isAdmin]);

    const cards = [
        {name: "lessonsToday", count: lessons.length},
        {name: "makeUps", count: makeUps}
    ];
    if (isAdmin) cards.push({name: "unpaid", count: unpaid});
    if (profile?.role !== "parent") cards.push({name: "overdue", count: overdue});
    if (loading) return <p>{t("students.loading")}</p>;
    if (hasError) return <p className="text-red-500">{t("lessons.failed")}</p>;

    return (
        <>
            <h2 className="text-2xl font-bold">{t("dashboard.hello")} {profile?.full_name}</h2>
            <p className="text-sm text-muted mb-4">{formatDay(new Date(), i18n.language)}</p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                {cards.map((card) => (
                    <div key={card.name} className="p-4 rounded-lg bg-card border border-border">
                        <p className="text-sm text-muted">{t("dashboard." + card.name)}</p>
                        <p className="text-2xl font-bold">{card.count}</p>
                    </div>
                ))}
            </div>

            <h3 className="text-lg font-bold mb-2">{t("dashboard.today")}</h3>
            {lessons.length === 0 && <p>{t("dashboard.empty")}</p>}

            <ul className="space-y-2">
                {lessons.map((lesson) => (
                    <li key={lesson.id}>
                        <Link to={"/lessons/" + lesson.id} className="block p-4 rounded-lg bg-card border border-border font-bold">
                            {formatTime(lesson.starts_at, i18n.language)} · {lesson.enrolments.students.full_name} · {t("subjects." + lesson.enrolments.subject)} · {t("lessons." + lesson.location)}
                        </Link>
                    </li>
                ))}
            </ul>
        </>
    );
}

export default Dashboard;