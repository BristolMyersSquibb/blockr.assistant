// What the plugin tells the model with each call (./prompt.ts): the system
// prompt, with the template, the rules, the section on the plugins and board
// options and the Skills section, and the message of the app's, with the
// Board section, which gives the lines that the app's plugins write about
// their state (./describe.ts), and the Focus section. The tests write them on
// a stand-in for what of CoreApi they read, which holds the board, the
// statuses, the plugins, the modules that packages offer and the screen that
// each test gives. Two snapshots hold the system
// prompt and the message of the app's of a board with a block of each status,
// in place of today's golden copy (tests/testthat/_snaps/system-prompt.md at
// fcbdb27), so that a change that nobody meant shows in the diff. Two larger
// boards check what the Board section holds within its cap: one of 20
// blocks, which it holds whole, and one of 100, which it cuts.

import type { BlockStatus, Board, Condition, Json, Link, ModuleId, OptionId, PluginClassId, Raised, RegistryId } from "@blockr/core";
import { id } from "@blockr/core/stubs";
import { describe, expect, test } from "vitest";
import type { Skill } from "../skills/index.ts";
import { skill } from "../testing/index.ts";
import { skillBlurb } from "../tools/index.ts";
import { boardSection } from "./board.ts";
import { createDescribe } from "./describe.ts";
import type { Core as DescribeCore, PluginLines } from "./describe.ts";
import { focusSection } from "./focus.ts";
import { createPrompt } from "./prompt.ts";
import type { Core, Prompt, PromptOptions } from "./prompt.ts";
import { fillTemplate, TEMPLATE } from "./template.ts";
import type { Template } from "./template.ts";

// The id of the assistant's plugin class, which the app runs beside the
// plugins that each test gives.
const ASSISTANT = id("blockr.assistant", "assistant_plugin");

// The ids of the plugin classes of the dock, the DAG and the document.
const DOCK = id("blockr.dock", "dock_plugin");
const DAG = id("blockr.dag", "dag_plugin");
const MD = id("blockr.md", "md_plugin");

// One of the app's plugins, with its name and the description of its state's
// schema.
interface AppPlugin {
  readonly name: string;
  readonly description?: string;
}

interface Given {
  readonly blocks?: Readonly<Record<string, { readonly registry_id: RegistryId; readonly state?: Readonly<Record<string, Json>>; readonly name?: string }>>;
  readonly links?: Board["links"];
  readonly stacks?: Board["stacks"];
  // The values of the board options that the board holds, by the package and
  // then by the id of each board option.
  readonly options?: Board["options"];
  // The category of each board option that a loaded package defines, by the
  // package and then by the id of each board option, in the order in which
  // core registered them.
  readonly categories?: Readonly<Record<string, Readonly<Record<string, string>>>>;
  readonly statuses?: Readonly<Record<string, Partial<BlockStatus>>>;
  // The app's plugins, by the package and then by the id of each plugin's
  // class, in the order of the app's plugins.
  readonly plugins?: Readonly<Record<string, Readonly<Record<string, AppPlugin>>>>;
  // The state of each plugin that the board holds, by the package and then by
  // the id of the plugin's class.
  readonly states?: Board["plugins"];
  // What each module that a package offers exports, by the package and then by
  // the module's id within it, or the error with which it fails to load.
  readonly modules?: Readonly<Record<string, Readonly<Record<string, unknown>>>>;
  readonly focus?: string | null;
  readonly onScreen?: { readonly blocks: readonly string[]; readonly plugins: readonly PluginClassId[] } | null;
  readonly blockrOptions?: Readonly<Record<string, Json>>;
}

// What of CoreApi the prompt and the plugins' lines read.
type StandIn = Core & DescribeCore;

// What of CoreApi the prompt reads, holding what the test gives, and where the
// app runs the assistant beside the plugins given. It keeps each notification
// that is raised, until it is withdrawn, in `raised`. Its ids are those that
// the stubs give, which are core's.
function standIn(given: Given = {}, raised: Raised[] = []): StandIn {
  const board: Board = {
    id: "board",
    name: "Board",
    blocks: Object.fromEntries(Object.entries(given.blocks ?? {}).map(([id, { registry_id, state, name }]) => [id, { registry_id, state: state ?? {}, name: name ?? id, locked: null }])),
    links: given.links ?? {},
    stacks: given.stacks ?? {},
    options: given.options ?? {},
    plugins: given.states ?? {},
  };
  const plugins: [PluginClassId, AppPlugin][] = [
    [ASSISTANT, { name: "Assistant" }],
    ...Object.entries(given.plugins ?? {}).flatMap(([pkg, byId]) => Object.entries(byId).map(([plugin, held]): [PluginClassId, AppPlugin] => [id(pkg, plugin), held])),
  ];
  const status = (id: string): BlockStatus | undefined => {
    const set = given.statuses?.[id];
    if (set === undefined) return undefined;
    return { status: "ready", revision: 1, evaluated: 1, running: false, conditions: [], stdout: "", stderr: "", summary: null, reason: null, keptWaiting: null, unsent: null, ...set };
  };
  return {
    store: { board: () => board },
    scheduler: { status },
    options: {
      registered: () =>
        new Map(
          Object.entries(given.categories ?? {}).flatMap(([pkg, byId]) =>
            Object.entries(byId).map(([option, category]): [OptionId, { id: OptionId; category: string }] => [id(pkg, option), { id: id(pkg, option), category }]),
          ),
        ),
    },
    plugins: {
      appPlugins: () => new Map(plugins.map(([plugin, { name }]) => [plugin, { name }])),
      pluginClass: (plugin: PluginClassId) => {
        const description = given.plugins?.[plugin.package]?.[plugin.id]?.description;
        return {
          id: plugin,
          ...(description === undefined ? {} : { state: { schema: { type: "object", description }, default: {} } }),
        };
      },
    },
    // No block class and no command, so the system prompt has no Block types
    // and no Commands section here; ./catalogue.test.ts tests those.
    blockRegistry: () => new Map(),
    commands: { registered: () => new Map() },
    focus: { get: () => given.focus ?? null },
    onScreen: { get: () => given.onScreen ?? null },
    blockrOption: (name: string) => Promise.resolve(given.blockrOptions?.[name]),
    module: (module: ModuleId) => {
      const offered = given.modules?.[module.package];
      const exported = offered === undefined || !Object.hasOwn(offered, module.id) ? new Error(`${module.package} offers no module "${module.id}".`) : offered[module.id];
      return exported instanceof Error ? Promise.reject(exported) : Promise.resolve(exported);
    },
    notifications: {
      notify: (_plugin: PluginClassId, notification: Raised) => {
        raised.push(notification);
        return () => {
          raised.splice(raised.indexOf(notification), 1);
        };
      },
    },
    id,
  } as unknown as StandIn;
}

