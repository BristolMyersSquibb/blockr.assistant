// The tool view_block, which gives the model a picture of a block's output as
// the browser draws it, such as a chart with its title, legend and caption.
// R never sees that drawing: get_block_result describes the result, and
// inspect_results draws only what R plots.
// 1. Core evaluates the block, wherever it is.
// 2. The tool mounts the block's output, through CoreApi.mountOutput(), in a
//    host of the size asked for, off the visible part of the page at the end
//    of its body. Core cannot tell where such an element shows, so it draws
//    the output whether the block is on screen or not.
// 3. It asks the module `assistant` of each package that may draw the
//    output for a picture of the host: the package of the block's class,
//    then the package of each renderer of the class's outputs. A module that
//    draws pictures gives capture(el, context) in its default export, which
//    resolves with { png, width, height }, png a PNG as a data URL or as
//    base64, with { text } where it has a reason to draw none, as for a chart
//    that its settings leave empty, or with null where it draws nothing in
//    that element. The first picture or text wins.
// 4. It unmounts the output and removes the host.
// A package needs no dependency on blockr.assistant for the module, as for
// describe() (../prompt/describe.ts).

import type { CoreApi, ModuleId } from "@blockr/core";
import { errorMessage, isObject, own } from "@blockr/core/util";
import { object } from "../commands/index.ts";
import type { ToolContext } from "./context.ts";
import { noBlock } from "./failures.ts";
import { tool } from "./tool.ts";
import type { Tool } from "./tool.ts";

const MODULE = "assistant";

const SIZE = { width: 800, height: 500, min: 240, max: 1600 } as const;

interface View {
  readonly id: string;
  readonly width?: number;
  readonly height?: number;
}

type Picture =
  | { readonly png: string; readonly width?: number; readonly height?: number }
  // What the package says in place of a picture, as of a chart that its
  // settings leave empty.
  | { readonly text: string };

type Capture = (el: HTMLElement, context: { readonly block: string; readonly signal: AbortSignal }) => Promise<unknown>;

export function viewTools({ core }: ToolContext): Tool[] {
  return [
    tool<View>({
      name: "view_block",
      description:
        "See one block's output as the user's browser draws it: a picture of a chart with its title, subtitle, legend and caption, or of another output whose package draws pictures. Core evaluates the block first, wherever it is, and the tool draws the output off screen at the size that you give, so the block need not be on screen. Use it to check how a chart that you set up or changed looks: whether the title and caption say the right thing, the axes and labels read, colours and legend make sense, and nothing is cut or empty. Where the block's package draws no pictures, the tool says so, and get_block_result and inspect_results remain.",
      parameters: object(
        {
          id: { type: "string", description: "The block's id, as the Board section gives it." },
          width: {
            type: "integer",
            description: `The width in pixels of the box that the output is drawn in. Optional: ${SIZE.width} by default, within ${SIZE.min} to ${SIZE.max}.`,
          },
          height: {
            type: "integer",
            description: `The height in pixels of the box that the output is drawn in. Optional: ${SIZE.height} by default, within ${SIZE.min} to ${SIZE.max}.`,
          },
        },
        ["id"],
      ),
      run: async ({ id, width, height }, signal) => {
        const block = own(core.store.board().blocks, id);
        if (block === undefined) throw new Error(noBlock(id));
        const captures = await capturesFor(core, id);
        if (captures.length === 0) {
          throw new Error(
            `No package of block "${id}" draws pictures of its output for the assistant. Use get_block_result or inspect_results to read the result instead.`,
          );
        }
        const statuses = await core.scheduler.evaluate([id], undefined, { signal });
        const status = own(statuses, id)?.status;
        if (status !== undefined && status !== "ready") {
          throw new Error(`Block "${id}" is ${status}, so it has no output to draw. Call get_block for why.`);
        }
        const w = clamp(width ?? SIZE.width);
        const h = clamp(height ?? SIZE.height);
        const host = document.createElement("div");
        host.style.cssText = `position:fixed;left:-${w + 10000}px;top:0;width:${w}px;height:${h}px;overflow:hidden;pointer-events:none;`;
        host.setAttribute("aria-hidden", "true");
        document.body.appendChild(host);
        const unmount = core.mountOutput(host, id);
        try {
          const failures: string[] = [];
          for (const { id: module, capture } of captures) {
            let picture: Picture | null;
            try {
              picture = asPicture(await capture(host, { block: id, signal }));
            } catch (error) {
              if (signal.aborted) throw signal.reason;
              failures.push(`${module.package}: ${errorMessage(error)}`);
              continue;
            }
            if (picture === null) continue;
            if ("text" in picture) {
              return { text: `Block "${id}" draws no picture, as ${module.package} says: ${picture.text}`, isError: false, images: [] };
            }
            const fitted = await fitPicture(picture.png.replace(/^data:image\/png;base64,/, ""));
            const data = fitted.data;
            const size = ` at ${String(fitted.width)} by ${String(fitted.height)} pixels${fitted.scaled ? ", scaled down from a larger picture" : ""}`;
            return {
              text: `The output of block "${id}" as the browser draws it${size}, drawn by ${module.package}.`,
              isError: false,
              images: [{ data, mimeType: "image/png" }],
            };
          }
          throw new Error(
            failures.length > 0
              ? `The picture of block "${id}" failed: ${failures.join("; ")}`
              : `The output of block "${id}" is of a kind that no package draws pictures of. Use get_block_result or inspect_results to read it instead.`,
          );
        } finally {
          unmount();
          host.remove();
        }
      },
    }),
  ];
}

