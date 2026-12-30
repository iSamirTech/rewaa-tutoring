import {afterEach, beforeEach, describe, expect, test, vi} from "vitest";
import {getMonday, isMoreThanOneDayAway, isMoreThanOneWeekAgo} from "./dates";

beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-30T12:00:00"));
});

afterEach(() => {
    vi.useRealTimers();
});

describe("getMonday", () => {
    test("returns the Monday of the same week", () => {
        const monday = getMonday(new Date("2026-12-30T12:00:00"));
        expect(monday).toEqual(new Date("2026-12-28T00:00:00"));
    });

    test("counts Sunday as the last day of the week", () => {
        const monday = getMonday(new Date("2027-01-03T12:00:00"));
        expect(monday).toEqual(new Date("2026-12-28T00:00:00"));
    });
});

describe("isMoreThanOneDayAway", () => {
    test("allows changes 25 hours before the lesson", () => {
        expect(isMoreThanOneDayAway("2026-12-31T13:00:00")).toBe(true);
    });

    test("refuses changes 23 hours before the lesson", () => {
        expect(isMoreThanOneDayAway("2026-12-31T11:00:00")).toBe(false);
    });
});

describe("isMoreThanOneWeekAgo", () => {
    test("shows homework as overdue after 8 days", () => {
        expect(isMoreThanOneWeekAgo("2026-12-22T12:00:00")).toBe(true);
    });

    test("does not show it as overdue after 6 days", () => {
        expect(isMoreThanOneWeekAgo("2026-12-24T12:00:00")).toBe(false);
    });
});