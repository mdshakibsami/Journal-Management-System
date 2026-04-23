// Custom hook to manage alert and confirm modals
import { useState } from "react";

export const useAlert = () => {
  const [alertState, setAlertState] = useState({
    isOpen: false,
    type: "success",
    title: "",
    message: "",
  });

  const showAlert = ({ type = "success", title, message }) => {
    setAlertState({ isOpen: true, type, title, message });
  };

  const closeAlert = () => {
    setAlertState({ ...alertState, isOpen: false });
  };

  return { alertState, showAlert, closeAlert };
};

export const useConfirm = () => {
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    title: "",
    message: "",
    confirmText: "Confirm",
    cancelText: "Cancel",
    confirmButtonColor: "bg-red-600 hover:bg-red-700",
    input: false,
    inputLabel: "",
    inputPlaceholder: "",
    inputType: "text",
    inputDefaultValue: "",
    inputRequired: false,
    onConfirm: () => {},
  });

  const showConfirm = ({ 
    title, 
    message, 
    confirmText = "Confirm",
    cancelText = "Cancel",
    confirmButtonColor = "bg-red-600 hover:bg-red-700",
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
      onConfirm 
    });
  };

  const closeConfirm = () => {
    setConfirmState({ ...confirmState, isOpen: false });
  };

  return { confirmState, showConfirm, closeConfirm };
};
