import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { expect, it, vi } from "vitest";
import { ProjectDirectory } from "./ProjectDirectory";
import type { Snapshot } from "../../useOverview";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (label: string) => label }),
}));
const project = { id: 7, key: "WEB", name: "Website" };
function render(data: Snapshot, query = "") {
  return renderToStaticMarkup(
    <MemoryRouter>
      <ProjectDirectory
        data={data}
        local={{}}
        base="/workspaces/studio/projects"
        query={query}
        create={vi.fn()}
        reload={vi.fn()}
      />
    </MemoryRouter>,
  );
}

it("shows separate states for loading, an empty workspace and an empty search", () => {
  expect(render({})).toContain("Загрузка…");
  expect(render({ list: [] })).toContain("Проектов пока нет");
  expect(render({ list: [project] }, "unmatched")).toContain(
    "Проекты не найдены",
  );
  expect(render({ failed: "projects" })).not.toContain("Проектов пока нет");
});

it("distinguishes unavailable statistics from a project with zero tasks", () => {
  const pending = render({ list: [project] });
  expect(pending).toContain('href="/workspaces/studio/projects/7/overview"');
  expect(pending.match(/<dd>—<\/dd>/g)).toHaveLength(4);
  const empty = render({
    list: [project],
    summaries: [{ project, tasks: [], statuses: [], done: 0 }],
  });
  expect(empty.match(/<dd>0<\/dd>/g)).toHaveLength(4);
});
