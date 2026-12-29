import { useState } from "react";
import { FaExclamationTriangle } from "react-icons/fa";
import BaseModal from "./BaseModal";

const ConfirmModalContent = ({
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  confirmButtonColor = "bg-burgundy hover:bg-burgundy-hover",
  input = false,
  inputLabel,
  inputPlaceholder,
  inputType = "text",
  inputDefaultValue = "",
  inputRequired = false,
}) => {
  const [inputValue, setInputValue] = useState(inputDefaultValue);

  const handleConfirm = () => {
    if (inputRequired && (!inputValue || !inputValue.trim())) return;
    onConfirm(input ? inputValue : undefined);
    onClose();
  };

  return (
    <BaseModal
      isOpen
      onClose={onClose}
      title={title}
      icon={FaExclamationTriangle}
      size="md"
      footer={
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-md border border-line bg-white px-5 py-2 text-sm font-medium text-ink transition hover:bg-paper"
          >
            {cancelText}
          </button>
          <button
            onClick={handleConfirm}
            className={`rounded-md px-5 py-2 text-sm font-semibold text-white transition ${confirmButtonColor}`}
          >
            {confirmText}
          </button>
        </div>
      }
    >
      <p className="text-sm leading-relaxed text-ink/85">{message}</p>
      {input && (
        <div className="mt-4">
          {inputLabel && (
            <label className="mb-2 block text-sm font-semibold text-navy">
              {inputLabel}
              {inputRequired && <span className="text-burgundy"> *</span>}
            </label>
          )}
          {inputType === "textarea" ? (
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={inputPlaceholder}
              className="textarea textarea-bordered w-full resize-none"
              rows={3}
              required={inputRequired}
            />
          ) : (
            <input
              type={inputType}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={inputPlaceholder}
              className="input input-bordered w-full"
              required={inputRequired}
            />
          )}
        </div>
      )}
    </BaseModal>
  );
};

const ConfirmModal = (props) => {
  if (!props.isOpen) return null;
  return (
    <ConfirmModalContent
      key={`${props.inputDefaultValue}-${props.inputType}`}
      {...props}
    />
  );
};

export default ConfirmModal;
