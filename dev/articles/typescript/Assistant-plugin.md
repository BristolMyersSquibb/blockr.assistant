# Assistant plugin

The module of the plugin class `assistant_plugin`. Its start opens the
assistant of each board, and its `ui` draws the chat.

## assistant_plugin

The module of the plugin class assistant_plugin of blockr.assistant. Its
default export is the class without its id
(<https://github.com/BristolMyersSquibb/blockr/wiki/Rewrite-1.1.12#a-plugin>).
An app runs the assistant if blockr.assistant is available, unless the
app narrows its plugins. Every frontend places the assistant’s chat as
it places any plugin whose class has a `ui`, and core mounts the chat
there with mountPlugin(). The client guide of blockr.assistant follows
what the class starts: the assistant of each board, its turns, its tools
and its chat
(<https://bristolmyerssquibb.github.io/blockr.assistant/dev/articles/client.html>).

### api

> `const` **api**: `1` = `1`

Defined in:
[srcts/modules/assistant_plugin/index.tsx:29](https://github.com/BristolMyersSquibb/blockr.assistant/blob/a654ffccf468282698c9fc64f0df683473eb0b3c/srcts/modules/assistant_plugin/index.tsx#L29)

The major version of core’s JS API that the module was built against.
Core checks it as it loads the module.

------------------------------------------------------------------------

### default

> **default**: `object`

Defined in:
[srcts/modules/assistant_plugin/index.tsx:40](https://github.com/BristolMyersSquibb/blockr.assistant/blob/a654ffccf468282698c9fc64f0df683473eb0b3c/srcts/modules/assistant_plugin/index.tsx#L40)

The plugin class without its id: its `ui`, its state, its commands and
its start. R gives the class its version, 1. The class has no `migrate`
until a version 2 needs one. It has no `update` either, since nothing in
the state names one of core’s objects
(<https://github.com/BristolMyersSquibb/blockr/wiki/Rewrite-1.4.3#the-schema-the-default-and-the-version>).

#### Type Declaration

| Name | Type | Default value | Description | Defined in |
|----|----|----|----|----|
|  `ui` | `object` | \- | The assistant’s chat, which every frontend places for the assistant. The chat draws in React, on the one copy of React that core puts on the page. The function reactModule() of core’s React SDK mounts it in a root of its own. The build bundles its stylesheet beside the module, where core finds it. | [srcts/modules/assistant_plugin/index.tsx:49](https://github.com/BristolMyersSquibb/blockr.assistant/blob/a654ffccf468282698c9fc64f0df683473eb0b3c/srcts/modules/assistant_plugin/index.tsx#L49) |
|  `state` | `object` | \- | The assistant’s state, its conversations. The board holds the state under the class’s package and id. | [srcts/modules/assistant_plugin/index.tsx:54](https://github.com/BristolMyersSquibb/blockr.assistant/blob/a654ffccf468282698c9fc64f0df683473eb0b3c/srcts/modules/assistant_plugin/index.tsx#L54) |
| `state.schema` | [`Readonly`](https://www.typescriptlang.org/docs/handbook/utility-types.html#readonlytype)\<[`Record`](https://www.typescriptlang.org/docs/handbook/utility-types.html#recordkeys-type)\<`string`, `Json`\>\> | \- | The JSON Schema of the state. The build generates it from the state’s types, and writes it beside the module, where R reads it too. | [srcts/modules/assistant_plugin/index.tsx:63](https://github.com/BristolMyersSquibb/blockr.assistant/blob/a654ffccf468282698c9fc64f0df683473eb0b3c/srcts/modules/assistant_plugin/index.tsx#L63) |
| `state.default` | `object` | \- | The state that the assistant starts with on a board that opens without it. | [srcts/modules/assistant_plugin/index.tsx:65](https://github.com/BristolMyersSquibb/blockr.assistant/blob/a654ffccf468282698c9fc64f0df683473eb0b3c/srcts/modules/assistant_plugin/index.tsx#L65) |
| `state.default.conversations` | `object` | `{}` | The conversations by their ids. The default holds none. | [srcts/modules/assistant_plugin/index.tsx:70](https://github.com/BristolMyersSquibb/blockr.assistant/blob/a654ffccf468282698c9fc64f0df683473eb0b3c/srcts/modules/assistant_plugin/index.tsx#L70) |
|  `commands` | readonly `Command`\<`Json`, `unknown`\>\[\] | `assistantCommands` | The assistant’s commands, one for each change to its state. Core registers them with the class, under the class’s package. | [srcts/modules/assistant_plugin/index.tsx:77](https://github.com/BristolMyersSquibb/blockr.assistant/blob/a654ffccf468282698c9fc64f0df683473eb0b3c/srcts/modules/assistant_plugin/index.tsx#L77) |
| `start` | (`__namedParameters`) =\> `undefined` | \- | Opens the assistant of the board that opens. The assistant lasts until the next board opens, when the signal aborts. It runs each turn from here, rather than from the chat, so that a turn goes on when the chat’s panel closes (<https://github.com/BristolMyersSquibb/blockr/wiki/Rewrite-1.1.12#running-a-plugin>). | [srcts/modules/assistant_plugin/index.tsx:85](https://github.com/BristolMyersSquibb/blockr.assistant/blob/a654ffccf468282698c9fc64f0df683473eb0b3c/srcts/modules/assistant_plugin/index.tsx#L85) |
