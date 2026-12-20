// The tool that reads one of the app's plugins: get_plugin_state, which takes
// the place of today's describe_extension. The Plugins section of the system
// prompt and the tool board list the plugins
// (https://github.com/BristolMyersSquibb/blockr/wiki/Rewrite-1.4.2#the-tools).
// - It leaves out the assistant's own plugin, since its state holds the
//   conversations, and the model has its own conversation already.
// - It gives a plugin's state, bounded at assistant_state_max_chars as
//   get_block bounds a block's, with the schema in full.
// - It gives the id of each plugin's class as JSON holds it, a record of the
//   class's package and the class's id within it, and get_plugin_state takes
//   the id in that form. The board holds a plugin's state under the package
//   and then under the class's id.

import type { Json, PluginClassId } from "@blockr/core";
import { own } from "@blockr/core/util";
import { object } from "../commands/index.ts";
import { idOf, idSchema } from "../ids/index.ts";
import type { IdRecord } from "../ids/index.ts";
import { assistantClassId } from "../state/index.ts";
import { readToolCap } from "./caps.ts";
import { skillsNaming } from "./context.ts";
import type { ToolContext } from "./context.ts";
import { bounded } from "./cut.ts";
import { noPlugin } from "./failures.ts";
import { json, tool } from "./tool.ts";
import type { Tool } from "./tool.ts";

export function pluginTools(context: ToolContext): Tool[] {
  const { core } = context;
  const assistant = assistantClassId(core);

  // The id of the plugin's class, as core gives it, and the plugin's name,
  // where the app runs the plugin and the model may read it.
  const named = (given: IdRecord): { readonly id: PluginClassId; readonly name: string } => {
    const id = idOf(core, given);
    const plugin = id === undefined || id === assistant ? undefined : core.plugins.appPlugins().get(id);
    if (id === undefined || plugin === undefined) throw new Error(noPlugin(given));
    return { id, name: plugin.name };
  };

  // The schema of the state of the plugin's class, which the class may lack.
  const schema = (id: PluginClassId): Json => core.plugins.pluginClass(id).state?.schema ?? null;

  return [
    tool<{ readonly id: IdRecord }>({
      name: "get_plugin_state",
      description:
        "Give one plugin's state, with the JSON Schema that describes it, whose descriptions say what each part means, and the skills that name the plugin's class. The plugin's own commands change its state, and so does blockr.core::set_plugin_state, by that schema. A skill named here says how to use the plugin; load one with read_skill.",
      parameters: object({ id: idSchema("The id of the plugin's class, as the Plugins section or the tool board gives it.") }, ["id"]),
      run: async ({ id: given }) => {
        const { id } = named(given);
        const [skills, max] = await Promise.all([skillsNaming(context, "plugins", id), readToolCap(core, "assistant_state_max_chars")]);
        // The plugin as it is once the skills and the cap are read.
        const { name } = named(given);
        const described: Record<string, Json> = {
          id,
          name,
          state: bounded(own(own(core.store.board().plugins, id.package) ?? {}, id.id) ?? null, max),
          schema: schema(id),
          ...(skills.length === 0 ? {} : { skills }),
        };
        return json(described);
      },
    }),
  ];
}
