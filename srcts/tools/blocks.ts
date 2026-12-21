// The tool that reads one block of the board: get_block, which gives what
// describe_block, get_block_state and get_block_conditions gave apart, so that
// the model reads a block in one call. The Board section lists every block,
// and the tool board lists them where the section is cut.
// It reads the board as it is now and evaluates nothing, so it says of a
// block that reads stale or unevaluated that it does.
// - It gives the state whole, bounded at assistant_state_max_chars, which its
//   strings spend in order, last, so that a cut takes the state first.
// - It gives the registry id of the block's class as JSON holds it, a record
//   of the class's package and its id within the package.

import type { Json } from "@blockr/core";
import { own } from "@blockr/core/util";
import { object } from "../commands/index.ts";
import { readToolCap } from "./caps.ts";
import { skillsNaming } from "./context.ts";
import type { ToolContext } from "./context.ts";
import { bounded } from "./cut.ts";
import { noBlock } from "./failures.ts";
import { conditionsBySeverity, statusNote } from "./statuses.ts";
import { json, tool } from "./tool.ts";
import type { Tool } from "./tool.ts";

const ID = { type: "string", description: "The block's id, as the Board section gives it." } as const;

export function blockTools(context: ToolContext): Tool[] {
  const { core } = context;

  // The block on the board, or a failure that it is not there.
  const found = (id: string) => {
    const block = own(core.store.board().blocks, id);
    if (block === undefined) throw new Error(noBlock(id));
    return block;
  };

  return [
    tool<{ readonly id: string }>({
      name: "get_block",
      description:
        "Read one block in full: its name, the registry id of its class, its status and why it is `invalid`, `waiting` or `failed`, the one-line summary of its result, its conditions by severity, its data inputs and the links into them, the skills that name its class, and its whole state. The tool evaluates nothing. get_block_result and inspect_results read the result itself.",
      parameters: object({ id: ID }, ["id"]),
      run: async ({ id }) => {
        const [skills, stateMax] = await Promise.all([skillsNaming(context, "blocks", found(id).registry_id), readToolCap(core, "assistant_state_max_chars")]);
        // The board as it is once the skills and the cap are read.
        const board = core.store.board();
        const block = found(id);
        const status = core.scheduler.status(id);
        const reason = status?.reason ?? null;
        const unsent = status?.unsent ?? null;
        const summary = status?.summary ?? null;
        const note = statusNote(status);
        const described: Record<string, Json> = {
          id,
          name: block.name,
          registry_id: block.registry_id,
          status: status?.status ?? null,
          ...(reason === null ? {} : { reason }),
          ...(unsent === null ? {} : { unsent }),
          ...(note === undefined ? {} : { note }),
          ...(summary === null ? {} : { summary }),
          conditions: conditionsBySeverity(status?.conditions ?? []),
          ...(skills.length === 0 ? {} : { skills }),
          inputs: [...(core.blockRegistry().get(block.registry_id)?.inputs ?? [])],
          links: Object.entries(board.links)
            .filter(([, link]) => link.to === id)
            .map(([link, { from, input }]) => ({ id: link, from, input })),
          state: bounded(block.state, stateMax),
        };
        return json(described);
      },
    }),
  ];
}
