import {useState} from "react";
import {useTranslation} from "react-i18next";
import {supabase} from "../lib/supabaseClient";
import {toInputDate} from "../lib/dates";

const inputClass = "w-full h-11 px-3 rounded bg-background border border-border";

function PaymentForm({payment, parents, month, onSaved, onCancel}) {
    const {t} = useTranslation();
    const [parentId, setParentId] = useState(payment?.parent_id ?? "");
    const [amount, setAmount] = useState(payment?.amount ?? "");
    const [paidOn, setPaidOn] = useState(payment?.paid_on ?? toInputDate(new Date()));
    const [note, setNote] = useState(payment?.note ?? "");
    const [hasError, setHasError] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        setHasError(false);

        const values = {
            parent_id: parentId,
            amount: Number(amount),
            paid_on: paidOn,
            note: note,
            month: toInputDate(month).slice(0, 7)
        };
        const table = supabase.from("payments");
        const {error} = payment
            ? await table.update(values).eq("id", payment.id)
            : await table.insert(values);

        if (error) setHasError(true);
        else onSaved();
    }

    async function handleDelete() {
        if (!window.confirm(t("payments.confirmDelete"))) return;
        setHasError(false);

        const {error} = await supabase
            .from("payments")
            .delete()
            .eq("id", payment.id);

        if (error) setHasError(true);
        else onSaved();
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-3 p-4 mb-4 rounded-lg bg-card border border-border">
            <div>
                <label htmlFor="parent">{t("students.parent")}</label>
                <select id="parent" required value={parentId}
                    onChange={(event) => setParentId(event.target.value)}
                    className={inputClass}>
                    <option value="">{t("payments.choose")}</option>
                    {parents.map((parent) => (
                        <option key={parent.id} value={parent.id}>{parent.full_name}</option>
                    ))}
                </select>
            </div>

            <div>
                <label htmlFor="amount">{t("payments.amount")}</label>
                <input id="amount" type="number" min="0.01" step="0.01" required value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                    className={inputClass} />
            </div>

            <div>
                <label htmlFor="paidOn">{t("payments.paidOn")}</label>
                <input id="paidOn" type="date" required value={paidOn}
                    onChange={(event) => setPaidOn(event.target.value)}
                    className={inputClass} />
            </div>

            <div>
                <label htmlFor="note">{t("payments.note")}</label>
                <input id="note" value={note}
                    onChange={(event) => setNote(event.target.value)}
                    className={inputClass} />
            </div>

            {hasError && <p role="alert" className="text-red-500">{t("lessons.failed")}</p>}

            <div className="flex gap-2">
                <button type="submit" className="h-10 px-4 rounded bg-primary text-background font-bold">
                    {t("students.save")}
                </button>
                <button type="button" onClick={onCancel} className="h-10 px-4 rounded border border-border">
                    {t("students.cancel")}
                </button>
                {payment && (
                    <button type="button" onClick={handleDelete} className="h-10 px-4 ms-auto rounded bg-red-500/10 text-red-500 font-bold">
                        {t("students.delete")}
                    </button>
                )}
            </div>
        </form>
    );
}

export default PaymentForm;