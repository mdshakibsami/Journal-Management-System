import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ReviewFormModal from "./ReviewFormModal";

const reviewData = {
  commentsToEditor: "Editor note",
  commentsToAuthor: "Author feedback",
  recommendation: "accept",
  reviewFile: "",
};

describe("ReviewFormModal", () => {
  it("submits the review form and closes on cancel", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const onSubmit = vi.fn((event) => event.preventDefault());
    const onInputChange = vi.fn();

    render(
      <ReviewFormModal
        isOpen
        onClose={onClose}
        isEditMode={false}
        reviewData={reviewData}
        onInputChange={onInputChange}
        onSubmit={onSubmit}
        submitting={false}
      />,
    );

    expect(screen.getByRole("combobox")).toHaveValue("accept");
    expect(screen.getByDisplayValue("Author feedback")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Submit Review" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("shows edit-mode actions", () => {
    render(
      <ReviewFormModal
        isOpen
        onClose={vi.fn()}
        isEditMode
        reviewData={reviewData}
        onInputChange={vi.fn()}
        onSubmit={vi.fn()}
        submitting
      />,
    );

    expect(screen.getByText("Edit Review")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Updating..." })).toBeDisabled();
  });
});
