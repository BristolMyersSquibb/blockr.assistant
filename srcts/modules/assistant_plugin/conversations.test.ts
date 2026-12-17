// The conversations, which ../../conversations defines, on core's CoreApi for
// tests: the cap that chat_save_turns sets, what the state keeps under it,
// what the plugin's memory keeps, and how the memory follows the state.
// The tests make the conversations themselves, on the assistant's class
// without its start, which would make the board's own.

import type { CoreApi, Json } from "@blockr/core";
import { HELLO, id, stubCore } from "@blockr/core/stubs";
import { describe, expect, onTestFinished, test, vi } from "vitest";
import { createConversations, readCap } from "../../conversations/index.ts";
import type { AssistantState, Conversation, Message, Role } from "../../state/index.ts";
import { HELLO_ASSISTANT } from "../../testing/index.ts";
import * as assistant from "./index.tsx";

// A message that the conversations add, which takes the id that they mint.
// Its text is its name, as "u4".
function newMessage(name: string, role: Role): Omit<Message, "id"> {
  return { role, parts: [{ type: "text", text: name }], created: "2026-11-16T08:00:00.000Z" };
}

// A message that the state holds, under its name as its id.
function message(id: string, role: Role): Message {
  return { id, ...newMessage(id, role) };
}

function conversation(...messages: Message[]): Conversation {
  return { title: "Sales", updated: "2026-11-16T07:00:00.000Z", messages, usage: { input: 0, output: 0, last: 0 }, model: null };
}

// The conversation c1 of three exchanges, of two messages each.
const three = conversation(
  message("u1", "user"),
  message("a1", "assistant"),
  message("u2", "user"),
  message("a2", "assistant"),
  message("u3", "user"),
  message("a3", "assistant"),
);

