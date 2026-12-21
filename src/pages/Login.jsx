import {useTranslation} from "react-i18next";

function Login() {
    const {t} = useTranslation();

    return (
        <h2 className="text-2xl font-bold">{t("pages.login")}</h2>
    );
}

export default Login;