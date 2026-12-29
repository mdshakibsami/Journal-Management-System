import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import StatusBadge from "./StatusBadge";
import {
  ARTICLE_STATUS_LABELS,
  ARTICLE_STATUS_STYLES,
} from "../../constants/articleStatus";

describe("StatusBadge", () => {
  it.each(Object.entries(ARTICLE_STATUS_LABELS))(
    "renders the %s status label",
    (status, label) => {
      const { container } = render(<StatusBadge status={status} />);
      const badge = screen.getByText(label);
      expect(badge).toBeInTheDocument();
      expect(badge).toHaveClass(...ARTICLE_STATUS_STYLES[status].split(" "));
      expect(container.firstChild).toHaveClass("rounded-full");
    },
  );

  it("falls back to the raw status for unknown values", () => {
    render(<StatusBadge status="custom_status" />);
    expect(screen.getByText("custom_status")).toBeInTheDocument();
  });
});
