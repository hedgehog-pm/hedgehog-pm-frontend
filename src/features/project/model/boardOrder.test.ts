import { describe, expect, it } from "vitest";
import { placeTask } from "./model/boardOrder";
import { trackerLabel } from "../workspaces/trackerLabel";
import type { Lane } from "./pages/ProjectBoardPage/components/BoardCanvas";
import type { Task } from "../workspaces/model/tracker";

const task = (id: number) => ({ id }) as Task;
const lanes: Lane[] = [1, 2, 3, 4].map((id) => ({
  id,
  name: String(id),
  position: id,
  status_ids: [id],
  tasks: id === 1 ? [task(10), task(12), task(13)] : [],
}));
describe("board placement", () => {
  it("inserts before the target and preserves all other relative positions", () => {
    expect(
      placeTask(lanes, task(13), { column: 1, before: 12 })[0].tasks.map(
        (t: any) => t.id,
      ),
    ).toEqual([10, 13, 12]);
  });
  it("moves to the end and into an empty fourth column", () => {
    expect(
      placeTask(lanes, task(10), { column: 1 })[0].tasks.map((t: any) => t.id),
    ).toEqual([12, 13, 10]);
    expect(
      placeTask(lanes, task(12), { column: 4 }).map((c) =>
        c.tasks.map((t: any) => t.id),
      ),
    ).toEqual([[10, 13], [], [], [12]]);
  });
  it("ignores unchanged positions and stale or self anchors", () => {
    for (const before of [10, 12, 99])
      expect(placeTask(lanes, task(10), { column: 1, before })).toBe(lanes);
  });
});
it("localizes known catalog entries and preserves custom names", () => {
  expect(trackerLabel("In Progress", "ru")).toBe("В работе");
  expect(trackerLabel("In Progress", "en")).toBe("In Progress");
  expect(trackerLabel("Quality review", "ru")).toBe("Quality review");
});