// A module `assistant` whose describe() writes the lines given for the plugin
// of the class given, and none for any other.
function offering(plugin: PluginClassId, lines: readonly string[]): unknown {
  return { default: { describe: (given: PluginClassId) => (given === plugin ? lines : []) } };
}

// The error with which core rejects where a module fails to load.
function moduleError(message: string): Error {
  const error = new Error(message);
  error.name = "ModuleError";
  return error;
}

function condition(severity: Condition["severity"], message: string): Condition {
  return { severity, class: [severity, "condition"], message };
}

// A board with a block of each status, a link into a positional input, a
// stack and two board options, in an app whose dock writes three lines about
// its state, as the dock's module might.
const POPULATED: Given = {
  blocks: {
    iris: { registry_id: id("blockr.core", "dataset_block"), state: { dataset: "iris", package: "datasets" } },
    head: { registry_id: id("blockr.core", "head_block"), state: { n: 6, direction: "head" } },
    wide: { registry_id: id("blockr.core", "subset_block"), state: { subset: "Sepal.Width > 3", select: "" } },
    bind: { registry_id: id("blockr.core", "rbind_block") },
    plot: { registry_id: id("blockr.core", "scatter_block"), state: { x: "Sepal.Length", y: null } },
    joined: { registry_id: id("blockr.core", "merge_block"), state: { by: [], all_x: false, all_y: false } },
  },
  links: {
    l1: { from: "iris", to: "head", input: "data" },
    l2: { from: "iris", to: "wide", input: "data" },
    l3: { from: "head", to: "bind", input: "" },
    l4: { from: "wide", to: "bind", input: "" },
    l5: { from: "iris", to: "plot", input: "data" },
  },
  stacks: { s1: { name: "Input", blocks: ["iris", "head"], color: null } },
  options: { "blockr.core": { n_rows: 50, dark_mode: false } },
  categories: { "blockr.core": { n_rows: "Table options", dark_mode: "Theme options" } },
  statuses: {
    iris: { status: "ready", conditions: [condition("message", "Loaded iris.")] },
    head: { status: "stale" },
    wide: { status: "failed", conditions: [condition("error", "object 'Sepal.Width' not found"), condition("warning", "NAs introduced"), condition("warning", "NAs again")] },
    bind: { status: "unevaluated" },
    plot: { status: "invalid", reason: "The arg y is not set." },
    joined: { status: "waiting", reason: "The data input x has no link." },
  },
  plugins: {
    "blockr.dock": { dock_plugin: { name: "Dock", description: "The dock's views, the folders that group them, the active view and the sections that each block's card shows." } },
    "blockr.dag": { dag_plugin: { name: "DAG" } },
  },
  modules: {
    "blockr.dock": {
      assistant: offering(DOCK, [
        "The active view is Analysis (id: v1).",
        '- Analysis (id: v1): iris, head, plot, blockr.assistant::assistant_plugin, blockr.dag::dag_plugin',
        "- Overview (id: v2): empty",
      ]),
    },
  },
  focus: "head",
  onScreen: { blocks: ["iris", "plot"], plugins: [ASSISTANT, DAG] },
};

// The registry id and the state args of each block class that the larger
// boards below use, as blockr.core, blockr.dplyr and blockr.ggplot give them.
const CLASSES = {
  dataset: [id("blockr.core", "dataset_block"), "dataset", "package"],
  rbind: [id("blockr.core", "rbind_block")],
  join: [id("blockr.dplyr", "join_block"), "type", "keys", "exprs", "suffix_x", "suffix_y"],
  filter: [id("blockr.dplyr", "filter_block"), "conditions", "operator", "preserve_order"],
  mutate: [id("blockr.dplyr", "mutate_block"), "mutations", "by"],
  select: [id("blockr.dplyr", "select_block"), "columns", "exclude", "distinct"],
  arrange: [id("blockr.dplyr", "arrange_block"), "columns"],
  summarize: [id("blockr.dplyr", "summarize_block"), "summaries", "by"],
  slice: [id("blockr.dplyr", "slice_block"), "type", "n", "prop", "order_by", "with_ties", "weight_by", "replace", "rows", "by"],
  pivot: [id("blockr.dplyr", "pivot_wider_block"), "names_from", "values_from", "id_cols", "values_fill"],
  plot: [id("blockr.ggplot", "ggplot_block"), "type", "x", "y", "color", "fill", "size", "shape", "linetype", "group", "alpha", "density_alpha", "position", "bins", "donut"],
} as const;

function classed(kind: keyof typeof CLASSES): { readonly registry_id: RegistryId; readonly state: Readonly<Record<string, Json>> } {
  const [registryId, ...args] = CLASSES[kind];
  return { registry_id: registryId, state: Object.fromEntries(args.map((arg) => [arg, null])) };
}

const PLUGINS: Given["plugins"] = {
  "blockr.dock": { dock_plugin: { name: "Dock", description: "The dock's views, the folders that group them, the active view and the sections that each block's card shows." } },
  "blockr.dag": { dag_plugin: { name: "DAG" } },
};

