// The Block types and Commands sections of the system prompt, on blockr.core's
// CoreApi for tests, whose registry holds core's block classes and those of a
// test package, and whose commands are core's and those of the app's plugin
// classes, the assistant's among them.

import { describe, expect, test } from "vitest";
import { blockClass, startAssistant } from "../testing/index.ts";
import { assistantCommandIds } from "../tools/index.ts";
import { blockTypesSection, commandsSection, firstSentence } from "./catalogue.ts";

const HEAD = blockClass("head_block", {
  name: "head block",
  description: "Keeps the first rows. Set n for how many.",
  inputs: ["data"],
});
const BIND = blockClass("bind_block", { name: "bind block", inputs: ["..."] });
const DATA = blockClass("data_block", { name: "data block", category: "input" });

describe("the Block types section", () => {
  test("gives each class on a line: its id, name, inputs and the first sentence of its description", async () => {
    const { core } = await startAssistant({ blockClasses: [HEAD, BIND, DATA] });

    const lines = (blockTypesSection(core) ?? "").split("\n");

    expect(lines[0]).toBe("## Block types");
    expect(lines).toContain("- blockr.test::head_block: head block (inputs: data). Keeps the first rows.");
    expect(lines).toContainEqual(expect.stringMatching(/^- blockr\.test::bind_block: bind block \(any number of inputs\)/));
    expect(lines).toContainEqual(expect.stringMatching(/^- blockr\.test::data_block: data block \(no inputs\)/));
    expect(lines.filter((line) => line.startsWith("- "))).toHaveLength(core.blockRegistry().size);
  });
});

describe("the Commands section", () => {
  test("gives each command with its args, `?` after an optional one, and leaves out the assistant's own", async () => {
    const { core } = await startAssistant();

    const lines = (commandsSection(core, assistantCommandIds(core)) ?? "").split("\n");

    expect(lines[0]).toBe("## Commands");
    expect(lines).toContainEqual(expect.stringMatching(/^- blockr\.core::change_block\(id: string, name\?: .*state\?: object, unset\?: string\[\]\): Changes a block's name/));
    expect(lines).toContainEqual(expect.stringMatching(/^- blockr\.core::add_block\(registry_id: \{package: string \| null, id: string\}/));
    expect(lines.some((line) => line.startsWith("- blockr.assistant::"))).toBe(false);
  });

  test("lists a command without a description by its label", async () => {
    const { core } = await startAssistant();
    core.commands.register("blockr.test", { id: "noop", label: "Do nothing", undo: false, run: () => [] });

    expect((commandsSection(core, assistantCommandIds(core)) ?? "").split("\n")).toContain("- blockr.test::noop(): Do nothing");
  });
});

describe("firstSentence", () => {
  test("keeps the first sentence on one line, cut at the length given", () => {
    expect(firstSentence("Keeps the\n first rows. Then more.")).toBe("Keeps the first rows.");
    expect(firstSentence("abcdefghij", 5)).toBe("abcd…");
    expect(firstSentence(undefined)).toBe("");
  });
});
