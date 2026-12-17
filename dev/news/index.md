# Changelog

## blockr.assistant 0.2.0

- R no longer runs the assistant, which becomes a plugin whose agent
  loop runs in the browser
  ([\#219](https://github.com/BristolMyersSquibb/blockr.assistant/issues/219)).
  The extension with `new_assistant_extension()`, its chat, its tools,
  staging and the review of a commit are gone. So are the generics
  `describe_block()`, `describe_board()` and `describe_stack()`, the
  threads with their compaction and saving, `default_system_prompt()`,
  the `layout` skill and the examples in `inst/examples`. What stays is
  [`describe_result()`](https://bristolmyerssquibb.github.io/blockr.assistant/dev/reference/describe_result.md)
  with its methods, the capture of the plots that R code draws, the
  scanning of skills and the caps on what R returns to the model. The
  package requires blockr.core 0.2.0 and no longer imports shiny,
  shinychat, ellmer, bsicons, htmltools, shinyWidgets, later, promises,
  R6, glue, typedjson, jsonlite, blockr.ui or blockr.dock.

- The assistant is a plugin of the class `assistant_plugin` of
  blockr.assistant, named Assistant, which
  [`new_assistant_plugin()`](https://bristolmyerssquibb.github.io/blockr.assistant/dev/reference/new_assistant_plugin.md)
  makes
  ([\#220](https://github.com/BristolMyersSquibb/blockr.assistant/issues/220)).
  The package lists the class in the `._BLOCKR_MODULES_` that it
  exports. So
  [`blockr.core::serve()`](https://bristolmyerssquibb.github.io/blockr.core/reference/serve.html)
  runs the assistant in every app that does not narrow its plugins.

- The assistant keeps its conversations in the board, as its plugin
  state, which a JSON board saves with the rest of the board
  ([\#221](https://github.com/BristolMyersSquibb/blockr.assistant/issues/221)).
  Each conversation has its title, its messages, the tokens that its
  calls spent and its pick of the model. Only the assistant’s own
  commands change the state, and none of them takes an undo step, so
  that no undo takes back a message. The constructor
  [`new_assistant_plugin()`](https://bristolmyerssquibb.github.io/blockr.assistant/dev/reference/new_assistant_plugin.md)
  takes the conversations of a board that an app script builds, in
  `conversations`.

- The blockr option `chat_save_turns` caps the messages of each
  conversation that the board keeps, 50 by default, as before. It takes
  `-1` for every message, where it took `Inf`, since R cannot send `Inf`
  to the browser. The board keeps whole exchanges, and the plugin keeps
  the older messages in the browser’s memory while the board stays open.
  Under `0`, the board keeps no conversation, and the plugin keeps every
  one in that memory alone.

- The assistant’s class answers requests in R, through its method of
  [`plugin_requests()`](https://bristolmyerssquibb.github.io/blockr.core/reference/request-types.html)
  ([\#222](https://github.com/BristolMyersSquibb/blockr.assistant/issues/222)).
  The request `describe_result` gives what
  [`describe_result()`](https://bristolmyerssquibb.github.io/blockr.assistant/dev/reference/describe_result.md)
  writes about the result of each block that it reads. The request
  `inspect_results` runs the model’s R code with each block’s result
  bound to its id, and gives what the code prints and the plots that it
  draws, as base64 PNGs. R refuses it on a locked board. The requests
  `list_skills` and `read_skill` list the skills and read one. The
  request `read_template` reads the file that the blockr option
  `assistant_template` names. The generic
  [`describe_result()`](https://bristolmyerssquibb.github.io/blockr.assistant/dev/reference/describe_result.md)
  gains methods for a ggplot and for the `captured_plot` that a block
  returns where its expression draws a base plot.

- A package gives the assistant skills of its own, in its
  `inst/assistant/skills`
  ([\#222](https://github.com/BristolMyersSquibb/blockr.assistant/issues/222)).
  R lists the skills of each of the app’s packages, in the order of
  their names, and then those of the directory that the blockr option
  `assistant_skills` names. A skill names block classes in `blocks:`,
  and plugin classes in `plugins:`, in place of `extensions:`, each by a
  mapping of its package and its id, as
  `{package: blockr.core, id: subset_block}`. R skips a skill with an
  entry that is no such mapping, with a warning.

- The assistant’s read tools run in the browser, on core’s `CoreApi`
  ([\#223](https://github.com/BristolMyersSquibb/blockr.assistant/issues/223)).
  Those that carry over keep their names: `list_blocks`,
  `describe_block`, `get_block_state`, `get_block_conditions`,
  `list_links`, `list_stacks`, `describe_stack`, `list_block_types`,
  `describe_block_type`, `list_board_options`, `get_block_result`,
  `inspect_results` and `read_skill`. The new tools `list_commands` and
  `describe_command` read the commands that the app registers. The new
  tools `list_plugins` and `get_plugin_state` read the app’s plugins, in
  place of `list_extensions`, `describe_extension` and `list_views`.
  Each tool bounds what it returns by today’s blockr options, at today’s
  defaults. The tool `inspect_results` reads only the blocks that the
  model names, and refuses on a locked board before core evaluates any
  of them. The tool `list_board_options` lists every board option that a
  package defines, with the value of each that the board holds, and no
  default.

- As a board opens, the assistant has R list the skills, which its tools
  read
  ([\#223](https://github.com/BristolMyersSquibb/blockr.assistant/issues/223)).
  Where R cannot list them, the assistant raises the error
  `assistant_skills_failed` and goes on without skills.

- The assistant runs each turn from the `start` of its plugin class, so
  that a turn goes on once the panel closes or its tab is hidden
  ([\#225](https://github.com/BristolMyersSquibb/blockr.assistant/issues/225)).
  The agent loop runs in the browser on pi,
  `@earendil-works/pi-agent-core` and `@earendil-works/pi-ai` 1.5.2,
  through one module of the plugin’s own. One turn runs at a time on a
  board, and the tab holds a Web Lock while one runs, so that Chrome
  does not freeze the tab. Each reply enters its conversation as one
  finished message, with the results of its tool calls as a message of
  the role `tool`, and the tokens of each call enter the conversation’s
  usage. While the board stays open, the plugin’s memory keeps each
  reply’s reasoning and the images that each tool result carries. A call
  that fails raises the error `assistant_call_failed`, which the plugin
  withdraws once a later call succeeds.

- The build bundles pi, minified, into `inst/js/pi-<hash>.js`, which the
  browser loads as the chat first mounts
  ([\#225](https://github.com/BristolMyersSquibb/blockr.assistant/issues/225),
  [\#271](https://github.com/BristolMyersSquibb/blockr.assistant/issues/271)).
  Pi’s code for each of the three APIs goes into a file of its own, such
  as `inst/js/api-openai-responses-<hash>.js`, and the browser loads
  only the file of the API that `assistant_api` names
  ([\#299](https://github.com/BristolMyersSquibb/blockr.assistant/issues/299)).
  The file `inst/js/LICENSES` names the projects whose code it holds,
  with their copyright holders and their licenses, as the `Copyright`
  field of DESCRIPTION says.

- The assistant sends its calls from the browser where four blockr
  options say, never through R
  ([\#226](https://github.com/BristolMyersSquibb/blockr.assistant/issues/226)).
  The blockr option `assistant_base_url` gives the base URL, OpenAI’s
  API by default, and `assistant_api` gives the API that the base URL
  speaks: `"openai-responses"`, the default, `"openai-completions"` or
  `"anthropic-messages"`. The blockr option `assistant_api_key` gives
  the key that every call carries, or `"none"` for a base URL that needs
  no key, so that no call carries one. The assistant reads no variable
  of a provider’s own clients, such as `OPENAI_API_KEY`. The blockr
  option `assistant_models` gives the models offered, the first being
  the default, as a character vector or as one string that separates
  them by commas.

- Where the app names no models, the assistant offers the models of the
  base URL’s list that take tools, which it asks for with the key as
  each board opens
  ([\#226](https://github.com/BristolMyersSquibb/blockr.assistant/issues/226)).
  It reads which models take tools from OpenRouter’s
  `supported_parameters` and `endpoints`, and from the `type` and the
  `tags` of Vercel’s AI Gateway. It keeps a model of a list that says
  nothing of what a model takes, such as OpenAI’s or Anthropic’s, unless
  the model’s id names a kind of model that takes no tools, such as
  `embedding` or `tts`. A list that the base URL refuses for its key
  raises the error `assistant_call_failed`. A list that fails otherwise,
  or that holds no model that takes tools, raises the error
  `assistant_models_failed`, and the assistant asks again as the user
  sends. A conversation talks to its pick of the model where the app
  offers it, and to the default otherwise.

- A model that pi’s catalogs of OpenAI’s and Anthropic’s models lack,
  such as one that a company’s own proxy names, does not reason, takes
  images, has a context window of 128,000 tokens and takes up to 16,384
  tokens for a reply
  ([\#226](https://github.com/BristolMyersSquibb/blockr.assistant/issues/226)).

- A deployment gives the settings of its models in a YAML file, which
  the blockr option `assistant_model_settings` names, by each model’s id
  ([\#254](https://github.com/BristolMyersSquibb/blockr.assistant/issues/254)).
  A model’s entry may say whether it reasons, in `reasoning`, and
  whether it takes images, in `images`. It may give the tokens of its
  context window, in `context_window`, and its cap for a reply, in
  `max_tokens`. It may name in `like` a model of pi’s catalogs, whose
  settings it takes where the file gives none, as for a model that a
  company’s own proxy serves under a name of its own. R reads the file
  as each board opens, in its reply to the new request
  `read_model_settings`. Where R cannot read the file, or where an entry
  gives a value that a setting does not take, the assistant raises the
  error `assistant_model_settings_failed`, and goes on without the file
  until the next board opens.

- A model of the base URL’s list takes its context window, its cap for a
  reply and whether it takes images from the list, where neither the
  deployment’s file nor pi’s catalogs hold the model
  ([\#254](https://github.com/BristolMyersSquibb/blockr.assistant/issues/254)).
  OpenRouter’s, Vercel’s and Anthropic’s lists give them, while OpenAI’s
  gives none. So the assistant takes each setting of a model from the
  first of these that gives it: the file, pi’s catalogs, the list, and
  the defaults above.

- Each call asks the model to reason at pi’s thinking level `medium`,
  with one exception
  ([\#260](https://github.com/BristolMyersSquibb/blockr.assistant/issues/260)).
  On OpenAI’s Chat Completions API, a model of pi’s catalog of OpenAI’s
  models takes the level `off`, and so does a model whose `like` names
  one. That API refuses function tools with any reasoning effort but
  `none` for OpenAI’s GPT-5.4 models. For the level `off`, pi sends the
  effort `none` to a model that takes it, and no effort to the others. A
  model’s entry in the deployment’s model settings file may give its
  level in `thinking_level`, in place of these defaults. R reads only
  `true` and `false` in that file as booleans, as YAML 1.2 does, so that
  an unquoted `off` stays the level `off`.

- Each conversation keeps its own pick of the thinking level, which the
  chat’s footer offers beside the pick of the model
  ([\#271](https://github.com/BristolMyersSquibb/blockr.assistant/issues/271)).
  The footer lists the levels that pi gives for the model of the next
  turn, where the model takes two or more. A pick replaces the level of
  the model settings file and the default for every call of the
  conversation, but on OpenAI’s Chat Completions API for a model of pi’s
  catalog of OpenAI’s models. The command `set_thinking_level` sets the
  pick, and the command `add_conversation` takes one in
  `thinking_level`. A level that the file gives a model that does not
  take it, such as `off` for `gpt-5`, counts as none, so that the model
  takes the default. The footer draws both picks with the select of
  blockr.core, whose list no panel clips.

- Where the base URL is OpenRouter’s or that of Vercel’s AI Gateway, a
  model of the gateway, such as `openai/gpt-5.4`, takes its settings
  from pi’s catalog of the gateway’s models
  ([\#271](https://github.com/BristolMyersSquibb/blockr.assistant/issues/271)).
  So such a model reasons, at the level `medium` unless its conversation
  picks another, where it reasoned at its provider’s default before.

- The calls to Vercel’s AI Gateway go through from the browser
  ([\#299](https://github.com/BristolMyersSquibb/blockr.assistant/issues/299)).
  Where the base URL is the gateway’s, each call leaves without the
  headers that the gateway’s answer to a page’s preflight does not
  allow. These are the headers that the SDKs under pi add to each call,
  such as `x-stainless-os`, the `User-Agent` that pi sets, which Firefox
  sends, and `anthropic-dangerous-direct-browser-access`, which
  Anthropic’s own API needs from a page. The request for the gateway’s
  list of models on Anthropic’s Messages API leaves out
  `anthropic-dangerous-direct-browser-access` too, so that a deployment
  there that names no models is offered the gateway’s models.

- The assistant takes the conditions of R’s replies to its requests
  itself, so that core raises no notification for them
  ([\#250](https://github.com/BristolMyersSquibb/blockr.assistant/issues/250)).
  The tools `get_block_result`, `inspect_results` and `read_skill` give
  the model the warnings and messages of R’s reply after what R
  answered, or after R’s error where R replied with one. So the model
  learns, for instance, that its code introduced NAs by coercion. The
  blockr option `assistant_eval_max_chars` caps that list, as it caps
  what the model’s code prints. The assistant drops the conditions of
  R’s reply to `list_skills`, since R logs them. Where R cannot list the
  skills, the user sees the assistant’s error `assistant_skills_failed`
  alone, without R’s error beside it.

- The model edits the board through the tool `edit`, which runs a list
  of commands as one step of the assistant, all or none
  ([\#224](https://github.com/BristolMyersSquibb/blockr.assistant/issues/224)).
  The step’s origin is the id of the assistant’s plugin class, as a
  plugin names its own steps. Where a command refuses, the tool returns
  the command’s index, its id and its failures, with a hint where it
  fails its preflight, and the board stays as it was. Once the commands
  apply, the tool evaluates the blocks that the step changed, those
  downstream of them and those that feed them. It then returns a review
  of at most `assistant_review_max_blocks` of them, 50 by default. The
  review gives each block’s status, the conditions that appeared since
  the edit began, what
  [`describe_result()`](https://bristolmyerssquibb.github.io/blockr.assistant/dev/reference/describe_result.md)
  writes about its result and the state of each block that the step
  added. It also says whether the step took an undo step. The tool
  `undo_edit` takes back the assistant’s last undo step, and returns the
  same review of what the undo changed.

- The assistant records a span for each turn and each tool call, as
  ellmer did, and has pi record a span for each call to the model under
  the turn’s span
  ([\#234](https://github.com/BristolMyersSquibb/blockr.assistant/issues/234)).
  The spans take ellmer’s names, `invoke_agent`, `execute_tool <tool>`
  and `chat <model>`, with OpenTelemetry’s attributes for generative AI,
  such as the model, the tokens and the tool’s name. Each call’s span
  names its provider after the API that the call speaks, `anthropic` or
  `openai`. The spans go into core’s traces. So core’s spans of the
  commands that a tool runs and of the requests that it sends sit under
  the tool’s span. The metrics that ellmer recorded go, since core
  records none in the client.

- The class’s `ui` draws the assistant’s chat wherever the frontend
  places the plugin, in React on assistant-ui 0.15.36, in place of
  shinychat’s chat
  ([\#229](https://github.com/BristolMyersSquibb/blockr.assistant/issues/229)).
  The chat draws only in the element that the frontend gives it and in
  the overlays of blockr.ui, and it fits a panel as narrow as a rail.
  Its dialogs, buttons and fields are blockr.ui’s components
  ([\#294](https://github.com/BristolMyersSquibb/blockr.assistant/issues/294),
  [\#319](https://github.com/BristolMyersSquibb/blockr.assistant/issues/319)).
  So are its tooltips, its rows that fold, the tags of the files that
  the message field stages, and the search and the list of the drawer of
  conversations
  ([\#295](https://github.com/BristolMyersSquibb/blockr.assistant/issues/295)).
  Its icons are Lucide’s, which blockr.ui offers
  ([\#320](https://github.com/BristolMyersSquibb/blockr.assistant/issues/320)).
  So are the marks of a tool call’s state and the chevron of a row that
  folds. It draws with the theme variables of blockr.ui, in light mode
  and in dark mode, so that a frontend’s theme and an app’s theme
  restyle it
  ([\#319](https://github.com/BristolMyersSquibb/blockr.assistant/issues/319)).
  It shows the open conversation as the plugin holds it, whichever
  command changed it last, and the browser’s local storage keeps which
  conversation is open. What today’s chat offers carries over: the
  message field with its keys, the greeting with its suggestions,
  replies as Markdown with tables and with code blocks that a button
  copies, a dialog before a link opens another site, and the model’s
  reasoning as a row that folds. A summary shows as one row that opens
  to its text. A message goes into the open conversation, or into one
  that the chat adds, titled “New conversation”, where none is open.

- While a turn runs, the user can type in any conversation but sends
  only once the turn ends, and the send button says which conversation’s
  turn it waits for
  ([\#229](https://github.com/BristolMyersSquibb/blockr.assistant/issues/229)).
  The stop button and Escape stop the turn, and a failure that ended a
  turn shows at that turn. Each tool call shows as a row titled from the
  tool’s name, and the calls to one tool with no text between them share
  a row. The row of the edit tool names its commands by their labels,
  and each block of its review with its status dot, or the command that
  refused and why.

- The build bundles the chat’s libraries, assistant-ui, its Markdown and
  remark-gfm, minified, into `inst/js/chat-<hash>.js`
  ([\#229](https://github.com/BristolMyersSquibb/blockr.assistant/issues/229)).
  The browser loads the file as the chat first mounts, so that no board
  waits for it to open. The chat’s stylesheet is
  `inst/js/assistant_plugin.css`.

- Each call to the model sends the system prompt, then the conversation,
  and then a message of the app’s, which holds the board and what the
  user has on screen as they are when the call goes out
  ([\#227](https://github.com/BristolMyersSquibb/blockr.assistant/issues/227)).
  So the system prompt stays the same while the board changes, and a
  provider’s prompt cache serves the tools, the system prompt and the
  conversation so far. On Anthropic’s API, each call marks the end of
  the conversation for the cache, rather than the message of the app’s.
  The system prompt holds the template, then the rules on the board and
  the assistant’s tools, and then the skills that name no class. The
  template holds the sections `role`, `build` and `style`, which a
  deployment’s template keeps, moves or leaves out by their ids, while
  no template changes the rules. A deployment’s template is the Markdown
  file that the blockr option `assistant_template` names. Where R cannot
  read it, or it names an id that is no section, the plugin raises the
  error `assistant_template_failed` and uses its own template. The help
  page of
  [`new_assistant_plugin()`](https://bristolmyerssquibb.github.io/blockr.assistant/dev/reference/new_assistant_plugin.md)
  lists the parts of what a call sends, and today’s template,
  `inst/prompts/system-prompt.md`, goes.

- Calls to Anthropic’s models through OpenRouter’s Chat Completions mark
  the tools, the system prompt and the end of the conversation for
  Anthropic’s cache, as calls on Anthropic’s API do
  ([\#261](https://github.com/BristolMyersSquibb/blockr.assistant/issues/261)).
  Through OpenRouter, Anthropic’s cache serves only what a call marks,
  so until now it served none of these calls.

- The assistant compacts a conversation as pi’s own CLI compacts a
  session
  ([\#232](https://github.com/BristolMyersSquibb/blockr.assistant/issues/232)).
  Before each call to the model, it estimates the tokens that the call
  would send: those of the last call, and four characters to a token for
  the messages after its reply. Where they pass the model’s context
  window less 16,384 tokens, the call waits while a call of the
  assistant’s own writes a summary of the older messages, which then
  takes their place. The newest messages stay, up to a quarter of the
  window. Where the cut falls inside an exchange, a summary of the
  exchange’s start goes with it, and a later summary updates the one
  before it. A call that the provider refuses since the conversation
  outgrew the window gets a summary too, and the assistant makes the
  call once more. No board option sets when compaction runs, since
  `chat_compact_tokens` and `chat_compact_keep` went with today’s
  compaction
  ([\#219](https://github.com/BristolMyersSquibb/blockr.assistant/issues/219)).
  While the model writes, the transcript says so at its end. A
  compaction that fails leaves the conversation as it was, and raises
  the warning `assistant_compaction_failed`.

- The chat’s message field takes images, PDFs and text files, up to 30
  MiB together, which the user picks with its button, drops on the chat
  or pastes
  ([\#231](https://github.com/BristolMyersSquibb/blockr.assistant/issues/231)).
  A click on a file of a message that the user sent opens it large. The
  board keeps each file’s name and media type, while the browser keeps a
  copy of its content as long as the board stays open, so that the file
  stays attached once the user deletes or edits it on disk. The
  assistant sends that content to the model with the message and with
  each later call of the conversation. An image larger than 1568 pixels
  on its longer side is scaled down, and a paste of more than 1,000
  characters becomes a text file, as in shinychat’s chat.

- A file that the provider refuses ends the turn with the error
  `assistant_attachment_refused`, which names the file and says why
  ([\#231](https://github.com/BristolMyersSquibb/blockr.assistant/issues/231)).
  The conversation’s later calls go without the file, and a later call
  of the conversation that succeeds withdraws the error.

- Where the app sets no key in the blockr option `assistant_api_key`,
  the chat asks each visitor for a key of their own, in a field above
  the message field, and sends nothing until the visitor gives one
  ([\#236](https://github.com/BristolMyersSquibb/blockr.assistant/issues/236)).
  The plugin keeps the key in the page’s memory, and writes it to
  neither the board, R nor the browser’s storage. So another board that
  opens in the page keeps the key, and a reload asks for it again. The
  browser takes the field for a login, with the host of the base URL as
  the user name, so that its password manager can save the key, where
  the visitor lets it, and fill it in after a reload. Where the app
  names no models, the assistant asks for the base URL’s list of models
  with the key as soon as the visitor gives it. Where the base URL
  refuses the key, for a call or for its list, the assistant raises the
  error `assistant_call_failed`, and the chat asks for a key again.
  OpenAI’s refusal of a call’s key reaches the page as a failed
  connection, so the assistant then asks for the list of models with the
  same key, the app’s or the visitor’s, which tells a refused key from a
  lost connection. Where the list fails as well, the error says that the
  connection was lost and that the key may be wrong, and the chat shows
  the field again, holding the visitor’s key.

- Where the app sets no key and its base URL is OpenRouter’s,
  `https://openrouter.ai/api/v1`, the chat also offers OpenRouter’s
  login beside the field for the key
  ([\#237](https://github.com/BristolMyersSquibb/blockr.assistant/issues/237)).
  The login gives the page a key on the visitor’s own OpenRouter
  account, which OpenRouter bills to the visitor’s credits. It runs in a
  window of its own, so that the app’s page keeps what the board holds
  unsaved. OpenRouter sends that window back to the page
  `js/openrouter.html`, which the package ships beside the plugin’s
  module, and that page hands the login’s code to the app’s page. The
  plugin exchanges the code for the key, and keeps the key in the page’s
  memory, as it keeps a typed key. OpenRouter’s page labels the key
  `blockr`, and has it expire after a day. The visitor can change both
  as they authorize the app.

- Where the app sets the blockr option `assistant_key_secret`, the
  browser keeps the visitor’s own key as well, in its local storage, so
  that a reload or another tab of the app finds the key
  ([\#273](https://github.com/BristolMyersSquibb/blockr.assistant/issues/273)).
  The page encrypts the key with the secret, which R hands it with the
  other blockr options, so the key still never reaches R. A deployment
  sets the secret as the environment variable
  `BLOCKR_ASSISTANT_KEY_SECRET`, so that every R process of the app
  hands the page the same secret. The secret has to be a long random
  string, such as one that `openssl rand -base64 32` prints, and never a
  password, since the page derives its encryption key from the secret
  through HKDF, which does nothing to slow down a guess at the secret.
  The browser keeps a key from the time that the base URL takes it until
  it refuses it, by default one key for each app and base URL to which
  the visitor gave one. The blockr option `assistant_key_scope`, set to
  `"origin"`, has it keep one key for each base URL instead, which every
  app of the origin that sets `"origin"` and the same secret finds. The
  key that OpenRouter’s login gives is kept the same way, and
  OpenRouter’s page then has it expire after 30 days rather than a day.
  Every page of the app’s origin can read local storage, so a deployment
  sets the option where the app has an origin of its own, or where it
  trusts every page of its origin.

- The chat’s footer holds the button that opens the drawer of
  conversations, the pick of the model and the meter
  ([\#230](https://github.com/BristolMyersSquibb/blockr.assistant/issues/230)).
  The drawer opens over the chat, in the element that the frontend gives
  the chat. It lists the board’s conversations, the last updated first,
  grouped by when each was last updated, and searches their titles.
  Escape in its search clears a search that holds text, and the next
  Escape closes the drawer
  ([\#295](https://github.com/BristolMyersSquibb/blockr.assistant/issues/295)).
  It opens, renames and deletes a conversation, and marks the
  conversation whose turn runs. Deleting that conversation stops the
  turn first. New opens the greeting, and the first message then adds
  the conversation. The meter shows the input and output tokens that the
  open conversation spent.

- Where the app names several models or none, the footer offers the
  models to pick from, and a pick sets the model of the open
  conversation from its next turn
  ([\#230](https://github.com/BristolMyersSquibb/blockr.assistant/issues/230)).
  A new conversation starts on the pick of the conversation that was
  open. A pick made while no conversation is open goes to the
  conversation that the first message adds. Where a conversation’s pick
  is a model that the app does not offer, the footer names the pick
  beside the model that the calls go to.

- A conversation takes its title from a call to the model, once its
  first exchange that the model answered ends, as shinychat’s titles
  came
  ([\#230](https://github.com/BristolMyersSquibb/blockr.assistant/issues/230)).
  The call runs beside the turns, and the meter counts its tokens. A
  title that the user gave meanwhile stands, and a title that fails
  leaves “New conversation” for the user to rename. The command
  `add_usage` takes no `total` for such a call, and leaves the
  conversation’s `last` as it was.

- The vignette “Migration notes for app scripts and skills” lists each
  change that an app script, its deployment and a deployment’s skills
  need, written so that an AI can apply them
  ([\#240](https://github.com/BristolMyersSquibb/blockr.assistant/issues/240)).
  It says what takes the place of `new_assistant_extension()`, of its
  argument `system_prompt` and of `default_system_prompt()`, of the
  blockr options `chat_function` and `assistant_tools`, and of the board
  options `llm_model`, `chat_compact_tokens` and `chat_compact_keep`. It
  also says how a skill names block classes and plugin classes, and
  where each tool that it names goes.

- The examples `empty-board` and `populated-board` in `inst/examples`
  are back for the new stack
  ([\#239](https://github.com/BristolMyersSquibb/blockr.assistant/issues/239)).
  Each builds its board with
  [`new_board()`](https://bristolmyerssquibb.github.io/blockr.core/reference/new_board.html),
  with the plugin that
  [`new_assistant_plugin()`](https://bristolmyerssquibb.github.io/blockr.assistant/dev/reference/new_assistant_plugin.md)
  makes, and serves it with
  [`serve()`](https://bristolmyerssquibb.github.io/blockr.core/reference/serve.html).
  A comment in each names the blockr options that a deployment sets for
  the assistant’s calls. Both run under the frontend that the app’s
  packages give: the dock where blockr.dock is installed, and core’s
  basic frontend otherwise. Under the dock, the model arranges the
  dock’s views with the dock’s commands, in either example. The example
  `layout-control` does not come back
  ([\#327](https://github.com/BristolMyersSquibb/blockr.assistant/issues/327)).

- Before each call to the model, the assistant tells the model what
  others changed in the board’s blocks, links and stacks since the
  conversation’s previous call
  ([\#228](https://github.com/BristolMyersSquibb/blockr.assistant/issues/228)).
  Others are the user, whose undo and redo count as theirs, the
  assistant in another conversation, and other plugins. The blocks that
  one of them added share a line of the note, as do those that it
  removed, with the links that came or went with them, and so do its
  other links and its stacks. Each block, link and stack that changed
  has a line of its own, with what changed of it, such as a block’s name
  or the names of its args rather than their values, and who changed it.
  The conversation keeps the note, as a message of the role `user` that
  holds one part of the type `changes`, which the chat leaves out. The
  note comes after the conversation’s last message and before the
  message of the app’s, and stays within
  `assistant_board_section_max_chars`. A conversation’s first call
  carries no note, and neither does the first call after the board opens
  again. The rules tell the model that what the user changed is what the
  user wants.

- The chat’s message field takes the slash commands `/compact`,
  `/clear`, `/undo` and `/redo`, and `/name` for each skill that the
  user may call
  ([\#233](https://github.com/BristolMyersSquibb/blockr.assistant/issues/233)).
  Typing `/` at the start of the field lists them, with what each does.
  The command `/compact` has the model write a summary of the open
  conversation, whatever its size. The command `/clear` opens the
  greeting, as the drawer’s New does. The command `/undo` takes back the
  assistant’s last edit, past the edits of the user’s after it, and
  `/redo` applies again what the last undo took back, whoever made the
  edit. Neither calls the model, and the note of what others changed
  counts both as the user’s. A `/name` sends the skill’s text with the
  message, which the model gets as today’s prompt words it, while the
  transcript shows the line as the user typed it. Where R cannot read
  the skill, the chat sends nothing, keeps the line in the field and
  raises the error `assistant_skills_failed`. While a turn runs, every
  command but `/clear` waits, as a message does.

- The Board section holds the whole board within one cap, the blockr
  option `assistant_board_section_max_chars`, at 3000 characters by
  default, where version 0.1 caps each of its parts at 1500
  ([\#285](https://github.com/BristolMyersSquibb/blockr.assistant/issues/285)).
  Where the board does not fit, the section lists first the blocks that
  failed or are invalid, the block that has focus, the blocks that
  changed since the conversation’s previous call and those on screen,
  then the rest in the board’s order. Each block’s line ends with the
  links into it, and the stacks and what the app’s plugins say about
  their state follow the blocks. Each list that the cap cuts ends with a
  line that counts what it left out and names the tool that gives it.
  The line of counts gives the blocks by each status that marks one. The
  app’s plugins and the board options that its packages define move into
  the system prompt, after the rules, since neither changes while the
  board is open. The preamble of the Focus section becomes a rule, and
  the message of the app’s opens with one sentence that says that the
  app writes it.

- A package tells the model what the state of its plugins holds now
  through a module named `assistant`, which it offers in the `modules`
  of its `._BLOCKR_MODULES_`
  ([\#331](https://github.com/BristolMyersSquibb/blockr.assistant/issues/331)).
  The module’s default export gives `describe(plugin, state)`, which
  returns lines of text. The Board section gives each plugin’s lines
  after the stacks, under the plugin’s name, within the section’s cap.
  The cap keeps room for each plugin’s first line ahead of the blocks,
  where that line fits, so that a board that fills the cap still shows
  it. So the assistant no longer reads the dock’s state itself: the dock
  writes its views and the active view this way. Where the module fails,
  the assistant raises the error `assistant_describe_failed` and leaves
  the lines out.

- The chat shows every notification about the plugin above the message
  field, so that the user reads why the assistant fails where they would
  send
  ([\#284](https://github.com/BristolMyersSquibb/blockr.assistant/issues/284)).
  Those are what the plugin raises, such as the error
  `assistant_call_failed`, and what core and R raise about the plugin.
  Each shows until its cause has gone, or until the next board opens. An
  error takes the danger colours of blockr.ui’s design system, and a
  warning its amber ones. A failure that ended a turn still shows at
  that turn too, now in the same style.

- The model names block classes, plugin classes, commands and board
  options by their package and their id within the package, as
  blockr.core does
  ([\#338](https://github.com/BristolMyersSquibb/blockr.assistant/issues/338),
  [\#344](https://github.com/BristolMyersSquibb/blockr.assistant/issues/344)).
  It reads and writes each id as a JSON object of the two, as
  `{"package": "blockr.core", "id": "add_block"}`, in the args and the
  results of the tools. The system prompt, the message of the app’s and
  the messages of the tools’ failures write an id as the package and the
  id joined by `::`, as `blockr.core::add_block`.

- The assistant mints the ids of its conversations and messages through
  core’s `mintId()`, as core mints the ids of blocks, links and stacks
  ([\#364](https://github.com/BristolMyersSquibb/blockr.assistant/issues/364)).
  An id takes the shape that the blockr option `rand_id` names, such as
  `calm_heron`, in place of 32 hex digits.

## blockr.assistant 0.1.0.9000

- The assistant works with ellmer 0.5.0 again. That version sends three
  kinds of tool result to the provider unconverted: a `NULL` result, the
  value of a `ContentToolResult` that a tool returns, and the tool
  results of a thread saved with an earlier ellmer. Each reaches the
  provider as JSON `null`, an object or an array instead of a string,
  and a stricter provider rejects the request with HTTP 400. A tool
  result that is not a string, JSON or `Content` is now converted to
  JSON, the way ellmer converts a list or data.frame. This covers the
  assistant’s own tools and those a deployment adds. The tool results of
  a saved thread are converted when the thread is restored. This also
  stops ellmer 0.5.0’s warning about converting tool results to JSON.

- The assistant’s block picker is replaced by tags under the composer,
  and the tags show what the model is told. The block the user last
  clicked in the current view shows as a tag and goes with every
  message, with nothing to accept first; its × leaves it out until the
  next click on a block. Clicking into the assistant does not count as a
  click on a block, and a block that dock brings to the front, such as
  one the assistant adds, does. The @ next to the tags adds other blocks
  from the current view, which stay until they are taken off and are
  saved with the conversation, as the picker’s blocks were. The model is
  also told which blocks the current view holds.

- A deployment can now give the assistant tools of its own. A list of
  [`ellmer::tool()`](https://ellmer.tidyverse.org/reference/tool.html)
  definitions set as the `blockr.assistant_tools` option, in the script
  that starts the app, is registered on every chat client the assistant
  builds, next to its own tools. A tool named like one of the
  assistant’s, or like another tool in the list, stops the chat from
  being built with an error naming it, rather than leaving one of the
  two silently unreachable
  ([\#180](https://github.com/BristolMyersSquibb/blockr.assistant/issues/180)).

- The `list_board_options` tool now writes its result with typedjson,
  the format a saved board uses, so each option’s value reaches the
  model as JSON instead of flattened to text. Flattened, a value lost
  its names: blockr.pharma’s `study_roles` option, a named list of five
  column roles, arrived as `ACTARM, , AESEV, ,`, and the model guessed
  which column carries the arm even after listing the options. What
  plain JSON cannot hold is marked the way typedjson marks it, such as
  `"~zInf"` for the `Inf` that switches compaction off, and
  `set_board_option` reads its value with typedjson too, so such a value
  passed back unchanged restores exactly
  ([\#167](https://github.com/BristolMyersSquibb/blockr.assistant/issues/167)).

- A commit now reads back the blocks it changed even when they are off
  screen. The board does not evaluate a block nothing is showing, so a
  commit that changed one had nothing to read: the review reported no
  problems, and the model told the user that a block whose code raised
  was done. The review reads the blocks the commit changed and the
  blocks linked to them, and the commit now asks the board to evaluate,
  once, each of those that has no current evaluation, then reads them
  back when they have run. An error in a block on a tab nobody is
  looking at, or in an off-screen block downstream that the change
  broke, reaches the model like any other. Nothing is held evaluated
  afterwards: the board goes on reporting what that evaluation found, so
  a later `get_block_result` on such a block reads its result. A changed
  block that still produces no result is flagged as unverified rather
  than glossed as the usual off-screen deferral
  ([\#165](https://github.com/BristolMyersSquibb/blockr.assistant/issues/165)).

- Eval statuses follow blockr.core, where an off-screen block now
  reports what its last evaluation found and the `dormant` status is
  gone. Such a block reads `ready`, `failed`, `waiting` or `unset` while
  that evaluation is current, and a `ready` one has a result to read. It
  reads `stale` once something the evaluation read has changed, its own
  arguments included, and `unevaluated` if it has never been evaluated.
  These two are the statuses the Board summary markers, the read tools
  and the system prompt now treat as holding no current result
  ([\#165](https://github.com/BristolMyersSquibb/blockr.assistant/issues/165)).

- The `inspect_results` tool description now says how a data frame
  prints and what to check before printing one. A data frame prints
  every row and every column, and one wider than the console is split
  into blocks of columns that each repeat every row. Printed whole, a
  frame of 300 rows and 101 columns came to 227,254 characters, of which
  the output budget held `USUBJID` and `VAR001` to `VAR009`, with
  nothing to say that 91 more columns existed. The model is now asked to
  check a frame’s size and columns with `dim()` and `names()` and to
  print only the rows and columns it needs. The description also warns
  that a tibble prints only the first rows of a long table, rounds
  numbers to three significant digits and may shorten text, so exact
  values are to be read from a column rather than from the print
  ([\#187](https://github.com/BristolMyersSquibb/blockr.assistant/issues/187)).

- The `inspect_results` tool now says plainly when it cuts its output:
  the output is incomplete, nothing after the cut was shown, and the
  model should ask again for the part it needs. The old marker, “(output
  truncated; 143 lines hidden)”, read as a footnote. On a production
  board the model asked a composed table for all of its rows, was shown
  the head of the frame, and told the user that the rows it had just
  added were further down, when they were not in the table at all
  ([\#176](https://github.com/BristolMyersSquibb/blockr.assistant/issues/176)).

  The cap now counts characters, 16,000 by default through the
  `blockr.assistant_eval_max_chars` option, where it counted 200 lines,
  which left a single long line unbounded. The cut falls at the last
  line break inside the budget, so a line is shown whole or not at all,
  and mid-line only when there is no line break to cut at. The `width`
  and `height` arguments now say that they size the plot device and
  leave printed text alone, since the model had raised `width` to 1200
  to see more rows.

- The package now requires shinychat 0.5.0 and installs it from CRAN,
  where it used to track shinychat’s `HEAD` through `Remotes:`. All it
  took from `HEAD` is in that release: `chat_server()`, conversation
  history, slash commands, attachments, and the fix that reports a turn
  the provider rejects before it streams, which a version floor could
  not express while every build read `0.4.0.9000`. The floor also keeps
  the footer’s history button on screen. It is shown on the mark
  shinychat sets exactly when it renders its own trigger, and builds
  from before 2026-08-25 never set it, which left no way into the
  drawer.

  Compaction is adjusted to the same release. From 0.5.0 the chat
  module’s `clear()` refuses to run while conversation history is
  enabled (posit-dev/shinychat#399), as it always is here, so the
  transcript replay that follows a compaction now clears only the
  browser’s copy, through `shinychat::chat_clear()`. Until now both
  `/compact` and the automatic bound failed against that release once
  the model’s turns had been swapped for the compacted ones, leaving the
  transcript and the model’s memory out of step
  ([\#175](https://github.com/BristolMyersSquibb/blockr.assistant/issues/175)).

- Plot results are now described rather than dumped. A block built on
  `blockr.core::new_plot_block()` evaluates to recorded plots, which the
  default summary rendered as a display list – core’s scatter block
  reported eight graphics primitives and nothing about what was drawn,
  through the result tool and again through every post-apply review. A
  new
  [`describe_result()`](https://bristolmyerssquibb.github.io/blockr.assistant/dev/reference/describe_result.md)
  method names the class instead, and a block that evaluated without
  drawing is now distinguishable from one that drew, a case the display
  list could not separate. The method does not describe the chart, and
  does not name a graphics engine: `recordedplot` is a display list,
  which grid and lattice produce as readily as base graphics, and
  reading one means parsing undocumented entry points positionally
  against R’s graphics internals.

  An `evaluate_evaluation` result is described a component at a time,
  each through the generic, rather than by reading the container as one
  shape. A count suffices for a plot, whose content is the picture and
  not the text, but never for a condition: “1 warning” drops the
  message, which is the whole of what a warning carries. Methods ship
  for the component types evaluate produces – recordings, conditions and
  source – so an evaluation mixing plots with output and errors is
  reported in full and in order, and a package adding a method for its
  own type has it used here too. A truncated result summary no longer
  appends the fixed “use query_data to fetch specific rows or columns”
  hint either: it was passed for every result type, so a plot block was
  told to fetch rows and columns from a graphics recording, and a
  summary that names what the result is leaves the hint nothing to do
  ([\#153](https://github.com/BristolMyersSquibb/blockr.assistant/issues/153)).

- The `query_data` tool is now called `inspect_results`, and returns
  whatever the code draws. It was never a data-frame tool – it evaluates
  R with every committed block’s result bound by its block id – so the
  old name promised data at a tool that binds every result, and
  suggested SQL at a tool that takes R. The language stays out of the
  name because the argument schema already carries it.

  Drawing is now captured generically: the call runs with an off-screen
  device open, so a `plot()` call, an auto-printed ggplot or lattice
  object, grid output, or an auto-printed plot recording all come back
  as images beside the text, one per page drawn. Nothing in the tool
  inspects the value’s class – capture is a property of the device, so
  the tool stays general rather than special-casing a result shape. Code
  that draws nothing returns text exactly as before, on every platform:
  Linux discards the page a device is sitting on at close, while Windows
  and macOS write it, so the page is kept or dropped on what the display
  list says was drawn rather than on the device’s own habits. The model
  sets `width` and `height` per call (defaulting to
  `assistant_plot_render_px`, clamped to a usable range), since it is
  the one that knows whether it is reading a dense scatter or checking a
  colour. The evaluation scope is pinned to `baseenv()` rather than
  taken from the board, whose `attach_default_packages` option would
  otherwise make it vary per deployment – the tool description is baked
  into the system prompt, so a varying scope leaves it either hedged or
  wrong somewhere. Pinned, it states one rule that always holds: only
  base R is attached, so prefix everything else, which the tool
  description says once rather than the error repeating it. Prefixed
  code stays valid in a code block too. There is no capability gating on
  images: rendering is model-initiated, and a model that cannot see them
  has no reason to ask
  ([\#153](https://github.com/BristolMyersSquibb/blockr.assistant/issues/153)).

- The `inspect_results` tool now respects invisibility when it
  auto-prints, as an R REPL does, so an assignment or an `invisible()`
  result prints nothing. This was cosmetic while results were text, and
  stopped being so once printing could draw:
  [`evaluate::replay()`](https://bristolmyerssquibb.github.io/blockr.assistant/dev/news/evaluate.r-lib.org/reference/replay.md)
  returns its plots invisibly, so printing the return value replayed
  every page a second time and returned each image twice
  ([\#153](https://github.com/BristolMyersSquibb/blockr.assistant/issues/153)).

- A commit whose board update fails partway through the apply phase no
  longer tells the model the board was unchanged. Core records the two
  rejection outcomes from different observers: a `validate` failure is
  recorded before `apply_core_board_update()` is called, so nothing has
  moved, while an `apply` failure comes from the error handler wrapping
  that call – and the apply it wraps is a sequence of separate mutations
  with no rollback, tearing down removed blocks, rewriting the board,
  then writing each block delta one at a time. A commit that modifies
  five blocks and throws on the third leaves the first two written, and
  the rejection path answers before it collects any results, so the
  model was told nothing had changed and handed nothing to inspect. Both
  the rejection header and the rejection sentence now key on the phase
  the outcome already carries: the unchanged-board claim is made for
  `validate` alone, and any other phase reports that the update stopped
  partway, naming `get_block_state` and `get_block_result` as the way to
  find out what landed
  ([\#156](https://github.com/BristolMyersSquibb/blockr.assistant/issues/156)).

- Saving a board no longer aborts on “attempt to apply non-function”.
  Since 0.1.0 the extension asked the mounted chat module to flush its
  live thread before reading the store, through `mod$history$save()` – a
  member the module object did not carry when that call was written. The
  `chat_server()` function built `mod$history` as a locked environment
  holding `on_save` and `on_restore`, with `save_current()` on the
  history controller behind it, so the call head evaluated to `NULL` and
  every save died, on any session that had mounted the chat and whether
  or not the board had been touched. Upstream has since added the
  member, in shinychat `7484ce6e` (2026-08-25), so the call does resolve
  against a current build. The flush is dropped rather than rewired onto
  it, which keeps the save path off an addition younger than the bug and
  costs a question typed but not yet answered when the save happens;
  shinychat records a thread once the model replies, and everything it
  has recorded still saves. The `chat_save_turns` budget is now asked
  first, so a deployment that set it to `0` has its chat neither written
  nor read at save time.

- The `fake_chat_mod()` double no longer offers a `history$save()` of
  its own. Inventing a member the real module lacked is what let the
  call above pass wherever the module was mocked, and one test asserted
  it.

- The board check run after a commit no longer reports the state of a
  block the model merely modified. Core applies a `blocks$mod` delta by
  writing each field straight into the block’s state reactive value,
  with no validation and no revert, so that read-back handed the model
  back the delta it had just sent, and the review invitation asked on
  every commit for a comparison whose answer was fixed. A check that
  always confirms is worse than no check: it costs a step each time and
  trains the model to skim a section that also carries the result
  summaries and the new-condition report. A block the model added still
  reports its state in full, its constructor having resolved every
  argument the model never named – that is the case where the read-back
  carries news. The commit tool’s description and the system prompt,
  which both described the payload as results and problems, now say what
  a commit hands back
  ([\#146](https://github.com/BristolMyersSquibb/blockr.assistant/issues/146)).

- The `add_panel_to_view` and `move_panel` tools now reach a view’s
  rails. A view could be born with a rail – its `add_view` layout takes
  one, and `list_views` reports it – but nothing edited one afterwards:
  the panel-op tools addressed the splitview alone, so “park the
  assistant on the left edge” of a view already on screen had no verb
  behind it, and the model was shown a rail it could not touch. Both
  tools gain a `rail` argument naming an edge, threaded into the panel
  ref as blockr.dock’s fourth placement hint. A rail is an edge of the
  whole view where `near` / `side` name a spot inside its splitview, and
  both vocabularies spell “left” and “right”, so `rail` combines with
  neither – nor with `size`, a ratio along a split axis a rail does not
  have. Moving a panel back out of a rail needs no new key: it is a
  `move_panel()` call carrying `near` / `side` and no `rail`. A rail
  move has no anchor, so `near` becomes optional on `move_panel`, which
  now rejects a call naming neither destination. The `layout` skill
  dropped two sentences stating that no verb reaches a rail
  ([\#137](https://github.com/BristolMyersSquibb/blockr.assistant/issues/137)).

- Block state now reaches the model in two tiers, with a new
  `get_block_state` tool behind the summary. State is rendered with
  [`utils::str()`](https://rdrr.io/r/utils/str.html), which cuts a
  character value at 128 characters and marks the cut with its own
  `| __truncated__` – not this package’s marker vocabulary, and naming
  no tool. A long argument such as a code block’s `script` or a filter
  expression therefore arrived looking like a complete short value, and
  since `modify_block` replaces the whole value, a model that read a
  prefix wrote that prefix back and dropped the rest. A value the
  summary cannot show in full is now omitted from it and marked with the
  tool that has the text, rather than shown in part; `get_block_state`
  returns a block’s live argument values as the board holds them,
  bounded by one budget spent across them (`assistant_state_max_chars`,
  20000 by default) instead of by `str()`. Both summary surfaces are
  covered – the `describe_block` state section and the board check run
  after a commit – and the system prompt now says of configuration what
  it already said of results: read the full value before rewriting it
  ([\#143](https://github.com/BristolMyersSquibb/blockr.assistant/issues/143)).

- The `describe_block` tool now reports a block’s live argument values
  rather than the ones it was constructed with. The description was
  rendered off the board’s block object, whose constructor frame is
  fixed at construction, so a block the model had just modified – or one
  the user had edited in the block’s own UI – read back at its load-time
  values, and a question about what a block filters on was answered from
  a filter that had since been replaced. Live state is read from
  `board$blocks[[id]]$server$state`, where a committed `blocks$mod`
  delta and the block’s own UI observers both write, and reaches core’s
  rendering through a `state` argument the `describe_block()` generic
  grows. A block that never constructed holds no state and falls back to
  the constructor values, the section label saying which of the two is
  shown. Existing methods absorb the new argument through `...` and keep
  today’s behaviour
  ([\#133](https://github.com/BristolMyersSquibb/blockr.assistant/issues/133)).

- The board check the assistant runs itself after a commit now reports
  the state of each block the model changed, alongside the results it
  already carried. The read-back was results and conditions only, so a
  change its result summary did not distinguish – a renamed block, a
  plot colour, a filter that happens to select the same rows – read back
  as though nothing had happened. State is the more dependable half of
  the pair: a block that cannot run after the change has no result to
  report but still holds correct state. Only the blocks the model added
  or modified carry it; the neighbours pulled in to show propagation
  stay results-only
  ([\#133](https://github.com/BristolMyersSquibb/blockr.assistant/issues/133)).

- The layout tools now speak the rails a view pins to its left or right
  edge (blockr.dock’s `rail()`). Reporting a view read only its grid
  tree, so every panel a rail held went missing from what `list_views`
  handed the model – on a stock board that is the assistant’s own panel,
  which the default arrangement rails on the left. Rails now ride the
  layout wire format as a top-level `rails` key, sibling of `focus` and
  keyed by edge, carrying each rail’s `panels`, open `active` tab and
  `collapsed` state. The `add_view` tool reads the same key, so a view
  the model creates can be arranged the way the board arranges its own
  rather than un-railing the extensions on every new view. A rail’s
  width stays off the wire: grid `sizes` are ratios while a rail’s size
  is absolute pixels, and one word carrying two meanings is how it gets
  used wrong
  ([\#134](https://github.com/BristolMyersSquibb/blockr.assistant/issues/134)).

- The chat holds several conversations per board rather than one. A
  history control in the footer, beside the token meter, opens a drawer
  listing every thread, with switching, renaming, deletion, search and
  model-written titles, and the whole set rides into board state as
  recorded turns, which blockr.core’s file seam carries as they stand.
  The `chat_save_turns` budget applies per thread and cuts between
  exchanges rather than inside one, so a trimmed thread never opens on a
  reply or on a tool result stranded from its request; `0` still writes
  nothing at all. A board holding anything else under `history` opens
  without its conversation rather than on a guess at one
  ([\#127](https://github.com/BristolMyersSquibb/blockr.assistant/issues/127)).

- Swapping the `llm_model` board option now hands the new client to the
  mounted chat instead of remounting it. A remount rendered a fresh chat
  element, and conversation storage partitions on that element’s id, so
  every thread recorded before a swap would have been stranded under the
  old one.

- Which thread is open is remembered by the browser rather than in board
  state, so a board reopened elsewhere lists its threads without
  selecting one.

- The token meter counts the conversation rather than the last exchange,
  and the block focus selection travels with the conversation too. Both
  are saved alongside the thread’s turns, restored when you switch back
  to it, and start over in a new one – a meter and a focus left pointing
  at the thread you just left are worse than none. Opening a thread
  drops the changes staged against the one before it.

- A collapsed dock panel no longer leaves a sliver of chat behind it,
  and the history button stays in the panel’s corner instead of drifting
  into the middle of the transcript. Dock renders panel content in an
  overlay layer, so the panel’s own container reads to the chat as an
  unrelated element overlapping the button’s corner, and the button
  nudges away from it until it hits its travel limit.

- The chat’s command palette gained two built-in commands, listed
  alongside the user-invocable skills it already carried. The `/compact`
  command runs the conversation through the same summarise-and-replace
  that `chat_compact_tokens` triggers on its own, without waiting for
  the threshold – what a stale thread needs rather than a large one,
  where a long build has finished and the next question is unrelated to
  it. The `/clear` command starts a new conversation, as the history
  drawer’s New button does, without the trip to the drawer. The thread
  on screen is kept in the drawer rather than extended by the next
  answer, and the chat empties along with the turns the model is sent,
  the token meter, the block focus and any changes staged but never
  committed
  ([\#163](https://github.com/BristolMyersSquibb/blockr.assistant/issues/163)).
  Neither echoes its invocation into the transcript, both being about to
  rewrite it. Built-ins are registered ahead of the skills, so a
  deployment skill that takes one of their names is the registration
  refused and logged, rather than one that silently shadows a built-in
  ([\#125](https://github.com/BristolMyersSquibb/blockr.assistant/issues/125)).

- The assistant can now be pointed at particular blocks. A picker below
  the chat lists the board’s blocks – the rich selectize the board
  itself uses wherever a block is chosen, reached through
  `blockr.dock::board_block_select()` – and whatever is selected there
  is named to the model in a `## Focus` section of the system prompt,
  under the same `- <id> <block>` identity the `## Board` section
  carries so the two tie together. The section says where the user’s
  attention is rather than what the model may touch: it biases an
  under-specified request towards the selection without narrowing what
  can be asked or which tools are reachable. A focus change reaches the
  model on the next request the way a board change does, and a block
  that leaves the board drops out of the selection rather than leaving
  the prompt naming an id that is gone. Selecting nothing is how the
  focus is cleared, and returns the prompt to what it was byte for byte.
  The composer gained a `focus` argument for this, so a custom
  `system_prompt` function that accepts `...` is unaffected. Focus is
  session state: it is not written to the extension’s `state` and so
  does not survive a board save and restore
  ([\#122](https://github.com/BristolMyersSquibb/blockr.assistant/issues/122)).

- Block mutation is now available through typed, per-block-type tools,
  so a block’s constructor arguments reach the model as a checked schema
  rather than a JSON string it has to hand-write. A type qualifies when
  every registered argument declares a `type` in the block registry –
  which, across `blockr.core`, `blockr.dplyr`, `blockr.ggplot` and
  `blockr.io`, is 26 of 31 registered types for `add_<type>` and 17 of
  the 19 externally controllable ones for `modify_<type>`. Registering
  one per type up front would put roughly 43 extra tools in the
  manifest, so they are materialized on demand instead:
  `describe_block_type` registers `add_<type>` and `describe_block`
  registers `modify_<type>` for the block’s own type, both of which the
  model already calls before configuring. Schemas are built through
  `ellmer`’s own type constructors rather than handed over as raw JSON
  schema, so each provider receives the dialect it states tool schemas
  in – Gemini rejects outright the `additionalProperties` that OpenAI’s
  strict mode requires, and a raw schema would have sent one spelling to
  all of them. The two kinds are held in separately capped, separately
  evicted pools sized by the `blockr.assistant_block_tool_pool` option
  (default 20 each), least recently used first. Since a pool is also
  bounded by how many types qualify, that default tops out at 37 typed
  tools alongside the 38 static ones in the stack above. A tool armed
  during the current turn is never evicted; when a pool is full of such
  tools the arming is refused and the model is told to fall back rather
  than overflowing the cap. The `add_block` and `modify_block` pair is
  unchanged and stays registered: five argument shapes across the stack
  – free-form reader and writer `args`, an arbitrary-key `renames` map,
  an any-type `values_fill` – cannot be expressed as a closed-key schema
  at all, and those types keep using it.

- The system prompt no longer carries a tool catalogue. Registered tools
  already reach the model as a structured manifest alongside the prompt,
  so the catalogue duplicated them, and it would have gone stale
  mid-turn now that the per-type tools come and go. The `client`
  argument of `default_system_prompt()` is kept for custom composers
  that read the model or token state off it.

- Nothing bounded the live conversation, only what was written to the
  board, so a long session grew more expensive with every message and
  eventually exceeded the provider’s context window – and since that
  limit is reached by accumulation, every later message was over it too,
  leaving the chat dead until the extension was remounted. The
  conversation is now compacted: once an exchange exceeds the threshold,
  the older turns are replaced by a summary the model writes of them and
  the recent turns are kept verbatim. The threshold counts what the
  provider billed for the last exchange rather than turns, that being
  what a context window is spent in. A restored board is checked on
  mount too, so reopening a long conversation no longer lands already
  over the limit. Fixes
  [\#101](https://github.com/BristolMyersSquibb/blockr.assistant/issues/101).

- The compaction threshold is a board option, `chat_compact_tokens`, so
  it can be retuned during a session rather than fixed at deploy time:
  it trades recall against how soon the chat starts summarising, and the
  right value moves with the model, which is itself a board option. It
  defaults to `Inf`, leaving compaction off. A threshold suited to one
  provider’s context window is wrong for another’s, and no provider
  reports that window through `ellmer` (see tidyverse/ellmer#1083), so
  any number shipped here would be a guess – silently doing nothing on a
  small-context model and discarding history needlessly on a large one.
  A deployment that knows its models sets the starting point through the
  new `blockr.chat_compact_tokens` option (or
  `BLOCKR_CHAT_COMPACT_TOKENS`), and a user can choose a value for their
  own session. This is deliberately unlike `blockr.chat_save_turns`,
  which stays deployment-only because it governs whether conversations
  may be written to a shared file.

- How much of the conversation survives a compaction is a board option
  too, `chat_compact_keep` (or `blockr.chat_compact_keep`), counting the
  most recent turns kept verbatim while everything older becomes the
  summary. The two controls take different shapes because the quantities
  do: the threshold is a combobox over a ladder of context sizes that
  also accepts a typed value, `64k` and `1.5M` included, since real
  context windows run from a few thousand tokens to a million and `Inf`
  has to be expressible; the turn count is a slider over doubling rungs
  to 256, since it needs no such sentinel and stops meaning much at the
  top – keeping 256 turns verbatim is already barely compacting.

- The chat transcript comes back with the conversation. It was left
  empty by anything that remounted the chat panel – reopening a saved
  board, or switching provider – because `shinychat` builds the
  transcript by appending turns to the DOM as they arrive, and the
  replay that would rebuild it from the client is reached only when its
  `history` argument is on, which it is not. The model remembered a
  conversation the user could no longer see. The extension now replays
  the client’s turns itself on every mount, which is also what lets
  compaction drop turns without stranding them on screen.

- Block eval status now reaches the model. Each block line in the Board
  summary carries a marker while the block holds no current result
  (`[unevaluated]`, `[stale]`, `[waiting]`, `[unset]`, `[failed]`),
  `list_blocks` gained a `status` column, and `describe_block` names the
  status and what it means. The three sites that read a result –
  `get_block_result`, `query_data` and the post-commit review – report
  the status in place of a generic failure. They had no way to tell a
  never configured block from an off-screen one: an off-screen block’s
  `result()` re-entered its gated pipeline and raised a
  `shiny.silent.error` whose message is the empty string, so
  `get_block_result` rendered “has not evaluated successfully:” with
  nothing after the colon, `query_data` dropped the block into an
  unexplained skip list, and the review printed “(no result yet – see
  conditions below)” against a block with no conditions to see. The
  distinction matters most for blockr.core’s `stale` eval status – an
  off-screen block whose last result is out of date – where the model
  was told a healthy block had failed and would go on to reconfigure it,
  or would reason about columns from a description its upstream no
  longer matches. Reading a result still never forces evaluation, so an
  off-screen block stays off-screen. Fixes
  [\#107](https://github.com/BristolMyersSquibb/blockr.assistant/issues/107).

- The `get_block_conditions` tool now says when its report is a
  snapshot. An off-screen block does not re-evaluate, so its captured
  conditions date from its last run – and an empty report rendered as
  “no active conditions (no errors, warnings, or messages)”, an
  affirmative all-clear, for a block that had simply not re-run since
  the model broke it. The conditions of a `stale` block, which an edit
  to it or upstream has overtaken, and of an `unevaluated` one, which
  has never run, now carry the caveat and name which of the two applies,
  so an empty report reads as unknown. Nothing here makes such a block
  evaluate; until it does, its conditions cannot be brought up to date.

- A turn the provider rejects outright – an exhausted quota, an
  over-long context, a dropped connection – now reports the error in the
  chat instead of leaving a spinner that never resolves and a composer
  that stays locked. Such a stream fails before it yields anything,
  which is ahead of the first `await` in `shinychat`’s streaming
  coroutine, so the error escaped the promise chain that renders
  mid-stream failures: on a typed message it landed in the
  `ExtendedTask` whose result nothing reads, and on a slash command it
  was thrown straight out of the deferred append. That reporting now
  comes from `shinychat` rather than from here – posit-dev/shinychat#304
  rejects the promise instead of throwing, which covers both call sites,
  since a slash command reaches the same streaming function through
  `append()`. The local workaround has been retired accordingly; a
  version floor cannot express the requirement, as `shinychat` reads
  `0.4.0.9000` on either side of the fix, so the `Remotes:` entry is
  what carries it until the next release. Fixes
  [\#102](https://github.com/BristolMyersSquibb/blockr.assistant/issues/102)
  and
  [\#118](https://github.com/BristolMyersSquibb/blockr.assistant/issues/118).

- Task-specific instruction is now file-based. A **skill** is a
  directory holding a `SKILL.md` of YAML frontmatter plus a markdown
  body, discovered from `blockr.assistant_skills` (an option or the
  matching environment variable) alongside the package’s own
  `inst/skills`. Only each skill’s one-line `description` is always on;
  the body is loaded on demand through a new `read_skill(name, file)`
  tool, so a deployment can teach the assistant its conventions without
  paying for them on every turn – and without writing R. A skill scoped
  to neither `blocks` nor `extensions` is listed in a new `## Skills`
  section of the default system prompt; a block-scoped one surfaces in
  `describe_block_type()` and `describe_block()` next to the block’s
  `guidance` and takes precedence over it, and an extension-scoped one
  in `describe_extension()`. `requires` gates a skill on installed
  packages, using R’s own dependency spelling: an unmet requirement
  makes the skill absent from every catalogue and refused by
  `read_skill`. A `user-invocable` skill also registers a `/name` slash
  command that runs it against the rest of the typed line.
  `default_system_prompt()` gains a `skills` argument. Fixes
  [\#99](https://github.com/BristolMyersSquibb/blockr.assistant/issues/99).

- The layout grammar is no longer spliced into every prompt. The ~5 KB
  `inst/prompts/layout.md` fragment becomes the built-in `layout` skill,
  read on demand; `add_view` and `list_views` point at it. Turns that
  never touch the view tools – which is most of them, since
  `blockr.dock` auto-places panels for newly added blocks – no longer
  pay for it.

- A board saved after any assistant turn could not be reopened. The
  recorded turns were written into board state as a nested structure,
  which does not survive the board’s JSON round trip: `jsonlite` reads
  `version` back as an integer and typed props such as `tokens` as
  lists, both of which
  [`ellmer::contents_replay()`](https://ellmer.tidyverse.org/reference/contents_record.html)
  rejects. Because the replay runs in a board server observer, the
  failure took down the whole board rather than just the chat panel.
  Boards saved in that shape now open again – `blockr_deser()` drops the
  legacy payload, which is mistyped beyond what is worth repairing.
  Fixes
  [\#97](https://github.com/BristolMyersSquibb/blockr.assistant/issues/97).

- The conversation is now saved with the board as an opaque
  [`jsonlite::serializeJSON()`](https://rdrr.io/pkg/jsonlite/man/serializeJSON.html)
  blob, which round-trips losslessly, and is restored into the chat when
  the board is reopened. How many of the most recent turns are written
  is read at save time from the new `blockr.chat_save_turns` option (or
  the `BLOCKR_CHAT_SAVE_TURNS` environment variable), which takes `0`
  for none, a positive whole number, or `Inf` for all, and defaults
  to 50. It describes the deployment rather than the board, so it is
  neither a constructor argument nor part of board state – worth setting
  to `0` where boards are shared, since the file otherwise carries
  whatever was typed into the chat. Each turn’s raw provider response is
  stripped before saving, and the saved window is trimmed to whole
  exchanges so it never opens or closes on half of a tool call.

- The read tools now follow a lean-listing / per-item-detail split: a
  listing carries only the fields you pick an item on, and bloat-prone
  detail moves to a companion drill-down tool. `list_block_types`
  (renamed from `list_available_blocks`) keeps id, name, package,
  category, a one-line description and the input slots; its `guidance`,
  per-argument specs and worked `examples` move to a new
  `describe_block_type(id)`. `list_stacks` drops its `description`
  column for a new `describe_stack(id)`, and `list_extensions` drops the
  controllable variables’ current `values` for a new
  `describe_extension(id)` – keeping a document extension’s full text
  out of every listing row. The block and extension descriptions that
  stay in the listings are trimmed to
  `blockr.assistant_description_max_chars` (default 1000), each pointing
  at its drill-down tool for the full text. Lean listings are inherently
  bounded, so no row cap or JSON truncation is needed. Fixes
  [\#85](https://github.com/BristolMyersSquibb/blockr.assistant/issues/85).

- Staged changes are no longer auto-applied at the end of a turn. When
  the model ends a turn with uncommitted staged changes, it is now
  prompted to resolve them explicitly – `commit` to apply them (with the
  in-band review) or the new `discard` tool to drop them – rather than
  the board being changed behind the model’s back and the review
  arriving on the next turn. Every apply now flows through the single
  `commit` path, so staging genuinely means nothing is applied until a
  commit. The prompt is bounded; unresolved staged changes are dropped
  after a few reminders. This retires the turn-end backstop and its
  out-of-band review injection. Fixes
  [\#91](https://github.com/BristolMyersSquibb/blockr.assistant/issues/91).

- `remove_block()` now also cleans up the links and stacks staged for
  the block in the same turn, not just the ones already on the board.
  Core’s own cleanup in `augment_board_update()` only sees committed
  links and stacks, so staging a block, wiring it up or slotting it into
  a stack and then removing it again was rejected (“Expecting all links
  to refer to known block IDs”, or “Unknown block … is assigned to stack
  …”) – and because staging validates before it writes, the removal was
  a silent no-op. The model therefore could not retract a block it had
  just wired until it committed, which is when it is most likely to want
  to. Staged link modifications and staged stack memberships that point
  at the removed block are cleaned up as well, and the tool result names
  the links that went with the block. Fixes
  [\#88](https://github.com/BristolMyersSquibb/blockr.assistant/issues/88).

- The system-prompt board summary is now bounded by a character budget,
  so a large board no longer inflates every request. Each section
  (blocks, links, stacks, options, views, extensions) is trimmed
  independently to `blockr.assistant_board_section_max_chars` (default
  1500), each pointing at its own listing tool – so a long block list
  can no longer crowd out a later section such as the extensions –
  replacing the previous all-or-nothing fallback that dropped the whole
  summary at once. Fixes
  [\#58](https://github.com/BristolMyersSquibb/blockr.assistant/issues/58).

- The system prompt’s board summary now lists the board’s dock
  extensions – each one’s name, its externally controllable variables,
  and the self-description it supplies. The model thus sees an
  extension’s own guidance on how to drive it directly in the prompt –
  for instance a workflow diagram’s advice to move a block via its
  position handle rather than the panel tools – instead of having to
  call `list_extensions` first. `describe_board()` is a new generic
  backing the summary, with a `dock_board` method adding the view and
  extension sections. Fixes
  [\#59](https://github.com/BristolMyersSquibb/blockr.assistant/issues/59).

- The assistant reads the live board layout from blockr.dock’s
  `view_data` reactive rather than the committed board, so `list_views`
  and the system prompt’s view summary reflect UI-driven panel
  rearrangements immediately. Both fall back to the committed board
  until every view has reported its layout. Fixes
  [\#60](https://github.com/BristolMyersSquibb/blockr.assistant/issues/60).

- `resize_panel(view, panel, size)` sets a panel’s group `size` (a ratio
  in (0, 1)) along its splitview axis, staging blockr.dock’s `resize`
  panel-op verb. `add_panel_to_view()` gains a matching optional `size`
  to record a panel’s target size as it is added. Fixes
  [\#69](https://github.com/BristolMyersSquibb/blockr.assistant/issues/69).

- The assistant now applies its staged changes through an explicit
  `commit` tool that returns the touched blocks’ results as its own tool
  result, in-band. The model can stage a unit of work, commit, read what
  it built and correct it – all within one turn – instead of the review
  arriving as a synthetic user message on the next turn. Fixes
  [\#73](https://github.com/BristolMyersSquibb/blockr.assistant/issues/73).

- `focus_panel(view, panel)` brings a panel already in a view to the
  front of its tab group and focuses it, switching to that view if it
  isn’t the active one. It stages blockr.dock’s `select` panel-op verb –
  the last one no assistant tool emitted – so the view-edit surface now
  covers add / remove / move / focus. Use it to surface a specific block
  or extension, e.g. one the assistant just added or evaluated. Fixes
  [\#71](https://github.com/BristolMyersSquibb/blockr.assistant/issues/71).

- Editing an existing view is now done with atomic panel-op tools –
  `add_panel_to_view()`, `remove_panel_from_view()` and `move_panel()` –
  that map one-to-one onto blockr.dock’s panel operations, each carrying
  optional `near` / `side` placement hints (`within` / `left` / `right`
  / `above` / `below`). They replace `modify_view()`, whose whole-layout
  JSON was both awkward for a model to edit and carried geometry that
  dock’s membership-only view validation now rejects. Each call stages
  one verb into the pending update, and a turn’s edits on a view compose
  into a single atomic update at flush. Fixes
  [\#64](https://github.com/BristolMyersSquibb/blockr.assistant/issues/64).

- The view-layout tools track blockr.dock’s restructured layout API, in
  which a view carries panel *membership* and a separate `dock_grid`
  carries the *arrangement* – dock’s bare `dock_layout()` constructor
  and `layout_from_json()` are gone. `add_view` still seeds a new view’s
  arrangement from the layout you pass, and `list_views` /
  `validate_layout` speak the same compact JSON spec as before, now
  parsed into a `dock_grid`. Changing which panels an existing view
  holds is a membership edit, with the live arrangement staying dock’s
  to own (its settled-echo grid mirror is the sole grid writer).
  Restores a clean install and `R CMD check` against blockr.dock `main`.
  Fixes
  [\#65](https://github.com/BristolMyersSquibb/blockr.assistant/issues/65).

- `list_available_blocks` now surfaces the block construction metadata
  blockr.core formalised in BMS/blockr.core#121. It gains a `guidance`
  column (model-facing construction notes) and an `examples` column
  (complete worked configurations keyed by argument name), and its
  `arguments` column now maps each argument to its description and
  machine-readable JSON-Schema `type` descriptor (`arg_string()`,
  `arg_enum()`, …) rather than a bare description string – so an
  argument’s allowed values and shape reach the model, not just prose.
  All of it is read through core’s new `block_metadata()` /
  `block_arg_*()` accessors. Previously the `examples` / `prompt`
  attributes the registry carried were dropped before the model ever saw
  them, so the assistant had neither a worked example nor construction
  guidance when configuring a block; `add_block` now points the model at
  both. The deprecated `registry_metadata()` calls are replaced by
  `block_metadata()` and `block_meta_arguments()`. Fixes
  [\#54](https://github.com/BristolMyersSquibb/blockr.assistant/issues/54).

- The post-apply review now reports each touched block together with its
  immediate neighbours – the blocks feeding it and the blocks it feeds –
  not just the block itself. A block wired to a column or element that
  is not in its input – the usual cause of an empty or errored panel –
  previously left the model to guess the fix from the error alone; it
  now also sees the input’s own result (and the consumers, to confirm
  the change propagated), so it can correct the reference or loosen an
  over-strict filter on its next turn instead of leaving the user a
  blank panel. The neighbours are folded into the existing touched-block
  set, so they are summarised, capped, and fed back through the same
  path – no result is interpreted on the model’s behalf. The number of
  blocks reported is capped (default 50) by the option
  `blockr.assistant_review_max_blocks`. Fixes
  [\#51](https://github.com/BristolMyersSquibb/blockr.assistant/issues/51).

- Result summaries shown to the model are now produced by a
  [`describe_result()`](https://bristolmyerssquibb.github.io/blockr.assistant/dev/reference/describe_result.md)
  S3 generic, alongside the existing `describe_block()` and
  `describe_stack()`. A package contributing an unusual result type can
  add a method to describe it directly, in blockr terms; the default
  method delegates to
  [`btw::btw_this()`](https://posit-dev.github.io/btw/reference/btw_this.html).
  The output is hard-capped before it reaches the prompt, and a
  description that errors – a block may return any R object, and a
  multi-element character vector previously took the whole review down –
  now surfaces the error message instead. So the review stays bounded by
  the block cap times the per-result budget, and one odd result can no
  longer break it. The same character cap is applied to the
  `describe_block` and `list_stacks` tool responses, so no single tool
  reply can flood the prompt either. The per-response character budget
  (default 2000) is set by the option
  `blockr.assistant_summary_max_chars`. Both options also read the
  matching `BLOCKR_*` environment variable.

- The post-apply review the assistant sends itself now includes a short
  result summary of each block the turn touched – the added or modified
  blocks, plus the destination of any added or removed link – so the
  model can catch a block that built but is silently wrong (e.g. a
  filter that yields no rows), not only one that errors. The touched set
  is read off core’s normalised board update, reusing the link-removal
  expansion `preprocess_board_update()` already performs rather than
  recomputing it. The summary is capped at ten blocks with a pointer to
  `get_block_result` / `query_data` for the rest, and the review invites
  the model to inspect downstream results when a change is likely to
  propagate. The per-turn auto-correction bound is raised from two to
  three. Fixes
  [\#43](https://github.com/BristolMyersSquibb/blockr.assistant/issues/43).

- `add_block` now rejects constructor arguments outside a block’s
  documented set (the names `list_available_blocks` reports), turning
  the silent argument-swallow of a constructor `...` into an error the
  model can act on. `list_available_blocks` gains an `inputs` column
  naming each block’s input slots, so links are wired to real slot names
  rather than invented ones. JSON arguments that are arrays of objects
  (a filter’s `conditions`, a summarize’s `summaries`) are now kept as
  lists of records rather than collapsed into a data frame the block
  state cannot consume.

- `set_board_option` now passes the board to blockr.core’s
  `set_board_option_value()`, adopting the required-`board` signature
  introduced in BMS/blockr.core#229 so the write honours the board’s own
  lock policy rather than bypassing it. Fixes
  [\#52](https://github.com/BristolMyersSquibb/blockr.assistant/issues/52).

- After the assistant applies its staged changes at turn end, it now
  reports the outcome back to the model so it can correct a problem it
  introduced without waiting for the user to notice a red block. Two
  failure channels are surfaced: a board update the model triggered that
  was rejected or failed to apply (`board$last_update`, from
  BMS/blockr.core#200), and blocks that begin raising errors or warnings
  once the change re-evaluates. The latter come from the board-level
  `board$conditions` reactive added in BMS/blockr.core#218: the
  assistant snapshots it at the start of the user’s turn and, once the
  post-apply re-evaluation settles, reports the conditions that appeared
  since (a set-difference keyed on core’s condition id). When something
  is found it injects a short follow-up turn, bounded per user turn so a
  stubborn problem cannot loop. The `get_block_conditions` read tool and
  the per-block health markers in the board summary now read the same
  `board$conditions` source, replacing the package’s own condition
  flattener. Fixes
  [\#29](https://github.com/BristolMyersSquibb/blockr.assistant/issues/29).

- Adds an LLM tool surface for board options: `list_board_options`
  reports each option’s id, category, current value and default, and
  `set_board_option` sets a value, coercing it through the option’s own
  transform. Unlike block / link / stack mutations, option values are
  session-scoped rather than part of the board-update payload, so
  `set_board_option` writes immediately via blockr.core’s
  `set_board_option_value()` instead of staging into the turn-end flush.
  The `llm_model` option is excluded from the setter, since changing it
  rebuilds the assistant’s own chat client. The board summary gains an
  Options section listing the option surface.

- The board summary in the dynamic system prompt now renders each entity
  through blockr.core’s
  [`str_value()`](https://bristolmyerssquibb.github.io/blockr.core/reference/str_value.html)
  generic (and the `str_value` methods blockr.dock supplies for its
  classes), instead of the assistant-owned `summarise_*` S3 generics.
  Those had a single method each, dispatching on classes owned by
  packages *below* this one, so they could never be extended downstream;
  they are now plain internal helpers that call
  [`str_value()`](https://bristolmyerssquibb.github.io/blockr.core/reference/str_value.html).
  Each entity’s compact rendering is owned by its home package – the
  correct extension point and dependency direction – so a stack’s colour
  now appears automatically. The per-block line reports the
  externally-controllable constructor inputs (marked `*`) rather than
  frozen initial argument values, which also removes the old
  `blockr.core:::initial_block_state()` workaround. `describe_block`
  still reports modifiable keys, now via the exported
  `external_ctrl_vars()` rather than the raw `external_ctrl` attribute
  ([\#20](https://github.com/BristolMyersSquibb/blockr.assistant/issues/20)).

- Adds an LLM tool surface for view CRUD and layout mutations: six new
  tools (`list_views`, `add_view`, `remove_view`, `modify_view`,
  `set_active_view`, `rename_view`) backed by an extended staging
  payload that grows a `views = list(add, mod, rm, active)` slot
  alongside the existing `blocks` / `links` / `stacks` slots. The staged
  delta flushes atomically via the same `update()` channel used by
  interactive actions, composing across slots in a single lifecycle
  tick.

- Layouts move over the wire as the JSON spec form owned by blockr.dock:
  the tools parse and render with dock’s exported `layout_from_json()` /
  `layout_to_json()` / `layout_panel_ids()`, presenting bare block /
  extension IDs (dock resolves them to canonical panel IDs on flush).
  The default system prompt picks up a Layout subsection documenting the
  shape and a Views section in the board summary (one line per view:
  name, active marker, panel count). `rename_view` is synthesised from
  add + rm + active carry-over to avoid an extra payload slot; the
  upstream dock receiver is free to add a native `rename` later.

- Requires the dock `views` payload slot from BMS/blockr.dock#150 plus
  the `augment_board_update()` / `apply_board_update()` generics from
  BMS/blockr.core#185 (relaxed `validate_board_update_structure()` so
  subclass-defined payload slots pass through to subclass methods).
  Fixes
  [\#18](https://github.com/BristolMyersSquibb/blockr.assistant/issues/18).

## blockr.assistant 0.1.0

Feature-complete close-out of the initial roadmap (Phases 1-5). The
biggest changes since the Phase 4 cut:

- The `system_prompt` argument of `new_assistant_extension()` now
  accepts a function (called each refresh with `(board, client, ...)`)
  or a string (used verbatim as a static prompt with no refresh). The
  default is the new exported function `default_system_prompt`, which
  composes a three-section prompt: an intro / conventions block, an
  auto-generated tool catalogue from `client$get_tools()`, and a compact
  board summary. The prompt is refreshed on every materialized board
  change via an observer on `board$board`, so the model always sees the
  current state of the board – including the user’s UI edits between
  turns (and follow-up requests in a multi-tool-call turn).

- Two new exported S3 generics, `summarise_block(x, board, id)` and
  `summarise_stack(x)`, drive the per-entity lines in the board summary.
  Block / stack authors override per class to customise how their
  classes appear in prompt context. Mirrors the existing
  `describe_block` / `describe_stack` pair (full descriptions surfaced
  by the read tools); `summarise_*` is the compact projection used by
  the live prompt, `describe_*` is the drill-down used on demand.

- New `query_data` read tool: evaluates model-supplied R against an
  environment built from
  [`blockr.core::eval_env()`](https://bristolmyerssquibb.github.io/blockr.core/reference/evaluate_block.html)
  with every committed block’s result bound by id, captures stdout plus
  the auto-printed value of the last expression, and returns the
  captured text (truncated at 200 lines). The escape hatch for questions
  the static board summary can’t carry: unique values, group counts,
  ad-hoc filters, cross-block joins.

- Tutorial vignette at the package root
  (`vignette("blockr.assistant")`), surfaced by pkgdown as the
  Get-Started article. Showcase demo at `inst/examples/05-polish/`. The
  `_pkgdown.yml` reference index groups the surface into “Extension” and
  “S3 generics”.

## blockr.assistant 0.0.0.9000

Initial development version (Phases 1-4): extension shell with ellmer
chat, read-only tool layer, staging & dispatch model, mutation tools.
