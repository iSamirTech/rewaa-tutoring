import {useState, useEffect} from "react";
import {useTranslation} from "react-i18next";
import {Trash2} from "lucide-react";
import {supabase} from "../lib/supabaseClient";
import ConfirmButton from "./ConfirmButton";

const inputClass = "w-full h-11 px-3 rounded bg-background border border-border";
const columns = "id, subject, hourly_price, profiles(full_name)";
const subjects = ["maths", "english", "physics", "programming", "arabic"];

function Enrolments({studentId, onChange}) {
    const {t} = useTranslation();
    const [enrolments, setEnrolments] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [subject, setSubject] = useState("maths");
    const [teacherId, setTeacherId] = useState("");
    const [price, setPrice] = useState("");
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
        async function loadData() {
            const enrolmentResult = await supabase.from("enrolments")
                .select(columns)
                .eq("student_id", studentId);

            const teacherResult = await supabase
                .from("profiles")
                .select("id, full_name")
                .eq("role", "teacher");
            
            if (enrolmentResult.error || teacherResult.error) {
                setHasError(true);
                return;
            }
            setEnrolments(enrolmentResult.data);
            setTeachers(teacherResult.data);
        }
        loadData();
    }, [studentId]);

    function updateList(newList) {
        setEnrolments(newList);
        onChange(newList);
    }

    async function handleAdd(event) {
        event.preventDefault();
        setHasError(false);

        const {data, error} = await supabase
            .from("enrolments")
            .insert({student_id: studentId, teacher_id: teacherId, subject: subject, hourly_price: Number(price)})
            .select(columns)
            .single();
        
        if (error) {
            setHasError(true);
            return;
        }
        updateList([...enrolments, data]);
        setPrice("");
    }

    async function handleDelete(id) {
        setHasError(false);

        const {error} = await supabase
            .from("enrolments")
            .delete()
            .eq("id", id);

        if (error) {
            setHasError(true);
            return;
        }
        updateList(enrolments.filter((enrolment) => enrolment.id !== id));
    }

    return (
        <section className="space-y-3 p-4 mb-4 rounded-lg bg-card border border-border">
            <h3 className="font-bold">{t("enrolments.title")}</h3>

            <ul className="space-y-2">
                {enrolments.map((enrolment) => (
                    <li key={enrolment.id} className="flex items-center justify-between">
                        <span>
                            {t("subjects." + enrolment.subject)} · {enrolment.profiles.full_name} · ${enrolment.hourly_price}
                        </span>
                        <ConfirmButton label={<Trash2 size={18} aria-label={t("students.delete")} />} question={t("enrolments.confirmDelete")}
                            onConfirm={() => handleDelete(enrolment.id)} className="p-2 text-red-500" />
                    </li>
                ))}
            </ul>

            <form onSubmit={handleAdd} className="space-y-3">
                <div>
                    <label htmlFor="subject">{t("enrolments.subject")}</label>
                    <select id="subject" value={subject}
                        onChange={(event) => setSubject(event.target.value)}
                        className={inputClass}>
                        {subjects.map((name) => (
                            <option key={name} value={name}>{t("subjects." + name)}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label htmlFor="teacher">{t("enrolments.teacher")}</label>
                    <select id="teacher" required value={teacherId}
                        onChange={(event) => setTeacherId(event.target.value)}
                        className={inputClass}>
                        <option value="">{t("enrolments.choose")}</option>
                        {teachers.map((teacher) => (
                            <option key={teacher.id} value={teacher.id}>{teacher.full_name}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label htmlFor="price">{t("enrolments.price")}</label>
                    <input id="price" type="number" min="1" required value={price}
                        onChange={(event) => setPrice(event.target.value)}
                        className={inputClass} />
                </div>

                {hasError && <p role="alert" className="text-red-500">{t("enrolments.failed")}</p>}

                <button type="submit" className="h-10 px-4 rounded bg-primary text-background font-bold">
                    {t("enrolments.add")}
                </button>
            </form>
        </section>
    );
}
export default Enrolments;