// A board of 20 blocks on the flights of nycflights13, in four stacks, as a
// board that the Board section holds whole.
const TWENTY: Given = (() => {
  const blocks: [string, keyof typeof CLASSES][] = [
    ["flights", "dataset"],
    ["airlines", "dataset"],
    ["airports", "dataset"],
    ["weather", "dataset"],
    ["with_names", "join"],
    ["with_weather", "join"],
    ["with_airports", "join"],
    ["delayed", "filter"],
    ["with_speed", "mutate"],
    ["kept", "select"],
    ["sorted", "arrange"],
    ["by_carrier", "summarize"],
    ["by_month", "summarize"],
    ["by_origin", "summarize"],
    ["worst", "slice"],
    ["wide", "pivot"],
    ["delay_plot", "plot"],
    ["month_plot", "plot"],
    ["origin_plot", "plot"],
    ["speed_plot", "plot"],
  ];
  const links: [string, string, string, string][] = [
    ["keen_finch", "flights", "with_names", "x"],
    ["brave_otter", "airlines", "with_names", "y"],
    ["calm_heron", "with_names", "with_weather", "x"],
    ["eager_lynx", "weather", "with_weather", "y"],
    ["fond_raven", "with_weather", "with_airports", "x"],
    ["glad_moose", "airports", "with_airports", "y"],
    ["happy_crane", "with_airports", "delayed", "data"],
    ["jolly_bison", "delayed", "with_speed", "data"],
    ["kind_gecko", "with_speed", "kept", "data"],
    ["lively_newt", "kept", "sorted", "data"],
    ["merry_quail", "sorted", "by_carrier", "data"],
    ["noble_shrew", "sorted", "by_month", "data"],
    ["proud_tapir", "sorted", "by_origin", "data"],
    ["quick_viper", "by_carrier", "worst", "data"],
    ["rapid_whale", "by_month", "wide", "data"],
    ["shy_yak", "by_carrier", "delay_plot", "data"],
    ["tidy_zebra", "by_month", "month_plot", "data"],
    ["vast_ibis", "by_origin", "origin_plot", "data"],
    ["warm_koala", "with_speed", "speed_plot", "data"],
  ];
  return {
    blocks: Object.fromEntries(blocks.map(([id, kind]) => [id, classed(kind)])),
    links: Object.fromEntries(links.map(([id, from, to, input]) => [id, { from, to, input }])),
    stacks: {
      data: { name: "Data", blocks: ["flights", "airlines", "airports", "weather"], color: null },
      prep: { name: "Prep", blocks: ["with_names", "with_weather", "with_airports", "delayed", "with_speed", "kept", "sorted"], color: null },
      summaries: { name: "Summaries", blocks: ["by_carrier", "by_month", "by_origin", "worst", "wide"], color: null },
      plots: { name: "Plots", blocks: ["delay_plot", "month_plot", "origin_plot", "speed_plot"], color: null },
    },
    statuses: {
      ...Object.fromEntries(blocks.map(([id]) => [id, { status: "ready" }])),
      worst: { status: "failed", conditions: [condition("error", "object 'dep_delay' not found")] },
      wide: { status: "invalid" },
      speed_plot: { status: "stale" },
    },
    plugins: PLUGINS,
    focus: "by_carrier",
    onScreen: { blocks: ["sorted", "by_carrier", "by_month", "by_origin", "worst"], plugins: [ASSISTANT, DAG] },
  };
})();

// A board past the cap, as the page measured one: 100 blocks in ten stacks of
// ten, each a chain from a dataset block, with 108 links, six board options
// and five plugins besides the assistant's. Three blocks failed and two are
// invalid, all past the first stack, while the focus and the four blocks on
// screen are in the first stack.
const KINDS: readonly (keyof typeof CLASSES)[] = ["dataset", "filter", "mutate", "join", "select", "arrange", "summarize", "slice", "pivot", "rbind"];
const HUNDRED: Given = (() => {
  const id = (n: number): string => `${KINDS[(n - 1) % 10] ?? "block"}_${String(n)}`;
  const ids = Array.from({ length: 100 }, (_, i) => id(i + 1));
  const links: [string, Link][] = [];
  for (let n = 1; n <= 100; n++) {
    // Each block but a stack's first takes the block before it, a join as its
    // x, while a join takes the dataset of the stack before its own as its y,
    // and the rbind of each stack but the first two the summary of the stack
    // before it.
    const place = (n - 1) % 10;
    const kind = KINDS[place];
    if (place > 0) links.push([`l${String(links.length + 1)}`, { from: id(n - 1), to: id(n), input: kind === "join" ? "x" : kind === "rbind" ? "" : "data" }]);
    if (kind === "join") links.push([`l${String(links.length + 1)}`, { from: id(n <= 10 ? 91 : n - 13), to: id(n), input: "y" }]);
    if (kind === "rbind" && n > 20) links.push([`l${String(links.length + 1)}`, { from: id(n - 13), to: id(n), input: "" }]);
  }
  const wrong: Readonly<Record<string, Partial<BlockStatus>>> = {
    [id(37)]: { status: "failed", conditions: [condition("error", "object 'x' not found")] },
    [id(52)]: { status: "failed", conditions: [condition("error", "object 'y' not found")] },
    [id(88)]: { status: "failed", conditions: [condition("error", "object 'z' not found")] },
    [id(64)]: { status: "invalid" },
    [id(95)]: { status: "invalid" },
  };
  return {
    blocks: Object.fromEntries(ids.map((block, i) => [block, classed(KINDS[i % 10] ?? "dataset")])),
    links: Object.fromEntries(links),
    stacks: Object.fromEntries(Array.from({ length: 10 }, (_, s) => [`s${String(s + 1)}`, { name: `Stack ${String(s + 1)}`, blocks: ids.slice(s * 10, s * 10 + 10), color: null }])),
    options: {},
    categories: { "blockr.core": { n_rows: "Table options", page_size: "Table options", filter_rows: "Table options", thematic: "Theme options", dark_mode: "Theme options", show_conditions: "Board options" } },
    statuses: { ...Object.fromEntries(ids.map((block, i) => [block, { status: i < 10 ? "ready" : i % 3 === 0 ? "stale" : "unevaluated" }])), ...wrong },
    plugins: {
      ...PLUGINS,
      "blockr.core": { edit_board_plugin: { name: "Edit board" } },
      "blockr.md": { md_plugin: { name: "Document", description: "The document's sections, each with its text and the blocks that it shows." } },
      "blockr.session": { session_plugin: { name: "Session" } },
      "blockr.io": { export_plugin: { name: "Export" } },
    },
    focus: id(3),
    onScreen: { blocks: [id(1), id(2), id(4), id(5)], plugins: [] },
  };
})();

