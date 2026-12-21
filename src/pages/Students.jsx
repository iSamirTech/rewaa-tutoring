import {useTranslation} from "react-i18next";

function Students() {
    const {t} = useTranslation();

    return (
        <h2 className="text-2xl font-bold">{t("pages.students")}</h2>
    );
}

export default Students;