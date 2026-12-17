// The turns (./turns.ts) on core's CoreApi for tests, with the conversations
// of the board and the loop on pi's fake provider: a turn's messages and
// tokens in the state, the model that it talks to and its settings, the
// system prompt and the message of the app's of each call, the note of what
// others changed in the board, one turn at a time, the tab's Web Lock, the
// reply as it streams, a stop, the error of a failed call, the next board, a
// conversation that another plugin removes, and the visitor's own key, which
// the calls carry and of which a failed call tells what it can.
// The tests make the conversations and the turns themselves, on the
// assistant's class without its start, which would open the board's own.

import type { CommandId, CoreApi, Json, Origin } from "@blockr/core";
import { id, stubCore } from "@blockr/core/stubs";
import { expectedWarnings } from "@blockr/ui/stubs";
import type { Api, Model, SimpleStreamOptions } from "@earendil-works/pi-ai";
import { fauxAssistantMessage, fauxText, fauxToolCall } from "@earendil-works/pi-ai/providers/faux";
import type { FauxResponseStep } from "@earendil-works/pi-ai/providers/faux";
import { describe, expect, onTestFinished, test, vi } from "vitest";
import { createConversations } from "../conversations/index.ts";
import type { Conversations } from "../conversations/index.ts";
import type { Deployment } from "../deployment/index.ts";
import type { Call, Loop } from "../loop/index.ts";
import type { ModelSettingsFile } from "../model-settings/index.ts";
import type { Listed, Offered } from "../models/index.ts";
import { createNotes } from "../notes/index.ts";
import { heldError } from "../notifications/index.ts";
import type { Prompt } from "../prompt/index.ts";
// The module of the assistant's class, which core imports as the page does.
// eslint-disable-next-line no-restricted-imports
import * as assistant from "../modules/assistant_plugin/index.tsx";
import type { AssistantState, Conversation, Message, Part } from "../state/index.ts";
import { blockClass, FAUX_API, fauxLoop, HELLO_ASSISTANT, testCatalogs } from "../testing/index.ts";
import type { Tool } from "../tools/index.ts";
import { createVisitorKey } from "../visitor-key/index.ts";
import type { VisitorKey } from "../visitor-key/index.ts";
import { createTurns } from "./turns.ts";
import type { TurnsOptions } from "./turns.ts";
import type { Locks } from "./lock.ts";

const CREATED = "2026-11-16T08:00:00.000Z";

// A message that the user sends, which takes the id that the conversations
// mint as they add it.
function userMessage(text = "How many blocks?"): Omit<Message, "id"> {
  return { role: "user", parts: [{ type: "text", text }], created: CREATED };
}

// A message that the user sent, which the state holds under the id given.
function asked(id: string, text?: string): Message {
  return { id, ...userMessage(text) };
}

function conversation(model: string | null, ...messages: Message[]): Conversation {
  return { title: "Blocks", updated: CREATED, messages, usage: { input: 0, output: 0, last: 0 }, model };
}

// A block class of a test package, which a tool adds a block of.
const HEAD = blockClass("head_block", { inputs: ["data"] });

// R's reply to hello in an app that runs the assistant and offers the block
// class HEAD, on a board that holds no block and holds the assistant's state
// given.
function helloWith(state: AssistantState): typeof HELLO_ASSISTANT {
  return {
    ...HELLO_ASSISTANT,
    block_registry: [...HELLO_ASSISTANT.block_registry, HEAD],
    board: {
      ...HELLO_ASSISTANT.board,
      board: {
        ...HELLO_ASSISTANT.board.board,
        blocks: {},
        links: {},
        stacks: {},
        plugins: { ...HELLO_ASSISTANT.board.board.plugins, "blockr.assistant": { assistant_plugin: { state, version: 1 } } },
      },
    },
  };
}

// Web Locks that grant each lock at once, and record each lock that a turn
// asked for and each that it released.
function fakeLocks() {
  const asked: string[] = [];
  let released = 0;
  const locks: Locks = {
    request: ((name: string, callback: (lock: Lock | null) => Promise<unknown>) => {
      asked.push(name);
      return callback({ name, mode: "exclusive" }).then((value) => {
        released += 1;
        return value;
      });
    }) as Locks["request"],
  };
  return { locks, asked, released: () => released };
}

interface OpenOptions {
  readonly replies?: FauxResponseStep[];
  // What the deployment chose, which calls pi's fake provider with the key
  // test-key unless given.
  readonly deployment?: Promise<Deployment>;
  // The models offered, faux-1 alone unless given.
  readonly offered?: Offered;
  // The deployment's model settings, which give no model any unless given.
  readonly settings?: Pick<ModelSettingsFile, "checked">;
  readonly tools?: readonly Tool[];
  readonly load?: () => Promise<Loop>;
  readonly tokensPerSecond?: number;
  readonly blockrOptions?: Readonly<Record<string, Json>>;
  // The visitor's own key, which holds none unless given.
  readonly key?: VisitorKey;
  // What the base URL's list says of each key that the turns check, which
  // fails unless given.
  readonly check?: (key: string) => Promise<Listed>;
  // The system prompt and the message of the app's, which are fixed texts
  // unless given.
  readonly prompt?: Prompt;
  // The compaction, which puts no summary in place unless given.
  readonly compaction?: TurnsOptions["compaction"];
}

const SYSTEM_PROMPT = "You are an assistant embedded next to a blockr data analysis board.";
const APP_MESSAGE = "This message comes from the app, not from the user.";

// Anthropic's refusal of a call whose conversation outgrew the window, which
// pi's isContextOverflow() recognizes.
const OVERFLOW = "prompt is too long: 213462 tokens > 200000 maximum";

// A tool that lists no block.
const listBlocks: Tool = {
  name: "list_blocks",
  description: "List the blocks.",
  parameters: { type: "object", properties: {} },
  executionMode: "parallel",
  execute: () => Promise.resolve({ text: "[]", isError: false, images: [] }),
};