// The longest side of a picture that the tool sends. Providers refuse larger
// ones (Anthropic at 8000 pixels) and shrink anything past about 1600 for the
// model anyway, and a tall chart, such as a waterfall of every subject, can
// draw far past that.
const MAX_SIDE = 2000;

// The picture as base64 with its size, scaled down in a canvas where a side
// passes MAX_SIDE.
async function fitPicture(data: string): Promise<{ data: string; width: number; height: number; scaled: boolean }> {
  const image = new Image();
  image.src = `data:image/png;base64,${data}`;
  await image.decode();
  const { naturalWidth: width, naturalHeight: height } = image;
  const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
  if (scale === 1) return { data, width, height, scaled: false };
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d");
  if (context === null) throw new Error(`The picture is ${String(width)} by ${String(height)} pixels, too large to send, and the browser could not scale it down.`);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return { data: canvas.toDataURL("image/png").replace(/^data:image\/png;base64,/, ""), width: canvas.width, height: canvas.height, scaled: true };
}

function clamp(n: number): number {
  return Math.min(SIZE.max, Math.max(SIZE.min, Math.round(n)));
}

function asPicture(value: unknown): Picture | null {
  if (value === null || value === undefined) return null;
  if (isObject(value) && typeof value.text === "string" && value.png === undefined) return { text: value.text };
  if (!isObject(value) || typeof value.png !== "string" || value.png === "") {
    throw new Error("capture() resolved with something other than { png, width, height }, { text } or null.");
  }
  return {
    png: value.png,
    ...(typeof value.width === "number" ? { width: value.width } : {}),
    ...(typeof value.height === "number" ? { height: value.height } : {}),
  };
}

// The capture() of each package that may draw the block's output, in order:
// the package of the block's class, then those of the class's renderers.
async function capturesFor(core: CoreApi, id: string): Promise<{ id: ModuleId; capture: Capture }[]> {
  const block = own(core.store.board().blocks, id);
  if (block === undefined) return [];
  const entry = core.blockRegistry().get(block.registry_id);
  const packages = [block.registry_id.package, ...(entry?.renderers ?? []).map((renderer) => renderer.package)].filter(
    (pkg, index, all): pkg is string => typeof pkg === "string" && all.indexOf(pkg) === index,
  );
  const found = await Promise.all(
    packages.map(async (pkg) => {
      const module = core.id(pkg, MODULE);
      try {
        const exports = await core.module(module);
        const given = isObject(exports) ? exports.default : undefined;
        const capture = isObject(given) ? given.capture : undefined;
        return typeof capture === "function" ? { id: module, capture: (capture as Capture).bind(given) } : undefined;
      } catch {
        return undefined;
      }
    }),
  );
  return found.filter((x) => x !== undefined);
}
