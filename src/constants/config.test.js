import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const loadConfig = async () => {
  vi.resetModules();
  return import("./config");
};

describe("config", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("exposes json credentials defaults", async () => {
    const { config } = await loadConfig();
    expect(config).toEqual({
      withCredentials: true,
      headers: { "Content-Type": "application/json" },
    });
  });

  it("uses VITE_SERVER when it is set", async () => {
    vi.stubEnv("VITE_SERVER", "https://api.codenest.dev");
    const { server } = await loadConfig();
    expect(server).toBe("https://api.codenest.dev");
  });

  it("strips a single trailing slash from VITE_SERVER", async () => {
    vi.stubEnv("VITE_SERVER", "https://api.codenest.dev/");
    const { server } = await loadConfig();
    expect(server).toBe("https://api.codenest.dev");
  });

  it("falls back to the local server when VITE_SERVER is empty", async () => {
    vi.stubEnv("VITE_SERVER", "");
    const { server } = await loadConfig();
    expect(server).toBe("http://localhost:5000");
  });
});
