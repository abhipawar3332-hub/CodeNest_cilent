import { beforeEach, describe, expect, it, vi } from "vitest";
import { infoNotify } from "./useInfoMutaionToast";

const toast = vi.hoisted(() => vi.fn());

vi.mock("react-hot-toast", () => ({ default: toast }));

describe("infoNotify", () => {
  beforeEach(() => {
    toast.mockReset();
  });

  it("shows the message with the default info icon", () => {
    infoNotify("Contest starts soon");
    expect(toast).toHaveBeenCalledWith("Contest starts soon", { icon: "ℹ️" });
  });

  it("allows overriding the icon", () => {
    infoNotify("Time is up", "⏰");
    expect(toast).toHaveBeenCalledWith("Time is up", { icon: "⏰" });
  });

  it("returns the toast id", () => {
    toast.mockReturnValue("toast-1");
    expect(infoNotify("hi")).toBe("toast-1");
  });
});
