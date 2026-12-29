import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ConfirmModal from "./ConfirmModal";

describe("ConfirmModal", () => {
  it("requires input and returns the entered value on confirm", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onClose = vi.fn();

    render(
      <ConfirmModal
        isOpen
        title="Request role"
        message="Provide a reason"
        input
        inputLabel="Reason"
        inputPlaceholder="Why do you want this role?"
        inputRequired
        confirmText="Submit"
        onConfirm={onConfirm}
        onClose={onClose}
      />,
    );

    const confirmButton = screen.getByRole("button", { name: "Submit" });
    await user.click(confirmButton);
    expect(onConfirm).not.toHaveBeenCalled();

    await user.type(screen.getByPlaceholderText("Why do you want this role?"), "Reviewer experience");
    await user.click(confirmButton);

    expect(onConfirm).toHaveBeenCalledWith("Reviewer experience");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose without onConfirm when cancelled", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onClose = vi.fn();

    render(
      <ConfirmModal
        isOpen
        title="Delete item"
        message="This cannot be undone"
        cancelText="Cancel"
        confirmText="Delete"
        onConfirm={onConfirm}
        onClose={onClose}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