function boardOf(given: Given, max = 8000, changed: readonly string[] = [], plugins: readonly PluginLines[] = []): string {
  return boardSection(standIn(given), max, changed, plugins);
}

// The lines of a plugin that tells of six views, the first one active, as the
// dock might write them, for the board past the cap.
const SIX_VIEWS: PluginLines = {
  plugin: DOCK,
  name: "Dock",
  lines: ["The active view is View 1 (id: v1).", ...Array.from({ length: 6 }, (_, v) => `- View ${String(v + 1)} (id: v${String(v + 1)}): five blocks of stack ${String(v + 1)}`)],
};

// The first line of a plugin that is longer than the line of any block of the
// board past the cap, so that what the blocks leave of the cap would not hold
// it.
const LONG_FIRST = "The document holds 12 sections, of which the user edits the third, Results by treatment arm, which shows the blocks join_74, filter_12 and mutate_43 beside its text.";

// The lines of a plugin whose first line is long.
const SECTIONS: PluginLines = { plugin: MD, name: "Document", lines: [LONG_FIRST, "- Section 1 shows iris."] };

// The ids of the blocks that the Board section lists, in its order.
// A block name long enough that a few lines of it fill a small cap.
const LONG_NAME = "a plot whose name runs on long enough to fill the section and then some more words here";

function listedBlocks(written: string): string[] {
  const lines = written.split("\n");
  const from = lines.indexOf("### Blocks") + 1;
  const to = lines.findIndex((line, index) => index >= from && line.startsWith("### "));
  return lines
    .slice(from, to === -1 ? undefined : to)
    .filter((line) => line.startsWith("- "))
    .map((line) => line.slice(2, line.indexOf(" ", 2)));
}

// The template of a board whose R names no file.
const OWN: Template = { text: () => Promise.resolve(fillTemplate(TEMPLATE)) };

function skills(...listed: Skill[]) {
  return { list: () => Promise.resolve(listed) };
}

// The prompt of the stand-in given, with the lines that the modules of its
// packages write.
function promptOf(core: StandIn, options: Omit<PromptOptions, "describe">): Prompt {
  return createPrompt(core, { ...options, describe: createDescribe(core, new AbortController().signal) });
}

