import {useState} from "react";
import {useTranslation} from "react-i18next";
import {supabase} from "../lib/supabaseClient";

const inputClass = "w-full h-11 px-3 rounded bg-background border border-border";

function StudentForm({onSaved, onCancel}) {
    const {t} = useTranslation();
    const [fullName, setFullName] = useState("");
    const [grade, setGrade] = useState("");
    const [hasError, setHasError] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        setHasError(false);

        const {data, error} = await supabase
            .from("students")
            .insert({full_name: fullName, grade: Number(grade)})
            .select("id, full_name, grade")
            .single();

        if (error) {
            setHasError(true);
            return;
        }
        onSaved(data);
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

            {hasError && <p role="alert" className="text-red-500">{t("students.saveFailed")}"</p>}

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

export default StudentForm;