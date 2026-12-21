import {useTranslation} from "react-i18next";

function LessonDetails() {
    const {t} = useTranslation();

    return (
        <h2 className="text-2xl font-bold">{t("pages.lessonDetails")}</h2>
    );
}

export default LessonDetails;