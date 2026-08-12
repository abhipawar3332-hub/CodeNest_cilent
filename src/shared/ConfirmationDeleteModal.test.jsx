import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ConfirmationDeleteModal from "./ConfirmationDeleteModal";

const setup = (props = {}) => {
  const onClose = vi.fn();
  const onConfirm = vi.fn();
  render(
    <ConfirmationDeleteModal
      isOpen
      onClose={onClose}
      onConfirm={onConfirm}
      title="Delete question"
      message="The question will be removed."
      {...props}
    />
  );
  return { onClose, onConfirm };
};

describe("ConfirmationDeleteModal", () => {
  it("renders nothing while closed", () => {
    const { container } = render(
      <ConfirmationDeleteModal isOpen={false} title="Delete" message="Sure?" />
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("renders the title and message when open", () => {
    setup();
    expect(
      screen.getByRole("heading", { name: "Delete question" })
    ).toBeInTheDocument();
    expect(screen.getByText("The question will be removed.")).toBeInTheDocument();
  });

  it("closes from both the cancel and the icon button", async () => {
    const { onClose, onConfirm } = setup();
    const [iconButton] = screen.getAllByRole("button");

    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await userEvent.click(iconButton);

    expect(onClose).toHaveBeenCalledTimes(2);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("confirms and then closes", async () => {
    const { onClose, onConfirm } = setup();
    await userEvent.click(screen.getByRole("button", { name: "Confirm" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
