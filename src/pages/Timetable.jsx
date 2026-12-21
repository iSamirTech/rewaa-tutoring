import {useTranslation} from "react-i18next";

function Timetable() {
    const {t} = useTranslation();

    return (
        <h2 className="text-2xl font-bold">{t("pages.timetable")}</h2>
    );
}

export default Timetable;