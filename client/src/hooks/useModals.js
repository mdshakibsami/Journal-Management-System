import { useCallback, useState } from "react";

export const useAlert = () => {
  const [alertState, setAlertState] = useState({
    isOpen: false,
    type: "success",
    title: "",
    message: "",
  });

  const showAlert = useCallback(
    ({ type = "success", title, message }) => {
      setAlertState({ isOpen: true, type, title, message });
    },
    [],
  );

  const closeAlert = useCallback(() => {
    setAlertState((prev) => ({ ...prev, isOpen: false }));
  }, []);

  return { alertState, showAlert, closeAlert };
};

export const useConfirm = () => {
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    title: "",
    message: "",
    confirmText: "Confirm",
    cancelText: "Cancel",
    confirmButtonColor: "bg-burgundy hover:bg-burgundy-hover",
    input: false,
    inputLabel: "",
    inputPlaceholder: "",
    inputType: "text",
    inputDefaultValue: "",
    inputRequired: false,
    onConfirm: () => {},
  });

  const showConfirm = useCallback(
    ({
      title,
      message,
      confirmText = "Confirm",
      cancelText = "Cancel",
      confirmButtonColor = "bg-burgundy hover:bg-burgundy-hover",
      input = false,
      inputLabel = "",
      inputPlaceholder = "",
      inputType = "text",
      inputDefaultValue = "",
      inputRequired = false,
      onConfirm,
    }) => {
      setConfirmState({
        isOpen: true,
        title,
        message,
        confirmText,
        cancelText,
        confirmButtonColor,
        input,
        inputLabel,
        inputPlaceholder,
        inputType,
        inputDefaultValue,
        inputRequired,
        onConfirm,
      });
    },
    [],
  );

  const closeConfirm = useCallback(() => {
    setConfirmState((prev) => ({ ...prev, isOpen: false }));
  }, []);

  return { confirmState, showConfirm, closeConfirm };
};
