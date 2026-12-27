import {useTranslation} from "react-i18next";
import {useState, useEffect} from "react";
import {supabase} from "../lib/supabaseClient";
import {isMoreThanOneWeekAgo} from "../lib/dates";

const inputClass = "w-full px-3 py-2 rounded bg-card border border-border";
const emptyRecord = {attendance: "on_time", topic: "", homework: "", homework_done: false, notes: ""};
const columns = "id, attendance, topic, homework, homework_done, notes";

function LessonRecord({lesson, onSaved}) {
    const {t} = useTranslation();
    const [record, setRecord] = useState(emptyRecord);
    const [hasError, setHasError] = useState(false);
    const [isSaved, setIsSaved] = useState(false);

    useEffect(() => {
        async function loadRecord() {
            const {data, error} = await supabase
                .from("lesson_records")
                .select(columns)
                .eq("lesson_id", lesson.id)
                .maybeSingle();

            if (error) setHasError(true);
            else if (data) setRecord(data);
        }
        loadRecord();
    }, [lesson.id]);

    function changeRecord(name, value) {
        setRecord({...record, [name]: value});
        setIsSaved(false);
    }

    async function changeStatus(status) {
        const {error} = await supabase.from("lessons")
            .update({status: status})
            .eq("id", lesson.id);

        if (error) setHasError(true);
        else onSaved();
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setHasError(false);

        const {id, ...values} = record;
        const table = supabase.from("lesson_records");
        const request = id
            ? table.update(values).eq("id", id)
            : table.insert({...values, lesson_id: lesson.id});

        const {data, error} = await request
            .select(columns)
            .single();

        if (error) {
            setHasError(true);
            return;
        }
        setRecord(data);
        setIsSaved(true);
        changeStatus("completed");
    }

    async function handleDelete() {
        if (!window.confirm(t("record.confirmDelete"))) return;
        setHasError(false);

        const {error} = await supabase
            .from("lesson_records")
            .delete()
            
        if (error) {
            setHasError(true);
            return;
        }
        setRecord(emptyRecord);
        setIsSaved(false);
        changeStatus("scheduled");
    }

    const isOverdue = record.homework && !record.homework_done && isMoreThanOneWeekAgo(lesson.starts_at);
    
    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center justify-between">
                {/* <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={record.homework_done}
                        onChange={(event) => changeRecord("homework_done", event.target.checked)} />
                    {t("record.done")}
                </label> */}
                {isOverdue && <span className="text-sm text-red-500 font-bold">{t("record.overdue")}</span>}
            </div>

            <h3 className="text-lg font-bold">{t("record.title")}</h3>

            <div>
                <p className="text-sm text-muted mb-1">{t("record.attendance")}</p>
                <div className="flex gap-2">
                    {["on_time", "late"].map((value) => (
                        <button key={value} type="button" aria-pressed={record.attendance === value}
                            onClick={() => changeRecord("attendance", value)}
                            className={`px-6 py-2 rounded-full text-sm font-bold ${record.attendance === value ? "bg-primary text-background" : "bg-card border border-border"}`}>
                            {t("record." + value)}
                        </button>
                    ))}
                </div>
            </div>

            <div>
                <label htmlFor="topic" className="text-sm text-muted">{t("record.topic")}</label>
                <input id="topic" required value={record.topic}
                    onChange={(event) => changeRecord("topic", event.target.value)}
                    className={inputClass} />
            </div>

            <div>
                <label htmlFor="homework" className="text-sm text-muted">{t("record.homework")}</label>
                <input id="homework" value={record.homework ?? ""}
                    onChange={(event) => changeRecord("homework", event.target.value)}
                    className={inputClass} />
            </div>

            <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={record.homework_done}
                    onChange={(event) => changeRecord("homework_done", event.target.checked)} />
                {t("record.done")}
            </label>

            <div>
                <label htmlFor="notes" className="text-sm text-muted">{t("record.notes")}</label>
                <textarea id="notes" rows="3" value={record.notes ?? ""}
                    onChange={(event) => changeRecord("notes", event.target.value)}
                    className={inputClass} />
            </div>

            {hasError && <p role="alert" className="text-red-500">{t("lessons.failed")}</p>}
            {isSaved && <p role="status" className="text-green-600">{t("record.saved")}</p>}
                    
            <div className="flex gap-2">
                <button type="submit" className="flex-1 h-11 rounded bg-primary text-background font-bold">
                    {t("students.save")}
                </button>
                {record.id && (
                    <button type="button" onClick={handleDelete} className="flex-1 h-11 rounded bg-red 500/10 text-red-500 font-bold">
                        {t("record.delete")}
                    </button>
                )}
            </div>
        </form>
    );
}

export default LessonRecord;