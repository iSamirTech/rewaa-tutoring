import {useTranslation} from "react-i18next";

function Dashboard() {
    const {t} = useTranslation();

    return (
        <>
            <h2 className="text-2xl font-bold">{t("pages.dashboard")}</h2>
            <p>{t("app.welcome")}</p>
        </>
    );
}

export default Dashboard;