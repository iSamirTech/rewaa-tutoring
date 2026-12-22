import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { supabase } from "../lib/supabaseClient";

const inputClass = "w-full h-11 px-3 rounded bg-card border border-border";

function Login() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [errorKey, setErrorKey] = useState("");

    async function handleSubmit(event) {
        event.preventDefault();
        setErrorKey("");
        setLoading(true);

        const { error } = await supabase.auth.signInWithPassword({ email, password });
        setLoading(false);

        if (error) {
            setErrorKey(error.code === "invalid_credentials" ? "login.wrong" : "login.failed");
            return;
        }
        navigate("/");
    }

    return (
        <form onSubmit={handleSubmit} className="max-w-sm mx-auto space-y-4">
            <h2 className="text-2xl font-bold text-center">{t("pages.login")}</h2>

            <div>
                <label htmlFor="email">{t("login.email")}</label>
                <input id="email" type="email" required value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className={inputClass} />
            </div>

            <div>
                <label htmlFor="password">{t("login.password")}</label>
                <input id="password" type="password" required value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className={inputClass} />
            </div>

            <button type="submit" disabled={loading}
                className="w-full h-11 rounded bg-primary text-background font-bold disabled:opacity-50">
                {loading ? t("login.loading") : t("login.submit")}
            </button>

            {errorKey && <p role="alert" className="text-red-500 text-center">{t(errorKey)}</p>}
        </form>
    );
}

export default Login;