// Core on a board whose conversations c1 and c2 hold a message that the user
// sent, c1 with the conversation's pick of the model, faux-1, and c2 with
// none, and the turns of that board on pi's fake provider, with the replies
// given. Core stops as the test finishes.
async function opened(options: OpenOptions = {}) {
  const state: AssistantState = {
    conversations: { c1: conversation("faux-1", asked("u1")), c2: conversation(null, asked("u2")) },
  };
  const stubbed = await stubCore({
    hello: helloWith(state),
    offered: { "blockr.assistant": { assistant_plugin: { api: 1, default: { ...assistant.default, start: undefined } } } },
    ...(options.blockrOptions === undefined ? {} : { blockrOptions: options.blockrOptions }),
  });
  const controller = new AbortController();
  onTestFinished(() => {
    controller.abort();
    stubbed.stop();
  });
  const conversations = createConversations(stubbed.core, controller.signal);
  await conversations.opened;
  const { faux, loop } = fauxLoop(options.tokensPerSecond === undefined ? {} : { tokensPerSecond: options.tokensPerSecond });
  faux.setResponses(options.replies ?? [fauxAssistantMessage("The board holds no block.")]);
  const locks = fakeLocks();
  const deployment = options.deployment ?? Promise.resolve(deployed());
  deployment.catch(() => undefined);
  const notes = createNotes(stubbed.core, controller.signal, { running: () => turns.current()?.conversation });
  const turns = createTurns(stubbed.core, controller.signal, {
    conversations,
    tools: options.tools ?? [],
    deployment,
    models: {
      offered: () => Promise.resolve(options.offered ?? { models: ["faux-1"], named: true }),
      check: options.check ?? (() => Promise.resolve({ kind: "failed", message: "The list failed." })),
    },
    settings: options.settings ?? { checked: () => Promise.resolve(new Map()) },
    callFailed: heldError(stubbed.core, controller.signal, "assistant_call_failed"),
    key: options.key ?? createVisitorKey(),
    prompt: options.prompt ?? { system: () => Promise.resolve(SYSTEM_PROMPT), appMessage: () => Promise.resolve(APP_MESSAGE) },
    compaction: options.compaction ?? { beforeCall: () => Promise.resolve(), compact: () => Promise.resolve(false) },
    notes,
    catalogs: testCatalogs,
    load: options.load ?? (() => Promise.resolve(loop)),
    locks: locks.locks,
  });
  const close = (): void => {
    controller.abort();
  };
  return { ...stubbed, conversations, turns, faux, locks, close };
}

// A deployment whose calls go to pi's fake provider, with the credential
// given, the key test-key unless given.
function deployed(credential: Deployment["credential"] = { kind: "deployment", key: "test-key" }): Deployment {
  return { baseUrl: "https://faux.invalid/v1", api: FAUX_API, credential, models: undefined };
}

// A reply of pi's fake provider that records the model and the key of each
// call that it answers.
function recording(into: { model: string; key: string | undefined }[], text = "Hello."): FauxResponseStep {
  return (_context, options, _state, model) => {
    into.push({ model: model.id, key: options?.apiKey });
    return fauxAssistantMessage(text);
  };
}

// A reply of pi's fake provider that records the model of each call that it
// answers, with its settings.
function modelOfCall(into: Model<Api>[]): FauxResponseStep {
  return (_context, _options, _state, model) => {
    into.push(model);
    return fauxAssistantMessage("Hello.");
  };
}

function inState(core: CoreApi, id: string): Conversation | undefined {
  return (core.store.board().plugins["blockr.assistant"]?.assistant_plugin as AssistantState).conversations[id];
}

function raised(core: CoreApi, code = "assistant_call_failed"): string[] {
  return core.notifications
    .get()
    .filter((notification) => notification.source.kind === "module" && notification.source.code === code)
    .map((notification) => notification.message);
}

