// The tools that read results, through requests that R answers:
// get_block_result, which sends describe_result for one block, and
// inspect_results, which sends the model's R code
// (https://github.com/BristolMyersSquibb/blockr/wiki/Rewrite-1.4.2#the-requests-in-r).
// - Core has the blocks that a request reads evaluated first, even off
//   screen, and sends the request only once each reads ready. Otherwise it
//   rejects with their statuses, which the tool gives the model.
// - The tool inspect_results refuses on a locked board before it sends
//   anything, so that core evaluates none of the blocks that the request
//   reads, and the model learns of the lock rather than of a block's status
//   (https://github.com/BristolMyersSquibb/blockr/wiki/Rewrite-1.4.2#on-a-locked-board).
//   R refuses the request there too.
// - R caps what it writes: what describe_result() writes at
//   assistant_summary_max_chars, what the code prints at
//   assistant_eval_max_chars, and the plots at assistant_plot_render_max,
//   each drawn within assistant_plot_render_range.
// - The result gives the warnings and messages of R's reply after what R
//   answered (./conditions.ts).

import { context } from "@opentelemetry/api";
import { own } from "@blockr/core/util";
import { object } from "../commands/index.ts";
import { answeredObject, answeredText, answeredTexts } from "../requests/index.ts";
import { readToolCap } from "./caps.ts";
import { toolRequest, withConditions } from "./conditions.ts";
import type { ToolContext } from "./context.ts";
import { noBlock, noBlocks } from "./failures.ts";
import { tool } from "./tool.ts";
import type { Tool } from "./tool.ts";

const LOCKED = "The board is locked, so the assistant runs no R code of its own.";

interface Inspection {
  readonly code: string;
  readonly blocks: readonly string[];
  readonly width?: number;
  readonly height?: number;
}

export function resultTools({ core }: ToolContext): Tool[] {
  return [
    tool<{ readonly id: string }>({
      name: "get_block_result",
      description:
        "Give what blockr writes about one block's result for you, such as a data frame's columns and rows, or a short description of another kind of result. Core evaluates the block first, wherever it is. Where the block or one upstream of it fails, the tool gives its status and why. Use inspect_results for what this does not give.",
      parameters: object({ id: { type: "string", description: "The block's id, as the Board section gives it." } }, ["id"]),
      run: async ({ id }, signal) => {
        if (own(core.store.board().blocks, id) === undefined) throw new Error(noBlock(id));
        // The span of the tool, active until the first await, holds core's
        // span of the request.
        const active = context.active();
        const max = await readToolCap(core, "assistant_result_max_chars");
        const { answer, notifications } = await context.with(active, () =>
          toolRequest(core, "describe_result", { max_chars: max }, { reads: [id], signal }),
        );
        const described = answeredObject(answer, "describe_result");
        return withConditions(core, answeredText(own(described, id) ?? null, "describe_result"), notifications);
      },
    }),

    tool<Inspection>({
      name: "inspect_results",
      description:
        "Run R code on the results of the blocks named in `blocks`, each bound by its id (`head(ae_pop)` reads block ae_pop). The blocks run first. Gives what the code prints and the value of the last expression; plots it draws come back as images. Output is cut at a budget, so print only what you need. Only base R is attached: call other packages' functions as `pkg::fn()`. It changes nothing on the board. On a locked board it runs no code.",
      parameters: object(
        {
          code: {
            type: "string",
            description: "The R code to evaluate. It may hold several expressions, and the value of the last is printed where it is visible.",
          },
          blocks: {
            type: "array",
            items: { type: "string" },
            description: "The ids of the blocks whose results the code reads, each bound by its id. Give an empty array for code that reads none.",
          },
          width: {
            type: "integer",
            description:
              "The width in pixels of the device that the code draws on, which sizes plots and leaves printed text alone. Optional: 768 by default, within 200 to 2000, unless the deployment sets others. Raise it for a dense plot that you need to read values off, and lower it where the shape is all you need.",
          },
          height: {
            type: "integer",
            description:
              "The height in pixels of the device that the code draws on, which sizes plots and leaves printed text alone. Optional: 768 by default, within 200 to 2000, unless the deployment sets others.",
          },
        },
        ["code", "blocks"],
      ),
      run: async ({ code, blocks, width, height }, signal) => {
        if (core.lock.board) throw new Error(LOCKED);
        const board = core.store.board();
        const absent = blocks.filter((block) => own(board.blocks, block) === undefined);
        if (absent.length > 0) throw new Error(noBlocks(absent));
        const given = { code, ...(width === undefined ? {} : { width }), ...(height === undefined ? {} : { height }) };
        const { answer, notifications } = await toolRequest(core, "inspect_results", given, { reads: [...blocks], signal });
        const inspection = answeredObject(answer, "inspect_results");
        return {
          text: await withConditions(core, answeredText(inspection.output ?? null, "inspect_results"), notifications),
          isError: false,
          images: answeredTexts(inspection.plots, "inspect_results").map((data) => ({ data, mimeType: "image/png" })),
        };
      },
    }),
  ];
}
