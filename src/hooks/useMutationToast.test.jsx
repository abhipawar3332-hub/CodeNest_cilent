import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import useMutationToast from "./useMutationToast";

const toast = vi.hoisted(() => {
  const fn = vi.fn();
  fn.loading = vi.fn();
  fn.success = vi.fn();
  fn.error = vi.fn();
  fn.dismiss = vi.fn();
  return fn;
});

vi.mock("react-hot-toast", () => ({ default: toast }));

const Harness = (props) => {
  useMutationToast(props);
  return null;
};

const renderHook = (props) => render(<Harness {...props} />);

describe("useMutationToast", () => {
  beforeEach(() => {
    toast.loading.mockClear();
    toast.success.mockClear();
    toast.error.mockClear();
    toast.dismiss.mockClear();
  });

  it("shows nothing while idle", () => {
    renderHook({});
    expect(toast.loading).not.toHaveBeenCalled();
    expect(toast.success).not.toHaveBeenCalled();
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("shows the given loading message", () => {
    renderHook({ isLoading: true, loadingMessage: "Saving..." });
    expect(toast.loading).toHaveBeenCalledWith("Saving...");
  });

  it("falls back to a default loading message", () => {
    renderHook({ isLoading: true });
    expect(toast.loading).toHaveBeenCalledWith("Processing...");
  });

  it("prefers the response message on success", () => {
    renderHook({
      isSuccess: true,
      data: { message: "Question added" },
      successMessage: "Saved",
    });
    expect(toast.dismiss).toHaveBeenCalled();
    expect(toast.success).toHaveBeenCalledWith("Question added");
  });

  it("uses the success message when the response has none", () => {
    renderHook({ isSuccess: true, data: {}, successMessage: "Saved" });
    expect(toast.success).toHaveBeenCalledWith("Saved");
  });

  it("falls back to a default success message", () => {
    renderHook({ isSuccess: true });
    expect(toast.success).toHaveBeenCalledWith("Operation successful");
  });

  it("shows the server error message on failure", () => {
    renderHook({ isError: true, error: { data: { message: "Invalid input" } } });
    expect(toast.dismiss).toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledWith("Invalid input");
  });

  it("falls back to a generic error message", () => {
    renderHook({ isError: true, error: {} });
    expect(toast.error).toHaveBeenCalledWith("Something went wrong");
  });

  it("prefers loading over success and error", () => {
    renderHook({ isLoading: true, isSuccess: true, isError: true });
    expect(toast.loading).toHaveBeenCalledTimes(1);
    expect(toast.success).not.toHaveBeenCalled();
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("transitions from loading to success on re-render", () => {
    const { rerender } = render(<Harness isLoading loadingMessage="Saving..." />);
    expect(toast.loading).toHaveBeenCalledWith("Saving...");

    rerender(<Harness isSuccess data={{ message: "Done" }} />);
    expect(toast.success).toHaveBeenCalledWith("Done");
  });
});
