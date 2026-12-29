import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { useTranslation } from "react-i18next";

function ConfirmButton({label, question, onConfirm, className}) {
    const {t} = useTranslation();

    return (
        <AlertDialog.Root>
            <AlertDialog.Trigger type="button" className={className}>{label}</AlertDialog.Trigger>
            <AlertDialog.Portal>
                <AlertDialog.Overlay className="fixed inset-0 z-40 bg-black/50" />
                <AlertDialog.Content className="fixed top-1/2 inset-x-6 z-50 -translate-y-1/2 max-w-sm mx-auto p-6 rounded-lg bg-card border border-border">
                    <AlertDialog.Title className="text-lg font-bold">{question}</AlertDialog.Title>
                    <AlertDialog.Description className="mt-2 text-sm text-muted">
                        {t("confirm.warning")}
                    </AlertDialog.Description>
                    <div className="flex gap-3 mt-6">
                        <AlertDialog.Cancel className="flex-1 h-11 rounded border border-border">
                            {t("students.cancel")}
                        </AlertDialog.Cancel>
                        <AlertDialog.Action onClick={onConfirm} className="flex-1 h-11 rounded bg-red-500/10 text-red-500 font-bold">
                            {t("students.delete")}
                        </AlertDialog.Action>
                    </div>
                </AlertDialog.Content>
            </AlertDialog.Portal>
        </AlertDialog.Root>
    );
}

export default ConfirmButton;