describe("a turn of the assistant", () => {
  test("enters its reply in the state through the command add_message, and its tokens through the command add_usage", async () => {
    const { core, turns } = await opened();

    await turns.run("c1");

    const held = inState(core, "c1");
    expect(held?.messages.map((m) => m.role)).toEqual(["user", "assistant"]);
    expect(held?.messages[1]?.parts).toEqual([{ type: "text", text: "The board holds no block." }]);
    expect(held?.usage.output).toBeGreaterThan(0);
    expect(held?.usage.last).toBeGreaterThanOrEqual((held?.usage.input ?? 0) + (held?.usage.output ?? 0));
    expect(turns.current()).toBeUndefined();
  });

  test("runs on the default model where the conversation picked none", async () => {
    const seen: { model: string; key: string | undefined }[] = [];
    const { core, turns } = await opened({ offered: { models: ["faux-default", "faux-1"], named: true }, replies: [recording(seen)] });

    await turns.run("c2");

    expect(seen.map(({ model }) => model)).toEqual(["faux-default"]);
    expect(inState(core, "c2")?.messages).toHaveLength(2);
  });

  test("runs on the conversation's pick where the deployment offers it", async () => {
    const seen: { model: string; key: string | undefined }[] = [];
    const { turns } = await opened({ offered: { models: ["faux-default", "faux-1"], named: true }, replies: [recording(seen)] });

    await turns.run("c1");

    expect(seen.map(({ model }) => model)).toEqual(["faux-1"]);
  });

  test("runs on the default where the deployment does not offer the conversation's pick, which stays in the state", async () => {
    const seen: { model: string; key: string | undefined }[] = [];
    const { core, turns } = await opened({ offered: { models: ["faux-default"], named: true }, replies: [recording(seen)] });

    await turns.run("c1");

    expect(seen.map(({ model }) => model)).toEqual(["faux-default"]);
    expect(inState(core, "c1")?.model).toBe("faux-1");
  });

  test("hands the loop the settings that the deployment's model settings give its model, and those that the base URL's list gives it", async () => {
    const models: Model<Api>[] = [];
    const { turns } = await opened({
      offered: { models: ["faux-1", "faux-2"], named: true, settings: new Map([["faux-1", { contextWindow: 400_000, images: false }]]) },
      settings: {
        checked: () =>
          Promise.resolve(
            new Map([
              ["faux-1", { reasoning: true, maxTokens: 32_000 }],
              ["faux-2", { maxTokens: 8_000 }],
            ]),
          ),
      },
      replies: [modelOfCall(models)],
    });

    await turns.run("c1");

    expect(models[0]).toMatchObject({ id: "faux-1", reasoning: true, input: ["text"], contextWindow: 400_000, maxTokens: 32_000 });
  });

  test("hands the loop the conversation's pick of the thinking level, which applies from the next turn", async () => {
    const levels: SimpleStreamOptions["reasoning"][] = [];
    const reasoned: FauxResponseStep = (_context, options) => {
      levels.push(options?.reasoning);
      return fauxAssistantMessage("Hello.");
    };
    const { conversations, turns } = await opened({ offered: { models: ["gpt-5.4"], named: true }, replies: [reasoned, reasoned] });

    await turns.run("c1");
    await conversations.setThinkingLevel("c1", "high");
    await conversations.addMessage("c1", userMessage());
    await turns.run("c1");

    expect(levels).toEqual(["medium", "high"]);
  });

  test("has the model settings check each like against pi's catalogs, once the catalogs have loaded", async () => {
    const asked: boolean[] = [];
    const { turns } = await opened({
      settings: {
        checked: (inCatalog) => {
          asked.push(inCatalog("claude-sonnet-5-5"), inCatalog("company-claude"));
          return Promise.resolve(new Map());
        },
      },
    });

    await turns.run("c1");

    expect(asked).toEqual([true, false]);
  });

  test("calls with the deployment's key, and hands pi no key of the deployment's where the key is none", async () => {
    const keyed: { model: string; key: string | undefined }[] = [];
    const first = await opened({ replies: [recording(keyed)] });
    await first.turns.run("c1");

    const keyless: { model: string; key: string | undefined }[] = [];
    const second = await opened({ deployment: Promise.resolve(deployed({ kind: "none" })), replies: [recording(keyless)] });
    await second.turns.run("c1");

    expect(keyed.map(({ key }) => key)).toEqual(["test-key"]);
    expect(keyless).toHaveLength(1);
    expect(keyless[0]?.key).not.toBe("test-key");
    expect(raised(second.core)).toEqual([]);
  });

  test("sends each call the system prompt, and after the conversation the message of the app's as it is when the call goes out, which the state does not keep", async () => {
    const contexts: { readonly role: string; readonly content: unknown }[][] = [];
    const read = (step: ReturnType<typeof fauxAssistantMessage>): FauxResponseStep => (context) => {
      contexts.push(context.messages.map(({ role, content }) => ({ role, content })));
      return step;
    };
    const listed: Tool = {
      name: "list_blocks",
      description: "List the blocks.",
      parameters: { type: "object", properties: {} },
      executionMode: "parallel",
      execute: () => Promise.resolve({ text: "[]", isError: false, images: [] }),
    };
    let written = 0;
    const appMessage = () => {
      written += 1;
      return Promise.resolve(`The board as call ${String(written)} goes out.`);
    };
    const { core, turns } = await opened({
      tools: [listed],
      prompt: { system: () => Promise.resolve(SYSTEM_PROMPT), appMessage },
      replies: [read(fauxAssistantMessage([fauxToolCall("list_blocks", {}, { id: "c-1" })], { stopReason: "toolUse" })), read(fauxAssistantMessage("No blocks."))],
    });

    await turns.run("c1");

    expect(contexts.map((messages) => messages[0])).toEqual([
      { role: "system", content: SYSTEM_PROMPT },
      { role: "system", content: SYSTEM_PROMPT },
    ]);
    expect(contexts.map((messages) => messages.at(-1))).toEqual([
      { role: "user", content: [{ type: "text", text: "The board as call 1 goes out." }] },
      { role: "user", content: [{ type: "text", text: "The board as call 2 goes out." }] },
    ]);
    expect(contexts[1]?.map(({ role }) => role)).toEqual(["system", "user", "assistant", "toolResult", "user"]);
    expect(JSON.stringify(inState(core, "c1"))).not.toContain("goes out");
  });

  test("enters the results of its tool calls as one message of the role tool", async () => {
    const listed: Tool = {
      name: "list_blocks",
      description: "List the blocks.",
      parameters: { type: "object", properties: {} },
      executionMode: "parallel",
      execute: () => Promise.resolve({ text: "[]", isError: false, images: [] }),
    };
    const { core, turns } = await opened({
      tools: [listed],
      replies: [fauxAssistantMessage([fauxToolCall("list_blocks", {}, { id: "c-1" })], { stopReason: "toolUse" }), fauxAssistantMessage("No blocks.")],
    });

    await turns.run("c1");

    const held = inState(core, "c1");
    expect(held?.messages.map((m) => m.role)).toEqual(["user", "assistant", "tool", "assistant"]);
    expect(held?.messages[2]?.parts).toEqual([{ type: "tool_result", id: "c-1", text: "[]" }]);
  });

  test("runs one at a time on the board, in whichever conversation", async () => {
    const { core, turns } = await opened({ tokensPerSecond: 400, replies: [fauxAssistantMessage("The board holds no block."), fauxAssistantMessage("Hello.")] });

    const first = turns.run("c1");
    await expect(turns.run("c2")).rejects.toThrow('A turn of the assistant runs already on the board, in the conversation "c1".');
    await first;
    await turns.run("c2");

    expect(inState(core, "c2")?.messages).toHaveLength(2);
  });

  test("holds the tab's Web Lock while it runs, and releases it as it ends", async () => {
    const { turns, locks } = await opened();
    let heldWhileRunning = false;
    turns.subscribe(() => {
      if (turns.current() !== undefined && locks.asked.length === 1 && locks.released() === 0) heldWhileRunning = true;
    });

    await turns.run("c1");

    expect(heldWhileRunning).toBe(true);
    expect(locks.asked).toHaveLength(1);
    expect(locks.asked[0]).toMatch(/^blockr\.assistant-turn-[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(locks.released()).toBe(1);
  });

  test("gives the reply as it streams through current(), the same object until the turn changes", async () => {
    const { turns } = await opened({ tokensPerSecond: 400 });
    const streamed: string[] = [];
    turns.subscribe(() => {
      const running = turns.current();
      expect(turns.current()).toBe(running);
      const part = running?.reply?.parts[0];
      if (part?.type === "text") streamed.push(part.text);
    });

    await turns.run("c1");

    expect(streamed.length).toBeGreaterThan(1);
    expect(streamed.at(-1)).toBe("The board holds no block.");
    expect(turns.current()).toBeUndefined();
  });
});

// A tool that runs the command given on the board that `at` holds by then,
// with the origin given, as the user's edit while the tool runs, or as the
// assistant's edit tool.
function running(at: { core?: CoreApi }, command: CommandId, args: Json, origin: Origin): Tool {
  return {
    name: "touch_board",
    description: "Change the board.",
    parameters: { type: "object", properties: {} },
    executionMode: "parallel",
    execute: async () => {
      if (at.core === undefined) throw new Error("No board is open.");
      await at.core.commands.run(command, args, origin);
      return { text: "Done.", isError: false, images: [] };
    },
  };
}

// A reply that calls touch_board, then one that ends the turn.
function touching(id: string): FauxResponseStep[] {
  return [fauxAssistantMessage([fauxToolCall("touch_board", {}, { id })], { stopReason: "toolUse" }), fauxAssistantMessage("Done.")];
}

describe("the note of what others changed in the board", () => {
  test("goes into the conversation before the call that follows the change, after the conversation's last message and before the message of the app's", async () => {
    const contexts: { readonly role: string; readonly content: unknown }[][] = [];
    const read = (step: ReturnType<typeof fauxAssistantMessage>): FauxResponseStep => (context) => {
      contexts.push(context.messages.map(({ role, content }) => ({ role, content })));
      return step;
    };
    const at: { core?: CoreApi } = {};
    const tool = running(at, id("blockr.core", "add_stack"), { id: "s9", name: "Charts" }, "user");
    const [first, second] = touching("t-1") as [ReturnType<typeof fauxAssistantMessage>, ReturnType<typeof fauxAssistantMessage>];
    const open = await opened({ tools: [tool], replies: [read(first), read(second)] });
    at.core = open.core;

    await open.turns.run("c1");

    const held = inState(open.core, "c1");
    expect(held?.messages.map((m) => m.role)).toEqual(["user", "assistant", "tool", "user", "assistant"]);
    const note = held?.messages[3];
    expect(note?.parts).toHaveLength(1);
    expect(note?.parts[0]?.type).toBe("changes");
    expect(note?.parts[0]?.type === "changes" ? note.parts[0].text : "").toContain("- Stack s9: added by the user.");
    expect(contexts[0]?.map(({ role }) => role)).toEqual(["system", "user", "user"]);
    expect(contexts[1]?.map(({ role }) => role)).toEqual(["system", "user", "assistant", "toolResult", "user", "user"]);
    expect(contexts[1]?.at(-2)).toEqual({ role: "user", content: [{ type: "text", text: note?.parts[0]?.type === "changes" ? note.parts[0].text : "" }] });
    expect(contexts[1]?.at(-1)).toEqual({ role: "user", content: [{ type: "text", text: APP_MESSAGE }] });
  });

  test("takes the conversation's own edits for its own, and those of another conversation's turn for the assistant's in another conversation", async () => {
    const at: { core?: CoreApi } = {};
    const tool = running(at, id("blockr.core", "add_stack"), { id: "s9", name: "Charts" }, id("blockr.assistant", "assistant_plugin"));
    const open = await opened({ tools: [tool], replies: [fauxAssistantMessage("Hello."), ...touching("t-1"), fauxAssistantMessage("Hello again.")] });
    at.core = open.core;

    await open.turns.run("c2");
    await open.turns.run("c1");
    await open.conversations.addMessage("c2", userMessage("And now?"));
    await open.turns.run("c2");

    const c1 = inState(open.core, "c1");
    const c2 = inState(open.core, "c2");
    expect(c1?.messages.map((m) => m.role)).toEqual(["user", "assistant", "tool", "assistant"]);
    expect(c2?.messages.map((m) => m.role)).toEqual(["user", "assistant", "user", "user", "assistant"]);
    const note = c2?.messages[3]?.parts[0];
    expect(note?.type === "changes" ? note.text : "").toContain("- Stack s9: added by the assistant in another conversation.");
  });

  test("gives the message of the app's the blocks that changes touched since the conversation's previous call, the conversation's own edits included", async () => {
    const at: { core?: CoreApi } = {};
    const tool = running(at, id("blockr.core", "add_block"), { registry_id: { package: HEAD.package, id: HEAD.id }, id: "adults" }, id("blockr.assistant", "assistant_plugin"));
    const changed: (readonly string[])[] = [];
    const appMessage = (blocks: Iterable<string> = []) => {
      changed.push([...blocks]);
      return Promise.resolve(APP_MESSAGE);
    };
    const open = await opened({ tools: [tool], replies: touching("t-1"), prompt: { system: () => Promise.resolve(SYSTEM_PROMPT), appMessage } });
    at.core = open.core;

    await open.turns.run("c1");

    expect(open.core.store.board().blocks).toHaveProperty("adults");
    expect(changed).toEqual([[], ["adults"]]);
  });

  test("goes to no conversation's first call, and to no call where nothing changed since the conversation's previous call", async () => {
    const tool: Tool = { ...listBlocks, name: "touch_board" };
    const { core, turns } = await opened({ tools: [tool], replies: touching("t-1") });
    await core.commands.run(core.id("blockr.core", "add_stack"), { id: "s8", name: "Before" }, "user");

    await turns.run("c1");

    expect(inState(core, "c1")?.messages.map((m) => m.role)).toEqual(["user", "assistant", "tool", "assistant"]);
  });
});

describe("a turn that stops", () => {
  test("enters what the reply streamed until stop() as its message, and shows that it stops", async () => {
    const { core, turns } = await opened({ tokensPerSecond: 400 });
    const stopping: boolean[] = [];
    turns.subscribe(() => {
      const running = turns.current();
      if (running === undefined) return;
      stopping.push(running.stopping);
      if (!running.stopping && (running.reply?.parts.length ?? 0) > 0) turns.stop();
    });

    await turns.run("c1");

    const reply = inState(core, "c1")?.messages[1];
    const said = reply?.parts[0]?.type === "text" ? reply.parts[0].text : "";
    expect(said.length).toBeGreaterThan(0);
    expect(said.length).toBeLessThan("The board holds no block.".length);
    expect(stopping).toContain(true);
    expect(raised(core)).toEqual([]);
  });

  test("adds no message for a reply that streamed nothing", async () => {
    let stop = (): void => undefined;
    const { core, turns } = await opened({
      replies: [
        () => {
          stop();
          return fauxAssistantMessage("Never streamed.");
        },
      ],
    });
    stop = () => {
      turns.stop();
    };

    await turns.run("c1");

    expect(inState(core, "c1")?.messages.map((m) => m.id)).toEqual(["u1"]);
  });

  test("writes nothing more once the next board opens", async () => {
    const { core, turns, close } = await opened({ tokensPerSecond: 400 });
    turns.subscribe(() => {
      if ((turns.current()?.reply?.parts.length ?? 0) > 0) close();
    });

    await turns.run("c1");

    expect(inState(core, "c1")?.messages.map((m) => m.id)).toEqual(["u1"]);
    expect(raised(core)).toEqual([]);
    await expect(turns.run("c1")).rejects.toThrow("The board that the assistant's turns ran on is closed.");
  });

  test("stops at its next message where another plugin removes its conversation", async () => {
    const taken = expectedWarnings(/its conversation took no more messages/);
    const { core, turns, logged } = await opened({ tokensPerSecond: 400 });
    let removed = false;
    turns.subscribe(() => {
      if (!removed && (turns.current()?.reply?.parts.length ?? 0) > 0) {
        removed = true;
        void core.commands.run(core.id("blockr.assistant", "remove_conversation"), { conversation: "c1" }, core.id("blockr.assistant", "assistant_plugin"));
      }
    });

    await turns.run("c1");

    expect(inState(core, "c1")).toBeUndefined();
    expect(logged.some((line) => line.level === "warn" && line.message.includes("its conversation took no more messages"))).toBe(true);
    expect(taken).toHaveLength(1);
    expect(raised(core)).toEqual([]);
  });
});

describe("a turn that fails", () => {
  test("raises the error assistant_call_failed for a failed call, and keeps why by the conversation's last message", async () => {
    const { core, turns, conversations } = await opened({
      replies: [fauxAssistantMessage([fauxText("I will look.")], { stopReason: "error", errorMessage: "401 Unauthorized" })],
    });

    await turns.run("c1");

    expect(raised(core)).toEqual(["The assistant's call to the model failed: 401 Unauthorized"]);
    const held = conversations.get("c1");
    expect(held?.messages.map((m) => m.role)).toEqual(["user", "assistant"]);
    expect(conversations.kept("c1", held?.messages[1]?.id ?? "")?.failure).toBe("The assistant's call to the model failed: 401 Unauthorized");
  });

  test("withdraws the error once a later call succeeds", async () => {
    const { core, turns, conversations } = await opened({
      replies: [fauxAssistantMessage("", { stopReason: "error", errorMessage: "401 Unauthorized" }), fauxAssistantMessage("Hello.")],
    });

    await turns.run("c1");
    expect(raised(core)).toHaveLength(1);
    expect(conversations.kept("c1", "u1")?.failure).toBe("The assistant's call to the model failed: 401 Unauthorized");

    await conversations.addMessage("c1", userMessage("Try again."));
    await turns.run("c1");

    expect(raised(core)).toEqual([]);
  });

  test("keeps why the deployment offers no model by the conversation's last message, and raises nothing of its own", async () => {
    const why = "The assistant offers no model, since the list of models at https://proxy.invalid/v1/models holds none that takes tools.";
    const { core, turns, conversations } = await opened({ offered: { models: [], named: false, failure: why } });

    await turns.run("c2");

    expect(raised(core)).toEqual([]);
    expect(conversations.kept("c2", "u2")?.failure).toBe(why);
    expect(inState(core, "c2")?.messages.map((m) => m.id)).toEqual(["u2"]);
  });

  test("raises the error assistant_call_failed where the visitor authenticates and has given no key", async () => {
    const { core, turns, conversations } = await opened({ deployment: Promise.resolve(deployed({ kind: "visitor" })) });

    await turns.run("c1");

    const why = "The assistant has no key for its calls, since the visitor has given none, and the app sets none in the blockr option assistant_api_key.";
    expect(raised(core)).toEqual([why]);
    expect(conversations.kept("c1", "u1")?.failure).toBe(why);
  });

  test("raises the error assistant_call_failed where a blockr option of the deployment holds a value that it does not take", async () => {
    const wrong = new TypeError('The blockr option assistant_api is "openai", where it takes the API that the base URL speaks.');
    const deployment = Promise.reject(wrong);
    // The turns read the deployment only as a turn starts.
    deployment.catch(() => undefined);
    const { core, turns } = await opened({ deployment });

    await turns.run("c1");

    expect(raised(core)).toEqual(['The assistant cannot call a model: The blockr option assistant_api is "openai", where it takes the API that the base URL speaks.']);
  });

  test("raises the error assistant_call_failed where the system prompt cannot be written, and calls no model", async () => {
    const seen: { model: string; key: string | undefined }[] = [];
    const wrong = new RangeError('The blockr option assistant_skill_description_max_chars is "many", where it takes a whole number of 0 or more.');
    const { core, turns } = await opened({
      prompt: { system: () => Promise.reject(wrong), appMessage: () => Promise.resolve(APP_MESSAGE) },
      replies: [recording(seen)],
    });

    await turns.run("c1");

    expect(raised(core)).toEqual([`The assistant cannot write its system prompt: ${wrong.message}`]);
    expect(seen).toEqual([]);
  });

  test("raises the error assistant_call_failed where the message of the app's cannot be written, and calls no model", async () => {
    const seen: { model: string; key: string | undefined }[] = [];
    const wrong = new RangeError('The blockr option assistant_board_section_max_chars is "many", where it takes a whole number of 0 or more.');
    const { core, turns } = await opened({
      prompt: { system: () => Promise.resolve(SYSTEM_PROMPT), appMessage: () => Promise.reject(wrong) },
      replies: [recording(seen)],
    });

    await turns.run("c1");

    expect(raised(core)).toEqual([`The assistant's turn failed: ${wrong.message}`]);
    expect(seen).toEqual([]);
  });

  test("raises the error assistant_call_failed where the loop's code fails to load", async () => {
    const { core, turns } = await opened({ load: () => Promise.reject(new Error("Failed to fetch dynamically imported module")) });

    await turns.run("c1");

    expect(raised(core)).toEqual(["The assistant could not load the code that runs its turns: Failed to fetch dynamically imported module"]);
  });

  test("asks for a summary before each call, which the call waits for", async () => {
    const asked: string[] = [];
    const { turns } = await opened({
      replies: [fauxAssistantMessage([fauxToolCall("list_blocks", {}, { id: "t1" })], { stopReason: "toolUse" }), fauxAssistantMessage("Two.")],
      tools: [listBlocks],
      compaction: {
        beforeCall: (conversation) => {
          asked.push(conversation);
          return Promise.resolve();
        },
        compact: () => Promise.resolve(false),
      },
    });

    await turns.run("c1");

    expect(asked).toEqual(["c1", "c1"]);
  });

  test("tries a call that outgrew the window once more, once a summary went in, and raises nothing", async () => {
    const compacted: string[] = [];
    const { core, turns } = await opened({
      replies: [fauxAssistantMessage([], { stopReason: "error", errorMessage: OVERFLOW }), fauxAssistantMessage("The board holds no block.")],
      compaction: {
        beforeCall: () => Promise.resolve(),
        compact: (conversation) => {
          compacted.push(conversation);
          return Promise.resolve(true);
        },
      },
    });

    await turns.run("c1");

    expect(compacted).toEqual(["c1"]);
    expect(raised(core)).toEqual([]);
    expect(inState(core, "c1")?.messages.map((message) => message.role)).toEqual(["user", "assistant"]);
  });

  test("raises a call's failure that outgrew the window where no summary went in, or where the call outgrows it again", async () => {
    const none = await opened({ replies: [fauxAssistantMessage([], { stopReason: "error", errorMessage: OVERFLOW })] });
    await none.turns.run("c1");
    expect(raised(none.core)).toEqual([`The assistant's call to the model failed: ${OVERFLOW}`]);

    const again = await opened({
      replies: [fauxAssistantMessage([], { stopReason: "error", errorMessage: OVERFLOW }), fauxAssistantMessage([], { stopReason: "error", errorMessage: OVERFLOW })],
      compaction: { beforeCall: () => Promise.resolve(), compact: () => Promise.resolve(true) },
    });
    await again.turns.run("c1");
    expect(raised(again.core)).toEqual([`The assistant's call to the model failed: ${OVERFLOW}`]);
  });
});

// A loop whose one call fails with the failure given, as the request got back
// what the answer given says, after it asks the connection for the call's
// key. It writes no summary.
function failing(failure: string, answer?: Call["answer"]): Loop {
  return {
    callModel: () => Promise.reject(new Error("The test makes no model call of the plugin's own.")),
    async run(turn) {
      await turn.connection.apiKey();
      await turn.on.called({ usage: { input: 0, output: 0, total: 0 }, failure, files: [], refused: false, ...(answer === undefined ? {} : { answer }) });
    },
  };
}

// The visitor's key, which holds the key given.
function holding(key: string): VisitorKey {
  const held = createVisitorKey();
  held.give(key);
  return held;
}

// The error of a call whose request got no answer that the page could read,
// as pi words it.
const UNREAD = "The assistant's call to the model failed: Connection error.: Failed to fetch";

describe("a turn on the visitor's own key", () => {
  const visitor = (): Promise<Deployment> => Promise.resolve(deployed({ kind: "visitor" }));

  test("carries the key that the visitor holds as each call goes out", async () => {
    const seen: { model: string; key: string | undefined }[] = [];
    const key = holding("sk-first");
    const replies: FauxResponseStep[] = [
      (context, options, state, model) => {
        seen.push({ model: model.id, key: options?.apiKey });
        key.give("sk-second");
        return fauxAssistantMessage([fauxToolCall("list_blocks", {}, { id: "t1" })], { stopReason: "toolUse" });
      },
      recording(seen),
    ];
    const listed: Tool = {
      name: "list_blocks",
      description: "List the blocks.",
      parameters: { type: "object", properties: {} },
      executionMode: "parallel",
      execute: () => Promise.resolve({ text: "[]", isError: false, images: [] }),
    };
    const { core, turns } = await opened({ deployment: visitor(), key, replies, tools: [listed] });

    await turns.run("c1");

    expect(seen.map((call) => call.key)).toEqual(["sk-first", "sk-second"]);
    expect(raised(core)).toEqual([]);
  });

  test("drops the key where the base URL refused a call's key with an answer that the page read", async () => {
    const key = holding("sk-wrong");
    const checked: string[] = [];
    const failure = '401 {"type":"error","error":{"type":"authentication_error","message":"invalid x-api-key"}}';
    const { core, turns } = await opened({
      deployment: visitor(),
      key,
      load: () => Promise.resolve(failing(failure, "refused")),
      check: (given) => {
        checked.push(given);
        return Promise.resolve({ kind: "listed", models: [], settings: new Map() });
      },
    });

    await turns.run("c1");

    expect(key.current()).toEqual({ kind: "refused" });
    expect(raised(core)).toEqual([`The assistant's call to the model failed: ${failure}`]);
    expect(checked).toEqual([]);
  });

  test("checks the key against the base URL's list where a call got no answer that the page could read, and drops the key that the list refuses", async () => {
    const key = holding("sk-wrong");
    const checked: string[] = [];
    const refusal = 'The base URL refused the assistant\'s key for its list of models at https://faux.invalid/v1/models: it answered 401, "Incorrect API key provided.".';
    const { core, turns, conversations } = await opened({
      deployment: visitor(),
      key,
      load: () => Promise.resolve(failing("Connection error.: Failed to fetch", "unread")),
      check: (given) => {
        checked.push(given);
        return Promise.resolve({ kind: "refused", message: refusal });
      },
    });

    await turns.run("c1");

    expect(checked).toEqual(["sk-wrong"]);
    expect(key.current()).toEqual({ kind: "refused" });
    expect(raised(core)).toEqual([`${UNREAD}. ${refusal}`]);
    expect(conversations.kept("c1", "u1")?.failure).toBe(`${UNREAD}. ${refusal}`);
  });

  test("fails as any call where the list says that the base URL takes the key, which stays", async () => {
    const key = holding("sk-visitor");
    const { core, turns } = await opened({
      deployment: visitor(),
      key,
      load: () => Promise.resolve(failing("Connection error.: Failed to fetch", "unread")),
      check: () => Promise.resolve({ kind: "listed", models: ["gpt-5.4"], settings: new Map() }),
    });

    await turns.run("c1");

    expect(key.current()).toEqual({ kind: "given", key: "sk-visitor" });
    expect(raised(core)).toEqual([UNREAD]);
  });

  test("says that the connection was lost and the key may be wrong where the list fails as well, and keeps the key in doubt", async () => {
    const key = holding("sk-visitor");
    const { core, turns } = await opened({ deployment: visitor(), key, load: () => Promise.resolve(failing("Connection error.: Failed to fetch", "unread")) });

    await turns.run("c1");

    expect(key.current()).toEqual({ kind: "lost", key: "sk-visitor" });
    expect(raised(core)).toEqual([`${UNREAD}. The connection was lost, and the key may be wrong.`]);
  });

  test("adds no full stop of its own to a call's failure that ends with one", async () => {
    const { core, turns } = await opened({
      deployment: visitor(),
      key: holding("sk-visitor"),
      load: () => Promise.resolve(failing("The proxy is down.", "unread")),
    });

    await turns.run("c1");

    expect(raised(core)).toEqual(["The assistant's call to the model failed: The proxy is down. The connection was lost, and the key may be wrong."]);
  });

  test("tells a key in doubt that the base URL took it, once a call succeeds", async () => {
    const key = holding("sk-visitor");
    key.lost("sk-visitor");
    const { turns } = await opened({ deployment: visitor(), key });

    await turns.run("c1");

    expect(key.current()).toEqual({ kind: "given", key: "sk-visitor" });
  });

  test("leaves the key as it is, and checks nothing, where a call fails otherwise", async () => {
    const checked: string[] = [];
    const key = holding("sk-visitor");
    const { core, turns } = await opened({
      deployment: visitor(),
      key,
      check: (given) => {
        checked.push(given);
        return Promise.resolve({ kind: "refused", message: "Refused." });
      },
      load: () => Promise.resolve(failing("429 Too Many Requests")),
    });

    await turns.run("c1");

    expect(key.current()).toEqual({ kind: "given", key: "sk-visitor" });
    expect(checked).toEqual([]);
    expect(raised(core)).toEqual(["The assistant's call to the model failed: 429 Too Many Requests"]);
  });

});

describe("a turn on the deployment's key, or on none", () => {
  test("checks the deployment's key as well, which changes only the error", async () => {
    const refusal = 'The base URL refused the assistant\'s key for its list of models at https://faux.invalid/v1/models: it answered 401, "Incorrect API key provided.".';
    const answers: Listed[] = [{ kind: "refused", message: refusal }, { kind: "failed", message: "The list failed." }];
    const checked: string[] = [];
    const key = holding("sk-visitor");
    const { core, turns, conversations } = await opened({
      key,
      check: (given) => {
        checked.push(given);
        return Promise.resolve(answers.shift() ?? { kind: "listed", models: [], settings: new Map() });
      },
      load: () => Promise.resolve(failing("Connection error.: Failed to fetch", "unread")),
    });

    await turns.run("c1");
    expect(raised(core)).toEqual([`${UNREAD}. ${refusal}`]);

    await conversations.addMessage("c1", userMessage("Try again."));
    await turns.run("c1");
    expect(raised(core)).toEqual([`${UNREAD}. The connection was lost, and the key may be wrong.`]);

    expect(checked).toEqual(["test-key", "test-key"]);
    expect(key.current()).toEqual({ kind: "given", key: "sk-visitor" });
  });

  test("checks nothing where the call carries no key, as for a base URL that needs none", async () => {
    const checked: (string | undefined)[] = [];
    const { core, turns } = await opened({
      deployment: Promise.resolve(deployed({ kind: "none" })),
      check: (given) => {
        checked.push(given);
        return Promise.resolve({ kind: "refused", message: "Refused." });
      },
      load: () => Promise.resolve(failing("Connection error.: Failed to fetch", "unread")),
    });

    await turns.run("c1");

    expect(checked).toEqual([]);
    expect(raised(core)).toEqual([UNREAD]);
  });
});

describe("a file that the provider refuses", () => {
  const REFUSED = "assistant_attachment_refused";
  const attachment = (name: string, mediaType: string): Part => ({ type: "attachment", name, media_type: mediaType });
  const withFiles: Omit<Message, "id"> = { role: "user", parts: [{ type: "text", text: "Read these." }, attachment("report.pdf", "application/pdf"), attachment("plot.png", "image/png")], created: CREATED };

  // A reply of pi's fake provider that first asks the page's fetch, as pi's
  // APIs ask it for each call, and so meets the answer of the status given.
  function answered(status: number, reply: ReturnType<typeof fauxAssistantMessage>): FauxResponseStep {
    return async (_context, options) => {
      await options?.fetch?.("https://faux.invalid/v1/messages", { method: "POST" });
      return reply;
    };
  }

  const refusal = (status: number) => answered(status, fauxAssistantMessage("", { stopReason: "error", errorMessage: `${String(status)} Could not process the file` }));

  // The page's fetch, which meets each call with the statuses given in turn,
  // and with 200 once they run out.
  function statuses(...given: number[]): void {
    vi.stubGlobal("fetch", () => Promise.resolve(new Response("{}", { status: given.shift() ?? 200 })));
    onTestFinished(() => {
      vi.unstubAllGlobals();
    });
  }

  // The id of the last message of c1, which the conversations minted.
  function lastId(conversations: Conversations): string {
    const id = conversations.get("c1")?.messages.at(-1)?.id;
    if (id === undefined) throw new Error("The conversation c1 holds no message.");
    return id;
  }

  // The copies of the PDF and of the image that the memory keeps.
  const report = new Blob(["%PDF-"]);
  const plot = new Blob([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])]);

  // The turns of a board whose conversation c1 ends on the user's message
  // withFiles.
  // That message holds a PDF and an image that the memory keeps.
  // The function also gives the id of that message, under the key u3.
  async function attached(replies: FauxResponseStep[], compaction?: OpenOptions["compaction"]) {
    const open = await opened({ replies, ...(compaction === undefined ? {} : { compaction }) });
    await open.conversations.addMessage("c1", withFiles, { files: [{ blob: report }, { blob: plot }] });
    return { ...open, u3: lastId(open.conversations) };
  }

  test("raises assistant_attachment_refused in place of assistant_call_failed, and drops the files' content, which the state still names", async () => {
    statuses(400);
    const { core, turns, conversations, u3 } = await attached([refusal(400)]);

    await turns.run("c1");

    const why = 'The provider refused the files "report.pdf" and "plot.png", so the conversation goes on without them: 400 Could not process the file';
    expect(raised(core, REFUSED)).toEqual([why]);
    expect(raised(core)).toEqual([]);
    expect(conversations.kept("c1", u3)).toEqual({ files: [{ refused: true }, { refused: true }], failure: why });
    expect(inState(core, "c1")?.messages.at(-1)?.parts).toEqual(withFiles.parts);
  });

  test("names the one file that a refused call carried", async () => {
    statuses(200, 413);
    const { core, turns, conversations } = await attached([answered(200, fauxAssistantMessage("Read.")), refusal(413)]);
    await turns.run("c1");
    const later: Omit<Message, "id"> = { role: "user", parts: [attachment("big.png", "image/png")], created: CREATED };
    await conversations.addMessage("c1", later, { files: [{ blob: plot }] });
    const u4 = lastId(conversations);

    await turns.run("c1");

    expect(raised(core, REFUSED)).toEqual(['The provider refused the file "big.png", so the conversation goes on without it: 413 Could not process the file']);
    expect(conversations.kept("c1", u4)?.files).toEqual([{ refused: true }]);
  });

  test("marks each file of a call that succeeds as taken, so that a later failure names none of them", async () => {
    statuses(200, 400);
    const { core, turns, conversations, u3 } = await attached([answered(200, fauxAssistantMessage("Read.")), refusal(400)]);

    await turns.run("c1");
    expect(conversations.kept("c1", u3)?.files).toEqual([
      { blob: report, taken: true },
      { blob: plot, taken: true },
    ]);

    await conversations.addMessage("c1", userMessage("Again."));
    await turns.run("c1");

    expect(raised(core, REFUSED)).toEqual([]);
    expect(raised(core)).toEqual(["The assistant's call to the model failed: 400 Could not process the file"]);
    expect(conversations.kept("c1", u3)?.files).toEqual([
      { blob: report, taken: true },
      { blob: plot, taken: true },
    ]);
  });

  test("keeps the error until a later call of the conversation succeeds, whatever the calls of another conversation do", async () => {
    statuses(400);
    const { core, turns, conversations } = await attached([refusal(400), fauxAssistantMessage("In c2."), fauxAssistantMessage("Back in c1.")]);

    await turns.run("c1");
    await turns.run("c2");
    expect(raised(core, REFUSED)).toHaveLength(1);

    await conversations.addMessage("c1", userMessage("Go on without them."));
    await turns.run("c1");

    expect(raised(core, REFUSED)).toEqual([]);
  });

  test("counts the new files of a call that outgrew the window as refused, where no summary could go in", async () => {
    statuses(400);
    const { core, turns, conversations, u3 } = await attached([answered(400, fauxAssistantMessage([], { stopReason: "error", errorMessage: OVERFLOW }))]);

    await turns.run("c1");

    expect(raised(core, REFUSED)).toEqual([`The provider refused the files "report.pdf" and "plot.png", so the conversation goes on without them: ${OVERFLOW}`]);
    expect(raised(core)).toEqual([]);
    expect(conversations.kept("c1", u3)?.files).toEqual([{ refused: true }, { refused: true }]);
  });

  test("counts the new files as refused where the call outgrows the window again once a summary went in", async () => {
    statuses(400, 400);
    const overflow = (): FauxResponseStep => answered(400, fauxAssistantMessage([], { stopReason: "error", errorMessage: OVERFLOW }));
    const { core, turns, conversations, u3 } = await attached([overflow(), overflow()], { beforeCall: () => Promise.resolve(), compact: () => Promise.resolve(true) });

    await turns.run("c1");

    expect(raised(core, REFUSED)).toHaveLength(1);
    expect(raised(core)).toEqual([]);
    expect(conversations.kept("c1", u3)?.files).toEqual([{ refused: true }, { refused: true }]);
  });

  test("tries a call that outgrew the window once more once a summary went in, before it counts any file as refused", async () => {
    statuses(400, 200);
    const { core, turns, conversations, u3 } = await attached(
      [answered(400, fauxAssistantMessage([], { stopReason: "error", errorMessage: OVERFLOW })), answered(200, fauxAssistantMessage("Read."))],
      { beforeCall: () => Promise.resolve(), compact: () => Promise.resolve(true) },
    );

    await turns.run("c1");

    expect(raised(core, REFUSED)).toEqual([]);
    expect(conversations.kept("c1", u3)?.files).toEqual([
      { blob: report, taken: true },
      { blob: plot, taken: true },
    ]);
  });

  test("counts as a failed call where the provider refused the request for another reason, or where the call carried no new file", async () => {
    statuses(500);
    const { core, turns, conversations, u3 } = await attached([answered(500, fauxAssistantMessage("", { stopReason: "error", errorMessage: "500 Overloaded" }))]);

    await turns.run("c1");

    expect(raised(core, REFUSED)).toEqual([]);
    expect(raised(core)).toEqual(["The assistant's call to the model failed: 500 Overloaded"]);
    expect(conversations.kept("c1", u3)?.files).toEqual([{ blob: report }, { blob: plot }]);
  });
});
