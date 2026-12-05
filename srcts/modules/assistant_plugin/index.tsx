/**
 * The module of the plugin class assistant_plugin of blockr.assistant.
 * Its default export is the class without its id
 * (https://github.com/BristolMyersSquibb/blockr/wiki/Rewrite-1.1.12#a-plugin).
 * An app runs the assistant if blockr.assistant is available, unless the app
 * narrows its plugins.
 * Every frontend places the assistant's chat as it places any plugin whose
 * class has a `ui`, and core mounts the chat there with mountPlugin().
 * The client guide of blockr.assistant follows what the class starts: the
 * assistant of each board, its turns, its tools and its chat
 * (https://bristolmyerssquibb.github.io/blockr.assistant/dev/articles/client.html).
 * @module
 */

import type { JsonSchema, PluginClass } from "@blockr/core";
import { reactModule } from "@blockr/core/react";
// The schema of the class's state is the file that the build writes for R,
// beside the bundle.
// eslint-disable-next-line no-restricted-imports
import schema from "../../../inst/js/assistant_plugin.schema.json" with { type: "json" };
import { openAssistant } from "../../assistant/index.ts";
import { Panel } from "../../chat/index.ts";
import { assistantCommands } from "../../commands/index.ts";

/**
 * The major version of core's JS API that the module was built against.
 * Core checks it as it loads the module.
 */
export const api = 1;

/**
 * The plugin class without its id: its `ui`, its state, its commands and its
 * start.
 * R gives the class its version, 1.
 * The class has no `migrate` until a version 2 needs one.
 * It has no `update` either, since nothing in the state names one of core's
 * objects
 * (https://github.com/BristolMyersSquibb/blockr/wiki/Rewrite-1.4.3#the-schema-the-default-and-the-version).
 */
export default {
  /**
   * The assistant's chat, which every frontend places for the assistant.
   * The chat draws in React, on the one copy of React that core puts on the
   * page.
   * The function reactModule() of core's React SDK mounts it in a root of its
   * own.
   * The build bundles its stylesheet beside the module, where core finds it.
   */
  ui: reactModule(Panel),
  /**
   * The assistant's state, its conversations.
   * The board holds the state under the class's package and id.
   */
  state: {
    // TypeScript gives the objects in the JSON's arrays properties that may be
    // undefined, which no Json has, so it does not take the schema for a Json,
    // though it is one.
    /**
     * The JSON Schema of the state.
     * The build generates it from the state's types, and writes it beside the
     * module, where R reads it too.
     */
    schema: schema as unknown as JsonSchema,
    /** The state that the assistant starts with on a board that opens without it. */
    default: {
      /**
       * The conversations by their ids.
       * The default holds none.
       */
      conversations: {},
    },
  },
  /**
   * The assistant's commands, one for each change to its state.
   * Core registers them with the class, under the class's package.
   */
  commands: assistantCommands,
  /**
   * Opens the assistant of the board that opens.
   * The assistant lasts until the next board opens, when the signal aborts.
   * It runs each turn from here, rather than from the chat, so that a turn goes
   * on when the chat's panel closes
   * (https://github.com/BristolMyersSquibb/blockr/wiki/Rewrite-1.1.12#running-a-plugin).
   */
  start({ core, signal }) {
    openAssistant(core, signal);
    return undefined;
  },
} satisfies Omit<PluginClass, "id">;
