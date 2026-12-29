// @vitest-environment jsdom
import {afterEach, expect, test, vi} from "vitest";
import {cleanup, render, screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "../i18n";
import ConfirmButton from "./ConfirmButton";

afterEach(cleanup);

test("does not delete when the user cancels", async () => {
    const handleConfirm = vi.fn();
    render(<ConfirmButton label="Delete payment" question="Delete this payment?" onConfirm={handleConfirm} />);

    await userEvent.click(screen.getByRole("button", {name: "Delete payment"}));
    expect(screen.getByText("Delete this payment?")).toBeTruthy();

    await userEvent.click(screen.getByRole("button", {name: "Cancel"}));
    expect(screen.queryByText("Delete this payment?")).toBeNull();
    expect(handleConfirm).not.toHaveBeenCalled();
});

test("deletes once when the user confirms", async () => {
    const handleConfirm = vi.fn();
    render(<ConfirmButton label="Delete payment" question="Delete this payment?" onConfirm={handleConfirm} />);

    await userEvent.click(screen.getByRole("button", {name: "Delete payment"}));
    await userEvent.click(screen.getByRole("button", {name: "Delete"}));

    expect(handleConfirm).toHaveBeenCalledTimes(1);
});