// R's reply to hello in an app that runs the assistant, on a board that holds
// no block and holds the assistant's state given.
function helloWith(state: AssistantState): typeof HELLO {
  return {
    ...HELLO_ASSISTANT,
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

// Core on a board with the state given, where R holds chat_save_turns where
// the test gives it, and the conversations of that board, once they opened.
// Core stops as the test finishes.
async function opened(state: AssistantState, cap?: Json) {
  const stubbed = await stubCore({
    hello: helloWith(state),
    offered: { "blockr.assistant": { assistant_plugin: { api: 1, default: { ...assistant.default, start: undefined } } } },
    ...(cap === undefined ? {} : { blockrOptions: { chat_save_turns: cap } }),
  });
  const controller = new AbortController();
  onTestFinished(() => {
    controller.abort();
    stubbed.stop();
  });
  const conversations = createConversations(stubbed.core, controller.signal);
  return { core: stubbed.core, conversations };
}

function stateIn(core: CoreApi): AssistantState {
  return core.store.board().plugins["blockr.assistant"]?.assistant_plugin as AssistantState;
}

// The names of the messages, the text of each.
// A message that message() built has its name as its id too, while a message
// that the conversations added has the id that they minted.
const nameOf = (held: Message): string => (held.parts[0]?.type === "text" ? held.parts[0].text : "");
const names = (held: Conversation | undefined): string[] => held?.messages.map(nameOf) ?? [];
// The id of the message of the name given.
// It fails the test if the conversation holds no message of that name.
function idOf(held: Conversation | undefined, name: string): string {
  const id = held?.messages.find((m) => nameOf(m) === name)?.id;
  if (id === undefined) throw new Error(`The conversation holds no message "${name}".`);
  return id;
}

describe("the cap that chat_save_turns sets", () => {
  const read = (value: Json | undefined) => readCap({ blockrOption: () => Promise.resolve(value) });

  test("is 50 where nothing sets it, Infinity for -1, and the whole number given otherwise", async () => {
    await expect(read(undefined)).resolves.toBe(50);
    await expect(read(0)).resolves.toBe(0);
    await expect(read(20)).resolves.toBe(20);
    await expect(read(-1)).resolves.toBe(Infinity);
  });

  test("reads a string, as an environment variable gives, as the number that it holds", async () => {
    await expect(read("20")).resolves.toBe(20);
    await expect(read("-1")).resolves.toBe(Infinity);
  });

  test("takes no other value, Inf among them, which R sends as null", async () => {
    await expect(read(null)).rejects.toThrow(
      "The blockr option chat_save_turns is null, where it takes a whole number of 0 or more, or -1 for every message.",
    );
    for (const value of ["Inf", "", "a", 2.5, -2, true]) {
      await expect(read(value)).rejects.toThrow(/^The blockr option chat_save_turns is /);
    }
  });
});

describe("the conversations under a cap above 0", () => {
  test("cut every conversation to the cap as they open, and keep what the cap cut in the memory", async () => {
    const { core, conversations } = await opened({ conversations: { c1: three, c2: conversation(message("u1", "user")) } }, 4);
    await conversations.opened;

    expect(names(stateIn(core).conversations.c1)).toEqual(["u2", "a2", "u3", "a3"]);
    expect(names(conversations.get("c1"))).toEqual(["u1", "a1", "u2", "a2", "u3", "a3"]);
    expect(names(conversations.all().c2)).toEqual(["u1"]);
  });

  test("keep 50 messages of each conversation unless chat_save_turns says otherwise", async () => {
    const { core, conversations } = await opened({ conversations: { c1: three } });
    await conversations.opened;

    expect(stateIn(core).conversations.c1).toEqual(three);
  });

  test("add a message through the command, and keep what the cap cut in the memory", async () => {
    const { core, conversations } = await opened({ conversations: { c1: three } }, 6);

    await conversations.addMessage("c1", newMessage("u4", "user"));

    expect(names(stateIn(core).conversations.c1)).toEqual(["u2", "a2", "u3", "a3", "u4"]);
    expect(names(conversations.get("c1"))).toEqual(["u1", "a1", "u2", "a2", "u3", "a3", "u4"]);
    expect(core.store.canUndo()).toBe(false);
  });

  test("change a conversation through the commands of their names", async () => {
    const { core, conversations } = await opened({ conversations: {} }, 6);

    const added = await conversations.addConversation("New conversation");
    await conversations.renameConversation(added, "Regions");
    await conversations.setModel(added, "gpt-5.4");
    await conversations.addUsage(added, 100, 20, 130);
    await conversations.addUsage(added, 40, 8);

    expect(stateIn(core).conversations[added]).toMatchObject({
      title: "Regions",
      model: "gpt-5.4",
      usage: { input: 140, output: 28, last: 130 },
    });
  });

  test("drop what the memory holds of a conversation that the state no longer holds, whoever removed it", async () => {
    const { core, conversations } = await opened({ conversations: { c1: three } }, 2);
    await conversations.opened;

    await core.commands.run(id("blockr.assistant", "remove_conversation"), { conversation: "c1" });
    await core.commands.run(id("blockr.assistant", "add_conversation"), { id: "c1", title: "New conversation" });

    expect(names(conversations.get("c1"))).toEqual([]);
  });

  test("compact a conversation in the state while it holds from, and drop the memory's messages before it", async () => {
    const { core, conversations } = await opened({ conversations: { c1: three } }, 4);
    await conversations.opened;

    await conversations.compactConversation("c1", newMessage("s1", "summary"), "u3");

    expect(names(stateIn(core).conversations.c1)).toEqual(["s1", "u3", "a3"]);
    expect(names(conversations.get("c1"))).toEqual(["s1", "u3", "a3"]);
  });

  test("compact a conversation in the memory where the cap cut it past from, and leave the state as it is", async () => {
    const { core, conversations } = await opened({ conversations: { c1: three } }, 2);
    await conversations.opened;

    await conversations.compactConversation("c1", newMessage("s1", "summary"), "a1");

    expect(names(stateIn(core).conversations.c1)).toEqual(["u3", "a3"]);
    expect(names(conversations.get("c1"))).toEqual(["s1", "a1", "u2", "a2", "u3", "a3"]);
    await expect(conversations.compactConversation("c1", newMessage("s2", "summary"), "u1")).rejects.toThrow(/holds no message "u1"/);
  });
});

describe("the conversations under -1", () => {
  test("cut no conversation, and add every message to the state", async () => {
    const { core, conversations } = await opened({ conversations: { c1: three } }, -1);
    await conversations.opened;

    await conversations.addMessage("c1", newMessage("u4", "user"));

    expect(names(stateIn(core).conversations.c1)).toEqual(["u1", "a1", "u2", "a2", "u3", "a3", "u4"]);
  });
});

describe("the conversations under a cap of 0", () => {
  test("move every conversation into the memory as they open, so that the state holds none", async () => {
    const { core, conversations } = await opened({ conversations: { c1: three } }, 0);
    await conversations.opened;

    expect(stateIn(core)).toEqual({ conversations: {} });
    expect(conversations.get("c1")).toEqual(three);
    expect(core.store.canUndo()).toBe(false);
  });

  test("change the memory alone, with the checks of the commands", async () => {
    const { core, conversations } = await opened({ conversations: { c1: three } }, 0);

    const added = await conversations.addConversation("New conversation", { model: "gpt-5.4", thinkingLevel: "low" });
    await conversations.addMessage(added, newMessage("u1", "user"));
    await conversations.renameConversation(added, "Plots");
    await conversations.addUsage(added, 100, 20, 130);
    await conversations.addUsage(added, 40, 8);
    await conversations.setThinkingLevel(added, "high");
    await conversations.compactConversation("c1", newMessage("s1", "summary"), "u3");
    await conversations.removeConversation("c1");

    expect(stateIn(core)).toEqual({ conversations: {} });
    expect(Object.keys(conversations.all())).toEqual([added]);
    expect(conversations.get(added)).toMatchObject({
      title: "Plots",
      model: "gpt-5.4",
      thinking_level: "high",
      usage: { input: 140, output: 28, last: 130 },
      updated: "2026-11-16T08:00:00.000Z",
    });
    await conversations.setThinkingLevel(added, null);
    expect(conversations.get(added)).not.toHaveProperty("thinking_level");
    expect(names(conversations.get(added))).toEqual(["u1"]);
    await expect(conversations.addMessage("c9", newMessage("u1", "user"))).rejects.toThrow(/holds no conversation "c9"/);
    await expect(conversations.setModel("c9", null)).rejects.toThrow(/holds no conversation "c9"/);
    await expect(conversations.setThinkingLevel("c9", "high")).rejects.toThrow(/holds no conversation "c9"/);
  });
});

describe("the conversations under a value of chat_save_turns that the cap does not take", () => {
  test("fail to open, and so does each change, leaving the state as it is", async () => {
    const { core, conversations } = await opened({ conversations: { c1: three } }, "Inf");

    await expect(conversations.opened).rejects.toThrow(/chat_save_turns is "Inf"/);
    await expect(conversations.addMessage("c1", newMessage("u4", "user"))).rejects.toThrow(/chat_save_turns is "Inf"/);
    expect(stateIn(core).conversations.c1).toEqual(three);
  });
});

describe("the ids that the conversations mint", () => {
  test("come from core's mintId(), and a new conversation's is one that no conversation holds", async () => {
    const { core, conversations } = await opened({ conversations: { c1: three } }, 4);
    const mint = vi.spyOn(core, "mintId");

    const added = await conversations.addConversation("New conversation");

    const [taken] = mint.mock.calls[0] ?? [];
    expect(mint).toHaveReturnedWith(added);
    expect(Object.keys(stateIn(core).conversations)).toEqual(["c1", added]);
    expect([taken?.("c1"), taken?.("c2")]).toEqual([true, false]);
  });

  test("give a new message an id that no message of its conversation holds, in the state or in the memory", async () => {
    const { core, conversations } = await opened({ conversations: { c1: three, c2: conversation(message("x1", "user")) } }, 4);
    await conversations.opened;
    const mint = vi.spyOn(core, "mintId");

    await conversations.addMessage("c1", newMessage("u4", "user"));
    await conversations.compactConversation("c1", newMessage("s1", "summary"), "u3");

    // The cap of 4 cut u1 from the state into the memory, and x1 is a message
    // of another conversation.
    expect(mint).toHaveBeenCalledTimes(2);
    for (const [taken] of mint.mock.calls) {
      expect([taken("u1"), taken("a3"), taken("x1"), taken("u9")]).toEqual([true, true, false, false]);
    }
    expect(mint).toHaveNthReturnedWith(1, idOf(conversations.get("c1"), "u4"));
    expect(mint).toHaveNthReturnedWith(2, idOf(conversations.get("c1"), "s1"));
  });

  test("check the memory alone under a cap of 0, which holds every conversation", async () => {
    const { core, conversations } = await opened({ conversations: { c1: three } }, 0);
    await conversations.opened;
    const mint = vi.spyOn(core, "mintId");

    const added = await conversations.addConversation("New conversation");
    await conversations.addMessage("c1", newMessage("u4", "user"));

    const [ofConversation, ofMessage] = mint.mock.calls.map(([taken]) => taken);
    expect([ofConversation?.("c1"), ofConversation?.("c2")]).toEqual([true, false]);
    expect([ofMessage?.("u1"), ofMessage?.("u9")]).toEqual([true, false]);
    expect(Object.keys(conversations.all())).toEqual(["c1", added]);
    expect(names(conversations.get("c1")).at(-1)).toBe("u4");
  });
});

describe("what the memory keeps of a message", () => {
  const reasoning = { reasoning: ["Count the blocks."], reply: { role: "assistant" } };

  test("comes with a message that addMessage() adds, and grows through keep()", async () => {
    const { conversations } = await opened({ conversations: { c1: conversation(message("u1", "user")) } });

    await conversations.addMessage("c1", newMessage("a1", "assistant"), reasoning);
    const a1 = idOf(conversations.get("c1"), "a1");
    conversations.keep("c1", a1, { failure: "The call failed." });

    expect(conversations.kept("c1", a1)).toEqual({ ...reasoning, failure: "The call failed." });
    expect(conversations.kept("c1", "u1")).toBeUndefined();
    expect(() => {
      conversations.keep("c1", "a9", { failure: "No such message." });
    }).toThrow(/holds no message "a9"/);
  });

  test("stays with the messages that the cap cuts from the state into the memory", async () => {
    const { core, conversations } = await opened({ conversations: { c1: three } }, 4);

    await conversations.addMessage("c1", newMessage("u4", "user"), { failure: "Kept." });
    const u4 = idOf(conversations.get("c1"), "u4");
    await conversations.addMessage("c1", newMessage("a4", "assistant"));
    await conversations.addMessage("c1", newMessage("u5", "user"));
    await conversations.addMessage("c1", newMessage("a5", "assistant"));
    await conversations.addMessage("c1", newMessage("u6", "user"));

    expect(names(stateIn(core).conversations.c1)).toEqual(["u5", "a5", "u6"]);
    expect(conversations.kept("c1", u4)).toEqual({ failure: "Kept." });
  });

  test("goes with a conversation that the state no longer holds, whoever removed it", async () => {
    const { core, conversations } = await opened({ conversations: { c1: conversation(message("u1", "user")) } });
    await conversations.addMessage("c1", newMessage("a1", "assistant"), reasoning);
    const a1 = idOf(conversations.get("c1"), "a1");
    expect(conversations.kept("c1", a1)).toEqual(reasoning);

    // The assistant's steps have the id of its plugin class as their origin.
    const origin = id("blockr.assistant", "assistant_plugin");
    await core.commands.run(id("blockr.assistant", "remove_conversation"), { conversation: "c1" }, origin);
    await core.commands.run(id("blockr.assistant", "add_conversation"), { id: "c1", title: "Again" }, origin);

    expect(conversations.kept("c1", a1)).toBeUndefined();
  });

  test("goes with the messages that a summary replaces", async () => {
    const { conversations } = await opened({ conversations: { c1: conversation(message("u1", "user")) } });
    await conversations.addMessage("c1", newMessage("a1", "assistant"), reasoning);
    await conversations.addMessage("c1", newMessage("u2", "user"), { failure: "Kept." });
    const a1 = idOf(conversations.get("c1"), "a1");
    const u2 = idOf(conversations.get("c1"), "u2");

    await conversations.compactConversation("c1", newMessage("s1", "summary"), u2);

    expect(conversations.kept("c1", a1)).toBeUndefined();
    expect(conversations.kept("c1", u2)).toEqual({ failure: "Kept." });
  });

  test("goes with a conversation that the memory removes under a cap of 0", async () => {
    const { conversations } = await opened({ conversations: { c1: conversation(message("u1", "user")) } }, 0);
    await conversations.addMessage("c1", newMessage("a1", "assistant"), reasoning);
    const a1 = idOf(conversations.get("c1"), "a1");
    expect(conversations.kept("c1", a1)).toEqual(reasoning);

    await conversations.removeConversation("c1");

    expect(conversations.kept("c1", a1)).toBeUndefined();
  });
});

describe("whoever follows the conversations", () => {
  test("hears each change of the state and of the memory, until it stops following", async () => {
    const { conversations } = await opened({ conversations: { c1: conversation(message("u1", "user")) } });
    let heard = 0;
    const stop = conversations.subscribe(() => {
      heard += 1;
    });

    await conversations.addMessage("c1", newMessage("a1", "assistant"));
    const afterMessage = heard;
    conversations.keep("c1", idOf(conversations.get("c1"), "a1"), { failure: "The call failed." });
    const afterKeep = heard;
    stop();
    await conversations.addMessage("c1", newMessage("u2", "user"));

    expect(afterMessage).toBeGreaterThan(0);
    expect(afterKeep).toBeGreaterThan(afterMessage);
    expect(heard).toBe(afterKeep);
  });

  test("hears each change of the memory alone where chat_save_turns is 0", async () => {
    const { conversations } = await opened({ conversations: {} }, 0);
    await conversations.opened;
    let heard = 0;
    conversations.subscribe(() => {
      heard += 1;
    });

    const added = await conversations.addConversation("Sales");
    await conversations.addMessage(added, newMessage("u1", "user"));

    expect(heard).toBe(2);
    expect(names(conversations.all()[added])).toEqual(["u1"]);
  });

  test("gets the same object from all() until something of it changes, and the same conversation while that conversation stays as it was", async () => {
    const { core, conversations } = await opened({ conversations: { c1: three, c2: conversation(message("u9", "user")) } }, 4);
    await conversations.opened;
    const before = conversations.all();

    expect(conversations.all()).toBe(before);
    await core.commands.run(id("blockr.core", "add_stack"), { name: "Unrelated" }, "user");
    expect(conversations.all()).toBe(before);

    await conversations.addMessage("c1", newMessage("u4", "user"));
    const after = conversations.all();
    expect(after).not.toBe(before);
    expect(after.c2).toBe(before.c2);
    expect(names(after.c1)).toEqual(["u1", "a1", "u2", "a2", "u3", "a3", "u4"]);
    expect(conversations.all().c1).toBe(after.c1);
  });

  test("reads a message that addMessage() adds with what the memory keeps of it, as soon as the message shows", async () => {
    const { conversations } = await opened({ conversations: { c1: conversation(message("u1", "user")) } });
    await conversations.opened;
    const seen: unknown[] = [];
    conversations.subscribe(() => {
      const added = conversations.all().c1?.messages.find((m) => nameOf(m) === "a1");
      if (added !== undefined) seen.push(conversations.kept("c1", added.id));
    });

    await conversations.addMessage("c1", newMessage("a1", "assistant"), { reasoning: ["Count."] });

    expect(seen[0]).toEqual({ reasoning: ["Count."] });
  });
});
