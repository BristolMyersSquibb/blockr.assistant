// The module of the assistant's plugin class, assistant_plugin of
// blockr.assistant, which blockr.assistant lists in R with the class's id.
// Its default export is the class without its id
// (https://github.com/BristolMyersSquibb/blockr/wiki/Rewrite-1.1.12#a-plugin).
// - The class keeps the assistant's state, its conversations, which
//   ../../state defines. It gives core the schema of the state, which the
//   build generates from the state's types, and the default of the state,
//   which holds no conversation. The class is at version 1, with no `migrate`
//   until a version 2 needs one, and no `update`, since nothing in the state
//   names one of core's objects
//   (https://github.com/BristolMyersSquibb/blockr/wiki/Rewrite-1.4.3#the-schema-the-default-and-the-version).
// - It gives core the assistant's commands, which ../../commands defines and
//   core registers with the class, under the class's package.
// - Its start opens the assistant of the board that opens (../../assistant),
//   so that a turn goes on once the panel closes
//   (https://github.com/BristolMyersSquibb/blockr/wiki/Rewrite-1.1.12#running-a-plugin).
//   The assistant holds the conversations (../../conversations), the skills
//   that R lists (../../skills), the template that R reads and what each call
//   tells the model (../../prompt), and the turns (../../turns).
// - Its `ui`, which every frontend places for the assistant, draws the chat
//   (../../chat) in React, on the one copy of React that core puts on the
//   page, in a root of its own, which reactModule() of core's React SDK
//   mounts.
//   Its stylesheet, ./index.css, is bundled beside the module, where core
//   finds it.

import type { JsonSchema, PluginClass } from "@blockr/core";
import { reactModule } from "@blockr/core/react";
// The schema of the class's state is the file that the build writes for R,
// beside the bundle.
// eslint-disable-next-line no-restricted-imports
import schema from "../../../inst/js/assistant_plugin.schema.json" with { type: "json" };
import { openAssistant } from "../../assistant/index.ts";
import { Panel } from "../../chat/index.ts";
import { assistantCommands } from "../../commands/index.ts";

export const api = 1;

export default {
  ui: reactModule(Panel),
  // TypeScript gives the objects in the JSON's arrays properties that may be
  // undefined, which no Json has, so it does not take the schema for a Json,
  // though it is one.
  state: { schema: schema as unknown as JsonSchema, default: { conversations: {} } },
  commands: assistantCommands,
  start({ core, signal }) {
    openAssistant(core, signal);
    return undefined;
  },
} satisfies Omit<PluginClass, "id">;
