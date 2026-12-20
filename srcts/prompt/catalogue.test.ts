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

    const lines = ((await blockTypesSection(core)) ?? "").split("\n");

    expect(lines[0]).toBe("## Block types");
    expect(lines).toContain("- blockr.test::head_block: head block (inputs: data). Keeps the first rows.");
    expect(lines).toContainEqual(expect.stringMatching(/^- blockr\.test::bind_block: bind block \(any number of inputs\)/));
    expect(lines).toContainEqual(expect.stringMatching(/^- blockr\.test::data_block: data block \(no inputs\)/));
    expect(lines.filter((line) => line.startsWith("- "))).toHaveLength(core.blockRegistry().size);
  });
});

describe("the tiers of the Block types section", () => {
  test("groups the classes into specific, data and general blocks by assistant_block_tiers, and hides those it names hidden", async () => {
    const { core } = await startAssistant({
      blockClasses: [HEAD, BIND, DATA],
      blockrOptions: { assistant_block_tiers: "specific=blockr.test::data_block;general=blockr.test::bind_block;hidden=blockr.core::*" },
    });

    const section = (await blockTypesSection(core)) ?? "";
    const at = (text: string) => section.indexOf(text);

    expect(section).toContain("Start from the most specific block that does the step.");
    expect(at("### Specific blocks")).toBeLessThan(at("- blockr.test::data_block"));
    expect(at("- blockr.test::data_block")).toBeLessThan(at("### Data blocks"));
    expect(at("### Data blocks")).toBeLessThan(at("- blockr.test::head_block"));
    expect(at("- blockr.test::head_block")).toBeLessThan(at("### General blocks"));
    expect(at("### General blocks")).toBeLessThan(at("- blockr.test::bind_block"));
    expect(section).not.toContain("blockr.core::");
  });

  test("lets a class leave its package's tier by its own name, and takes the tiers as an object too", async () => {
    const { core } = await startAssistant({
      blockClasses: [HEAD, BIND, DATA],
      blockrOptions: { assistant_block_tiers: { specific: ["blockr.test::*"], general: "blockr.test::bind_block", hidden: ["blockr.core::*"] } },
    });

    const section = (await blockTypesSection(core)) ?? "";

    expect(section.indexOf("- blockr.test::head_block")).toBeLessThan(section.indexOf("### General blocks"));
    expect(section.indexOf("### General blocks")).toBeLessThan(section.indexOf("- blockr.test::bind_block"));
    expect(section).not.toContain("### Data blocks");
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
