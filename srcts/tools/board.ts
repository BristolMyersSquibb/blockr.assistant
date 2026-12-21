// The tool board, which lists the whole board in one call, where the Board
// section that each call carries is cut: every block with its class and
// status, every link, every stack, the app's plugins but the assistant's own,
// and the board options that the app's packages define, with the value that
// the board holds where it holds one. It takes the place of list_blocks,
// list_links, list_stacks, describe_stack, list_plugins and
// list_board_options, which each listed one of these.

import type { Json } from "@blockr/core";
import { object } from "../commands/index.ts";
import { assistantClassId } from "../state/index.ts";
import type { ToolContext } from "./context.ts";
import { json, tool } from "./tool.ts";
import type { Tool } from "./tool.ts";

export function boardTools({ core }: ToolContext): Tool[] {
  const assistant = assistantClassId(core);
  return [
    tool<Record<string, never>>({
      name: "board",
      description:
        "List the whole board: every block with its id, name, class and status, every link (from, to, input), every stack with its blocks, the app's plugins and the board options with their values. Call it only where the Board section says that it left something out.",
      parameters: object({}, []),
      run: () => {
        const board = core.store.board();
        const listed: Record<string, Json> = {
          blocks: Object.entries(board.blocks).map(([id, block]) => ({
            id,
            name: block.name,
            registry_id: block.registry_id,
            status: core.scheduler.status(id)?.status ?? null,
          })),
          links: Object.entries(board.links).map(([id, { from, to, input }]) => ({ id, from, to, input })),
          stacks: Object.entries(board.stacks).map(([id, { name, blocks }]) => ({ id, name, blocks: [...blocks] })),
          plugins: [...core.plugins.appPlugins()].filter(([id]) => id !== assistant).map(([id, { name }]) => ({ id, name })),
          options: [...core.options.registered().values()].map((option) => {
            const value = core.options.value(option.id);
            const entry: Record<string, Json> = { id: option.id, label: option.label };
            return value === undefined ? entry : { ...entry, value };
          }),
        };
        return Promise.resolve(json(listed));
      },
    }),
  ];
}
