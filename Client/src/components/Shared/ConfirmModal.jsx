import React, { useEffect, useState } from "react";
import { FaExclamationTriangle } from "react-icons/fa";
import BaseModal from "./BaseModal";

const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  confirmButtonColor = "bg-red-600 hover:bg-red-700",
  input = false,
  inputLabel,
  inputPlaceholder,
  inputType = "text",
  inputDefaultValue = "",
  inputRequired = false,
}) => {
  const [inputValue, setInputValue] = useState(inputDefaultValue);

  useEffect(() => {
    if (isOpen) {
      setInputValue(inputDefaultValue);
    }
  }, [isOpen, inputDefaultValue]);

  const handleConfirm = () => {
    if (inputRequired && (!inputValue || !inputValue.trim())) {
      return;
    }
    onConfirm(input ? inputValue : undefined);
    onClose();
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      icon={FaExclamationTriangle}
      size="md"
      headerClassName="bg-orange-50 border-orange-200"
      footer={
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-medium transition focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400"
          >
            {cancelText}
          </button>
          <button
            onClick={handleConfirm}
            className={`px-6 py-2 ${confirmButtonColor} text-white rounded-lg font-medium transition focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500`}
          >
            {confirmText}
          </button>
        </div>
      }
    >
      <div className="text-gray-700 text-sm leading-relaxed">
        {message}
      </div>
      {input && (
        <div className="mt-4">
          {inputLabel && (
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {inputLabel}
              {inputRequired && <span className="text-red-500"> *</span>}
            </label>
          )}
          {inputType === "textarea" ? (
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={inputPlaceholder}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
              rows={3}
              required={inputRequired}
            />
          ) : (
            <input
              type={inputType}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={inputPlaceholder}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required={inputRequired}
            />
          )}
        </div>
      )}
    </BaseModal>
  );
};

export default ConfirmModal;
