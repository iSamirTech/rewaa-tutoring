import {useTranslation} from "react-i18next";
import {useState, useEffect} from "react";
import {ChevronRight} from "lucide-react";
import {supabase} from "../lib/supabaseClient";
import {useAuth} from "../context/AuthContext";
import StudentForm from "../components/StudentForm";


function Students() {
    const {t} = useTranslation();
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [hasError, setHasError] = useState(false);
    const {profile} = useAuth();
    const [showForm, setShowForm] = useState(false);

    function handleSaved(student) {
        setStudents([...students, student]);
        setShowForm(false);
    }

    useEffect(() => {
        async function loadStudents() {
            const {data, error} = await supabase
                .from("students")
                .select("id, full_name, grade")
                .order("full_name");
            
            if (error) setHasError(true);
            else setStudents(data);
            setLoading(false);
        }
        loadStudents();
    }, []);

    return (
        <>
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">{t("pages.students")}</h2>
                {profile?.role === "admin" && (
                    <button onClick={() => setShowForm(true)} className="h-9 px-3 rounded bg-primary text-background text-sm font-bold">
                        + {t("students.add")}
                    </button>
                )}
            </div>

            {showForm && <StudentForm onSaved={handleSaved} onCancel={() => setShowForm(false)} />}

            {loading && <p>{t("students.loading")}</p>}
            {hasError && <p className="text-red-500">{t("students.failed")}</p>}
            {!loading && !hasError && students.length === 0 && <p>{t("students.empty")}</p>}

            <ul className="space-y-3">
                {students.map((student) => (
                    <li key={student.id} className="flex items-center gap-3 p-4 rounded-lg bg-card border border-border">
                        <span className="flex items-center justify-center h-10 w-10 rounded-full bg-primary text-background font-bold">
                            {student.full_name[0]}
                        </span>
                        <div className="flex-1">
                            <p className="font-bold">{student.full_name}</p>
                            <p className="text-sm text-muted">{t("students.grade")} {student.grade}</p>
                        </div>
                        <ChevronRight size={20} className="rtl:rotate-180" />
                    </li>
                ))}
            </ul>
        </>
    );
}

export default Students;