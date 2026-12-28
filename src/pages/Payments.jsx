import {useTranslation} from "react-i18next";
import {useState, useEffect} from "react";
import {ChevronLeft, ChevronRight} from "lucide-react";
import {supabase} from "../lib/supabaseClient";
import {getMonthStart, formatMonth, formatDay, toInputDate} from "../lib/dates";
import {getHours, getOwed, getPaid, getStatus} from "../lib/payments";
import PaymentForm from "../components/PaymentForm";

const lessonColumns = "id, starts_at, ends_at, enrolments(hourly_price, students(full_name, parent_id))";
const statusColours = {
    paid: "bg-green-500/10 text-green-600",
    partial: "bg-yellow-500/10 text-yellow-600",
    unpaid: "bg-red-500/10 text-red-500"
}

function Payments() {
    const {t, i18n} = useTranslation();
    const [month, setMonth] = useState(() => getMonthStart(new Date()));
    const [parents, setParents] = useState([]);
    const [lessons, setLessons] = useState([]);
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [hasError, setHasError] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [selected, setSelected] = useState(null);

    useEffect(() => {
        async function loadData() {
            const parentResult = await supabase
                .from("profiles")
                .select("id, full_name")
                .eq("role", "parent");

            const lessonResult = await supabase
                .from("lessons")
                .select(lessonColumns)
                .eq("status", "completed")
                .gte("starts_at", month.toISOString())
                .lt("starts_at", getMonthStart(month, 1).toISOString());

            const paymentResult = await supabase
                .from("payments")
                .select("id, parent_id, amount, paid_on, note")
                .eq("month", toInputDate(month).slice(0, 7));

            setHasError(Boolean(parentResult.error || lessonResult.error || paymentResult.error));
            setParents(parentResult.data ?? []);
            setLessons(lessonResult.data ?? []);
            setPayments(paymentResult.data ?? []);
            setLoading(false);
        }
        loadData();
    }, [month]);

    function showMonth(monthsToAdd) {
        setLoading(true);
        setMonth(getMonthStart(month, monthsToAdd));
        setShowForm(false);
    }

    function openForm(payment) {
        setSelected(payment);
        setShowForm(true);
    }

    const families = parents.map((parent) => {
        const familyLessons = lessons.filter((lesson) => lesson.enrolments.students.parent_id === parent.id);
        const familyPayments = payments.filter((payment) => payment.parent_id === parent.id);
        const names = familyLessons.map((lesson) => lesson.enrolments.students.full_name);

        return {
            id: parent.id,
            name: parent.full_name,
            children: [...new Set(names)].join(", "),
            hours: getHours(familyLessons),
            owed: getOwed(familyLessons),
            paid: getPaid(familyPayments),
            payments: familyPayments
        };
    }).filter((family) => family.owed > 0 || family.paid > 0);

    const totalOwed = families.reduce((total, family) => total + family.owed, 0);
    const totalPaid = families.reduce((total, family) => total + family.paid, 0);
    const totals = [
        {name: "owed", amount: totalOwed},
        {name: "received", amount: totalPaid},
        {name: "remaining", amount: totalOwed - totalPaid}
    ];

    return (
        <>
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">{t("pages.payments")}</h2>
                <button onClick={() => openForm(null)} className="h-9 px-3 rounded bg-primary text-background text-sm font-bold">
                    + {t("payments.add")}
                </button>
            </div>

            <div className="flex items-center justify-between p-2 mb-4 rounded-lg bg-card border border-border">
                <button disabled={loading} onClick={() => showMonth(-1)} aria-label={t("payments.previousMonth")} className="p-2">
                    <ChevronLeft size={20} className="rtl:rotate-180" />
                </button>
                <span className="font-bold">{formatMonth(month, i18n.language)}</span>
                <button disabled={loading} onClick={() => showMonth(1)} aria-label={t("payments.nextMonth")} className="p-2">
                    <ChevronRight size={20} className="rtl:rotate-180" />
                </button>
            </div>

            {showForm && (
                <PaymentForm
                    key={selected?.id ?? "new"}
                    payment={selected}
                    parents={parents}
                    month={month}
                    onSaved={() => showMonth(0)}
                    onCancel={() => setShowForm(false)}
                />
            )}
            
            {loading && <p>{t("students.loading")}</p>}
            {hasError && <p className="text-red-500">{t("lessons.failed")}</p>}

            {!loading && !hasError && (
                <>
                    <div className="grid grid-cols-3 gap-3 mb-4">
                        {totals.map((total) => (
                            <div key={total.name} className="p-3 rounded-lg bg-card border border-border">
                                <p className="text-xs text-muted">{t("payments." + total.name)}</p>
                                <p className="font-bold">${total.amount}</p>
                            </div>
                        ))}
                    </div>

                    {families.length === 0 && <p>{t("payments.empty")}</p>}

                    <ul className="space-y-3">
                        {families.map((family) => (
                            <li key={family.id} className="p-4 rounded-lg bg-card border border-border">
                                <div className="flex items-center justify-between">
                                    <p className="font-bold">{family.name}</p>
                                    <span className={`px-3 py-1 rounded-full text-xs ${statusColours[getStatus(family.owed, family.paid)]}`}>
                                        {t("payments." + getStatus(family.owed, family.paid))}
                                    </span>
                                </div>
                                <p className="text-sm text-muted">{family.hours} {t("payments.hours")} · {family.children}</p>
                                <p className="text-sm">{t("payments.owed")} ${family.owed} · {t("payments.paid")} ${family.paid}</p>
                                {family.payments.map((payment) => (
                                            <button key={payment.id} onClick={() => openForm(payment)} className="block mt-2 text-sm text-primary underline">
                                                {formatDay(payment.paid_on, i18n.language)} · ${payment.amount} 
                                            </button>
                                        ))}
                            </li>
                        ))}
                    </ul>

                    <p className="text-xs text-muted mt-4">{t("payments.rule")}</p>
                </>
            )}
        </>
    );
}

export default Payments;