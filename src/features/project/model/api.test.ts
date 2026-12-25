import { afterEach, expect, it, vi } from "vitest";
import { boardData, save } from "./api";

afterEach(() => vi.unstubAllGlobals());

it("preserves server ordering across offset pages", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({
        id: 1,
        name: "A",
        columns: [{ id: 9, position: 0, status_ids: [3] }],
      }),
    )
    .mockResolvedValueOnce(
      Response.json({ items: [{ id: 5 }], offset: 0, limit: 1 }),
    )
    .mockResolvedValueOnce(
      Response.json({ items: [{ id: 11 }], offset: 1, limit: 2 }),
    );
  vi.stubGlobal("fetch", fetch);
  const board = await boardData(7, 1, new AbortController().signal);
  expect(board.columns[0].tasks.map((t) => t.id)).toEqual([5, 11]);
  expect(
    new URL(fetch.mock.calls[2][0], "http://localhost").searchParams.get(
      "offset",
    ),
  ).toBe("1");
});

it("accepts a successful deletion without parsing a response body", async () => {
  const fetch = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
  vi.stubGlobal("fetch", fetch);
  await expect(
    save("/projects/11/modules/2", "DELETE"),
  ).resolves.toBeUndefined();
  expect(fetch.mock.calls[0][1].body).toBeUndefined();
});

it("loads all ten columns with the five documented board filters", async () => {
  const columns = Array.from({ length: 10 }, (_, i) => ({
    id: i + 1,
    position: i,
    name: String(i),
    status_ids: [i + 1],
  }));
  const filters = new URLSearchParams({
    q: "a+b",
    module: "2",
    priority: "3",
    task_type: "4",
    status: "5",
  });
  const fetch = vi.fn(async (url: string) => {
    if (!url.includes("/columns/"))
      return Response.json({ id: 1, name: "Board", columns });
    const params = new URL(url, "http://localhost").searchParams;
    for (const [key, value] of filters) expect(params.get(key)).toBe(value);
    return Response.json({ items: [], limit: 200, offset: 0 });
  });
  vi.stubGlobal("fetch", fetch);
  const board = await boardData(
    7,
    1,
    new AbortController().signal,
    filters.toString(),
  );
  expect(board.columns.map((c) => c.id)).toEqual(columns.map((c) => c.id));
  expect(fetch).toHaveBeenCalledTimes(11);
});
