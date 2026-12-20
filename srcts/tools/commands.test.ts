// The tool that reads one command of the registry, on blockr.core's CoreApi for
// tests, which registers core's commands and those of the app's plugin
// classes, the assistant's among them.

import { describe, expect, test } from "vitest";
import { callTool, parsed, skillsHolding, startAssistant } from "../testing/index.ts";
import type { StartOptions } from "../testing/index.ts";
import { readTools } from "./index.ts";

async function started(options: StartOptions = {}) {
  const stub = await startAssistant(options);
  return { ...stub, tools: readTools(stub.core, skillsHolding()) };
}

describe("describe_command", () => {
  test("gives the command's label, its description in full, the schema of its args, and whether it takes an undo step", async () => {
    const { core, tools } = await started({ blockrOptions: { assistant_description_max_chars: 10 } });
    const command = core.commands.registered().get(core.id("blockr.core", "change_block"));

    expect(parsed(await callTool(tools, "describe_command", { id: { package: "blockr.core", id: "change_block" } }))).toEqual({
      id: { package: "blockr.core", id: "change_block" },
      label: command?.label,
      description: command?.description,
      args: command?.args,
      undo: true,
    });
  });

  test("says of a command with `undo: false` and no args that it takes no undo step and no args", async () => {
    const { core, tools } = await started();
    core.commands.register("blockr.test", { id: "noop", label: "Do nothing", undo: false, run: () => [] });

    expect(parsed(await callTool(tools, "describe_command", { id: { package: "blockr.test", id: "noop" } }))).toEqual({
      id: { package: "blockr.test", id: "noop" },
      label: "Do nothing",
      args: null,
      undo: false,
    });
  });

  test("answers a command of the assistant's own, as one that the app lacks or whose id core refuses, with the section that lists the commands", async () => {
    const { tools } = await started();

    for (const id of [
      { package: "blockr.assistant", id: "add_message" },
      { package: "blockr.core", id: "fly" },
      { package: "", id: "fly" },
    ]) {
      await expect(callTool(tools, "describe_command", { id })).resolves.toEqual({
        text: `The app registers no command "${id.package}::${id.id}" that you may run. The Commands section lists those that it registers.`,
        isError: true,
        images: [],
      });
    }
  });
});
