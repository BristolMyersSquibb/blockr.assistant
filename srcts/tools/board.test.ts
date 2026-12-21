// The tool board, which lists the whole board, on blockr.core's CoreApi for
// tests, on a board of a test package's block classes: a data
// block a, which feeds the head block b, and the bind block c of a and b,
// with the stack s1 of a and b, and a test package's board option decimals,
// which the board holds, beside core's board options.

import type { Board } from "@blockr/core";
import { id } from "@blockr/core/stubs";
import { describe, expect, test } from "vitest";
import { blockClass, callTool, parsed, skillsHolding, startAssistant } from "../testing/index.ts";
import type { StartOptions } from "../testing/index.ts";
import { readTools } from "./index.ts";

const DATA = blockClass("data_block", { category: "input" });
const HEAD = blockClass("head_block", { inputs: ["data"] });
const BIND = blockClass("bind_block", { inputs: ["..."] });

const BOARD = {
  blocks: {
    a: { registry_id: id("blockr.test", "data_block"), state: {}, name: "Iris", locked: null },
    b: { registry_id: id("blockr.test", "head_block"), state: {}, name: "Head", locked: null },
    c: { registry_id: id("blockr.test", "bind_block"), state: {}, name: "Bind", locked: null },
  },
  links: {
    ab: { from: "a", to: "b", input: "data" },
    ac: { from: "a", to: "c", input: "" },
    bc: { from: "b", to: "c", input: "" },
  },
  stacks: { s1: { name: "Input", blocks: ["a", "b"], color: "#66c2a5" } },
} satisfies Partial<Board>;

const DECIMALS = {
  label: "Decimals",
  category: "Table",
  schema: { type: "integer", minimum: 0 },
  default: 3,
  ui: { render: () => () => undefined },
};

async function started(options: StartOptions = {}) {
  const stub = await startAssistant({
    blockClasses: [DATA, HEAD, BIND],
    board: { ...BOARD, options: { "blockr.test": { decimals: 2 } } },
    options: { decimals: DECIMALS },
    ...options,
  });
  return { ...stub, tools: readTools(stub.core, skillsHolding()) };
}

describe("board", () => {
  test("gives every block with its name, class and status, every link and every stack", async () => {
    const { core, tools } = await started();
    await core.scheduler.evaluate(["a"]);

    const listed = parsed(await callTool(tools, "board")) as Record<string, unknown>;

    expect(listed.blocks).toEqual([
      { id: "a", name: "Iris", registry_id: { package: "blockr.test", id: "data_block" }, status: "ready" },
      { id: "b", name: "Head", registry_id: { package: "blockr.test", id: "head_block" }, status: "unevaluated" },
      { id: "c", name: "Bind", registry_id: { package: "blockr.test", id: "bind_block" }, status: "unevaluated" },
    ]);
    expect(listed.links).toEqual([
      { id: "ab", from: "a", to: "b", input: "data" },
      { id: "ac", from: "a", to: "c", input: "" },
      { id: "bc", from: "b", to: "c", input: "" },
    ]);
    expect(listed.stacks).toEqual([{ id: "s1", name: "Input", blocks: ["a", "b"] }]);
  });

  test("gives the app's plugins but the assistant, and every board option with the value that the board holds", async () => {
    const { core, tools } = await started();
    const assistant = core.id("blockr.assistant", "assistant_plugin");

    const listed = parsed(await callTool(tools, "board")) as { plugins: { id: unknown }[]; options: { id: { package: string; id: string } }[] };

    expect(listed.plugins.map(({ id }) => id)).not.toContainEqual({ package: assistant.package, id: assistant.id });
    expect(listed.plugins).toHaveLength(core.plugins.appPlugins().size - 1);
    expect(listed.options.map(({ id }) => id)).toEqual([...core.options.registered().keys()].map((key) => ({ package: key.package, id: key.id })));
    expect(listed.options).toContainEqual({ id: { package: "blockr.test", id: "decimals" }, label: "Decimals", value: 2 });
  });
});
