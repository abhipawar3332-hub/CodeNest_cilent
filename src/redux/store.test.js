import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setChallengeID } from "./reducers/auth";

const { openDB, db, store: idbStore } = vi.hoisted(() => {
  const store = new Map();
  const db = {
    get: vi.fn(async (_name, key) => store.get(key)),
    put: vi.fn(async (_name, value, key) => {
      store.set(key, value);
    }),
    delete: vi.fn(async (_name, key) => {
      store.delete(key);
    }),
    createObjectStore: vi.fn(),
  };
  return { openDB: vi.fn(async () => db), db, store };
});

vi.mock("idb", () => ({ openDB }));

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

const loadStore = async () => {
  vi.resetModules();
  return import("./store");
};

describe("redux store", () => {
  beforeEach(() => {
    idbStore.clear();
    openDB.mockClear();
    db.get.mockClear();
    db.put.mockClear();
    db.delete.mockClear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.resetModules();
  });

  it("registers the auth and api reducers", async () => {
    const { default: store } = await loadStore();
    const state = store.getState();
    expect(state).toHaveProperty("auth");
    expect(state).toHaveProperty("api");
  });

  it("wires redux-persist into the auth slice", async () => {
    const { default: store } = await loadStore();
    expect(store.getState().auth._persist).toMatchObject({ version: -1 });
  });

  it("exposes a persistor", async () => {
    const { persistor } = await loadStore();
    expect(persistor.persist).toBeTypeOf("function");
    expect(persistor.purge).toBeTypeOf("function");
  });

  it("keeps handling auth actions through the persisted reducer", async () => {
    const { default: store } = await loadStore();
    store.dispatch(setChallengeID("c1"));
    expect(store.getState().auth.challengeID).toBe("c1");
  });

  it("persists state into IndexedDB", async () => {
    const { default: store } = await loadStore();
    await flush();
    store.dispatch(setChallengeID("c1"));

    await vi.waitFor(() => {
      const write = db.put.mock.calls.at(-1);
      expect(write).toBeDefined();
      expect(JSON.parse(write[1]).challengeID).toBe('"c1"');
    });

    expect(openDB).toHaveBeenCalledWith("my-database", 1, expect.anything());
    expect(db.put.mock.calls.at(-1)[2]).toBe("persist:auth");
    expect(idbStore.get("persist:auth")).toBeDefined();
  });

  it("creates the auth object store when upgrading the database", async () => {
    await loadStore();
    await flush();
    const { upgrade } = openDB.mock.calls[0][2];
    upgrade(db);
    expect(db.createObjectStore).toHaveBeenCalledWith("authStore");
  });

  it("reads persisted state back on rehydrate", async () => {
    const { persistor } = await loadStore();
    await flush();
    expect(db.get).toHaveBeenCalledWith("authStore", "persist:auth");
    expect(persistor.getState().bootstrapped).toBe(true);
  });

  it("removes persisted state when the persistor is purged", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { persistor } = await loadStore();
    await persistor.purge();
    await flush();
    expect(db.delete).toHaveBeenCalledWith("authStore", "persist:auth");
  });

  it("does not warn about non-serializable persist actions", async () => {
    const warn = vi.spyOn(console, "error").mockImplementation(() => {});
    const { default: store } = await loadStore();
    store.dispatch(setChallengeID("c1"));
    await flush();
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });
});
