# The client of blockr.assistant

The client of blockr.assistant is the TypeScript in `srcts/`. Its build
writes the files that the page loads into `inst/js`. The client is the
assistant itself. Its agent loop runs in the browser, calls the model
and runs the tools on the board through core’s JS API. Its chat draws in
the browser too. R answers the requests that need R: a block’s result,
the model’s own R code, the skills, the template of the system prompt
and the model settings.

This guide maps the source and follows how the assistant opens with each
board, how a turn runs, what the tools do and how the chat draws. For
each module, it names the entry point, the data that the module holds,
the modules that it calls and the tests that show how it behaves. The
[TypeScript
reference](https://bristolmyerssquibb.github.io/blockr.assistant/dev/articles/typescript/index.md)
holds the one module that core mounts, the module of the plugin class
`assistant_plugin`. The design is in the pages of blockr’s rewrite
[State in
JS](https://github.com/BristolMyersSquibb/blockr/wiki/Rewrite-1), from
[Assistant as a
plugin](https://github.com/BristolMyersSquibb/blockr/wiki/Rewrite-1.4)
on. The page [Choosing the
libraries](https://github.com/BristolMyersSquibb/blockr/wiki/Rewrite-1.4.6)
says why the agent loop runs on pi and the chat on assistant-ui. The
assistant builds on core’s client, and this guide links core’s guides
for what they describe. The guide [The client of
blockr.core](https://bristolmyerssquibb.github.io/blockr.core/dev/articles/client.html)
lists core’s guides and maps core’s source.

## The source

Each directory of `srcts/` is a module. A lint rule in
[`eslint.config.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/eslint.config.ts)
has every file outside a module import it through its `index.ts`, so the
`index.ts` of a module names what it offers. The directory `modules/` is
the exception, since it holds the module that core mounts. Only the
tests and their helpers import that module, to start it as core would.

### The plugin and its turns

| Directory | What it holds |
|----|----|
| [`modules/assistant_plugin/`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/modules/assistant_plugin) | The module of the plugin class `assistant_plugin`, which core mounts, with its stylesheet. |
| [`assistant/`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/assistant) | The assistant of the open board, which the class’s start opens as each board opens. |
| [`turns/`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/turns) | The turns, one at a time on the board, and how each prepares its calls. |
| [`loop/`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/loop) | The loop, which runs a turn on pi’s agent loop, and makes the calls that write a summary or a title. Apart from the tests and their helpers, it is the only code that imports pi. |
| [`compaction/`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/compaction) | The summaries that take the place of a conversation’s older messages. |
| [`titles/`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/titles) | The titles of the conversations, which the model writes in a call beside the turns. |
| [`notes/`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/notes) | The notes of what others changed in the board since a conversation’s previous call. |
| [`notifications/`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/notifications) | The errors and warnings that the assistant raises from the class’s start. |

### The tools and what a call sends

| Directory | What it holds |
|----|----|
| [`tools/`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/tools) | The read tools, and the edit tool with `undo_edit`. |
| [`prompt/`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/prompt) | What each call tells the model: the system prompt, written from the template, and the message of the app’s, with the board and what the user has on screen. |
| [`skills/`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/skills) | The skills that R lists for the open board, and the text of each, which R reads. |
| [`requests/`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/requests) | What the plugin sends with its requests, and what it reads of R’s answers and failures. |
| [`ids/`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/ids) | How the assistant writes and reads the ids of what packages define, such as commands. |

### The conversations

| Directory | What it holds |
|----|----|
| [`state/`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/state) | The types of the assistant’s state, from which the build generates its schema, and how the assistant reads the state. |
| [`commands/`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/commands) | The assistant’s commands, one for each change to its state. |
| [`conversations/`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/conversations) | The one way in which the loop and the chat change a conversation, and the plugin’s memory, which holds what the state leaves out. |
| [`attachments/`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/attachments) | The files that the chat takes, and how the browser reads them. |

### The deployment and the key

| Directory | What it holds |
|----|----|
| [`deployment/`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/deployment) | What a deployment chooses through the assistant’s blockr options: where the calls go, how they are authenticated and which models it offers. |
| [`blockr-options/`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/blockr-options) | How the assistant reads the number that a blockr option holds. |
| [`models/`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/models) | The models that the assistant offers, and the base URL’s list of models. |
| [`model-settings/`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/model-settings) | The settings of models that a deployment gives in a YAML file. |
| [`thinking-levels/`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/thinking-levels) | The thinking levels that the chat offers for a conversation’s next turn. |
| [`gateways/`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/gateways) | The headers that a request to Vercel’s AI Gateway leaves out. |
| [`visitor-key/`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/visitor-key) | The visitor’s own key, and the entry of the browser’s local storage that keeps it. |
| [`openrouter/`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/openrouter) | OpenRouter’s login, which gives the visitor a key, and the page that the login calls back. |

### The chat, the build and the tests

| Directory | What it holds |
|----|----|
| [`chat/`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/chat) | The chat, which the class’s `ui` draws in React, on assistant-ui’s runtime and blockr.ui’s components. |
| [`build/`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/build) | The build, and the licenses of the packages that npm installs without one. |
| [`testing/`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/testing) | The helpers of the tests: the plugin class on core’s CoreApi for tests, the mock of the APIs and the record of spans. |

The R side of the package is small. The constructor
[`new_assistant_plugin()`](https://bristolmyerssquibb.github.io/blockr.assistant/dev/reference/new_assistant_plugin.md)
makes the plugin, in
[`R/assistant-plugin.R`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/R/assistant-plugin.R).
The method of
[`plugin_requests()`](https://bristolmyerssquibb.github.io/blockr.core/reference/request-types.html)
for the class answers the assistant’s requests, in
[`R/plugin-requests.R`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/R/plugin-requests.R).
The generic
[`describe_result()`](https://bristolmyerssquibb.github.io/blockr.assistant/dev/reference/describe_result.md)
writes what the model reads of a block’s result.

### What the build writes

The build, `npm run build`, runs
[`srcts/build/build.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/build/build.ts).
It writes `inst/js`, which git keeps, since `R CMD check` and CRAN do
not run Node. CI runs the build again, and fails if the build changes a
file in `inst/`. The build owns `inst/js`, and empties it first.

| File | What the build writes it from | Who reads it |
|----|----|----|
| `assistant_plugin.js` | `srcts/modules/assistant_plugin/index.tsx`, unminified, through the build preset of `@blockr/core/build` | Core, which loads it as the module of the plugin class |
| `assistant_plugin.css` | `srcts/modules/assistant_plugin/index.css`, unminified | Core, which puts it on the page with the module |
| `assistant_plugin.schema.json` | The type `AssistantState` of `srcts/state/types.ts`, through `typeSchemas()` of `@blockr/core/build` | The module, as the schema of its class’s state, and R, which writes the state by it |
| `pi-<hash>.js` | `srcts/loop/vendor.ts`, minified: pi’s agent loop, its models and providers, and its catalogs of OpenAI’s and Anthropic’s models | The loop, which the page imports as the chat first mounts |
| `api-anthropic-messages-<hash>.js`, `api-openai-completions-<hash>.js`, `api-openai-responses-<hash>.js` | The files `srcts/loop/vendor-*.ts` of the three APIs, minified, each with pi’s code for its API | The loop, which imports the file of the deployment’s API alone |
| `catalog-openrouter-<hash>.js`, `catalog-vercel-<hash>.js` | `srcts/loop/vendor-openrouter.ts` and `srcts/loop/vendor-vercel.ts`, minified | The loop, which imports one of them if the base URL is that gateway’s |
| `chat-<hash>.js` | `srcts/chat/vendor.ts`, minified: assistant-ui, its Markdown, remark-gfm, and the icons of Lucide that the chat draws | The chat, which imports it as it first mounts |
| `openrouter.html` | `srcts/openrouter/openrouter.html`, with its script tag pointed at `openrouter-<hash>.js` | The window of OpenRouter’s login, which OpenRouter sends back to it |
| `openrouter-<hash>.js` | `srcts/openrouter/callback.ts`, unminified | `openrouter.html` |
| `preload.json` | What each file imports up front, through `staticImports()` of `@blockr/ui/build` | Core’s R code, which names those files in the head of the page |
| `LICENSES` | The npm packages whose code the files hold, through `licenses()` of `@blockr/ui/build` | The readers of the package |

The build preset leaves each import of React, of blockr.ui’s components
and of core’s React SDK as it is, for the page’s import map, so no file
holds them. The vendor check of `@blockr/ui/build` fails the build if
the module’s bundle would hold code from `node_modules`. So the module
holds only the assistant’s own code, and a page whose frontend never
shows the chat does not load pi or assistant-ui. The check of
blockr.ui’s theme, `themeCheck()`, runs on the stylesheet and on the
code. The page names each hashed file by its hash, so that no browser
runs an old copy from its cache.

Another script, `npm run docs`, writes the TypeScript reference into
`vignettes/articles/typescript`, which git ignores. Core’s guide [The
build and the
tests](https://bristolmyerssquibb.github.io/blockr.core/dev/articles/build-and-tests.html)
describes the preset, the schemas and the preloads.

## Opening the assistant

Core opens the assistant of each board through the class’s start, and
the chat finds it through the CoreApi that core gives both:

``` mermaid
sequenceDiagram
    participant R as R
    participant C as Core
    participant F as The frontend
    participant P as The chat's panel
    participant A as The assistant
    R->>C: The page, with<br>the class's module
    C->>C: Loads assistant_plugin.js,<br>registers the commands
    C->>F: Opens a board
    F->>C: mountPlugin()
    C->>P: Renders the class's ui
    P->>P: Imports the chat's libraries<br>and pi's bundle
    C->>A: The class's start
    A->>R: list_skills, read_template,<br>read_model_settings
    A-->>P: The assistant
    P->>A: Loads pi's catalogs
    P->>P: Draws the chat
```

1.  R serves the page, whose app runs the plugin class
    `assistant_plugin`. Core loads the module of the class,
    `assistant_plugin.js`, before it opens a board. It registers the
    class’s commands under the package blockr.assistant, and puts
    `assistant_plugin.css` on the page.
2.  Core opens a board, and the frontend draws it. The frontend places
    the chat as it places any plugin whose class has a `ui`, through
    `mountPlugin()`.
3.  Core renders the class’s `ui`, the chat’s panel, in the element that
    the frontend gives. The panel waits for the assistant of the board.
    Meanwhile it has the page import the chat’s libraries,
    `chat-<hash>.js`, and pi’s bundle, `pi-<hash>.js`.
4.  Once the frontend has drawn the board, core calls the class’s start.
    The start gets the board’s CoreApi and a signal, which aborts when
    the next board opens.
5.  The start opens the assistant of the board, and the assistant makes
    its parts:
    - It reads the deployment’s blockr options. If the deployment keeps
      the visitor’s key in the browser, the assistant reads the key from
      the browser’s entry first.
    - The conversations read the cap that the blockr option
      `chat_save_turns` sets, and cut each conversation in the state to
      that cap.
    - The skills, the template and the model settings each send their
      request to R, once: `list_skills`, `read_template` and
      `read_model_settings`.
    - The models ask the base URL for its list of models, if the
      deployment names none.
    - The notes start to follow the store.
    - It makes the compaction, the turns with their tools, the titles
      and the thinking levels.
6.  The panel gets the assistant. Once the assistant has read the base
    URL, the panel has it load pi’s catalogs for that URL. It also has
    the page start to import pi’s code for the deployment’s API, so that
    the first call does not wait for it.
7.  The panel draws the chat once the catalogs have loaded, or failed
    to, so that the footer knows the thinking levels of each model as it
    first draws.

When the next board opens:

1.  Core aborts the old board’s signal, and the old board’s assistant
    writes nothing more. Core also ends the frontend, with the chat’s
    panel and everything else that the frontend mounted.
2.  The new board’s frontend mounts a new panel through `mountPlugin()`,
    on the new board’s CoreApi.
3.  Core calls the class’s start again, which opens the new board’s
    assistant.
4.  The new panel gets that assistant, and draws the chat as steps 6 and
    7 above describe.

The visitor’s key and OpenRouter’s login stay, since the page keeps them
for the visitor rather than for the board.

The turns run from the class’s start, rather than from the chat, so that
a turn goes on when the chat’s panel closes. Core’s guide
[Plugins](https://bristolmyerssquibb.github.io/blockr.core/dev/articles/plugins.html#how-core-runs-the-apps-plugins)
describes how core runs the app’s plugins, and [Mounting
modules](https://bristolmyerssquibb.github.io/blockr.core/dev/articles/mounting-modules.html#mounting-a-plugins-ui)
how it mounts a plugin’s `ui`. The page [The assistant’s
chat](https://github.com/BristolMyersSquibb/blockr/wiki/Rewrite-1.4.4#the-panel)
gives the design of the panel.

## A turn

A turn is the model’s work on one message that the user sent, from the
first call to a reply that does not call a tool:

``` mermaid
sequenceDiagram
    participant U as The user
    participant Ch as The chat
    participant T as The turns
    participant L as The loop
    participant M as The model
    participant C as Core
    U->>Ch: Sends a message
    Ch->>C: add_conversation,<br>add_message
    Ch->>T: Asks for a turn
    T->>T: Takes the Web Lock,<br>prepares the calls
    T->>L: Runs the turn
    loop Each call
        L->>T: Before the call
        T->>C: compact_conversation,<br>add_message with the note
        L->>M: The call
        M-->>L: The reply streams
        L->>T: The reply
        T->>C: add_message,<br>add_usage
        L->>C: The tool calls
        T->>C: add_message<br>with the results
    end
    T->>T: Ends once a reply<br>does not call a tool
```

1.  The user sends a message in the chat. If no conversation is open,
    the chat adds one through the command `add_conversation`, titled
    “New conversation”. It adds the message through the command
    `add_message`.
2.  The chat asks the turns for a turn in the conversation.
3.  The turn starts only if no other turn runs on the board, in any
    conversation, since two turns would each edit the board under the
    other.
4.  The turn takes the tab’s Web Lock, which it holds until it ends,
    since Chrome freezes a background tab that holds none.
5.  The turn prepares its calls:
    - The calls go to the deployment’s base URL, in the API that it
      speaks, with the deployment’s key or the visitor’s.
    - They talk to the model that the conversation picked, if the
      deployment offers it, and to the default otherwise.
    - The model takes each setting from the deployment’s model settings,
      or else from pi’s catalogs, or else from the base URL’s list, or
      else from a default.
    - The thinking level comes from the conversation’s pick, or else
      from the model settings, as [Where the calls
      go](#where-the-calls-go) describes.
    - The loop comes from pi’s bundle, which the browser imports once.
6.  The loop runs the turn on pi’s agent loop. Before each call, it asks
    the turn for what goes before the call:
    1.  The compaction puts a summary in place of the older messages, if
        the conversation nears the model’s context window.
    2.  The turn adds the note of what others changed, if others changed
        the board’s blocks, links or stacks since the conversation’s
        previous call.
7.  The loop builds pi’s messages from the conversation as the plugin
    holds it then, and adds the message of the app’s after the last of
    them, for the call alone.
8.  The reply streams into the plugin’s memory, where the chat shows it.
9.  Once the call ends, the reply enters the conversation through
    `add_message`, and the turn adds the call’s tokens through
    `add_usage`.
10. The tools run the reply’s tool calls, and their results enter the
    conversation as one message of the role tool.
11. The loop makes the next call, until a reply does not call a tool.

When a turn ends in a conversation that is still titled “New
conversation”, and the model has replied in it, the titles have the
model write a title. The call for the title runs beside the turns, so
the next turn can start meanwhile. The page [The assistant’s
chat](https://github.com/BristolMyersSquibb/blockr/wiki/Rewrite-1.4.4#the-message-field-and-a-turn)
gives the design of a turn as the user sees it.

### What a call sends

Each call sends four parts, in this order:

1.  The tools’ definitions, which change only with a release of
    blockr.assistant.
2.  The system prompt, which the assistant writes once for each board:
    the template, the rules in
    [`rules.md`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/prompt/rules.md),
    a section on the app’s plugins and the board options that its
    packages define, and the Skills section.
3.  The conversation’s messages. If others changed the board since the
    conversation’s previous call, the last of the messages is the note
    of what they changed.
4.  The message of the app’s, which the conversation never keeps. It
    opens with a preamble that says that the app writes it. The Board
    section and the Focus section follow, as they stand when the call
    goes out.

So a provider’s prompt cache serves the tools, the system prompt and the
conversation so far, and reads only the message of the app’s and the
newest messages anew. On Anthropic’s models, pi puts the cache
breakpoint on the last message. That message is the message of the
app’s, so the loop moves the breakpoint to the end of the conversation
before it.

The Board section lists the board’s blocks, with their links and
statuses, its stacks, and the lines that the app’s plugins write about
their state. A plugin’s package writes those lines through a module
named `assistant` that it offers, which the assistant loads through
`CoreApi.module()`. The blockr option
`assistant_board_section_max_chars` caps the whole section. The section
fills the cap first with what a call most likely needs: the first line
of each plugin’s lines, the blocks that failed, the block that has
focus, the blocks that changed, and the blocks on screen. The Focus
section gives what the user has on screen, from `CoreApi.onScreen`, and
the block that has focus.

A deployment can name a Markdown file in the blockr option
`assistant_template`. That file, the deployment’s template, replaces
blockr.assistant’s own
[`template.md`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/prompt/template.md).
It keeps a section of blockr.assistant’s template by naming it, as
`<<role>>`, `<<build>>` or `<<style>>`, and adds text of its own around
the sections. The rules, the plugins and the skills follow the template,
whatever it holds. The page [The system
prompt](https://github.com/BristolMyersSquibb/blockr/wiki/Rewrite-1.4.5)
gives the design of each part.

### Stopping a turn, and what fails

The stop button and Escape stop the turn that runs:

1.  The chat aborts the turn’s signal.
2.  Pi stops the model’s stream, and each tool stops waiting, since it
    takes the signal. The edit tool is the exception once its commands
    run. Core runs them without a signal, so the tool waits until they
    settle, and returns whether they applied, without a review.
3.  What the reply streamed until then enters the conversation.
4.  Each tool call that has no result gets one that says that the user
    stopped the turn.

An edit that applied before the stop stays applied, and its tool tells
the model so. When the next board opens, core aborts the signal as well,
and the turn writes nothing more.

If a call fails, the turns raise the error `assistant_call_failed`,
which the chat shows above the message field. The turns withdraw it once
a later call succeeds. Some failures take a path of their own:

- If a call fails because the conversation outgrew the model’s context
  window, the compaction puts a summary in place, and the turn makes the
  call once more.
- If the base URL answers a call with 401 or 403, it refused the key. If
  the page could not read the answer, the turn has the models ask the
  base URL for its list with the same key, to tell a refused key from a
  lost connection. The chat asks for a visitor’s key again when the base
  URL refused it.
- If the provider refuses a call for a file that the user attached, the
  turn raises `assistant_attachment_refused` in place of
  `assistant_call_failed`, and the later calls of the conversation go
  without the file.

### The spans of a turn

The loop records the spans of a turn under the names that ellmer gives
the spans of a turn in R:

- The span `invoke_agent` covers the turn.
- Under it, pi records a span `chat <model>` for each call to the model.
- The span `execute_tool <tool>` covers each tool call. A tool runs its
  commands and sends its requests while its span is active, so core puts
  its own spans of them under the tool’s span.
- A summary and a title each run in an `invoke_agent` span of their own.

The spans go into core’s traces through the OpenTelemetry API that core
maps on the page. Core’s guide [Logging and
tracing](https://bristolmyerssquibb.github.io/blockr.core/dev/articles/logging-and-tracing.html#tracing)
describes how core records spans.

## The tools

The read tools read the board through CoreApi, in the browser, and send
R a request only for what needs R. The edit tools change the board
through core’s command registry and store.

| Tool | What it gives the model | Through |
|----|----|----|
| `list_blocks`, `describe_block`, `get_block_state`, `get_block_conditions` | The board’s blocks, one block with its state and conditions, a block’s state in full, and a block’s conditions | CoreApi |
| `list_links`, `list_stacks`, `describe_stack` | The links and the stacks | CoreApi |
| `list_block_types`, `describe_block_type` | The block classes of the block registry, with the JSON Schema of each class’s state | CoreApi |
| `list_commands`, `describe_command` | The commands that the app registers, other than the assistant’s own, with the JSON Schema of each command’s args | CoreApi |
| `list_plugins`, `get_plugin_state` | The app’s plugins, other than the assistant’s own, and a plugin’s state | CoreApi |
| `list_board_options` | The board options that the app’s packages define, with the value that the board holds | CoreApi |
| `get_block_result` | What [`describe_result()`](https://bristolmyerssquibb.github.io/blockr.assistant/dev/reference/describe_result.md) writes of a block’s result | The request `describe_result` |
| `inspect_results` | What the model’s own R code prints and draws, on the results of the blocks that it names | The request `inspect_results` |
| `read_skill` | A skill’s text, or a file that the skill bundles | The request `read_skill` |
| `edit` | Runs a batch of commands as one step of the assistant, and gives the review of the edit | The command registry |
| `undo_edit` | Takes back the assistant’s last undo step, and gives the review of the edit | The store |

A tool that fails resolves with the failure as its result, marked as an
error, so that the model reads why and can call again. Blockr options
cap what some tools return, such as `assistant_state_max_chars` for a
block’s state. Core first has R evaluate the blocks that a request
reads, even off screen. It sends the request only once each of those
blocks reads ready.

### The edit tool

The model changes the board through the edit tool alone:

``` mermaid
sequenceDiagram
    participant M as The model
    participant E as The edit tool
    participant C as Core
    participant R as R
    M->>E: edit, with a batch
    E->>C: Runs the batch<br>as one step
    C-->>E: The step's changes
    E->>C: A one-time evaluation
    C->>R: Evaluates the blocks
    E->>C: The request<br>describe_result
    C->>R: describe_result
    R-->>C: What describe_result()<br>writes of each result
    C-->>E: R's reply
    E-->>M: The review of the edit
```

1.  The model calls `edit` with a batch of commands, each named by its
    id as JSON holds it, a record of its package and its id within the
    package.
2.  The tool refuses three kinds of command: a command of the
    assistant’s own, core’s `set_plugin_state` for the assistant’s
    plugin, and a command that the app does not register.
3.  The tool runs the batch through `core.commands.run()`. That function
    plans the commands in order, each on the board as the earlier
    commands leave it. The store applies them all as one step of the
    assistant’s origin, the id of its plugin class, or applies none. If
    a command refuses, the tool returns the command’s index, its id and
    why, and the board stays as it was.
4.  The review of the edit takes the blocks that the step added or
    changed, every block downstream of them, and the blocks that feed
    the changed blocks.
5.  It brings those blocks up to date with one one-time evaluation.
6.  It sends the request `describe_result` for at most
    `assistant_review_max_blocks` of them, the changed blocks first.
7.  It gives the model each block’s status and what
    [`describe_result()`](https://bristolmyerssquibb.github.io/blockr.assistant/dev/reference/describe_result.md)
    wrote. For each block, it gives the conditions that were not there
    before the step, and every error of a block that failed. It also
    gives the state of each block that the step added, and the blocks,
    links and stacks that the step added or removed.

The tool `undo_edit` takes back the assistant’s last undo step through
`core.store.undo()` of the assistant’s origin, and returns the review of
the edit as well. That step may be another conversation’s, since every
conversation edits with the same origin. If a reply calls either tool,
pi runs all of the reply’s tool calls one after the other, in the
model’s order. So a read that the model put after an edit reads the
board after the edit. Core’s guides [Editing the
board](https://bristolmyerssquibb.github.io/blockr.core/dev/articles/editing-the-board.html),
[The command
registry](https://bristolmyerssquibb.github.io/blockr.core/dev/articles/command-registry.html)
and [The
store](https://bristolmyerssquibb.github.io/blockr.core/dev/articles/store.html#origins-and-undo-steps)
describe the steps, the batches and the undo steps. The page [The
assistant’s
tools](https://github.com/BristolMyersSquibb/blockr/wiki/Rewrite-1.4.2)
gives the design of each tool.

## The chat

The class’s `ui` is `reactModule(Panel)` of core’s React SDK, which
draws the panel in React, on the one copy of React that core puts on the
page. The panel waits for the assistant of the open board, and then
draws the chat. The chat runs on assistant-ui’s `ExternalStoreRuntime`,
a runtime over a store of the app’s own. The runtime displays the
assistant’s conversations. It draws with blockr.ui’s components, and
with assistant-ui for the transcript and the message field.

The chat follows the conversations, the turn that runs, the models
offered, the thinking levels, the visitor’s key and OpenRouter’s login,
each through a hook on React’s `useSyncExternalStore()`. It keeps only
what belongs to the screen:

- Which conversation is open, which the browser’s local storage keeps
  for a reload.
- The text that the user typed and did not send, which assistant-ui’s
  message field holds while the chat is mounted.
- The picks of the model and of the thinking level for the next
  conversation that it adds, which it holds for the board.

The parts of the chat:

- **The transcript** shows the open conversation. A conversation with no
  message shows the greeting, with three suggestions. A turn shows as
  one reply: its text as Markdown, its reasoning and its tool calls as
  rows that fold, and why it failed, if it failed. The rows of the edit
  tool and of `undo_edit` name the commands that the edit ran and each
  block of the review of the edit, with its status dot. A summary shows
  as one row, which folds.
- **The message field** sends with Enter, and brings back the user’s
  earlier messages with Up and Down. It takes files through Attach, a
  drop or a paste, and the slash commands, which it lists when the user
  types `/`. While a turn runs, the stop button takes the place of the
  send button in the turn’s conversation.
- **The drawer of conversations** opens over the chat from the footer.
  It lists the board’s conversations by when each was last updated,
  searches their titles, and renames and deletes them.
- **The footer** shows the button of the drawer, the model of the next
  turn, its thinking level and the meter of the tokens that the
  conversation spent.
- **The field for the visitor’s key** shows above the message field if
  the deployment leaves the key to the visitor, with OpenRouter’s login
  if the base URL is OpenRouter’s.
- **The notifications** about the plugin show above the message field,
  through `useNotified()` of core’s React SDK.

The slash commands:

| Command | What it does |
|----|----|
| `/compact` | Has the compaction write a summary of the open conversation. |
| `/clear` | Shows the greeting, as the drawer’s New does, so that the next message adds a new conversation. |
| `/undo` | Takes back the assistant’s last undo step, as `undo_edit` does, with no call to the model. |
| `/redo` | Applies again what the last undo took back, through `core.store.redo()`. |
| `/<skill>` | Has R read the skill’s text, and sends it with the rest of the line, as a message that starts a turn. |

The chat runs `/undo` inside the notes’ `asUser()`, so that the next
note counts the undo as the user’s. Core’s guide [The React
SDK](https://bristolmyerssquibb.github.io/blockr.core/dev/articles/react-sdk.html#making-a-module-from-a-component)
describes how a module draws in React. The page [The assistant’s
chat](https://github.com/BristolMyersSquibb/blockr/wiki/Rewrite-1.4.4)
gives the design of each part of the chat.

## The state and the plugin’s memory

The board holds the assistant’s state at
`/plugins/blockr.assistant/assistant_plugin`: its conversations, by
their ids. Each conversation holds its title, when it was last updated,
its messages, the tokens that its calls spent, and its picks of the
model and of the thinking level. The build generates the state’s JSON
Schema from the types in
[`srcts/state/types.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/state/types.ts).
The store checks the state against the schema after every change, and R
writes the state by the same file. The shape is the plugin’s own rather
than pi’s, so that nobody has to migrate saved boards when pi changes
its messages.

The assistant changes its state only through its own commands, which the
chat and the loop run through the conversations:

| Command | What it changes |
|----|----|
| `add_conversation` | Adds a conversation, with its title and its picks. |
| `rename_conversation` | Renames a conversation. |
| `remove_conversation` | Removes a conversation. |
| `add_message` | Adds a message to a conversation, and cuts the conversation to the cap. |
| `trim_conversations` | Cuts every conversation to the cap. |
| `compact_conversation` | Puts a summary in place of a conversation’s older messages. |
| `add_usage` | Adds the tokens of a call to a conversation’s usage. |
| `set_model` | Sets a conversation’s pick of the model. |
| `set_thinking_level` | Sets a conversation’s pick of the thinking level. |

The edit tool refuses these commands, and core’s command
`set_plugin_state` for the assistant’s plugin, so that the model does
not change the conversations. None of them takes an undo step, so that
no undo takes back a message or a pick. Each passes its preflight on a
locked board, since it changes the assistant’s own state alone, so a
reader of a locked board can still chat. Core’s guide
[Plugins](https://bristolmyerssquibb.github.io/blockr.core/dev/articles/plugins.html#a-plugins-state)
describes a plugin’s state and its commands. The page [The assistant’s
state](https://github.com/BristolMyersSquibb/blockr/wiki/Rewrite-1.4.3)
gives the design of the state and of the compaction.

The blockr option `chat_save_turns` caps the messages of each
conversation that the state keeps, since a board may land in a shared
file. The cap is 50 by default. A cap of 0 keeps the conversations out
of the state, and -1 keeps every message. The state keeps whole
exchanges, and the plugin’s memory keeps the messages that the cap cuts
while the board stays open. Under a cap of 0, the conversations change
only the plugin’s memory, and do not run the commands that write a
conversation.

The conversations mint an id through core’s `mintId()` for each
conversation and each message that they add. The id takes the shape that
the blockr option `rand_id` names. Core’s commands mint the ids of
blocks the same way. A new conversation’s id differs from the id of
every conversation. A new message’s id differs from the id of every
message of its conversation, in the state or in the memory.

The plugin’s memory keeps by message what the state leaves out:

- A reply’s reasoning, and the reply as pi wrote it, which the loop
  sends back to the model.
- The images of the tools’ results.
- The bytes of the files that the user attached.
- Why the turn that ended at the message failed.

The memory lasts while the board stays open. So a board that opens again
shows each file by its name, and the loop sends the model its name in
place of its content.

## Where the calls go

A deployment chooses where the calls go through blockr options:

| Blockr option | What it gives |
|----|----|
| `assistant_base_url` | The base URL that every call goes to, OpenAI’s API if it is unset. |
| `assistant_api` | The API that the base URL speaks, by pi’s name: `openai-responses` if it is unset, `openai-completions` or `anthropic-messages`. |
| `assistant_api_key` | The deployment’s key, or `none` for a base URL that needs no key. If it is unset, the visitor gives their own key. |
| `assistant_models` | The models offered, the first being the default. If it is unset, the assistant offers the models in the base URL’s list that take tools. |
| `assistant_key_secret` | The secret with which the browser keeps the visitor’s key in its local storage. If it is unset, the page keeps the key in its memory alone. |
| `assistant_key_scope` | For whom the browser keeps the key: `app`, by default, or `origin`, for every app of the origin that keeps the key with the same secret. |
| `assistant_model_settings` | A YAML file with the settings of the models by their ids, such as their context windows. |
| `assistant_template` | A Markdown file with the deployment’s template of the system prompt. |
| `chat_save_turns` | The cap on the messages of each conversation that the state keeps. |

The assistant reads the first six options and `chat_save_turns` through
`CoreApi.blockrOption()` as each board opens. R reads
`assistant_model_settings` and `assistant_template`, and their files,
when it answers the requests `read_model_settings` and `read_template`.
The help page of
[`new_assistant_plugin()`](https://bristolmyerssquibb.github.io/blockr.assistant/dev/reference/new_assistant_plugin.md)
describes each of them for a deployment. The assistant reads a key from
`assistant_api_key` alone, never from a variable that a provider’s own
clients read, such as `OPENAI_API_KEY`. So a key set for code in R does
not reach the browser unless the deployment hands it over.

The visitor’s own key stays in the page’s memory while the page lives,
and goes neither to the board nor to R. If the deployment sets
`assistant_key_secret`, the browser keeps the key as well, encrypted
with the secret, so that a reload or another tab finds it. The entry
holds only a key that the base URL took.

If the base URL is OpenRouter’s, the chat offers OpenRouter’s login
beside the field for the visitor’s key. The login gives the visitor a
key on their own account:

``` mermaid
sequenceDiagram
    participant V as The visitor
    participant P as The app's page
    participant W as The login's window
    participant O as OpenRouter
    V->>P: Clicks the login's button
    P->>W: Opens the window<br>at OpenRouter's login
    V->>O: Logs in and<br>authorizes the app
    O->>W: Sends it to openrouter.html,<br>with a code
    W->>P: Posts the code on<br>a BroadcastChannel
    P->>O: Exchanges the code<br>and the verifier
    O-->>P: The key
```

1.  The visitor clicks the login’s button, and the page opens a window
    of its own at once, within the click.
2.  The login makes a random code verifier and a random state, and sends
    the window to OpenRouter’s page for the login, with the code
    challenge and the state.
3.  The visitor logs in and authorizes the app.
4.  OpenRouter sends the window to `openrouter.html` beside the module,
    with a code and the state in its query.
5.  That page posts the code and the state on a BroadcastChannel, and
    closes its window. Every page of the app’s origin hears the channel.
6.  The login takes the code whose state it made, and exchanges the code
    and the verifier for the key.
7.  The page takes the key as it takes a key that the visitor typed.

The models that the assistant offers come from `assistant_models`, or
else from the models in the base URL’s list that take tools. A call
reasons at the conversation’s pick of the thinking level. Without a
pick, it reasons at the level that the model settings give, if the model
takes that level, or else at `medium`. Pi moves a level that the model
does not take to the next level up that the model takes, or else to the
next one down. On Chat Completions, the assistant ignores the pick for a
model of pi’s catalog of OpenAI’s models, and the call reasons at the
settings’ level or not at all. Pi’s catalogs give the levels that each
model takes. Vercel’s AI Gateway does not allow some headers in its
answer to a page’s preflight, so the assistant leaves those headers out
of its requests to the gateway. The page [Model
access](https://github.com/BristolMyersSquibb/blockr/wiki/Rewrite-1.4.1)
gives the design of the blockr options, the key and the models.

## The requests to R

The assistant sends R a request for what the browser cannot do. R
answers each through the method of
[`plugin_requests()`](https://bristolmyerssquibb.github.io/blockr.core/reference/request-types.html)
for the class, in
[`R/plugin-requests.R`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/R/plugin-requests.R):

| Request | Who sends it | What R answers |
|----|----|----|
| `describe_result` | The tool `get_block_result`, and the review of an edit | What [`describe_result()`](https://bristolmyerssquibb.github.io/blockr.assistant/dev/reference/describe_result.md) writes of each block’s result |
| `inspect_results` | The tool `inspect_results` | What the model’s code prints, and the plots that it draws |
| `list_skills` | The skills, as each board opens | The skills of the app’s packages, then those of the deployment |
| `read_skill` | The tool `read_skill`, and the chat for `/<skill>` | A skill’s text, or a file that it bundles |
| `read_template` | The template, as each board opens | The text of the deployment’s template, or nothing |
| `read_model_settings` | The model settings, as each board opens | The YAML file of the model settings, as YAML parses it, or nothing |

The assistant passes a notifier with each request, so that core does not
raise the notifications of R’s reply. The tools hand the warnings and
messages of R’s reply to the model, which tells the user. The skills,
the template and the model settings drop them, since R logs each
condition. If R’s session ends before R replies, the skills, the
template and the model settings ask again, since their requests change
nothing. Core’s guide
[Plugins](https://bristolmyerssquibb.github.io/blockr.core/dev/articles/plugins.html#a-plugins-requests)
describes a plugin’s requests, and [Evaluating a
block](https://bristolmyerssquibb.github.io/blockr.core/dev/articles/evaluating-a-block.html#outputs-and-requests)
how core sends them. The page [The assistant’s
tools](https://github.com/BristolMyersSquibb/blockr/wiki/Rewrite-1.4.2#the-requests-in-r)
gives the design of the requests.

## What the user learns of a failure

The assistant raises each error and warning from the class’s start,
rather than from the chat, so that the notification stays when the
chat’s panel closes. When the assistant raises a code again, it
withdraws the notification that it raised for that code before. Two
codes are the exception: `assistant_compaction_failed` keeps one
notification for each conversation, and `assistant_describe_failed` one
for each plugin. Core withdraws them all when the next board opens. The
chat shows every notification about the plugin above the message field:

| Code | When the assistant raises it |
|----|----|
| `assistant_call_failed` | A call to the model failed, a turn could not start, or the base URL refused the key for its list of models. |
| `assistant_attachment_refused` | The provider refused a call for a file that the user attached. |
| `assistant_compaction_failed` | A summary failed, and the conversation stayed as it was. |
| `assistant_models_failed` | The base URL’s list of models failed for a reason other than a refused key, or did not offer a model. |
| `assistant_model_settings_failed` | R could not read the file of the model settings, or the file holds a value that a setting does not take. |
| `assistant_skills_failed` | R could not list the skills, or could not read the skill that the user called. |
| `assistant_template_failed` | R could not read the deployment’s template, or the template names a section that blockr.assistant’s template lacks. |
| `assistant_describe_failed` | A plugin’s module `assistant` failed to write the lines about the plugin’s state. |

A failure that ends a turn shows at that turn in the transcript too. The
page [The assistant’s
chat](https://github.com/BristolMyersSquibb/blockr/wiki/Rewrite-1.4.4#what-fails)
gives the design of what fails.

## The tests

The script `npm test` runs Vitest, as
[`vitest.config.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/vitest.config.ts)
sets it up, in two projects:

- The tests in `srcts/**/*.test.{ts,tsx}` run on happy-dom. The setup of
  blockr.ui’s stubs fails a test on an error or a warning that the test
  prints and does not set off on purpose.
- The tests in `srcts/**/*.browser.test.ts` run in headless Chromium,
  through Playwright. They run against the mock of the APIs and of the
  lists of models in
  [`srcts/testing/mock-apis.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/testing/mock-apis.ts).
  Another origin serves the mock, so the tests’ requests meet CORS as a
  page’s requests do.

The helper in
[`srcts/testing/index.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/testing/index.ts)
starts the assistant’s plugin class on core’s CoreApi for tests, as the
page of an app that runs the assistant would. No R runs: core’s fixtures
of the wire protocol play R’s part, and the helper answers each of the
assistant’s requests with what the test gives. The loop runs on pi’s
fake provider. A test scripts the provider’s replies, so the tests do
not call a model. With `recordSpans()`, a test records in memory the
spans that core and the assistant start. Core’s guide [The build and the
tests](https://bristolmyerssquibb.github.io/blockr.core/dev/articles/build-and-tests.html#the-coreapi-for-tests)
describes the CoreApi for tests.

The tests of R are in
[`tests/testthat`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/tests/testthat).
They cover the plugin class, the requests, the scan of the skills, the
caps, the plots and
[`describe_result()`](https://bristolmyerssquibb.github.io/blockr.assistant/dev/reference/describe_result.md).
The end-to-end tests, in
[`test-end-to-end.R`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/tests/testthat/test-end-to-end.R),
start an example app of `inst/examples` through shinytest2, in Chrome.
The app sends its calls to a mock of OpenAI’s Responses API, and each
test sends a message in the chat as a user does.

## The modules

Each module below has its entry point, the data that it holds, the
modules that it calls and its tests. The lists of calls leave out the
state’s types and helpers, which nearly every module uses, such as
`assistantClassId()`.

### The plugin class

- **Entry point:**
  [`srcts/modules/assistant_plugin/index.tsx`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/modules/assistant_plugin/index.tsx),
  whose default export is the plugin class without its id, and which
  core mounts.
- **Data:** none of its own. The board holds the class’s state.
- **Calls:** the assistant from the class’s start, the chat for the
  class’s `ui`, and the commands.
- **Tests:**
  [`index.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/modules/assistant_plugin/index.test.ts),
  which starts the class on core’s CoreApi for tests,
  [`commands.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/modules/assistant_plugin/commands.test.ts)
  and
  [`conversations.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/modules/assistant_plugin/conversations.test.ts).
- **Reference:** [Assistant
  plugin](https://bristolmyerssquibb.github.io/blockr.assistant/dev/articles/typescript/Assistant-plugin.md).

### The assistant

- **Entry point:**
  [`srcts/assistant/index.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/assistant).
  The class’s start calls its `openAssistant()`, and the chat awaits its
  `nextAssistant()`.
- **Data:** the assistant of each open board, by the board’s CoreApi,
  and the chats that wait for one.
- **Calls:** every part that it makes: the conversations, the skills,
  the prompt, the deployment, the visitor’s key, the models, the model
  settings, the compaction, the notes, the turns with the tools, the
  titles, the thinking levels and OpenRouter’s login. It raises
  `assistant_call_failed` through the notifications. It hands the loop’s
  loaders to the compaction, the turns, the titles and the thinking
  levels.
- **Tests:**
  [`assistant.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/assistant/assistant.test.ts)
  and
  [`calls.browser.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/assistant/calls.browser.test.ts),
  which sends the calls of a turn to the mock of each API in Chromium.

### The turns

- **Entry point:**
  [`srcts/turns/index.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/turns).
- **Data:** the turn that runs, with its signal and the reply that
  streams. The tab’s Web Lock, while a turn runs.
- **Calls:** the loop, the conversations, the compaction, the notes, the
  prompt, the tools, the deployment, the models, the model settings, the
  visitor’s key, the attachments and the notifications.
- **Tests:**
  [`turns.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/turns/turns.test.ts).

### The loop

- **Entry point:**
  [`srcts/loop/index.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/loop).
  The files `vendor*.ts` name the parts of pi that the build bundles.
- **Data:** the files of a turn, and the status of each call’s answer.
  The loop encodes the files once for the turn, and drops them as the
  turn ends. It also keeps pi’s catalogs, which it loads once per page
  for each gateway.
- **Calls:** pi, the conversations, the attachments, the model settings,
  the gateways and OpenTelemetry’s API. It hands the tools to pi.
- **Tests:**
  [`loop.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/loop/loop.test.ts),
  [`messages.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/loop/messages.test.ts),
  [`cache.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/loop/cache.test.ts),
  [`files.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/loop/files.test.ts),
  [`apis.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/loop/apis.test.ts),
  [`catalogs.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/loop/catalogs.test.ts)
  and
  [`telemetry.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/loop/telemetry.test.ts).

### The tools

- **Entry point:**
  [`srcts/tools/index.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/tools),
  whose `readTools()` and `editTools()` give the tools.
- **Data:** none of their own. The edit tool and `undo_edit` hold the
  changes of their step while they run.
- **Calls:** core through CoreApi, the requests, the skills, the ids and
  the blockr options of the caps. It reads the assistant’s commands, to
  leave them out.
- **Tests:**
  [`read-tools.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/tools/read-tools.test.ts),
  [`blocks.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/tools/blocks.test.ts),
  [`board.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/tools/board.test.ts),
  [`block-types.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/tools/block-types.test.ts),
  [`commands.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/tools/commands.test.ts),
  [`plugins.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/tools/plugins.test.ts),
  [`options.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/tools/options.test.ts),
  [`results.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/tools/results.test.ts),
  [`read-skill.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/tools/read-skill.test.ts),
  [`edit.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/tools/edit.test.ts),
  [`caps.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/tools/caps.test.ts)
  and
  [`cut.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/tools/cut.test.ts).

### What a call tells the model

- **Entry point:**
  [`srcts/prompt/index.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/prompt).
  The texts of the system prompt are Markdown files beside the code,
  such as
  [`rules.md`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/prompt/rules.md)
  and
  [`template.md`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/prompt/template.md).
- **Data:** the template that R read for the board.
- **Calls:** core through CoreApi, the skills, the requests, the ids and
  the notifications. It calls the tools for the caps.
- **Tests:**
  [`prompt.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/prompt/prompt.test.ts)
  and
  [`template.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/prompt/template.test.ts),
  with snapshots of the system prompt and of the message of the app’s.

### The notes of what others changed

- **Entry point:**
  [`srcts/notes/index.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/notes).
- **Data:** for each conversation that has made a call, a copy of the
  board’s blocks, links and stacks as its previous call saw them, and
  what other origins touched since.
- **Calls:** core’s store and the ids. It follows the store, and calls
  the tools for the caps.
- **Tests:**
  [`notes.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/notes/notes.test.ts).

### The compaction

- **Entry point:**
  [`srcts/compaction/index.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/compaction).
- **Data:** the summaries that it writes, one at a time in each
  conversation.
- **Calls:** the conversations and the notifications. The turns prepare
  the calls that write a summary, and the loop makes them.
- **Tests:**
  [`compaction.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/compaction/compaction.test.ts),
  [`rule.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/compaction/rule.test.ts)
  and
  [`prompt.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/compaction/prompt.test.ts).

### The titles

- **Entry point:**
  [`srcts/titles/index.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/titles).
- **Data:** the conversations for which it asked a title while the board
  stays open.
- **Calls:** the conversations and the turns. The turns prepare the call
  for the title, and the loop makes it.
- **Tests:**
  [`titles.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/titles/titles.test.ts).

### The state and the commands

- **Entry points:**
  [`srcts/state/index.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/state)
  and
  [`srcts/commands/index.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/commands).
- **Data:** none of their own. The board holds the state.
- **Calls:** the commands call the state.
- **Tests:**
  [`state.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/state/state.test.ts),
  and
  [`commands.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/modules/assistant_plugin/commands.test.ts)
  beside the module of the plugin class.

### The conversations

- **Entry point:**
  [`srcts/conversations/index.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/conversations).
- **Data:** the plugin’s memory: the reasoning, the replies as pi wrote
  them, the images, the files, the failures, and the messages that the
  cap cuts.
- **Calls:** the state, and the blockr options for the cap. It runs the
  commands through core.
- **Tests:**
  [`conversations.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/modules/assistant_plugin/conversations.test.ts)
  beside the module of the plugin class.

### The attachments

- **Entry point:**
  [`srcts/attachments/index.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/attachments).
- **Data:** none.
- **Calls:** no other module.
- **Tests:**
  [`attachments.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/attachments/attachments.test.ts).

### The chat

- **Entry point:**
  [`srcts/chat/index.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/chat).
  The class’s `ui` draws its `Panel`. The file
  [`vendor.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/chat/vendor.ts)
  names the parts of assistant-ui, its Markdown, remark-gfm and the
  icons of Lucide that the build bundles.
- **Data:** which conversation is open, in local storage, and the picks
  for the next conversation, for each board. Until the page reloads, it
  keeps the chat’s libraries, which the page imports once, and whether
  the user chose to open links without the dialog.
- **Calls:** the assistant, and through it the conversations, the turns,
  the compaction, the notes, the deployment, the skills, the models, the
  thinking levels, the visitor’s key and OpenRouter’s login; the titles,
  the tools, the attachments, the ids and the loop; blockr.ui’s
  components and core’s React SDK.
- **Tests:**
  [`chat.test.tsx`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/chat/chat.test.tsx),
  which draws the chat on core’s CoreApi for tests,
  [`messages.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/chat/messages.test.ts),
  [`rows.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/chat/rows.test.ts),
  [`edit.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/chat/edit.test.ts),
  [`slash.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/chat/slash.test.ts),
  [`recall.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/chat/recall.test.ts)
  and
  [`status.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/chat/status.test.ts).

### The deployment

- **Entry points:**
  [`srcts/deployment/index.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/deployment),
  [`srcts/blockr-options/index.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/blockr-options)
  and
  [`srcts/gateways/index.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/gateways).
- **Data:** none. Core asks R for each blockr option once per page.
- **Calls:** no other module.
- **Tests:**
  [`deployment.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/deployment/deployment.test.ts)
  and
  [`gateways.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/gateways/gateways.test.ts).

### The models, their settings and their thinking levels

- **Entry points:**
  [`srcts/models/index.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/models),
  [`srcts/model-settings/index.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/model-settings)
  and
  [`srcts/thinking-levels/index.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/thinking-levels).
- **Data:** the last list of models, the model settings that R read, and
  the thinking levels of each model.
- **Calls:** the deployment, the visitor’s key, the gateways, the
  requests and the notifications, and the loop for pi’s catalogs.
- **Tests:**
  [`models.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/models/models.test.ts),
  [`list.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/models/list.test.ts),
  [`model-settings.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/model-settings/model-settings.test.ts)
  and
  [`thinking-levels.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/thinking-levels/thinking-levels.test.ts).

### The visitor’s key and OpenRouter’s login

- **Entry points:**
  [`srcts/visitor-key/index.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/visitor-key)
  and
  [`srcts/openrouter/index.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/openrouter).
- **Data:** the visitor’s key, in the module’s scope while the page
  lives, and its entry in local storage. One login for each visitor’s
  key. The login keeps its code verifiers and states until the key
  comes.
- **Calls:** the deployment, which says whether the browser keeps the
  key. The login hands its key over as the visitor’s key.
- **Tests:**
  [`visitor-key.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/visitor-key/visitor-key.test.ts),
  [`entry.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/visitor-key/entry.test.ts),
  [`login.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/openrouter/login.test.ts),
  [`callback.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/openrouter/callback.test.ts)
  and
  [`login.browser.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/openrouter/login.browser.test.ts),
  which runs the login in Chromium against the mock of OpenRouter.

### The skills and the requests

- **Entry points:**
  [`srcts/skills/index.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/skills)
  and
  [`srcts/requests/index.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/requests).
- **Data:** the skills that R listed for the open board.
- **Calls:** core’s requests and the notifications.
- **Tests:**
  [`skills.test.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/skills/skills.test.ts).
  The tests of the tools and of the prompt cover the requests.

### The notifications and the ids

- **Entry points:**
  [`srcts/notifications/index.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/notifications)
  and
  [`srcts/ids/index.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/ids).
- **Data:** for each error that a part holds with `heldError()`, the
  notification that it raised last. A part holds one such error for a
  code, or one for each conversation or plugin, as the compaction and
  the prompt do.
- **Calls:** core’s notifications, and `@blockr/core/ids`.
- **Tests:** the tests of the turns, the models and the skills cover the
  notifications, and the tests of the tools cover the ids.

### The build

- **Entry point:**
  [`srcts/build/build.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/build/build.ts),
  which no other module imports.
- **Data:** the licenses of the packages that npm installs without one,
  in
  [`srcts/build/licenses`](https://github.com/BristolMyersSquibb/blockr.assistant/tree/js-state/srcts/build/licenses).
- **Calls:** esbuild, `@blockr/core/build` and `@blockr/ui/build`.
- **Tests:** none of its own. The end-to-end tests of R run the files
  that the build writes, in Chrome.

### The helpers of the tests

- **Entry point:**
  [`srcts/testing/index.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/testing/index.ts),
  beside
  [`mock-apis.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/testing/mock-apis.ts)
  and
  [`spans.ts`](https://github.com/BristolMyersSquibb/blockr.assistant/blob/js-state/srcts/testing/spans.ts).
- **Data:** the mock’s record of the requests that reached it.
- **Calls:** the module of the plugin class, the loop, the tools and the
  visitor’s key, with `@blockr/core/stubs` and Vitest. It stands in for
  the skills.
- **Tests:** the tests that use them.
