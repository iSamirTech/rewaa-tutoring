import {useTranslation} from "react-i18next";

function Payments() {
    const {t} = useTranslation();

    return (
        <h2 className="text-2xl font-bold">{t("pages.payments")}</h2>
    );
}

export default Payments;