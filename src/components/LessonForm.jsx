import {useState, useEffect} from "react";
import {useTranslation} from "react-i18next";
import {supabase} from "../lib/supabaseClient";
import {toInputDate, toInputTime} from "../lib/dates";

const inputClass = "w-full h-11 px-3 rounded bg-background border border-border";

function LessonForm({lesson, onSaved, onCancel}) {
    const {t} = useTranslation();
    const [enrolments, setEnrolments] = useState([]);
    const [enrolmentId, setEnrolmentId] = useState(lesson?.enrolment_id ?? "");
    const [date, setDate] = useState(lesson ? toInputDate(lesson.starts_at) : "");
    const [startTime, setStartTime] = useState(lesson ? toInputTime(lesson.starts_at) : "16:00");
    const [endTime, setEndTime] = useState(lesson ? toInputTime(lesson.ends_at) : "17:00");
    const [location, setLocation] = useState(lesson?.location ?? "home");
    const [errorKey, setErrorKey] = useState("");

    useEffect(() => {
        async function loadEnrolments() {
            const {data, error} = await supabase
                .from("enrolments")
                .select("id, subject, student_id, teacher_id, students(full_name), profiles(full_name)");

            if (error) setErrorKey("lessons.failed");
            else setEnrolments(data);
        }
        loadEnrolments();
    }, []);

        async function handleSubmit(event) {
        event.preventDefault();
        setErrorKey("");

        const startsAt = new Date(`${date}T${startTime}`);
        const endsAt = new Date(`${date}T${endTime}`);

        if (endsAt <= startsAt) {
            setErrorKey("lessons.wrongTime");
            return;
        }

        // Look for other lessons at the same time
        const {data: sameTime, error: checkError} = await supabase
            .from("lessons")
            .select("id, enrolments(student_id, teacher_id)")
            .neq("id", lesson?.id ?? 0)
            .neq("status", "postponed")
            .lt("starts_at", endsAt.toISOString())
            .gt("ends_at", startsAt.toISOString());

        if (checkError) {
            setErrorKey("lessons.failed");
            return;
        }

        const chosen = enrolments.find((enrolment) => enrolment.id === Number(enrolmentId));
        const isBusy = sameTime.some((lesson) =>
            lesson.enrolments.student_id === chosen.student_id ||
            lesson.enrolments.teacher_id === chosen.teacher_id
        );

        if (isBusy) {
            setErrorKey("lessons.busy");
            return;
        }

        const values = {
            enrolment_id: chosen.id,
            starts_at: startsAt.toISOString(),
            ends_at: endsAt.toISOString(),
            location: location,
            status: "scheduled"
        };
        const table = supabase.from("lessons");
        const {error} = lesson
            ? await table.update(values).eq("id", lesson.id)
            : await table.insert(values);

        if (error) {
            setErrorKey("lessons.failed");
            return;
        }
        onSaved(startsAt);
    }

        return (
            
        <form onSubmit={handleSubmit} className="space-y-3 p-4 mb-4 rounded-lg bg-card border border-border">
            <div>
                <label htmlFor="enrolment">{t("lessons.student")}</label>
                <select id="enrolment" required disabled={Boolean(lesson)} value={enrolmentId}
                    onChange={(event) => setEnrolmentId(event.target.value)}
                    className={inputClass}>
                    <option value="">{t("lessons.choose")}</option>
                    {enrolments.map((enrolment) => (
                        <option key={enrolment.id} value={enrolment.id}>
                            {enrolment.students.full_name} · {t("subjects." + enrolment.subject)} · {enrolment.profiles.full_name}
                        </option>
                    ))}
                </select>
            </div>

            <div>
                <label htmlFor="date">{t("lessons.date")}</label>
                <input id="date" type="date" required value={date}
                    onChange={(event) => setDate(event.target.value)}
                    className={inputClass} />
            </div>

            <div className="grid grid-cols-2 gap-3">
                <div>
                    <label htmlFor="startTime">{t("lessons.from")}</label>
                    <input id="startTime" type="time" required value={startTime}
                        onChange={(event) => setStartTime(event.target.value)}
                        className={inputClass} />
                </div>
                <div>
                    <label htmlFor="endTime">{t("lessons.to")}</label>
                    <input id="endTime" type="time" required value={endTime}
                        onChange={(event) => setEndTime(event.target.value)}
                        className={inputClass} />
                </div>
            </div>

            <div>
                <label htmlFor="location">{t("lessons.place")}</label>
                <select id="location" value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    className={inputClass}>
                    <option value="home">{t("lessons.home")}</option>
                    <option value="online">{t("lessons.online")}</option>
                </select>
            </div>

            {errorKey && <p role="alert" className="text-red-500">{t(errorKey)}</p>}

            <div className="flex gap-2">
                <button type="submit" className="h-10 px-4 rounded bg-primary text-background font-bold">
                    {t("students.save")}
                </button>
                <button type="button" onClick={onCancel} className="h-10 px-4 rounded border border-border">
                    {t("students.cancel")}
                </button>
            </div>
        </form>
    );
}

export default LessonForm;