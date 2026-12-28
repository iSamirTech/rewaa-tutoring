import {supabase} from "./supabaseClient";
import {getMonthStart, toInputDate} from "./dates";
import {getHours, getOwed, getPaid} from "./payments";

const lessonColumns = "id, starts_at, ends_at, enrolments(hourly_price, students(full_name, parent_id))";

// Get family's children, hours, owed and paid amount and payments for a month
export async function loadFamilies(month) {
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

    if (parentResult.error || lessonResult.error || paymentResult.error) {
        return {hasError: true, parents: [], families: []};
    }

    const parents = parentResult.data;
    const families = parents.map((parent) => {
        const familyLessons = lessonResult.data.filter((lesson) => lesson.enrolments.students.parent_id === parent.id);
        const familyPayments = paymentResult.data.filter((payment) => payment.parent_id === parent.id);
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

    return {hasError: false, parents, families};
}