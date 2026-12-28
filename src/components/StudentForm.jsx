import {useState, useEffect} from "react";
import {useTranslation} from "react-i18next";
import {supabase} from "../lib/supabaseClient";

const inputClass = "w-full h-11 px-3 rounded bg-background border border-border";

function StudentForm({student, onSaved, onDeleted, onCancel}) {
    const {t} = useTranslation();
    const [fullName, setFullName] = useState(student?.full_name ?? "");
    const [grade, setGrade] = useState(student?.grade ?? "");
    const [parentId, setParentId] = useState(student?.parent_id ?? "");
    const [parents, setParents] = useState([]);
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
        async function loadParents() {
            const {data, error} = await supabase
                .from("profiles")
                .select("id, full_name")
                .eq("role", "parent");

            if (error) setHasError(true);
            else setParents(data);
        }
        loadParents();
    }, []);

    async function handleSubmit(event) {
        event.preventDefault();
        setHasError(false);

        const values = {full_name: fullName, grade: Number(grade), parent_id: parentId || null};
        const table = supabase.from("students");
        const request = student
            ? table.update(values).eq("id", student.id)
            : table.insert(values);

        const {data, error} = await request
            .select("id, full_name, grade, parent_id, enrolments(subject)")
            .single();

        if (error) {
            setHasError(true);
            return;
        }
        onSaved(data);
    }

    async function handleDelete() {
        if (!window.confirm(t("students.confirmDelete"))) return;
        setHasError(false);

        const {error} = await supabase
            .from("students")
            .delete()
            .eq("id", student.id);

        if (error) {
            setHasError(true);
            return
        } 
        onDeleted(student.id);
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-3 p-4 mb-4 rounded-lg bg-card border border-border">
            <div>
                <label htmlFor="fullName">{t("students.name")}</label>
                <input id="fullName" required value={fullName} 
                    onChange={(event) => setFullName(event.target.value)}
                    className={inputClass} />
            </div>

            <div>
                <label htmlFor="grade">{t("students.grade")}</label>
                <input type="number" id="grade" min="1" max="12" required value={grade}
                    onChange={(event) => setGrade(event.target.value)}
                    className={inputClass} />
            </div>

            <div>
                <label htmlFor="parent">{t("students.parent")}</label>
                <select id="parent" value={parentId}
                    onChange={(event) => setParentId(event.target.value)}
                    className={inputClass}>
                    <option value="">{t("students.noParent")}</option>
                    {parents.map((parent) => (
                        <option key={parent.id} value={parent.id}>{parent.full_name}</option>
                    ))}
                </select>
            </div>

            {hasError && <p role="alert" className="text-red-500">{t("students.saveFailed")}</p>}

            <div className="flex gap-2">
                <button type="submit" className="h-10 px-4 rounded bg-primary text-background font-bold">
                    {t("students.save")}
                </button>
                <button type="button" onClick={onCancel} className="h-10 px-4 rounded border border-border">
                    {t("students.cancel")}
                </button>
                {student && (
                    <button type="button" onClick={handleDelete} className="h-10 px-4 ms-auto rounded bg-red-500/10 text-red-500 font-bold">
                        {t("students.delete")}
                    </button>
                )}
            </div>
        </form>
    );
}

export default StudentForm;