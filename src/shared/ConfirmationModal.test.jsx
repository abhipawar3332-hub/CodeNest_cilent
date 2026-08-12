import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ConfirmationModal from "./ConfirmationModal";

const setup = (props = {}) => {
  const onClose = vi.fn();
  const onConfirm = vi.fn();
  render(
    <ConfirmationModal
      isOpen
      onClose={onClose}
      onConfirm={onConfirm}
      title="Delete challenge"
      message="This cannot be undone."
      {...props}
    />
  );
  return { onClose, onConfirm };
};

describe("ConfirmationModal", () => {
  it("renders nothing while closed", () => {
    const { container } = render(
      <ConfirmationModal isOpen={false} title="Delete" message="Sure?" />
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("renders the title and message when open", () => {
    setup();
    expect(screen.getByText("Delete challenge")).toBeInTheDocument();
    expect(screen.getByText("This cannot be undone.")).toBeInTheDocument();
  });

  it("calls onClose when cancelling", async () => {
    const { onClose, onConfirm } = setup();
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("calls onConfirm without closing when confirming", async () => {
    const { onClose, onConfirm } = setup();
    await userEvent.click(screen.getByRole("button", { name: "Confirm" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
  });
});
