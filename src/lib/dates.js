export function getMonday(date) {
    const monday = new Date(date);
    const daysSinceMonday = (monday.getDay() + 6) % 7;
    monday.setDate(monday.getDate() - daysSinceMonday);
    monday.setHours(0, 0, 0, 0);
    return monday;
}

export function addDays(date, days) {
    const newDate = new Date(date);
    newDate.setDate(newDate.getDate() + days);
    return newDate;
}

export function formatDay(date, language) {
    const locale = language === "ar" ? "ar" : "en-GB";
    return new Date(date).toLocaleDateString(locale, {weekday: "long", day: "numeric", month: "short"});
}

export function formatTime(date, language) {
    const locale = language === "ar" ? "ar" : "en-GB";
    return new Date(date).toLocaleTimeString(locale, {hour: "numeric", minute: "2-digit", hour12: true});
}

export function formatWeek(monday, language) {
    const locale = language === "ar" ? "ar" : "en-GB";
    const format = new Intl.DateTimeFormat(locale, {day: "numeric", month: "short"});
    return format.formatRange(monday, addDays(monday, 6));
}

export function isMoreThanOneDayAway(date) {
    const oneDay = 24 * 60 * 60 * 1000;
    return new Date(date) - new Date() > oneDay;
}

export function toInputDate(date) {
    return new Date(date).toLocaleDateString("sv-SE");
}

export function toInputTime(date) {
    return new Date(date).toLocaleTimeString("en-GB", {hour: "2-digit", minute: "2-digit"});
}

export function hasStarted(date) {
    return new Date(date) <= new Date();
}

export function isMoreThanOneWeekAgo(date) {
    const oneWeek = 7 * 24 * 60 * 60 * 1000;
    return new Date() - new Date(date) > oneWeek;
}

export function getMonthStart(date, monthsToAdd = 0) {
    const day = new Date(date);
    return new Date(day.getFullYear(), day.getMonth() + monthsToAdd, 1);
}

export function formatMonth(date, language) {
    const locale = language === "ar" ? "ar" : "en-GB";
    return new Date(date).toLocaleDateString(locale, {month: "long", year: "numeric"});
}

