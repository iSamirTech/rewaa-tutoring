import {describe, expect, test} from "vitest";
import {getHours, getOwed, getPaid, getStatus} from "./payments";
import Enrolments from "../components/Enrolments";

const lessons = [
    {starts_at: "2026-12-07T16:00:00", ends_at: "2026-12-07T17:00:00", enrolments: {hourly_price: 20}},
    {starts_at: "2026-12-09T16:00:00", ends_at: "2026-12-09T17:30:00", enrolments: {hourly_price: 10}},
];

describe("getHours", () => {
    test("adds the hours of all lessons", () => {
        expect(getHours(lessons)).toBe(2.5);
    });

    test("returns 0 when there are no lessons", () => {
        expect(getHours([])).toBe(0);
    })
});

describe("getOwed", () => {
    test("multiplies the hours of each lesson by its own price", () => {
        expect(getOwed(lessons)).toBe(35);
    });
});

describe("getPaid", () => {
    test("adds all payments", () => {
        expect(getPaid([{amount: 5}, {amount: 17}])).toBe(22);
    });
});

describe("getStatus", () => {
    test("is unpaid when nothing was paid", () => {
        expect(getStatus(22, 0)).toBe("unpaid");
    });

    test("is partial when some of the money was paid", () => {
        expect(getStatus(22, 5)).toBe("partial");
    });

    test("is paid when all the money was paid", () => {
        expect(getStatus(22, 22)).toBe("paid");
    });
});