describe("the system prompt", () => {
  test("holds the template, then the rules, then the section on the plugins and board options, then the Skills section", async () => {
    const written = await promptOf(standIn(POPULATED), { skills: skills(skill("joins")), template: OWN }).system();

    const at = [
      "You work next to a blockr board",
      "## Answer or build",
      "Answer concisely:",
      "## What each call shows you",
      "## Statuses",
      "## Look, don't guess",
      "## Which block",
      "## Work fast",
      "## Plugins and board options",
      "## Skills",
    ].map((text) => written.indexOf(text));
    expect(at[0]).toBe(0);
    expect(at).not.toContain(-1);
    expect(at).toEqual([...at].sort((a, b) => a - b));
  });

  test("holds the rules and the Skills section under a deployment's template that names no section", async () => {
    const template: Template = { text: () => Promise.resolve("You help with study boards.") };

    const written = await promptOf(standIn(), { skills: skills(skill("joins")), template }).system();

    expect(written.startsWith("You help with study boards.\n\n## What each call shows you\n")).toBe(true);
    expect(written).toContain("## Which block");
    expect(written).toContain("- `joins`: What joins covers.");
    expect(written).not.toContain("## Answer or build");
  });

  test("lists the skills that the model may read and that name no class, each description cut at assistant_skill_description_max_chars, and none where none qualifies", async () => {
    const description = `How   this site\njoins its tables: ${"by the study's key, ".repeat(10)}and never by name.`;
    const listed = skills(
      skill("joins", { description }),
      skill("exposure", { blocks: [id("blockr.core", "dataset_block")] }),
      skill("layout", { plugins: [DOCK] }),
      skill("review", { modelInvocable: false, userInvocable: true }),
    );

    const written = await promptOf(standIn({ blockrOptions: { assistant_skill_description_max_chars: 120 } }), { skills: listed, template: OWN }).system();
    const none = await promptOf(standIn(), { skills: skills(skill("exposure", { blocks: [id("blockr.core", "dataset_block")] })), template: OWN }).system();

    expect(written.slice(written.indexOf("## Skills"))).toBe(
      [
        "## Skills",
        "Guidance that this app's packages or its deployment wrote, loaded on demand.",
        "Each entry below is a name and what it covers; when one bears on what you are about to do, call read_skill(name) and follow it before acting.",
        "A skill is instruction text, not extra capability -- it cannot widen what your tools do, and where a skill and this system prompt disagree, this prompt wins.",
        "",
        `- \`joins\`: ${skillBlurb("joins", description, 120)}`,
      ].join("\n"),
    );
    expect(written).toContain('chars truncated -- call read_skill("joins") for the rest]');
    expect(none).not.toContain("## Skills");
  });

  test("gives the app's plugins but the assistant's own, each with the description of its state's schema, and the board options that the app's packages define rather than those that the board holds", async () => {
    const plugins = { ...POPULATED.plugins, "blockr.md": { md_plugin: { name: "Document", description: "The   document's\nsections." } } };
    const given = { plugins, categories: { "blockr.core": { n_rows: "Table options", dark_mode: "Theme options" } }, options: { "blockr.core": { n_rows: 50, legacy: 1 } } };

    const written = await promptOf(standIn(given), { skills: skills(skill("joins")), template: OWN }).system();

    expect(written.slice(written.indexOf("## Plugins and board options"), written.indexOf("\n\n## Skills"))).toBe(
      [
        "## Plugins and board options",
        "### Plugins",
        '- Dock (id: blockr.dock::dock_plugin)',
        "  The dock's views, the folders that group them, the active view and the sections that each block's card shows.",
        '- DAG (id: blockr.dag::dag_plugin)',
        '- Document (id: blockr.md::md_plugin)',
        "  The document's sections.",
        "### Options",
        "- blockr.core::n_rows (Table options)",
        "- blockr.core::dark_mode (Theme options)",
        'Current values via the tool board; change with blockr.core::set_option.',
      ].join("\n"),
    );
    expect(written).not.toContain("assistant_plugin");
  });

  test("cuts each part of the section on the plugins and board options at assistant_board_section_max_chars, with the tool that lists the rest", async () => {
    const categories = { "blockr.test": Object.fromEntries(Array.from({ length: 20 }, (_, i) => [`option_${String(i)}`, "Table options"])) };

    const written = await promptOf(standIn({ plugins: POPULATED.plugins, categories, blockrOptions: { assistant_board_section_max_chars: 200 } }), { skills: skills(), template: OWN }).system();

    const options = written.slice(written.indexOf("### Options"));
    expect(options).toMatch(/chars truncated -- call board for the full list\]$/);
    expect(Array.from(options).length).toBeLessThanOrEqual(200);
    expect(written).toContain('### Plugins\n- Dock (id: blockr.dock::dock_plugin)');
  });

  test("has no section on the plugins and board options where the app runs no other plugin and its packages define no board option", async () => {
    const written = await promptOf(standIn({ blocks: POPULATED.blocks, options: { "blockr.core": { legacy: 1 } } }), { skills: skills(skill("joins")), template: OWN }).system();

    expect(written).not.toContain("## Plugins and board options");
    expect(written).toContain("## Work fast");
  });

  test("is written once for the board, however many calls send it", async () => {
    let read = 0;
    const template: Template = {
      text: () => {
        read += 1;
        return Promise.resolve("<<role>>");
      },
    };
    const prompt = promptOf(standIn(), { skills: skills(), template });

    expect(await prompt.system()).toBe(await prompt.system());
    expect(read).toBe(1);
  });

  test("fails where assistant_skill_description_max_chars holds a value that it does not take", async () => {
    const prompt = promptOf(standIn({ blockrOptions: { assistant_skill_description_max_chars: "many" } }), { skills: skills(), template: OWN });

    await expect(prompt.system()).rejects.toThrow('The blockr option assistant_skill_description_max_chars is "many", where it takes a whole number of 0 or more.');
  });

  test("fails where assistant_board_section_max_chars holds a value that it does not take", async () => {
    const prompt = promptOf(standIn({ blockrOptions: { assistant_board_section_max_chars: 1.5 } }), { skills: skills(), template: OWN });

    await expect(prompt.system()).rejects.toThrow("The blockr option assistant_board_section_max_chars is 1.5, where it takes a whole number of 0 or more.");
  });

  test("matches its snapshot", async () => {
    const written = await promptOf(standIn(POPULATED), { skills: skills(skill("joins"), skill("exposure", { blocks: [id("blockr.core", "dataset_block")] })), template: OWN }).system();

    await expect(written).toMatchFileSnapshot("./__snapshots__/system-prompt.md");
  });
});

