// The tool that reads one block class of the registry: describe_block_type.
// The Block types section of the system prompt lists every class, so the
// model needs no tool to list them (../prompt/catalogue.ts).
// The registry's entries give each block class's data inputs and the JSON
// Schema of its state without building a block. The schema gives each state
// arg's type, and its description where the class writes one.
// - The tool describe_block_type cuts nothing. It gives the guidance in full,
//   where a class writes its worked examples, and no worked examples of its
//   own.
// - It gives each class's registry id as JSON holds it, a record of the
//   package that defines the class and the class's id within it, and
//   describe_block_type takes the id in that form. The package is null for a
//   class that the app's script defines.

import type { Json } from "@blockr/core";
import { object } from "../commands/index.ts";
import { idOf, idSchema } from "../ids/index.ts";
import type { IdRecord } from "../ids/index.ts";
import { skillsNaming } from "./context.ts";
import type { ToolContext } from "./context.ts";
import { noBlockType } from "./failures.ts";
import { json, tool } from "./tool.ts";
import type { Tool } from "./tool.ts";

export function blockTypeTools(context: ToolContext): Tool[] {
  const { core } = context;

  return [
    tool<{ readonly id: IdRecord<string | null> }>({
      name: "describe_block_type",
      description:
        "Describe one block class in full: its name, its category, its description and guidance, its data inputs, the JSON Schema that a block's state has to fit and the skills that name the class. The schema gives the type and the description of each argument of a block's state. A skill named here is more specific than the guidance and wins where the two differ; load one with read_skill.",
      parameters: object({ id: idSchema("The registry id of the block class, as the Block types section gives it.", true) }, ["id"]),
      run: async ({ id: given }) => {
        const id = idOf(core, given);
        if (id === undefined || !core.blockRegistry().has(id)) throw new Error(noBlockType(given));
        const skills = await skillsNaming(context, "blocks", id);
        const entry = core.blockRegistry().get(id);
        if (entry === undefined) throw new Error(noBlockType(given));
        const described: Record<string, Json> = {
          id,
          name: entry.name,
          category: entry.category,
          description: entry.description,
          ...(entry.guidance === undefined ? {} : { guidance: entry.guidance }),
          inputs: [...entry.inputs],
          schema: entry.schema,
          ...(skills.length === 0 ? {} : { skills }),
        };
        return json(described);
      },
    }),
  ];
}
