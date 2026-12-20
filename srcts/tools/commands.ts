// The tool that reads one command of the registry: describe_command. The
// Commands section of the system prompt lists every command with its args,
// so the model needs no tool to list them (../prompt/catalogue.ts).
// - It leaves out the assistant's own commands, since only the assistant's
//   chat and loop change its conversations.
// - It gives each command's id as JSON holds it, a record of the package
//   that registered the command and the command's id within it, and
//   describe_command takes the id in that form.
// - The tool describe_command cuts nothing, as describe_block_type cuts
//   nothing.

import { object } from "../commands/index.ts";
import { idOf, idSchema } from "../ids/index.ts";
import type { IdRecord } from "../ids/index.ts";
import { assistantCommandIds } from "./context.ts";
import type { ToolContext } from "./context.ts";
import { noCommand } from "./failures.ts";
import { json, tool } from "./tool.ts";
import type { Tool } from "./tool.ts";

export function commandTools({ core }: ToolContext): Tool[] {
  const own = assistantCommandIds(core);
  return [
    tool<{ readonly id: IdRecord }>({
      name: "describe_command",
      description:
        "Describe one command in full: its label, its description, the JSON Schema of its args, with a description of each arg, and `undo`, which is false where the command takes no undo step.",
      parameters: object({ id: idSchema("The command's id, as the Commands section gives it.") }, ["id"]),
      run: ({ id: given }) => {
        const id = idOf(core, given);
        const command = id === undefined || own.has(id) ? undefined : core.commands.registered().get(id);
        if (id === undefined || command === undefined) throw new Error(noCommand(given));
        return Promise.resolve(
          json({
            id,
            label: command.label,
            ...(command.description === undefined ? {} : { description: command.description }),
            args: command.args ?? null,
            undo: command.undo !== false,
          }),
        );
      },
    }),
  ];
}
