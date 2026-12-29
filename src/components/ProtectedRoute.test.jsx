// @vitest-environment jsdom
import {afterEach, expect, test} from "vitest";
import {cleanup, render, screen} from "@testing-library/react";
import {MemoryRouter, Routes, Route} from "react-router-dom";
import {AuthContext} from "../context/AuthContext";
import ProtectedRoute from "./ProtectedRoute";

afterEach(cleanup);

function openPayments(user) {
    render(
        <AuthContext.Provider value={user}>
            <MemoryRouter initialEntries={["/payments"]}>
                <Routes>
                    <Route path="/" element={<p>Dashboard page</p>} />
                    <Route path="/login" element={<p>Login page</p>} />
                    <Route path="/payments" element={<ProtectedRoute adminOnly><p>Payments page</p></ProtectedRoute>} />
                </Routes>
            </MemoryRouter>
        </AuthContext.Provider>
    );
}

test("shows the payments page to the admin", () => {
    openPayments({userId: "1", profile: {role: "admin"}, loading: false});
    expect(screen.getByText("Payments page")).toBeTruthy();
});

test("sends a teacher back to the dashboard", () => {
    openPayments({userId: "2", profile: {role: "teacher"}, loading: false});
    expect(screen.getByText("Dashboard page")).toBeTruthy();
    expect(screen.queryByText("Payments page")).toBeNull();
});

test("sends a visitor to the login page", () => {
    openPayments({userId: null, profile: null, loading: false});
    expect(screen.getByText("Login page")).toBeTruthy();
});