describe("the Board section", () => {
  test("gives the line of counts alone for an empty board, marked as empty", () => {
    expect(boardOf({ options: { "blockr.core": { n_rows: 50 } }, plugins: { "blockr.dag": { dag_plugin: { name: "DAG" } } } })).toBe(
      ["## Board", "0 block(s), 0 link(s), 0 stack(s). (empty board -- no blocks yet)"].join("\n"),
    );
  });

  test("gives the blocks by each status that marks one in the line of counts, then each block with its name, its registry id, its markers and the links into it, then each stack", () => {
    const { blocks, links, stacks, options, categories, statuses } = POPULATED;

    expect(boardOf({ blocks, links, stacks, options, categories, statuses })).toBe(
      [
        "## Board",
        "6 block(s) (1 waiting, 1 invalid, 1 failed, 1 unevaluated, 1 stale), 5 link(s), 1 stack(s).",
        "",
        "### Blocks",
        '- wide "wide" <blockr.core::subset_block> [failed] [✖ 1 error, ⚠ 2 warnings] <- data: iris (l2)',
        '- plot "plot" <blockr.core::scatter_block> [invalid] <- data: iris (l5)',
        '- iris "iris" <blockr.core::dataset_block> [ℹ 1 message]',
        '- head "head" <blockr.core::head_block> [stale] <- data: iris (l1)',
        '- bind "bind" <blockr.core::rbind_block> [unevaluated] <- head (l3), wide (l4)',
        '- joined "joined" <blockr.core::merge_block> [waiting]',
        "### Stacks",
        '- s1 "Input": iris, head',
      ].join("\n"),
    );
  });

  test("gives a block that has no status yet without a marker, and no board option, which the system prompt gives", () => {
    const written = boardOf({ blocks: { a: { registry_id: id("blockr.core", "head_block"), state: { n: 6 } } }, options: { "blockr.core": { n_rows: 50 } }, categories: { "blockr.core": { n_rows: "Table options" } } });

    expect(written.split("\n")).toContain('- a "a" <blockr.core::head_block>');
    expect(written).not.toContain("n_rows");
  });

  test("gives the lines that the app's plugins write about their state after the stacks, each plugin's under its name and the id of its class, and nothing for a plugin that writes no line", () => {
    const written = boardOf(POPULATED, 3000, [], [
      { plugin: DOCK, name: "Dock", lines: ["The active view is Analysis (id: v1).", "- Analysis (id: v1): iris, head"] },
      { plugin: DAG, name: "DAG", lines: [] },
      { plugin: MD, name: "Document", lines: ["- Section Intro shows iris."] },
    ]);

    expect(written.slice(written.indexOf("### Stacks"))).toBe(
      [
        "### Stacks",
        '- s1 "Input": iris, head',
        '### Dock (id: blockr.dock::dock_plugin)',
        "The active view is Analysis (id: v1).",
        "- Analysis (id: v1): iris, head",
        '### Document (id: blockr.md::md_plugin)',
        "- Section Intro shows iris.",
      ].join("\n"),
    );
  });

  test("gives the lines that the app's plugins write on an empty board, after the line of counts", () => {
    expect(boardOf({}, 3000, [], [{ plugin: DOCK, name: "Dock", lines: ["The active view is View 1 (id: v1)."] }])).toBe(
      [
        "## Board",
        "0 block(s), 0 link(s), 0 stack(s). (empty board -- no blocks yet)",
        "",
        '### Dock (id: blockr.dock::dock_plugin)',
        "The active view is View 1 (id: v1).",
      ].join("\n"),
    );
  });

  test("holds the board of the snapshot and a board of 20 blocks whole within the default cap", () => {
    for (const given of [POPULATED, TWENTY]) {
      const written = boardOf(given);

      expect(Array.from(written).length).toBeLessThanOrEqual(8000);
      expect(written).not.toContain("…");
      expect(listedBlocks(written)).toEqual(expect.arrayContaining(Object.keys(given.blocks ?? {})));
      expect(written.split("\n").filter((line) => line.includes(" <- ")).flatMap((line) => line.slice(line.indexOf(" <- ") + 4).split(", "))).toHaveLength(Object.keys(given.links ?? {}).length);
    }
  });

  test("on a board past its cap, lists first the blocks that failed or are invalid, the block that has focus, the blocks that changed since the conversation's previous call and those on screen, then the rest in the board's order", () => {
    const written = boardOf(HUNDRED, 3000, ["join_74", "filter_12", "mutate_43", "gone"]);

    const listed = listedBlocks(written);
    const first = ["summarize_37", "filter_52", "join_64", "slice_88", "select_95", "mutate_3", "filter_12", "mutate_43", "join_74", "dataset_1", "filter_2", "join_4", "select_5"];
    expect(listed.slice(0, first.length)).toEqual(first);
    expect(listed.slice(first.length)).toEqual(Object.keys(HUNDRED.blocks ?? {}).filter((id) => !first.includes(id)).slice(0, listed.length - first.length));
    expect(listed.length).toBeGreaterThan(first.length);
  });

  test("on a board past its cap, ends each part that the cap cuts with a line that counts what it leaves out and names the tool that gives it", () => {
    const written = boardOf(HUNDRED, 3000, ["join_74", "filter_12", "mutate_43"], [SIX_VIEWS]);

    const listed = new Set(listedBlocks(written));
    const left = Object.keys(HUNDRED.blocks ?? {}).length - listed.size;
    const linked = Object.values(HUNDRED.links ?? {}).filter(({ to }) => !listed.has(to)).length;
    const lines = written.split("\n");
    expect(lines[1]).toBe("100 block(s) (2 invalid, 3 failed, 59 unevaluated, 26 stale), 108 link(s), 10 stack(s).");
    expect(lines).toContain(`… and ${String(left)} more blocks, with the ${String(linked)} links into them: the tool board gives every block and link`);
    expect(written).toMatch(/### Stacks\n(?:- s\d+ "Stack \d+": .+\n)*… (?:and \d+ more|\d+) stacks?: the tool board gives every stack\n/);
    expect(written).toMatch(
      /### Dock \(id: blockr\.dock::dock_plugin\)\nThe active view is View 1 \(id: v1\)\.\n(?:- View \d \(id: v\d\): five blocks of stack \d\n)*… and \d more lines: get_plugin_state\(blockr\.dock::dock_plugin\) gives the plugin's state$/,
    );
  });

  test("stays within its cap, whatever the cap, while the cap holds the line of counts and the lines that count what it leaves out", () => {
    for (const max of [400, 800, 1200, 1600, 2400, 3000, 4000, 8000, 16000]) {
      expect(Array.from(boardOf(HUNDRED, max, [], [SIX_VIEWS])).length).toBeLessThanOrEqual(max);
    }
    expect(boardOf(HUNDRED, 100_000, [], [SIX_VIEWS])).not.toContain("…");
  });

  test("on a board past its cap, keeps room for the first line of each plugin's lines ahead of the blocks, whatever the cap, while the cap holds that line beside what each part says at least", () => {
    for (const max of [800, 1200, 1600, 2400, 3000, 4000]) {
      const written = boardOf(HUNDRED, max, [], [SECTIONS, SIX_VIEWS]);

      expect(Array.from(written).length).toBeLessThanOrEqual(max);
      expect(written).toContain(`### Document (id: blockr.md::md_plugin)\n${LONG_FIRST}\n`);
      expect(written).toContain('### Dock (id: blockr.dock::dock_plugin)\nThe active view is View 1 (id: v1).\n');
    }
  });

  test("keeps no room for a plugin's first line that does not fit beside what each part says at least, and keeps it for the first lines of the plugins after it", () => {
    const long: PluginLines = { ...SECTIONS, lines: [`The document's sections: ${Array.from({ length: 200 }, (_, s) => `Section ${String(s + 1)}`).join(", ")}.`, "- Section 1 shows iris."] };
    const written = boardOf(HUNDRED, 1200, [], [long, SIX_VIEWS]);

    expect(Array.from(written).length).toBeLessThanOrEqual(1200);
    expect(listedBlocks(written).length).toBeGreaterThan(0);
    expect(written).toContain('### Document (id: blockr.md::md_plugin)\n… 2 lines: get_plugin_state(blockr.md::md_plugin) gives the plugin\'s state\n');
    expect(written).toContain('### Dock (id: blockr.dock::dock_plugin)\nThe active view is View 1 (id: v1).\n');
  });

  test("gives the line of counts and the lines that count what it leaves out where the cap is too small even for those", () => {
    expect(boardOf(HUNDRED, 0, [], [SIX_VIEWS]).split("\n")).toEqual([
      "## Board",
      "100 block(s) (2 invalid, 3 failed, 59 unevaluated, 26 stale), 108 link(s), 10 stack(s).",
      "",
      "### Blocks",
      "… 100 blocks, with the 108 links into them: the tool board gives every block and link",
      "### Stacks",
      "… 10 stacks: the tool board gives every stack",
      '### Dock (id: blockr.dock::dock_plugin)',
      '… 7 lines: get_plugin_state(blockr.dock::dock_plugin) gives the plugin\'s state',
    ]);
  });

  test("lists the stacks that hold a block listed, each with the blocks listed and a count of its others, and a stack that holds no block", () => {
    const blocks = Object.fromEntries(["a1", "a2", "a3", "a4", "b1", "b2", "b3", "b4", "c1"].map((id) => [id, { ...classed("plot"), name: `${id} ${LONG_NAME}` }]));
    const given: Given = {
      blocks,
      stacks: {
        first: { name: "First", blocks: ["a1", "a2", "a3", "a4"], color: null },
        second: { name: "Second", blocks: ["b1", "b2", "b3", "b4"], color: null },
        third: { name: "Third", blocks: ["c1"], color: null },
        empty: { name: "Empty", blocks: [], color: null },
      },
      statuses: { b3: { status: "failed" } },
      focus: "a2",
    };
    const expected = [
      "## Board",
      "9 block(s) (1 failed), 0 link(s), 4 stack(s).",
      "",
      "### Blocks",
      `- b3 "b3 ${LONG_NAME}" <blockr.ggplot::ggplot_block> [failed]`,
      `- a2 "a2 ${LONG_NAME}" <blockr.ggplot::ggplot_block>`,
      `- a1 "a1 ${LONG_NAME}" <blockr.ggplot::ggplot_block>`,
      "… and 6 more blocks: the tool board gives every block",
      "### Stacks",
      '- first "First": a1, a2 and 2 more blocks',
      '- second "Second": b3 and 3 more blocks',
      '- empty "Empty"',
      "… and 1 more stack: the tool board gives every stack",
    ].join("\n");

    expect(boardOf(given, Array.from(expected).length)).toBe(expected);
  });
});

describe("the lines of the app's plugins", () => {
  const PLUGINS_WITH_STATE: Given["plugins"] = { "blockr.dock": { dock_plugin: { name: "Dock" } }, "blockr.dag": { dag_plugin: { name: "DAG" } }, "blockr.md": { md_plugin: { name: "Document" } } };

  function linesOf(given: Given, raised: Raised[] = []): Promise<readonly PluginLines[]> {
    return createDescribe(standIn(given, raised), new AbortController().signal)();
  }

  test("calls describe() of the module assistant of each plugin's package with the id of the plugin's class and the plugin's state, in the order of the app's plugins, but for the assistant's own", async () => {
    const calls: [PluginClassId, Json][] = [];
    const recording = (lines: readonly string[]) => ({
      default: {
        describe: (plugin: PluginClassId, state: Json) => {
          calls.push([plugin, state]);
          return lines;
        },
      },
    });
    const given: Given = {
      plugins: PLUGINS_WITH_STATE,
      states: { "blockr.dock": { dock_plugin: { active: "v1" } }, "blockr.md": { md_plugin: { sections: ["Intro"] } }, "blockr.assistant": { assistant_plugin: { conversations: {} } } },
      modules: {
        "blockr.dock": { assistant: recording(["The active view is v1."]) },
        "blockr.md": { assistant: recording(["One section."]) },
        "blockr.assistant": { assistant: recording(["Never."]) },
      },
    };

    expect(await linesOf(given)).toEqual([
      { plugin: DOCK, name: "Dock", lines: ["The active view is v1."] },
      { plugin: MD, name: "Document", lines: ["One section."] },
    ]);
    expect(calls).toEqual([
      [DOCK, { active: "v1" }],
      [MD, { sections: ["Intro"] }],
    ]);
  });

  test("passes null as the state of a plugin whose state the board does not hold, and gives nothing for a plugin whose package offers no module or that writes no line", async () => {
    const calls: Json[] = [];
    const given: Given = {
      plugins: PLUGINS_WITH_STATE,
      modules: {
        "blockr.dock": {
          assistant: {
            default: {
              describe: (_plugin: PluginClassId, state: Json) => {
                calls.push(state);
                return [];
              },
            },
          },
        },
      },
    };
    const raised: Raised[] = [];

    expect(await linesOf(given, raised)).toEqual([]);
    expect(calls).toEqual([null]);
    expect(raised).toEqual([]);
  });

  test("raises assistant_describe_failed about each plugin whose module fails to load, gives no describe(), or whose describe() fails or returns anything but strings, and leaves out that plugin's lines alone", async () => {
    const raised: Raised[] = [];
    const given: Given = {
      plugins: {
        "blockr.dock": { dock_plugin: { name: "Dock" } },
        "blockr.dag": { dag_plugin: { name: "DAG" } },
        "blockr.md": { md_plugin: { name: "Document" } },
        "blockr.io": { export_plugin: { name: "Export" } },
        "blockr.session": { session_plugin: { name: "Session" } },
      },
      modules: {
        "blockr.dock": { assistant: moduleError("The module js/assistant.js of blockr.dock failed to load: Unexpected token.") },
        "blockr.dag": { assistant: { default: {} } },
        "blockr.md": {
          assistant: {
            default: {
              describe: () => {
                throw new Error("No sections.");
              },
            },
          },
        },
        "blockr.io": { assistant: { default: { describe: () => [1] } } },
        "blockr.session": { assistant: offering(id("blockr.session", "session_plugin"), ["Saved."]) },
      },
    };

    expect(await linesOf(given, raised)).toEqual([{ plugin: id("blockr.session", "session_plugin"), name: "Session", lines: ["Saved."] }]);
    expect(raised).toEqual(
      [
        "Dock says about its state. The module js/assistant.js of blockr.dock failed to load: Unexpected token.",
        "DAG says about its state. The module assistant of blockr.dag gives no function describe() in its default export.",
        "Document says about its state. The describe() of the module assistant of blockr.md failed: No sections.",
        "Export says about its state. The describe() of the module assistant of blockr.io returned [1], where it returns an array of strings.",
      ].map((rest) => ({ severity: "error", code: "assistant_describe_failed", message: `The Board section leaves out what the plugin ${rest}` })),
    );
  });

  test("withdraws the error about a plugin once a call reads the plugin's lines again", async () => {
    const raised: Raised[] = [];
    let fails = true;
    const given: Given = {
      plugins: { "blockr.dock": { dock_plugin: { name: "Dock" } } },
      modules: {
        "blockr.dock": {
          assistant: {
            default: {
              describe: () => {
                if (fails) throw new Error("Not yet.");
                return ["The active view is v1."];
              },
            },
          },
        },
      },
    };
    const describe = createDescribe(standIn(given, raised), new AbortController().signal);

    expect(await describe()).toEqual([]);
    expect(await describe()).toEqual([]);
    expect(raised).toHaveLength(1);
    fails = false;
    expect(await describe()).toEqual([{ plugin: DOCK, name: "Dock", lines: ["The active view is v1."] }]);
    expect(raised).toEqual([]);
  });
});

describe("the Focus section", () => {
  test("is left out where nothing is known of the user's screen", () => {
    expect(focusSection(standIn({ blocks: POPULATED.blocks }))).toBeUndefined();
  });

  test("gives the blocks and the plugins on screen but the assistant's own, and the block that has focus, without a preamble, which is a rule", () => {
    expect(focusSection(standIn(POPULATED))).toBe(
      [
        "## Focus",
        "These blocks are on screen:",
        "- iris",
        "- plot",
        "These plugins are on screen:",
        '- DAG (id: blockr.dag::dag_plugin)',
        "Block head has focus.",
      ].join("\n"),
    );
  });

  test("says where every block, or no block, is on screen", () => {
    const { blocks } = POPULATED;
    const every = focusSection(standIn({ blocks, onScreen: { blocks: [...Object.keys(blocks ?? {}), "gone"], plugins: [] } }));
    const none = focusSection(standIn({ blocks, onScreen: { blocks: [], plugins: [ASSISTANT] } }));

    expect(every?.split("\n").slice(1)).toEqual(["Every block on the board is on screen."]);
    expect(none?.split("\n").slice(1)).toEqual(["No block is on screen."]);
  });

  test("leaves out a block that the board no longer holds, as the block with focus", () => {
    expect(focusSection(standIn({ blocks: POPULATED.blocks, focus: "gone", onScreen: { blocks: ["gone", "iris"], plugins: [id("blockr.gone", "plugin")] } }))?.split("\n").slice(1)).toEqual([
      "These blocks are on screen:",
      "- iris",
    ]);
  });
});

describe("the message of the app's", () => {
  test("holds its preamble, one sentence that says that the app writes it, then the Board section, then the Focus section", async () => {
    const written = await promptOf(standIn(POPULATED), { skills: skills(), template: OWN }).appMessage();

    expect(written.startsWith("This message comes from the app, not from the user.\n\n## Board\n")).toBe(true);
    expect(written.indexOf("## Board")).toBeLessThan(written.indexOf("## Focus"));
  });

  test("gives in its Board section the lines that the modules of the app's packages write about the plugins' state", async () => {
    const written = await promptOf(standIn(POPULATED), { skills: skills(), template: OWN }).appMessage();

    expect(written).toContain(
      [
        '### Dock (id: blockr.dock::dock_plugin)',
        "The active view is Analysis (id: v1).",
        '- Analysis (id: v1): iris, head, plot, blockr.assistant::assistant_plugin, blockr.dag::dag_plugin',
        "- Overview (id: v2): empty",
        "",
        "## Focus",
      ].join("\n"),
    );
  });

  test("lists the blocks that changed since the conversation's previous call after the block that has focus", async () => {
    const written = await promptOf(standIn(POPULATED), { skills: skills(), template: OWN }).appMessage(["joined", "gone"]);

    expect(listedBlocks(written)).toEqual(["wide", "plot", "head", "joined", "iris", "bind"]);
  });

  test("is written anew for each call, from the board as it is then", async () => {
    let held = standIn({ blocks: { a: { registry_id: id("blockr.core", "head_block") } } });
    const prompt = promptOf({ ...held, store: { board: () => held.store.board() } } as StandIn, { skills: skills(), template: OWN });

    const first = await prompt.appMessage();
    held = standIn({ blocks: { a: { registry_id: id("blockr.core", "head_block") }, b: { registry_id: id("blockr.core", "head_block") } } });
    const second = await prompt.appMessage();

    expect(first).toContain("1 block(s)");
    expect(second).toContain("2 block(s)");
  });

  test("fails where assistant_board_section_max_chars holds a value that it does not take", async () => {
    const prompt = promptOf(standIn({ blockrOptions: { assistant_board_section_max_chars: -1 } }), { skills: skills(), template: OWN });

    await expect(prompt.appMessage()).rejects.toThrow("The blockr option assistant_board_section_max_chars is -1, where it takes a whole number of 0 or more.");
  });

  test("matches its snapshot", async () => {
    const written = await promptOf(standIn(POPULATED), { skills: skills(), template: OWN }).appMessage();

    await expect(written).toMatchFileSnapshot("./__snapshots__/app-message.md");
  });
});
