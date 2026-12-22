import { afterEach, expect, it, vi } from "vitest";
import { dataKey, decideRequest, readWorkspace } from "./workspaceData";

afterEach(() => vi.unstubAllGlobals());
it("grants only the requested project role and ignores repeated review", () => {
  vi.stubGlobal("localStorage", { getItem: () => null });
  const initial = readWorkspace("studio");
  const granted = decideRequest(initial, "site", {
    key: "WEB",
    role: "Разработчик",
  });
  expect(granted.members.find((m) => m.id === "elena")).toMatchObject({
    role: "Наблюдатель",
    access: { WEB: "Разработчик" },
  });
  expect(granted.requests.map((r) => r.id)).toEqual(["portal"]);
  expect(decideRequest(granted, "site")).toBe(granted);
  const declined = decideRequest(initial, "site");
  expect(declined.members).toEqual(initial.members);
});

it("keeps browser records scoped to the selected workspace", () => {
  vi.stubGlobal("localStorage", {
    getItem: (key: string) =>
      key === dataKey("personal")
        ? '{"taskLinks":{"WEB-8":{"watching":true}}}'
        : null,
  });
  expect(readWorkspace("personal").taskLinks["WEB-8"].watching).toBe(true);
  expect(readWorkspace("personal").requests).toEqual([]);
  expect(readWorkspace("studio").taskLinks).toEqual({});
});
