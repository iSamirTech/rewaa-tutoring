export function getHours(lessons) {
    return lessons.reduce((total, lesson) => {
        const milliseconds = new Date(lesson.ends_at) - new Date(lesson.starts_at);
        return total + milliseconds / (60 * 60 * 1000);
    }, 0);
}

export function getOwed(lessons) {
    return lessons.reduce((total, lesson) => {
        return total + getHours([lesson]) * lesson.enrolments.hourly_price;
    }, 0);
}

export function getPaid(payments) {
    return payments.reduce((total, payment) => total + payment.amount, 0);
}

export function getStatus(owed, paid) {
    if (paid >= owed) return "paid";
    if (paid > 0) return "partial";
    return "unpaid";
}