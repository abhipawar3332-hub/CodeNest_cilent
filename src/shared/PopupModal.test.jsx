import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import PopupModal from "./PopupModal";

const setup = (props = {}) => {
  const onClose = vi.fn();
  const onAccept = vi.fn();
  render(
    <PopupModal
      isOpen
      onClose={onClose}
      onAccept={onAccept}
      title="Quiz instructions"
      acceptText="Start quiz"
      {...props}
    />
  );
  return { onClose, onAccept };
};

describe("PopupModal", () => {
  it("renders nothing while closed", () => {
    const { container } = render(
      <PopupModal isOpen={false} title="Quiz instructions" acceptText="Start" />
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("renders the title and the accept button label", () => {
    setup();
    expect(
      screen.getByRole("heading", { name: "Quiz instructions" })
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Start quiz" })).toBeInTheDocument();
  });

  it("disables accepting until the terms checkbox is ticked", async () => {
    const { onAccept } = setup();
    const acceptButton = screen.getByRole("button", { name: "Start quiz" });

    expect(acceptButton).toBeDisabled();
    await userEvent.click(acceptButton);
    expect(onAccept).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole("checkbox"));
    expect(acceptButton).toBeEnabled();
    await userEvent.click(acceptButton);
    expect(onAccept).toHaveBeenCalledTimes(1);
  });

  it("allows unticking the terms checkbox again", async () => {
    setup();
    const checkbox = screen.getByRole("checkbox");

    await userEvent.click(checkbox);
    expect(checkbox).toBeChecked();
    await userEvent.click(checkbox);
    expect(checkbox).not.toBeChecked();
    expect(screen.getByRole("button", { name: "Start quiz" })).toBeDisabled();
  });

  it("closes from the close button", async () => {
    const { onClose } = setup();
    await userEvent.click(screen.getByRole("button", { name: "✖" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
