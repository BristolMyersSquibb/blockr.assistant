// srcts/modules/assistant_plugin/index.tsx
import { reactModule } from "@blockr/core/react";

// inst/js/assistant_plugin.schema.json
var assistant_plugin_schema_default = {
  $schema: "http://json-schema.org/draft-07/schema#",
  type: "object",
  properties: {
    conversations: {
      type: "object",
      additionalProperties: {
        $ref: "#/definitions/Conversation"
      },
      description: "Every conversation, by its id."
    }
  },
  required: [
    "conversations"
  ],
  additionalProperties: false,
  description: "The assistant's conversations.",
  definitions: {
    Conversation: {
      type: "object",
      properties: {
        title: {
          type: "string",
          description: "The title of the conversation."
        },
        updated: {
          type: "string",
          description: "When the conversation was added, or when its last message entered it, by which the conversations are ordered.",
          format: "date-time"
        },
        messages: {
          type: "array",
          items: {
            $ref: "#/definitions/Message"
          },
          description: "The messages that the state keeps, in the order in which they entered the conversation."
        },
        usage: {
          $ref: "#/definitions/Usage",
          description: "The tokens that the conversation's calls to the model spent."
        },
        model: {
          type: [
            "string",
            "null"
          ],
          description: `The conversation's pick of the model, such as "gpt-5.4", or null for the default.`
        },
        thinking_level: {
          $ref: "#/definitions/ThinkingLevel",
          description: "The conversation's pick of the thinking level, which a conversation that nobody picked a level for lacks."
        }
      },
      required: [
        "title",
        "updated",
        "messages",
        "usage",
        "model"
      ],
      additionalProperties: false,
      description: "A conversation with the assistant."
    },
    Message: {
      type: "object",
      properties: {
        id: {
          $ref: "#/definitions/MessageId",
          description: "The id of the message."
        },
        role: {
          $ref: "#/definitions/Role",
          description: "Who the message is from."
        },
        parts: {
          type: "array",
          items: {
            $ref: "#/definitions/Part"
          },
          description: "What the message holds, in order."
        },
        created: {
          type: "string",
          description: "When the message was made.",
          format: "date-time"
        }
      },
      required: [
        "id",
        "role",
        "parts",
        "created"
      ],
      additionalProperties: false,
      description: "A message of a conversation, which never changes once it entered the conversation."
    },
    MessageId: {
      type: "string",
      description: "The id of a message, which no other message of its conversation has."
    },
    Role: {
      type: "string",
      enum: [
        "user",
        "assistant",
        "tool",
        "summary"
      ],
      description: "Who a message is from: the user, the model, the tools whose results it holds, or a summary of older messages that took their place."
    },
    Part: {
      anyOf: [
        {
          $ref: "#/definitions/TextPart"
        },
        {
          $ref: "#/definitions/ToolCallPart"
        },
        {
          $ref: "#/definitions/ToolResultPart"
        },
        {
          $ref: "#/definitions/AttachmentPart"
        },
        {
          $ref: "#/definitions/ChangesPart"
        },
        {
          $ref: "#/definitions/SkillPart"
        }
      ],
      description: "A part of a message."
    },
    TextPart: {
      type: "object",
      properties: {
        type: {
          type: "string",
          const: "text"
        },
        text: {
          type: "string"
        }
      },
      required: [
        "type",
        "text"
      ],
      additionalProperties: false,
      description: "Text that the message holds."
    },
    ToolCallPart: {
      type: "object",
      properties: {
        type: {
          type: "string",
          const: "tool_call"
        },
        id: {
          type: "string",
          description: "The id of the call, which its result names."
        },
        tool: {
          type: "string",
          description: "The name of the tool."
        },
        args: {
          type: "object",
          additionalProperties: {
            $ref: "#/definitions/Json"
          },
          description: "The args of the call."
        }
      },
      required: [
        "type",
        "id",
        "tool",
        "args"
      ],
      additionalProperties: false,
      description: "A call of a tool that the model asked for."
    },
    Json: {
      anyOf: [
        {
          type: "null"
        },
        {
          type: "boolean"
        },
        {
          type: "number"
        },
        {
          type: "string"
        },
        {
          type: "array",
          items: {
            $ref: "#/definitions/Json"
          }
        },
        {
          type: "object",
          additionalProperties: {
            $ref: "#/definitions/Json"
          }
        }
      ]
    },
    ToolResultPart: {
      type: "object",
      properties: {
        type: {
          type: "string",
          const: "tool_result"
        },
        id: {
          type: "string",
          description: "The id of the call."
        },
        text: {
          type: "string",
          description: "The text of the result."
        },
        error: {
          type: "boolean",
          description: "Whether the call failed."
        },
        images: {
          type: "integer",
          description: "How many images the result carried, which the state leaves out.",
          minimum: 0
        }
      },
      required: [
        "type",
        "id",
        "text"
      ],
      additionalProperties: false,
      description: "The result of a call of a tool."
    },
    AttachmentPart: {
      type: "object",
      properties: {
        type: {
          type: "string",
          const: "attachment"
        },
        name: {
          type: "string",
          description: "The name of the file."
        },
        media_type: {
          type: "string",
          description: 'The media type of the file, such as "image/png".'
        }
      },
      required: [
        "type",
        "name",
        "media_type"
      ],
      additionalProperties: false,
      description: "A file that the user attached, which the state leaves out but for its name and its media type."
    },
    ChangesPart: {
      type: "object",
      properties: {
        type: {
          type: "string",
          const: "changes"
        },
        text: {
          type: "string"
        }
      },
      required: [
        "type",
        "text"
      ],
      additionalProperties: false,
      description: "The note of what others changed in the board since the conversation's previous call, which the model read and the chat leaves out."
    },
    SkillPart: {
      type: "object",
      properties: {
        type: {
          type: "string",
          const: "skill"
        },
        name: {
          type: "string",
          description: "The name of the skill."
        },
        text: {
          type: "string",
          description: "The text of the skill."
        }
      },
      required: [
        "type",
        "name",
        "text"
      ],
      additionalProperties: false,
      description: "The text of a skill that the user called with /name, which the model gets with the message and the chat leaves out."
    },
    Usage: {
      type: "object",
      properties: {
        input: {
          type: "integer",
          description: "The input tokens of every call so far.",
          minimum: 0
        },
        output: {
          type: "integer",
          description: "The output tokens of every call so far.",
          minimum: 0
        },
        last: {
          type: "integer",
          description: "Every token of the last call, its cached input included.",
          minimum: 0
        }
      },
      required: [
        "input",
        "output",
        "last"
      ],
      additionalProperties: false,
      description: "The tokens that a conversation's calls to the model spent."
    },
    ThinkingLevel: {
      type: "string",
      enum: [
        "off",
        "minimal",
        "low",
        "medium",
        "high",
        "xhigh",
        "max"
      ],
      description: "A thinking level, at which a model reasons, from none to the most."
    }
  }
};

// srcts/assistant/assistant.ts
import { asError } from "@blockr/core/util";

// srcts/compaction/compaction.ts
import { errorMessage as errorMessage5 } from "@blockr/core/util";

// srcts/state/state.ts
import { isObject, own } from "@blockr/core/util";
var PACKAGE = "blockr.assistant";
var CLASS = "assistant_plugin";
function assistantClassId(core) {
  return core.id(PACKAGE, CLASS);
}
function assistantState(board) {
  const state = board.plugins[PACKAGE]?.[CLASS];
  return isObject(state) && isObject(state.conversations) ? state : void 0;
}
function findConversation(board, id) {
  const conversations = assistantState(board)?.conversations;
  return conversations === void 0 ? void 0 : own(conversations, id);
}
function at(...segments) {
  return ["plugins", PACKAGE, CLASS, ...segments].map((segment) => `/${segment.replaceAll("~", "~0").replaceAll("/", "~1")}`).join("");
}
var NEW_CONVERSATION = "New conversation";
function newId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
var THINKING_LEVELS = ["off", "minimal", "low", "medium", "high", "xhigh", "max"];
function newConversation(title2, model2, thinkingLevel2) {
  const conversation2 = { title: title2, updated: (/* @__PURE__ */ new Date()).toISOString(), messages: [], usage: { input: 0, output: 0, last: 0 }, model: model2 };
  return withThinkingLevel(conversation2, thinkingLevel2 ?? null);
}
function withThinkingLevel(conversation2, thinkingLevel2) {
  const { title: title2, updated, messages, usage, model: model2 } = conversation2;
  return { title: title2, updated, messages, usage, model: model2, ...thinkingLevel2 === null ? {} : { thinking_level: thinkingLevel2 } };
}
function addedUsage(usage, input, output, total) {
  return { input: usage.input + input, output: usage.output + output, last: total ?? usage.last };
}
function holdsMessage(conversation2, id) {
  return conversation2.messages.some((message2) => message2.id === id);
}
function canCompact(messages, summary2, from) {
  const index = messages.findIndex((message2) => message2.id === from);
  return index >= 0 && messages.slice(index).every((message2) => message2.id !== summary2.id);
}
function joinText(message2) {
  return message2.parts.flatMap((part) => part.type === "text" ? [part.text] : []).join("\n");
}
function isNote(message2) {
  return message2.role === "user" && message2.parts.length > 0 && message2.parts.every((part) => part.type === "changes");
}
function messagesToDrop(messages, keep2) {
  let counted2 = 0;
  let fits;
  let last;
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const message2 = messages[i];
    if (message2 === void 0) continue;
    if (!isNote(message2)) counted2 += 1;
    if (opensExchange(message2)) {
      last ??= i;
      if (counted2 <= keep2) fits = i;
    }
  }
  if (counted2 <= keep2) return 0;
  return fits ?? last ?? 0;
}
function opensExchange(message2) {
  return message2.role === "summary" || message2.role === "user" && !isNote(message2);
}

// srcts/notifications/notifications.ts
function heldError(core, signal, code, severity = "error") {
  let withdraw;
  signal.addEventListener(
    "abort",
    () => {
      withdraw = void 0;
    },
    { once: true }
  );
  return {
    raise(message2) {
      if (signal.aborted) return;
      withdraw?.();
      withdraw = core.notifications.notify(assistantClassId(core), { severity, code, message: message2 });
    },
    withdraw() {
      withdraw?.();
      withdraw = void 0;
    }
  };
}

// srcts/turns/turns.ts
import { errorMessage as errorMessage4 } from "@blockr/core/util";

// srcts/attachments/attachments.ts
import { listing, own as own2 } from "@blockr/core/util";
var PDF = "application/pdf";
var IMAGES = ["image/png", "image/jpeg", "image/gif", "image/webp"];
var TEXT_EXTENSIONS = {
  md: "text/markdown",
  markdown: "text/markdown",
  txt: "text/plain",
  csv: "text/csv",
  json: "application/json",
  py: "text/x-python",
  js: "text/javascript",
  ts: "text/typescript",
  r: "text/x-r",
  yaml: "text/yaml",
  yml: "text/yaml",
  toml: "text/x-toml",
  qmd: "text/markdown",
  rmd: "text/markdown",
  ipynb: "application/x-ipynb+json",
  rst: "text/x-rst",
  tex: "text/x-tex",
  sql: "text/x-sql",
  sh: "text/x-sh",
  html: "text/html",
  htm: "text/html",
  css: "text/css",
  xml: "application/xml",
  ini: "text/x-ini",
  cfg: "text/x-ini",
  log: "text/plain"
};
var TEXTS = new Set(Object.values(TEXT_EXTENSIONS));
var MAX_BYTES = 30 * 1024 * 1024;
var MAX_EDGE = 1568;
var PASTE_AS_FILE = 1e3;
var PASTED_TEXT = "Pasted Text";
function kindOf(mediaType) {
  if (IMAGES.includes(mediaType)) return "image";
  if (mediaType === PDF) return "pdf";
  return TEXTS.has(mediaType) ? "text" : void 0;
}
function mediaTypeOf(file) {
  if (IMAGES.includes(file.type) || file.type === PDF) return file.type;
  const extension = extensionOf(file.name);
  if (extension !== "") return own2(TEXT_EXTENSIONS, extension);
  return TEXTS.has(file.type) ? file.type : void 0;
}
var ACCEPT = [...IMAGES, PDF, ...TEXTS, ...Object.keys(TEXT_EXTENSIONS).map((extension) => `.${extension}`)].join(",");
function scaledSize(width2, height, bound = MAX_EDGE) {
  const longer = Math.max(width2, height);
  if (longer <= bound) return void 0;
  const scale = bound / longer;
  return { width: Math.round(width2 * scale), height: Math.round(height * scale) };
}
function namesOf(names) {
  return listing(names.map((name) => `"${name}"`));
}
function pastedFile(text3) {
  return new File([text3], PASTED_TEXT, { type: "text/plain" });
}
function sizeOf(bytes) {
  if (bytes < 1024) return `${String(bytes)} B`;
  if (bytes < 1024 * 1024) return `${String(Math.round(bytes / 1024))} KB`;
  return `${String(Math.round(bytes / (1024 * 1024)))} MB`;
}
function extensionOf(name) {
  const dot = name.lastIndexOf(".");
  return dot <= 0 ? "" : name.slice(dot + 1).toLowerCase();
}

// srcts/attachments/read.ts
async function attachedFile(file, mediaType) {
  const typed = file.type === mediaType ? file : new File([file], file.name, { type: mediaType });
  return kindOf(mediaType) === "image" ? scaledDown(typed) : typed;
}
async function copiedFile(file) {
  return new File([await file.arrayBuffer()], file.name, { type: file.type });
}
async function encodedFile(file, mediaType) {
  if (kindOf(mediaType) === "text") return { text: await file.text() };
  return { data: await base64Of(file) };
}
function base64Of(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const url = typeof reader.result === "string" ? reader.result : "";
      resolve(url.slice(url.indexOf(",") + 1));
    };
    reader.onerror = () => {
      reject(reader.error ?? new Error("The browser could not read the file."));
    };
    reader.readAsDataURL(file);
  });
}
async function scaledDown(file) {
  if (typeof createImageBitmap !== "function" || typeof OffscreenCanvas !== "function") return file;
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return file;
  }
  try {
    const size = scaledSize(bitmap.width, bitmap.height);
    if (size === void 0) return file;
    const canvas = new OffscreenCanvas(size.width, size.height);
    const context7 = canvas.getContext("2d");
    if (context7 === null) return file;
    context7.drawImage(bitmap, 0, 0, size.width, size.height);
    const blob = await canvas.convertToBlob({ type: file.type === "image/gif" ? "image/png" : file.type });
    return new File([blob], file.name, { type: blob.type });
  } catch {
    return file;
  } finally {
    bitmap.close();
  }
}

// srcts/turns/lock.ts
var NAME = `blockr.assistant-turn-${newId()}`;
function pageLocks() {
  return globalThis.navigator?.locks ?? void 0;
}
function holdLock(locks) {
  if (locks === void 0) return Promise.resolve(nothing);
  return new Promise((resolve) => {
    let release = nothing;
    const held = new Promise((done) => {
      release = done;
    });
    locks.request(NAME, () => {
      resolve(release);
      return held;
    }).catch(() => {
      resolve(nothing);
    });
  });
}
function nothing() {
}

// srcts/turns/prepare.ts
import { errorMessage as errorMessage3 } from "@blockr/core/util";

// srcts/models/models.ts
import { errorMessage as errorMessage2 } from "@blockr/core/util";

// srcts/visitor-key/entry.ts
var PREFIX = "blockr.assistant-visitor_key";
var ID_INFO = `${PREFIX} id`;
var IV_BYTES = 12;
var ID_BYTES = 16;
function keyEntry(options) {
  const { scope, subtle, storage } = options;
  let derived;
  const derive = () => derived ??= deriveFrom(subtle, options.secret);
  const nameOf2 = async () => `${PREFIX} ${JSON.stringify([scope === "app" ? options.path : (await derive()).id, options.baseUrl])}`;
  async function read() {
    const name = await nameOf2();
    const held = getItem(storage, name);
    if (held === void 0) return void 0;
    let key;
    try {
      const bytes = fromBase64(held);
      const opened2 = await subtle.decrypt({ name: "AES-GCM", iv: bytes.slice(0, IV_BYTES) }, (await derive()).key, bytes.slice(IV_BYTES));
      key = new TextDecoder().decode(opened2);
    } catch {
      key = void 0;
    }
    if (key === void 0 || key === "") {
      removeItem(storage, name);
      return void 0;
    }
    return key;
  }
  return {
    scope,
    read,
    async write(key) {
      const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
      const sealed = new Uint8Array(await subtle.encrypt({ name: "AES-GCM", iv }, (await derive()).key, encode(key)));
      const bytes = new Uint8Array(IV_BYTES + sealed.length);
      bytes.set(iv);
      bytes.set(sealed, IV_BYTES);
      setItem(storage, await nameOf2(), toBase64(bytes));
    },
    async remove(key) {
      if (await read() === key) removeItem(storage, await nameOf2());
    }
  };
}
async function deriveFrom(subtle, secret) {
  const material = await subtle.importKey("raw", encode(secret), "HKDF", false, ["deriveKey", "deriveBits"]);
  const hkdf = (info) => ({ name: "HKDF", hash: "SHA-256", salt: new Uint8Array(0), info: encode(info) });
  const [key, id] = await Promise.all([
    subtle.deriveKey(hkdf(PREFIX), material, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]),
    subtle.deriveBits(hkdf(ID_INFO), material, ID_BYTES * 8)
  ]);
  return { key, id: toHex(new Uint8Array(id)) };
}
function getItem(storage, name) {
  try {
    return storage.getItem(name) ?? void 0;
  } catch {
    return void 0;
  }
}
function setItem(storage, name, value) {
  try {
    storage.setItem(name, value);
  } catch {
  }
}
function removeItem(storage, name) {
  try {
    storage.removeItem(name);
  } catch {
  }
}
function encode(text3) {
  return new TextEncoder().encode(text3);
}
function toHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}
function toBase64(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}
function fromBase64(text3) {
  return Uint8Array.from(atob(text3), (char) => char.charCodeAt(0));
}

// srcts/visitor-key/visitor-key.ts
var MISSING = { kind: "missing" };
function keyOf(state) {
  return state.kind === "given" || state.kind === "lost" ? state.key : void 0;
}
function createVisitorKey() {
  let state = MISSING;
  const listeners = /* @__PURE__ */ new Set();
  let entry;
  function set(next) {
    state = next;
    for (const listener of [...listeners]) listener();
  }
  return {
    current() {
      return state;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    give(key) {
      if (state.kind !== "given" || state.key !== key) set({ kind: "given", key });
    },
    refused(key) {
      if (keyOf(state) === key) set({ kind: "refused" });
      void entry?.remove(key);
    },
    lost(key) {
      if (keyOf(state) === key && state.kind !== "lost") set({ kind: "lost", key });
    },
    took(key) {
      if (keyOf(state) !== key) return;
      if (state.kind === "lost") set({ kind: "given", key });
      void entry?.write(key);
    },
    async keepIn(next) {
      entry = next;
      if (keyOf(state) !== void 0) return;
      const read = await next.read();
      if (read !== void 0 && keyOf(state) === void 0) set({ kind: "given", key: read });
    },
    kept() {
      return entry?.scope;
    }
  };
}
async function keepKey(core, key, deployment) {
  const { credential, baseUrl } = deployment;
  if (credential.kind !== "visitor" || credential.kept === void 0) return;
  const subtle = globalThis.crypto?.subtle;
  if (subtle === void 0) {
    core.log("blockr.assistant").warn(
      "The blockr option assistant_key_secret is set, but the browser offers this page no Web Crypto to encrypt the visitor's key, as on a page that it does not deem secure. So the page keeps the key in its memory alone."
    );
    return;
  }
  let storage;
  try {
    storage = globalThis.localStorage;
  } catch {
    return;
  }
  const { secret, scope } = credential.kept;
  await key.keepIn(keyEntry({ secret, scope, baseUrl, path: globalThis.location.pathname, subtle, storage }));
}
var page = createVisitorKey();
function pageKey() {
  return page;
}

// srcts/models/list.ts
import { errorMessage, isObject as isObject2 } from "@blockr/core/util";

// srcts/gateways/gateways.ts
var VERCEL_AI_GATEWAY = "ai-gateway.vercel.sh";
var REFUSED = /* @__PURE__ */ new Set(["anthropic-dangerous-direct-browser-access", "user-agent"]);
function refusesHeader(baseUrl, name) {
  if (hostOf(baseUrl) !== VERCEL_AI_GATEWAY) return false;
  const lower = name.toLowerCase();
  return lower.startsWith("x-stainless-") || REFUSED.has(lower);
}
function hostOf(baseUrl) {
  try {
    return new URL(baseUrl).host;
  } catch {
    return void 0;
  }
}

// srcts/models/list.ts
var NO_TOOLS = /* @__PURE__ */ new Set([
  "audio",
  "babbage",
  "dall",
  "davinci",
  "embedding",
  "evaluation",
  "image",
  "instruct",
  "live",
  "moderation",
  "realtime",
  "reranking",
  "search",
  "sora",
  "speech",
  "transcribe",
  "transcription",
  "tts",
  "video",
  "whisper"
]);
var CALLS = {
  "openai-responses": "/responses",
  "openai-completions": "/chat/completions",
  "anthropic-messages": "/v1/messages"
};
async function askList(deployment, key, fetch, signal) {
  const url = listUrl(deployment);
  const none = (why) => ({ kind: "failed", message: `The assistant offers no model, since ${why}` });
  let response;
  try {
    response = await fetch(url, { headers: listHeaders(deployment, key), signal });
  } catch (error) {
    return none(`it could not reach the list of models at ${url}: ${errorMessage(error)}`);
  }
  if (response.status === 401 || response.status === 403) {
    return { kind: "refused", message: `The base URL refused the assistant's key for its list of models at ${url}: it answered ${await answerOf(response)}.` };
  }
  if (!response.ok) {
    return none(`the base URL gives no list of models at ${url}: it answered ${await answerOf(response)}. An app on such a base URL names its models in the blockr option assistant_models.`);
  }
  let entries;
  try {
    const body = await response.json();
    entries = isObject2(body) ? body.data : void 0;
  } catch (error) {
    return none(`the answer at ${url} is no list of models: ${errorMessage(error)}`);
  }
  if (!Array.isArray(entries)) {
    return none(`the answer at ${url} holds no list of models in its data. An app on such a base URL names its models in the blockr option assistant_models.`);
  }
  const models = toolModels(entries, deployment.api);
  if (models.length === 0) {
    return none(`the list of models at ${url} holds none that takes tools. An app on such a base URL names its models in the blockr option assistant_models.`);
  }
  return { kind: "listed", models, settings: listedSettings(entries, models) };
}
function listedSettings(entries, models) {
  const wanted = new Set(models);
  const settings = /* @__PURE__ */ new Map();
  for (const entry of entries) {
    if (!isObject2(entry) || typeof entry.id !== "string" || !wanted.has(entry.id)) continue;
    wanted.delete(entry.id);
    const given2 = settingsOf(entry);
    if (Object.keys(given2).length > 0) settings.set(entry.id, given2);
  }
  return settings;
}
function settingsOf(entry) {
  const contextWindow = tokensOf(entry.context_length) ?? tokensOf(entry.context_window) ?? tokensOf(entry.max_input_tokens);
  const maxTokens = tokensOf(fieldOf(entry.top_provider, "max_completion_tokens")) ?? tokensOf(entry.max_tokens);
  const images = takesImages(fieldOf(entry.architecture, "input_modalities")) ?? takesImages(fieldOf(entry.modalities, "input")) ?? flagOf(fieldOf(fieldOf(entry.capabilities, "image_input"), "supported"));
  return {
    ...contextWindow === void 0 ? {} : { contextWindow },
    ...maxTokens === void 0 ? {} : { maxTokens },
    ...images === void 0 ? {} : { images }
  };
}
function fieldOf(value, name) {
  return isObject2(value) ? value[name] : void 0;
}
function tokensOf(value) {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0 ? value : void 0;
}
function takesImages(value) {
  return Array.isArray(value) && value.every((input) => typeof input === "string") ? value.includes("image") : void 0;
}
function flagOf(value) {
  return typeof value === "boolean" ? value : void 0;
}
function toolModels(entries, api2) {
  const kept = /* @__PURE__ */ new Set();
  for (const entry of entries) {
    if (isObject2(entry) && typeof entry.id === "string" && entry.id !== "" && takesTools(entry, entry.id, api2)) kept.add(entry.id);
  }
  return [...kept];
}
function takesTools(entry, id, api2) {
  if (typeof entry.type === "string" && NO_TOOLS.has(entry.type)) return false;
  const path = CALLS[api2] ?? "";
  if (Array.isArray(entry.endpoints) && !entry.endpoints.some((endpoint) => typeof endpoint === "string" && endpoint.endsWith(path))) return false;
  const parameters = Array.isArray(entry.supported_parameters) ? entry.supported_parameters : void 0;
  const tags = Array.isArray(entry.tags) ? entry.tags : void 0;
  if (parameters !== void 0 || tags !== void 0) {
    return (parameters?.includes("tools") ?? false) || (tags?.includes("tool-use") ?? false);
  }
  return !id.toLowerCase().split(/[^a-z0-9]+/).some((word) => NO_TOOLS.has(word));
}
function listUrl(deployment) {
  return deployment.api === "anthropic-messages" ? `${deployment.baseUrl}/v1/models?limit=1000` : `${deployment.baseUrl}/models`;
}
function listHeaders(deployment, key) {
  const headers = deployment.api === "anthropic-messages" ? {
    "anthropic-version": "2023-06-01",
    "anthropic-dangerous-direct-browser-access": "true",
    ...key === void 0 ? {} : { "x-api-key": key }
  } : key === void 0 ? {} : { authorization: `Bearer ${key}` };
  return Object.fromEntries(Object.entries(headers).filter(([name]) => !refusesHeader(deployment.baseUrl, name)));
}
async function answerOf(response) {
  let message2;
  try {
    const body = await response.json();
    message2 = isObject2(body) && isObject2(body.error) ? body.error.message : void 0;
  } catch {
    message2 = void 0;
  }
  return typeof message2 === "string" && message2 !== "" ? `${String(response.status)}, "${message2}"` : String(response.status);
}

// srcts/models/models.ts
var NONE = { offered: { models: [], named: false }, again: false };
function resolveModel(offered2, pick) {
  return pick !== null && offered2.models.includes(pick) ? pick : offered2.models[0];
}
function createModels(core, signal, options) {
  const modelsFailed = heldError(core, signal, "assistant_models_failed");
  const fetch = options.fetch ?? ((input, init) => globalThis.fetch(input, init));
  const visitor = options.key;
  let visitorAuthenticates = false;
  let askedWith;
  async function ask() {
    let deployment;
    try {
      deployment = await options.deployment;
    } catch {
      return NONE;
    }
    if (deployment.models !== void 0) return { offered: { models: deployment.models, named: true }, again: false };
    const { credential } = deployment;
    let key;
    if (credential.kind === "visitor") {
      visitorAuthenticates = true;
      key = keyOf(visitor.current());
      if (key === void 0) return NONE;
      askedWith = key;
    } else if (credential.kind === "deployment") {
      key = credential.key;
    }
    const visitorKey = credential.kind === "visitor" ? key : void 0;
    const listed2 = await askList(deployment, key, fetch, signal);
    if (signal.aborted || visitorKey !== void 0 && keyOf(visitor.current()) !== visitorKey) return NONE;
    switch (listed2.kind) {
      case "listed": {
        modelsFailed.withdraw();
        if (visitorKey !== void 0) visitor.took(visitorKey);
        const { models, settings } = listed2;
        return { offered: { models, named: false, ...settings.size === 0 ? {} : { settings } }, again: false };
      }
      case "refused":
        modelsFailed.withdraw();
        options.callFailed.raise(listed2.message);
        if (visitorKey !== void 0) {
          if (askedWith === visitorKey) askedWith = void 0;
          visitor.refused(visitorKey);
        }
        return { offered: { models: [], named: false, failure: listed2.message }, again: true };
      case "failed":
        modelsFailed.raise(listed2.message);
        return { offered: { models: [], named: false, failure: listed2.message }, again: true };
    }
  }
  const listeners = /* @__PURE__ */ new Set();
  let current;
  let asks = 0;
  signal.addEventListener(
    "abort",
    () => {
      listeners.clear();
    },
    { once: true }
  );
  function answered(asking) {
    asks += 1;
    const nth = asks;
    return asking.then((asked) => {
      if (nth === asks && asked.offered !== current) {
        current = asked.offered;
        for (const listener of listeners) listener();
      }
      return asked;
    });
  }
  let last = answered(ask());
  const unsubscribe = visitor.subscribe(() => {
    const key = keyOf(visitor.current());
    if (!visitorAuthenticates || signal.aborted || key === void 0 || key === askedWith) return;
    last = answered(ask());
  });
  signal.addEventListener("abort", unsubscribe, { once: true });
  return {
    offered() {
      last = last.then((asked) => asked.again && !signal.aborted ? answered(ask()) : asked);
      return last.then((asked) => asked.offered);
    },
    current() {
      return current;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    async check(key) {
      let deployment;
      try {
        deployment = await options.deployment;
      } catch (error) {
        return { kind: "failed", message: `The assistant cannot call a model: ${errorMessage2(error)}` };
      }
      return askList(deployment, key, fetch, signal);
    }
  };
}

// srcts/turns/prepare.ts
var NO_KEY = "The assistant has no key for its calls, since the visitor has given none, and the app sets none in the blockr option assistant_api_key.";
var NO_MODEL = "The assistant has no model to talk to, since the app offers none.";
var STOPPED = { kind: "stopped" };
async function prepareCall(options, picked2, stopped, carried = () => void 0) {
  let deployment;
  try {
    deployment = await options.deployment;
  } catch (error) {
    return failed(`The assistant cannot call a model: ${errorMessage3(error)}`);
  }
  if (deployment.credential.kind === "visitor" && keyOf(options.key.current()) === void 0) return failed(NO_KEY);
  const offered2 = await options.models.offered();
  if (stopped()) return STOPPED;
  const picks = picked2();
  const model2 = resolveModel(offered2, picks?.model ?? null);
  if (model2 === void 0) return { kind: "failed", why: offered2.failure ?? NO_MODEL, raise: false };
  let catalogs;
  let loop;
  try {
    [catalogs, loop] = await Promise.all([options.catalogs(deployment.baseUrl), options.load(deployment)]);
  } catch (error) {
    return failed(`The assistant could not load the code that runs its turns: ${errorMessage3(error)}`);
  }
  if (stopped()) return STOPPED;
  const settings = await options.settings.checked((id) => catalogs.inCatalog(id));
  if (stopped()) return STOPPED;
  return {
    kind: "prepared",
    loop,
    catalogs,
    model: {
      connection: connectionOf(deployment, options.key, carried),
      model: model2,
      settings: settings.get(model2),
      listed: offered2.settings?.get(model2),
      thinkingLevel: picks?.thinking_level
    }
  };
}
function failed(why) {
  return { kind: "failed", why, raise: true };
}
function connectionOf(deployment, visitor, carried) {
  const { baseUrl, api: api2, credential } = deployment;
  switch (credential.kind) {
    case "none":
      return { baseUrl, api: api2, apiKey: () => Promise.resolve(void 0) };
    case "deployment":
      return {
        baseUrl,
        api: api2,
        apiKey() {
          carried({ key: credential.key, visitor: false });
          return Promise.resolve(credential.key);
        }
      };
    case "visitor":
      return {
        baseUrl,
        api: api2,
        apiKey() {
          const key = keyOf(visitor.current());
          if (key === void 0) return Promise.reject(new Error(NO_KEY));
          carried({ key, visitor: true });
          return Promise.resolve(key);
        }
      };
  }
}

// srcts/turns/turns.ts
var STOP = new DOMException("The user stopped the turn.", "AbortError");
var CLOSED = new DOMException("Another board opened, which ended the turn.", "AbortError");
var GONE = new DOMException("The turn's conversation took no more messages.", "AbortError");
var LOST = "The connection was lost, and the key may be wrong.";
function createTurns(core, signal, options) {
  const { conversations, callFailed } = options;
  const locks = "locks" in options ? options.locks : pageLocks();
  const listeners = /* @__PURE__ */ new Set();
  let running;
  let snapshot;
  const attachmentRefused = heldError(core, signal, "assistant_attachment_refused");
  let refusedIn;
  function closed2() {
    return signal.aborted;
  }
  function stopped(turn) {
    return closed2() || turn.controller.signal.aborted;
  }
  function changed() {
    snapshot = running === void 0 ? void 0 : { conversation: running.conversation, reply: running.reply, results: running.results, stopping: running.stopping };
    for (const listener of listeners) listener();
  }
  function fail(conversation2, why) {
    callFailed.raise(why);
    keep2(conversation2, why);
  }
  function keep2(conversation2, why) {
    const last = conversations.get(conversation2)?.messages.at(-1);
    if (last !== void 0) conversations.keep(conversation2, last.id, { failure: why });
  }
  function refuse(conversation2, files, why) {
    const names = namesOf(files.map((file) => file.name));
    const which = files.length === 1 ? `the file ${names}, so the conversation goes on without it` : `the files ${names}, so the conversation goes on without them`;
    const message2 = `The provider refused ${which}: ${why}`;
    attachmentRefused.raise(message2);
    refusedIn = conversation2;
    keep2(conversation2, message2);
    change(conversation2, files, () => ({ refused: true }));
  }
  function succeeded(turn, files) {
    callFailed.withdraw();
    if (refusedIn === turn.conversation) {
      attachmentRefused.withdraw();
      refusedIn = void 0;
    }
    change(turn.conversation, files, taken);
    if (turn.carried?.visitor === true) options.key.took(turn.carried.key);
  }
  async function failed2(turn, call) {
    const why = `The assistant's call to the model failed: ${call.failure}`;
    const { carried } = turn;
    if (carried === void 0 || call.answer === void 0) {
      fail(turn.conversation, why);
      return;
    }
    const { key, visitor } = carried;
    if (call.answer === "refused") {
      fail(turn.conversation, why);
      if (visitor) options.key.refused(key);
      return;
    }
    const checked = await options.models.check(key);
    if (closed2()) return;
    switch (checked.kind) {
      case "refused":
        fail(turn.conversation, `${sentence(why)} ${checked.message}`);
        if (visitor) options.key.refused(key);
        return;
      case "listed":
        fail(turn.conversation, why);
        if (visitor) options.key.took(key);
        return;
      case "failed":
        fail(turn.conversation, `${sentence(why)} ${LOST}`);
        if (visitor) options.key.lost(key);
        return;
    }
  }
  function change(conversation2, files, changing) {
    const byMessage = /* @__PURE__ */ new Map();
    for (const file of files) byMessage.set(file.message, (byMessage.get(file.message) ?? /* @__PURE__ */ new Set()).add(file.index));
    for (const [message2, indices] of byMessage) {
      const held = conversations.kept(conversation2, message2)?.files;
      if (held === void 0) continue;
      const next = held.map((file, index) => indices.has(index) ? changing(file) : file);
      try {
        conversations.keep(conversation2, message2, { files: next });
      } catch {
      }
    }
  }
  async function write(turn, change2) {
    if (!turn.writes || closed2()) return;
    try {
      await change2();
    } catch (error) {
      turn.writes = false;
      turn.controller.abort(GONE);
      core.log("blockr.assistant").warn(`The assistant stopped its turn, since its conversation took no more messages: ${errorMessage4(error)}`);
    }
  }
  async function addNote(turn) {
    if (stopped(turn)) return;
    const note2 = await options.notes.take(turn.conversation);
    if (note2 !== void 0) await write(turn, () => conversations.addMessage(turn.conversation, note2));
  }
  function handlers(turn) {
    return {
      streaming(reply) {
        turn.reply = reply;
        changed();
      },
      async called(call) {
        turn.reply = void 0;
        if (call.reply !== void 0) {
          const { message: message2, kept } = call.reply;
          await write(turn, () => conversations.addMessage(turn.conversation, message2, kept));
        }
        const { input, output, total } = call.usage;
        if (input > 0 || output > 0 || total > 0) {
          await write(turn, () => conversations.addUsage(turn.conversation, input, output, total));
        }
        const { failure } = call;
        if (failure !== void 0) {
          if (call.overflow === true && !turn.retried && !turn.controller.signal.aborted) {
            turn.overflow = failure;
            turn.overflowed = call.files;
          } else if (turn.writes && !closed2()) {
            if (call.refused && call.files.length > 0) refuse(turn.conversation, call.files, failure);
            else await failed2(turn, { ...call, failure });
          }
        } else if (!turn.controller.signal.aborted) {
          succeeded(turn, call.files);
        }
        changed();
      },
      returned(id, result) {
        turn.results = { ...turn.results, [id]: result };
        changed();
      },
      async results(message2, kept) {
        await write(turn, () => conversations.addMessage(turn.conversation, message2, kept));
        turn.results = {};
        changed();
      }
    };
  }
  async function runTurn2(turn) {
    if (conversations.get(turn.conversation) === void 0) return;
    const prepared = await prepareCall(
      options,
      () => conversations.get(turn.conversation),
      () => stopped(turn),
      (carried) => {
        turn.carried = carried;
      }
    );
    if (prepared.kind === "stopped") return;
    if (prepared.kind === "failed") {
      if (!prepared.raise) keep2(turn.conversation, prepared.why);
      else if (!closed2()) fail(turn.conversation, prepared.why);
      return;
    }
    let systemPrompt2;
    try {
      systemPrompt2 = await options.prompt.system();
    } catch (error) {
      if (!closed2()) fail(turn.conversation, `The assistant cannot write its system prompt: ${errorMessage4(error)}`);
      return;
    }
    if (stopped(turn)) return;
    const call = { loop: prepared.loop, catalogs: prepared.catalogs, model: prepared.model };
    const loop = () => prepared.loop.run({
      ...prepared.model,
      tools: options.tools,
      messages: () => conversations.get(turn.conversation)?.messages ?? [],
      kept: (message2) => conversations.kept(turn.conversation, message2),
      systemPrompt: systemPrompt2,
      appMessage: () => options.prompt.appMessage(options.notes.changed(turn.conversation)),
      beforeCall: async (stop) => {
        await options.compaction.beforeCall(turn.conversation, call, stop);
        await addNote(turn);
      },
      signal: turn.controller.signal,
      on: handlers(turn)
    });
    await loop();
    const overflow = turn.overflow;
    if (overflow === void 0 || stopped(turn)) return;
    turn.overflow = void 0;
    turn.retried = true;
    const compacted2 = await options.compaction.compact(turn.conversation, call, turn.controller.signal);
    if (stopped(turn)) return;
    if (compacted2) await loop();
    else if (turn.overflowed.length > 0) refuse(turn.conversation, turn.overflowed, overflow);
    else fail(turn.conversation, `The assistant's call to the model failed: ${overflow}`);
  }
  return {
    async run(conversation2) {
      if (closed2()) throw new Error("The board that the assistant's turns ran on is closed.");
      if (running !== void 0) {
        throw new Error(`A turn of the assistant runs already on the board, in the conversation "${running.conversation}".`);
      }
      const turn = {
        conversation: conversation2,
        reply: void 0,
        results: {},
        stopping: false,
        carried: void 0,
        overflow: void 0,
        overflowed: [],
        retried: false,
        writes: true,
        controller: new AbortController()
      };
      const close = () => {
        turn.controller.abort(CLOSED);
      };
      signal.addEventListener("abort", close, { once: true });
      running = turn;
      changed();
      const release = await holdLock(locks);
      try {
        await runTurn2(turn);
      } catch (error) {
        if (!closed2()) fail(conversation2, `The assistant's turn failed: ${errorMessage4(error)}`);
      } finally {
        release();
        signal.removeEventListener("abort", close);
        running = void 0;
        changed();
      }
    },
    stop() {
      if (running === void 0 || running.controller.signal.aborted) return;
      running.stopping = true;
      running.controller.abort(STOP);
      changed();
    },
    current() {
      return snapshot;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    }
  };
}
function taken(file) {
  return "refused" in file || file.taken === true ? file : { ...file, taken: true };
}
function sentence(text3) {
  return /[.!?]$/.test(text3) ? text3 : `${text3}.`;
}

// srcts/compaction/prompt.ts
var RESULT_CHARACTERS = 2e3;
var SUMMARY_SYSTEM_PROMPT = `You are a context summarization assistant. Your task is to read a conversation between a user and an AI assistant that edits a blockr board, then produce a structured summary following the exact format specified.

Do NOT continue the conversation. Do NOT respond to any questions in the conversation. ONLY output the structured summary.`;
var KEEP = "Preserve the exact ids of blocks, links, stacks and plugins, column names, file paths and error messages.";
var SUMMARY_FORMAT = `## Goal
[What is the user trying to accomplish? Can be multiple items if the session covers different tasks.]

## Constraints & Preferences
- [Any constraints, preferences, or requirements mentioned by user]
- [Or "(none)" if none were mentioned]

## Progress
### Done
- [x] [Completed tasks/changes]

### In Progress
- [ ] [Current work]

### Blocked
- [Issues preventing progress, if any]

## Key Decisions
- **[Decision]**: [Brief rationale]

## Next Steps
1. [Ordered list of what should happen next]

## Critical Context
- [Any data, examples, or references needed to continue]
- [Or "(none)" if not applicable]

Keep each section concise. ${KEEP}`;
var SUMMARY_PROMPT = `The messages above are a conversation to summarize. Create a structured context checkpoint summary that another LLM will use to continue the work.

Use this EXACT format:

${SUMMARY_FORMAT}`;
var UPDATE_PROMPT = `The messages above are NEW conversation messages to incorporate into the existing summary provided in <previous-summary> tags.

Update the existing structured summary with new information. RULES:
- PRESERVE all existing information from the previous summary
- ADD new progress, decisions, and context from the new messages
- UPDATE the Progress section: move items from "In Progress" to "Done" when completed
- UPDATE "Next Steps" based on what was accomplished
- ${KEEP.replace("Preserve", "PRESERVE")}
- If something is no longer relevant, you may remove it

Use this EXACT format:

${SUMMARY_FORMAT}`;
var TURN_PREFIX_PROMPT = `The messages above are earlier context from an ongoing conversation. Later messages are stored separately and do not need to be reconstructed.

Create a concise checkpoint of the user's request and the progress shown above. This checkpoint will be placed before the later messages so the conversation can continue with the necessary context.

## Original Request
[What did the user ask for?]

## Progress So Far
- [Key decisions and work completed in these messages]

## Context Needed to Continue
- [Information from these messages needed to understand the later work]

Only summarize information explicitly present above. Do not infer or recreate later messages.`;
function mergedSummary(history, turnStart) {
  return `${history}

---

**Turn Context (split turn):**

${turnStart}`;
}
function historyPrompt(messages, previous) {
  const conversation2 = `<conversation>
${conversationText(messages)}
</conversation>

`;
  if (previous === void 0) return `${conversation2}${SUMMARY_PROMPT}`;
  return `${conversation2}<previous-summary>
${previous}
</previous-summary>

${UPDATE_PROMPT}`;
}
function turnStartPrompt(messages) {
  return `# Conversation
${conversationText(messages)}

# Instructions
${TURN_PREFIX_PROMPT}`;
}
function conversationText(messages) {
  return messages.flatMap((message2) => paragraphsOf(message2)).join("\n\n");
}
function paragraphsOf(message2) {
  const calls = message2.parts.flatMap((part) => part.type === "tool_call" ? [`${part.tool}(${formatArgs(part.args)})`] : []);
  const others = message2.parts.flatMap((part) => paragraphOf(message2, part));
  return calls.length === 0 ? others : [...others, `[Assistant tool calls]: ${calls.join("; ")}`];
}
function paragraphOf(message2, part) {
  switch (part.type) {
    case "text":
      return [`[${message2.role === "assistant" ? "Assistant" : "User"}]: ${part.text}`];
    case "changes":
      return [`[What others changed in the board]: ${part.text}`];
    case "skill":
      return [`[The skill ${part.name}, which the user called]: ${part.text}`];
    case "attachment":
      return [`[The user attached a file]: ${part.name}, of the type ${part.media_type}`];
    case "tool_result":
      return [`[Tool result]: ${cut(part.text)}${describeImages(part)}${part.error === true ? "\n(The call failed.)" : ""}`];
    case "tool_call":
      return [];
  }
}
function formatArgs(args) {
  return Object.entries(args).map(([name, value]) => `${name}=${JSON.stringify(value)}`).join(", ");
}
function cut(text3) {
  if (text3.length <= RESULT_CHARACTERS) return text3;
  return `${text3.slice(0, RESULT_CHARACTERS)}

[... ${String(text3.length - RESULT_CHARACTERS)} more characters truncated]`;
}
function describeImages(part) {
  const count = part.images ?? 0;
  if (count === 0) return "";
  return count === 1 ? "\n(The result also held an image.)" : `
(The result also held ${String(count)} images.)`;
}

// srcts/compaction/rule.ts
var RESERVE = 16384;
var IMAGE_TOKENS = 1200;
function contextTokens(conversation2) {
  const { messages, usage } = conversation2;
  const summary2 = messages.find((message2) => message2.role === "summary");
  let reply = messages.length - 1;
  while (reply >= 0 && messages[reply]?.role !== "assistant") reply -= 1;
  const replied = messages[reply];
  const counts = replied !== void 0 && usage.last > 0 && (summary2 === void 0 || Date.parse(replied.created) > Date.parse(summary2.created));
  const estimated = (from) => messages.slice(from).reduce((sum, message2) => sum + estimatedTokens(message2), 0);
  return counts ? usage.last + estimated(reply + 1) : estimated(0);
}
function needsSummary(conversation2, window2) {
  return contextTokens(conversation2) > window2 - RESERVE;
}
function keptTokens(window2) {
  return Math.floor(window2 / 4);
}
function cutOf(messages, kept) {
  const start = messages[0]?.role === "summary" ? 1 : 0;
  const cuts = messages.flatMap((message2, index) => index >= start && message2.role !== "tool" ? [index] : []);
  if (cuts.length === 0) return void 0;
  let first = cuts[0] ?? start;
  let tokens3 = 0;
  for (let i = messages.length - 1; i >= start; i -= 1) {
    const message2 = messages[i];
    if (message2 === void 0) continue;
    tokens3 += estimatedTokens(message2);
    if (tokens3 >= kept) {
      first = cuts.find((cut2) => cut2 >= i) ?? cuts.at(-1) ?? first;
      break;
    }
  }
  const opener = messages[first];
  const turnStart = opener === void 0 || opensExchange(opener) ? void 0 : exchangeStart(messages, first, start);
  const history = (turnStart ?? first) - start;
  const prefix = turnStart === void 0 ? 0 : first - turnStart;
  return history > 0 || prefix > 0 ? { start, first, turnStart } : void 0;
}
function exchangeStart(messages, index, start) {
  for (let i = index - 1; i >= start; i -= 1) {
    const message2 = messages[i];
    if (message2 !== void 0 && opensExchange(message2)) return i;
  }
  return void 0;
}
function estimatedTokens(message2) {
  let characters = 0;
  let images = 0;
  for (const part of message2.parts) {
    switch (part.type) {
      case "text":
      case "changes":
        characters += part.text.length;
        break;
      case "skill":
        characters += part.name.length + part.text.length;
        break;
      case "tool_call":
        characters += part.tool.length + JSON.stringify(part.args).length;
        break;
      case "tool_result":
        characters += part.text.length;
        images += part.images ?? 0;
        break;
      case "attachment":
        characters += part.name.length + part.media_type.length;
        break;
    }
  }
  return Math.ceil(characters / 4) + images * IMAGE_TOKENS;
}

// srcts/compaction/compaction.ts
function createCompaction(core, signal, options) {
  const { conversations } = options;
  const runs = /* @__PURE__ */ new Map();
  const writes = /* @__PURE__ */ new Set();
  const listeners = /* @__PURE__ */ new Set();
  const warnings = /* @__PURE__ */ new Map();
  function closed2() {
    return signal.aborted;
  }
  function changed() {
    for (const listener of listeners) listener();
  }
  function warn(conversation2, why) {
    if (closed2()) return;
    let warning = warnings.get(conversation2);
    if (warning === void 0) {
      warning = heldError(core, signal, "assistant_compaction_failed", "warning");
      warnings.set(conversation2, warning);
    }
    const title2 = conversations.get(conversation2)?.title ?? conversation2;
    warning.raise(`The assistant could not summarize the earlier messages of the conversation "${title2}": ${why}`);
  }
  function withdraw(conversation2) {
    warnings.get(conversation2)?.withdraw();
    warnings.delete(conversation2);
  }
  const unfollow = conversations.subscribe(() => {
    for (const conversation2 of [...warnings.keys()]) {
      if (conversations.get(conversation2) === void 0) withdraw(conversation2);
    }
  });
  signal.addEventListener(
    "abort",
    () => {
      unfollow();
      listeners.clear();
    },
    { once: true }
  );
  function run(conversation2, compacting) {
    const running = runs.get(conversation2);
    if (running !== void 0) return running;
    const done = compacting().finally(() => {
      runs.delete(conversation2);
    });
    runs.set(conversation2, done);
    return done;
  }
  async function summarize(conversation2, { loop, catalogs, model: model2 }, stop) {
    const stopped = () => closed2() || stop.aborted || conversations.get(conversation2) === void 0;
    const held = conversations.get(conversation2);
    if (held === void 0 || stopped()) return false;
    const cut2 = cutOf(held.messages, keptTokens(catalogs.contextWindow(model2)));
    const kept = cut2 === void 0 ? void 0 : held.messages[cut2.first];
    if (cut2 === void 0 || kept === void 0) return false;
    const earlier = cut2.start === 1 ? textOf(held.messages[0]) : void 0;
    const history = held.messages.slice(cut2.start, cut2.turnStart ?? cut2.first);
    const turnStart = cut2.turnStart === void 0 ? [] : held.messages.slice(cut2.turnStart, cut2.first);
    writes.add(conversation2);
    changed();
    try {
      const write = (prompt) => loop.callModel({ ...model2, systemPrompt: SUMMARY_SYSTEM_PROMPT, prompt, signal: stop });
      const [past, start] = await Promise.all([
        history.length > 0 ? write(historyPrompt(history, earlier)) : void 0,
        turnStart.length > 0 ? write(turnStartPrompt(turnStart)) : void 0
      ]);
      if (stopped()) return false;
      const written = [past, start].filter((result) => result !== void 0);
      const input = written.reduce((sum, result) => sum + result.usage.input, 0);
      const output = written.reduce((sum, result) => sum + result.usage.output, 0);
      const total = written.reduce((sum, result) => sum + result.usage.total, 0);
      if (input > 0 || output > 0 || total > 0) await conversations.addUsage(conversation2, input, output, total);
      const failure = written.find((result) => result.text === void 0)?.failure;
      if (failure !== void 0) {
        warn(conversation2, failure);
        return false;
      }
      const covered = past?.text ?? earlier ?? "No prior history.";
      const text3 = start?.text === void 0 ? covered : mergedSummary(covered, start.text);
      const summary2 = { id: newId(), role: "summary", parts: [{ type: "text", text: text3 }], created: (/* @__PURE__ */ new Date()).toISOString() };
      await conversations.compactConversation(conversation2, summary2, kept.id);
      withdraw(conversation2);
      return true;
    } catch (error) {
      if (!stopped()) warn(conversation2, errorMessage5(error));
      return false;
    } finally {
      writes.delete(conversation2);
      changed();
    }
  }
  return {
    async beforeCall(conversation2, call, stop) {
      const running = runs.get(conversation2);
      if (running !== void 0) {
        await untilAborted(running, stop);
        return;
      }
      const held = conversations.get(conversation2);
      if (held === void 0 || !needsSummary(held, call.catalogs.contextWindow(call.model))) return;
      await run(conversation2, () => summarize(conversation2, call, stop));
    },
    compact(conversation2, call, stop = signal) {
      return run(conversation2, async () => {
        if (call !== void 0) return summarize(conversation2, call, stop);
        await conversations.opened;
        if (conversations.get(conversation2) === void 0 || closed2()) return false;
        const prepared = await prepareCall(options, () => conversations.get(conversation2), closed2);
        if (prepared.kind === "stopped") return false;
        if (prepared.kind === "failed") {
          if (prepared.raise) warn(conversation2, prepared.why);
          return false;
        }
        return summarize(conversation2, prepared, stop);
      });
    },
    writing: (conversation2) => writes.has(conversation2),
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    }
  };
}
function textOf(message2) {
  return (message2?.parts ?? []).flatMap((part) => part.type === "text" ? [part.text] : []).join("\n\n");
}
function untilAborted(promise, signal) {
  if (signal.aborted) return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => {
      signal.removeEventListener("abort", done);
      resolve();
    };
    signal.addEventListener("abort", done, { once: true });
    promise.then(done, done);
  });
}

// srcts/blockr-options/numbers.ts
function sentNumber(sent3) {
  if (typeof sent3 === "number") return sent3;
  if (typeof sent3 !== "string" || sent3.trim() === "") return Number.NaN;
  return Number(sent3);
}

// srcts/conversations/cap.ts
async function readCap(core) {
  const sent3 = await core.blockrOption("chat_save_turns");
  if (sent3 === void 0) return 50;
  const value = sentNumber(sent3);
  if (value === -1) return Infinity;
  if (Number.isInteger(value) && value >= 0) return value;
  throw new RangeError(
    `The blockr option chat_save_turns is ${JSON.stringify(sent3)}, where it takes a whole number of 0 or more, or -1 for every message.`
  );
}

// srcts/conversations/conversations.ts
function createConversations(core, signal) {
  let cap;
  const memory = /* @__PURE__ */ new Map();
  const older = /* @__PURE__ */ new Map();
  const keptOf = /* @__PURE__ */ new Map();
  const listeners = /* @__PURE__ */ new Set();
  let changes = 0;
  let given2;
  const merged = /* @__PURE__ */ new Map();
  function notify() {
    for (const listener of listeners) listener();
  }
  function changed() {
    changes += 1;
    notify();
  }
  let state = assistantState(core.store.board());
  const stop = core.store.subscribe((_change, board) => {
    const now = assistantState(board);
    if (now === state) return;
    state = now;
    if (cap !== 0) {
      const held = now?.conversations ?? {};
      for (const id of older.keys()) {
        if (!Object.hasOwn(held, id)) older.delete(id);
      }
      for (const id of keptOf.keys()) {
        if (!Object.hasOwn(held, id)) keptOf.delete(id);
      }
      for (const id of merged.keys()) {
        if (!Object.hasOwn(held, id)) merged.delete(id);
      }
    }
    notify();
  });
  signal.addEventListener(
    "abort",
    () => {
      stop();
      listeners.clear();
    },
    { once: true }
  );
  const capped = readCap(core).then(async (read) => {
    cap = read;
    changed();
    await open2(read);
    return read;
  });
  async function run(id, args) {
    await core.commands.run(core.id(PACKAGE, id), args, assistantClassId(core));
  }
  async function open2(read) {
    const conversations = assistantState(core.store.board())?.conversations ?? {};
    if (read === 0) {
      for (const [id, conversation2] of Object.entries(conversations)) memory.set(id, conversation2);
      changed();
      await Promise.all(Object.keys(conversations).map((id) => run("remove_conversation", { conversation: id })));
      return;
    }
    if (!Object.values(conversations).some((conversation2) => messagesToDrop(conversation2.messages, read) > 0)) return;
    const done = run("trim_conversations", { keep: read });
    for (const [id, conversation2] of Object.entries(conversations)) keepCut(id, conversation2.messages);
    await done;
  }
  function keepCut(conversation2, before) {
    const after = findConversation(core.store.board(), conversation2);
    if (after === void 0) return;
    const kept = new Set(after.messages.map((message2) => message2.id));
    const cut2 = before.filter((message2) => !kept.has(message2.id));
    if (cut2.length === 0) return;
    older.set(conversation2, [...older.get(conversation2) ?? [], ...cut2]);
    changed();
  }
  function withOlder(id, held) {
    const cut2 = older.get(id);
    if (cut2 === void 0) return held;
    const last = merged.get(id);
    if (last?.held === held && last.cut === cut2) return last.conversation;
    const conversation2 = { ...held, messages: [...cut2, ...held.messages] };
    merged.set(id, { held, cut: cut2, conversation: conversation2 });
    return conversation2;
  }
  function change(conversation2, changing) {
    const held = memory.get(conversation2);
    if (held === void 0) throw new Error(`The plugin's memory holds no conversation "${conversation2}".`);
    memory.set(conversation2, changing(held));
    changed();
  }
  function get(conversation2) {
    if (cap === 0) return memory.get(conversation2);
    const held = findConversation(core.store.board(), conversation2);
    return held === void 0 ? void 0 : withOlder(conversation2, held);
  }
  function keep2(conversation2, message2, kept) {
    const held = keptOf.get(conversation2) ?? /* @__PURE__ */ new Map();
    held.set(message2, { ...held.get(message2), ...kept });
    keptOf.set(conversation2, held);
    changed();
  }
  function unkeep(conversation2, message2) {
    if (keptOf.get(conversation2)?.delete(message2) === true) changed();
  }
  function forget(conversation2) {
    const held = keptOf.get(conversation2);
    if (held === void 0) return;
    const ids = new Set(get(conversation2)?.messages.map((message2) => message2.id) ?? []);
    const gone = [...held.keys()].filter((id) => !ids.has(id));
    for (const id of gone) held.delete(id);
    if (gone.length > 0) changed();
  }
  return {
    opened: capped.then(() => void 0),
    all() {
      const now = cap === 0 ? void 0 : assistantState(core.store.board());
      if (given2 !== void 0 && given2.state === now && given2.changes === changes) return given2.all;
      const all = cap === 0 ? Object.fromEntries(memory) : Object.fromEntries(Object.entries(now?.conversations ?? {}).map(([id, conversation2]) => [id, withOlder(id, conversation2)]));
      given2 = { state: now, changes, all };
      return all;
    },
    get,
    kept(conversation2, message2) {
      return keptOf.get(conversation2)?.get(message2);
    },
    keep(conversation2, message2, kept) {
      if (get(conversation2)?.messages.some((held) => held.id === message2) !== true) {
        throw new Error(`The conversation "${conversation2}" holds no message "${message2}".`);
      }
      keep2(conversation2, message2, kept);
    },
    async addConversation(id, title2, { model: model2, thinkingLevel: thinkingLevel2 } = { model: null }) {
      if (await capped !== 0) {
        await run("add_conversation", { id, title: title2, model: model2, ...thinkingLevel2 === void 0 ? {} : { thinking_level: thinkingLevel2 } });
        return;
      }
      if (memory.has(id)) throw new Error(`The plugin's memory holds a conversation "${id}" already.`);
      memory.set(id, newConversation(title2, model2, thinkingLevel2));
      changed();
    },
    async renameConversation(conversation2, title2) {
      if (await capped !== 0) {
        await run("rename_conversation", { conversation: conversation2, title: title2 });
        return;
      }
      change(conversation2, (held) => ({ ...held, title: title2 }));
    },
    async removeConversation(conversation2) {
      if (await capped !== 0) {
        await run("remove_conversation", { conversation: conversation2 });
        return;
      }
      if (!memory.delete(conversation2)) throw new Error(`The plugin's memory holds no conversation "${conversation2}".`);
      keptOf.delete(conversation2);
      changed();
    },
    async addMessage(conversation2, message2, kept) {
      const read = await capped;
      if (kept !== void 0) keep2(conversation2, message2.id, kept);
      try {
        if (read !== 0) {
          const before = findConversation(core.store.board(), conversation2)?.messages ?? [];
          const done = run("add_message", { conversation: conversation2, message: message2, ...read === Infinity ? {} : { keep: read } });
          keepCut(conversation2, before);
          await done;
        } else {
          change(conversation2, (held) => {
            if (holdsMessage(held, message2.id)) {
              throw new Error(`The conversation "${conversation2}" holds a message "${message2.id}" already.`);
            }
            return { ...held, messages: [...held.messages, message2], updated: message2.created };
          });
        }
      } catch (error) {
        if (kept !== void 0) unkeep(conversation2, message2.id);
        throw error;
      }
    },
    async compactConversation(conversation2, summary2, from) {
      const read = await capped;
      const held = findConversation(core.store.board(), conversation2);
      if (read === 0) {
        change(conversation2, (inMemory) => ({ ...inMemory, messages: compacted(inMemory.messages, summary2, from, conversation2) }));
      } else if (held === void 0 || holdsMessage(held, from)) {
        await run("compact_conversation", { conversation: conversation2, summary: summary2, from });
        if (older.delete(conversation2)) changed();
      } else {
        const cut2 = older.get(conversation2) ?? [];
        const left = compacted([...cut2, ...held.messages], summary2, from, conversation2);
        older.set(conversation2, left.slice(0, left.length - held.messages.length));
        changed();
      }
      forget(conversation2);
    },
    async addUsage(conversation2, input, output, total) {
      if (await capped !== 0) {
        await run("add_usage", { conversation: conversation2, input, output, ...total === void 0 ? {} : { total } });
        return;
      }
      change(conversation2, (held) => ({ ...held, usage: addedUsage(held.usage, input, output, total) }));
    },
    async setModel(conversation2, model2) {
      if (await capped !== 0) {
        await run("set_model", { conversation: conversation2, model: model2 });
        return;
      }
      change(conversation2, (held) => ({ ...held, model: model2 }));
    },
    async setThinkingLevel(conversation2, level2) {
      if (await capped !== 0) {
        await run("set_thinking_level", { conversation: conversation2, thinking_level: level2 });
        return;
      }
      change(conversation2, (held) => withThinkingLevel(held, level2));
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    }
  };
}
function compacted(messages, summary2, from, conversation2) {
  if (!canCompact(messages, summary2, from)) {
    throw new Error(
      `The conversation "${conversation2}" holds no message "${from}" for the summary to go before, or holds a message "${summary2.id}" from it on.`
    );
  }
  return [summary2, ...messages.slice(messages.findIndex((message2) => message2.id === from))];
}

// srcts/deployment/deployment.ts
var OPENAI = "https://api.openai.com/v1";
var APIS = ["openai-responses", "openai-completions", "anthropic-messages"];
async function readDeployment(core) {
  const [baseUrl, api2, key, models, keySecret, keyScope] = await Promise.all([
    core.blockrOption("assistant_base_url"),
    core.blockrOption("assistant_api"),
    core.blockrOption("assistant_api_key"),
    core.blockrOption("assistant_models"),
    core.blockrOption("assistant_key_secret"),
    core.blockrOption("assistant_key_scope")
  ]);
  return { baseUrl: baseUrlOf(baseUrl), api: apiOf(api2), credential: credentialOf(key, keepingOf(keySecret, keyScope)), models: modelsOf(models) };
}
function baseUrlOf(sent3) {
  if (sent3 === void 0) return OPENAI;
  const url = typeof sent3 === "string" ? sent3.trim() : "";
  if (!isWebUrl(url)) {
    throw new TypeError(`The blockr option assistant_base_url is ${JSON.stringify(sent3)}, where it takes the URL that the assistant's calls go to, such as "${OPENAI}".`);
  }
  return url.replace(/\/+$/, "");
}
function apiOf(sent3) {
  if (sent3 === void 0) return "openai-responses";
  const api2 = typeof sent3 === "string" ? sent3.trim() : "";
  if (!APIS.includes(api2)) {
    throw new TypeError(
      `The blockr option assistant_api is ${JSON.stringify(sent3)}, where it takes the API that the base URL speaks: "openai-responses", "openai-completions" or "anthropic-messages".`
    );
  }
  return api2;
}
function credentialOf(sent3, kept) {
  if (sent3 === void 0) return kept === void 0 ? { kind: "visitor" } : { kind: "visitor", kept };
  const key = typeof sent3 === "string" ? sent3.trim() : "";
  if (key === "") {
    throw new TypeError(
      `The blockr option assistant_api_key holds ${kindOf2(sent3)}, where it takes the deployment's key as a string, or "none" for a base URL that needs no key.`
    );
  }
  return key === "none" ? { kind: "none" } : { kind: "deployment", key };
}
function keepingOf(secret, scope) {
  const keptWith = keySecretOf(secret);
  const keptFor = keyScopeOf(scope);
  return keptWith === void 0 ? void 0 : { secret: keptWith, scope: keptFor };
}
function keySecretOf(sent3) {
  if (sent3 === void 0) return void 0;
  const secret = typeof sent3 === "string" ? sent3.trim() : "";
  if (secret === "") {
    throw new TypeError(
      `The blockr option assistant_key_secret holds ${kindOf2(sent3)}, where it takes the secret with which the browser keeps a visitor's key, as a string.`
    );
  }
  return secret;
}
function keyScopeOf(sent3) {
  if (sent3 === void 0) return "app";
  const scope = typeof sent3 === "string" ? sent3.trim() : "";
  if (scope !== "app" && scope !== "origin") {
    throw new TypeError(
      `The blockr option assistant_key_scope is ${JSON.stringify(sent3)}, where it takes for whom the browser keeps a visitor's key: "app", for the app alone, or "origin", for every app of the origin that keeps the key with the same secret.`
    );
  }
  return scope;
}
function modelsOf(sent3) {
  if (sent3 === void 0) return void 0;
  const ids = typeof sent3 === "string" ? sent3.split(",") : Array.isArray(sent3) && sent3.every((id) => typeof id === "string") ? sent3 : [];
  const named2 = [...new Set(ids.map((id) => id.trim()).filter((id) => id !== ""))];
  if (named2.length === 0) {
    throw new TypeError(
      `The blockr option assistant_models is ${JSON.stringify(sent3)}, where it takes the ids of the models offered, the first being the default, as an array of strings or as one string that separates them by commas, such as "gpt-5.4,gpt-5.4-nano".`
    );
  }
  return named2;
}
function isWebUrl(text3) {
  try {
    const { protocol } = new URL(text3);
    return protocol === "https:" || protocol === "http:";
  } catch {
    return false;
  }
}
function kindOf2(sent3) {
  if (sent3 === null) return "null";
  if (typeof sent3 === "string") return "an empty string";
  if (typeof sent3 === "boolean") return "true or false";
  if (typeof sent3 === "number") return "a number";
  return Array.isArray(sent3) ? "an array" : "an object";
}

// srcts/loop/apis.ts
var APIS2 = /* @__PURE__ */ new Map([
  ["anthropic-messages", () => import("./api-anthropic-messages-32f57ac1.js")],
  ["openai-completions", () => import("./api-openai-completions-6b7777a6.js")],
  ["openai-responses", () => import("./api-openai-responses-1d29cdfc.js")]
]);
function loadApi(api2) {
  const load = APIS2.get(api2);
  return load === void 0 ? Promise.reject(new Error(`The assistant speaks no API named ${JSON.stringify(api2)}.`)) : load();
}
function preloadApi(api2) {
  loadApi(api2).catch(() => void 0);
}

// srcts/loop/catalogs.ts
import { own as own3 } from "@blockr/core/util";
var PROVIDER = "blockr.assistant";
var OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";
var GATEWAYS = /* @__PURE__ */ new Map([
  ["openrouter.ai", async () => (await import("./catalog-openrouter-57b077cd.js")).OPENROUTER_MODELS],
  ["ai-gateway.vercel.sh", async () => (await import("./catalog-vercel-fee56db0.js")).VERCEL_AI_GATEWAY_MODELS]
]);
var loading = /* @__PURE__ */ new Map();
function preloadCatalogs() {
  void import("./pi-fd483a06.js").catch(() => void 0);
}
async function loadCatalogs(baseUrl) {
  return createCatalogs(await loadCatalogParts(baseUrl));
}
function loadCatalogParts(baseUrl) {
  const host = gatewayOf(baseUrl) ?? "";
  const loaded2 = loading.get(host);
  if (loaded2 !== void 0) return loaded2;
  const gateway = GATEWAYS.get(host);
  const parts = Promise.all([import("./pi-fd483a06.js"), gateway?.()]).then(
    ([pi, models]) => ({ pi, gateways: new Map(models === void 0 ? [] : [[host, models]]) })
  );
  loading.set(host, parts);
  parts.catch(() => {
    if (loading.get(host) === parts) loading.delete(host);
  });
  return parts;
}
function createCatalogs(parts) {
  return {
    inCatalog: (id) => knownModel(parts.pi, id) !== void 0,
    contextWindow: (called) => buildModel(parts, called).contextWindow,
    thinkingLevels: (called) => levelApplies(parts, called) ? parts.pi.getSupportedThinkingLevels(buildModel(parts, called)) : [],
    thinkingLevel: (called) => levelOf(parts, called, buildModel(parts, called))
  };
}
function buildModel(parts, called) {
  const { connection, model: id } = called;
  const given2 = called.settings ?? {};
  const listed2 = called.listed ?? {};
  const at2 = { id, api: connection.api, provider: PROVIDER, baseUrl: connection.baseUrl };
  const known = given2.like === void 0 ? knownModel(parts.pi, id) ?? gatewayModel(parts, connection.baseUrl, id) : knownModel(parts.pi, given2.like);
  const base = known === void 0 ? {
    ...at2,
    name: id,
    reasoning: false,
    input: includeImages(["text", "image"], listed2.images),
    cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
    contextWindow: listed2.contextWindow ?? 128e3,
    maxTokens: listed2.maxTokens ?? 16384
  } : { ...known, ...at2, headers: void 0, compat: known.api === connection.api ? known.compat : void 0 };
  const anthropicOnOpenRouter = connection.api === "openai-completions" && connection.baseUrl === OPENROUTER_BASE_URL && id.startsWith("anthropic/");
  return {
    ...base,
    reasoning: given2.reasoning ?? base.reasoning,
    input: includeImages(base.input, given2.images),
    contextWindow: given2.contextWindow ?? base.contextWindow,
    maxTokens: given2.maxTokens ?? base.maxTokens,
    ...anthropicOnOpenRouter ? { compat: { ...base.compat, cacheControlFormat: "anthropic" } } : {}
  };
}
function levelOf(parts, called, model2) {
  const given2 = called.settings?.thinkingLevel;
  const fromSettings = given2 !== void 0 && parts.pi.getSupportedThinkingLevels(model2).includes(given2) ? given2 : void 0;
  if (!levelApplies(parts, called)) return fromSettings ?? "off";
  return parts.pi.clampThinkingLevel(model2, called.thinkingLevel ?? fromSettings ?? "medium");
}
function levelApplies(parts, called) {
  return called.connection.api !== "openai-completions" || !Object.hasOwn(parts.pi.OPENAI_MODELS, called.settings?.like ?? called.model);
}
function includeImages(input, images) {
  if (images === void 0) return input;
  const others = input.filter((kind) => kind !== "image");
  return images ? [...others, "image"] : others;
}
function knownModel(pi, id) {
  for (const catalog of [pi.ANTHROPIC_MODELS, pi.OPENAI_MODELS]) {
    if (Object.hasOwn(catalog, id)) return catalog[id];
  }
  return void 0;
}
function gatewayModel(parts, baseUrl, id) {
  const host = gatewayOf(baseUrl);
  const catalog = host === void 0 ? void 0 : parts.gateways.get(host);
  return catalog === void 0 ? void 0 : own3(catalog, id);
}
function gatewayOf(baseUrl) {
  let host;
  try {
    host = new URL(baseUrl).host;
  } catch {
    return void 0;
  }
  return GATEWAYS.has(host) ? host : void 0;
}

// srcts/loop/loop.ts
import { context as context2 } from "@opentelemetry/api";

// srcts/loop/cache.ts
import { isObject as isObject3 } from "@blockr/core/util";
var LONE_SURROGATE = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g;
var MARKABLE = /* @__PURE__ */ new Map([
  ["anthropic-messages", /* @__PURE__ */ new Set(["text", "image", "document", "tool_use", "tool_result"])],
  ["openai-completions", /* @__PURE__ */ new Set(["text"])]
]);
function markBeforeAppMessage(payload, text3, api2) {
  const markable = MARKABLE.get(api2);
  if (markable === void 0 || !isObject3(payload) || !Array.isArray(payload.messages)) return void 0;
  const messages = payload.messages;
  let at2 = messages.length - 1;
  while (at2 >= 0 && !(isObject3(messages[at2]) && messages[at2].role === "user")) at2 -= 1;
  const app = blocksOf(messages[at2]);
  const marked = app?.length === 1 ? app[0] : void 0;
  if (marked?.type !== "text" || marked.text !== text3.replace(LONE_SURROGATE, "") || marked.cache_control === void 0) {
    return void 0;
  }
  for (let before = at2 - 1; before >= 0; before -= 1) {
    const blocks = blocksOf(messages[before]);
    if (blocks === void 0 || blocks.length === 0) continue;
    let last = blocks.length - 1;
    while (last >= 0 && !markable.has(blocks[last]?.type)) last -= 1;
    if (last < 0) return void 0;
    const { cache_control: mark, ...unmarked } = marked;
    const content = [...blocks];
    content[last] = { ...content[last], cache_control: mark };
    const moved = [...messages];
    moved[before] = { ...messages[before], content };
    moved[at2] = { ...messages[at2], content: [unmarked] };
    return { ...payload, messages: moved };
  }
  return void 0;
}
function blocksOf(message2) {
  if (!isObject3(message2)) return void 0;
  const { content } = message2;
  if (typeof content === "string") return [{ type: "text", text: content }];
  return Array.isArray(content) && content.every(isObject3) ? content : void 0;
}

// srcts/loop/files.ts
import { isObject as isObject4 } from "@blockr/core/util";
var PDF_URL = `data:${PDF};base64,`;
var UNNAMED = "document.pdf";
function withFiles(api2, payload, names) {
  if (!isObject4(payload)) return void 0;
  let next = 0;
  const name = () => names[next++] ?? UNNAMED;
  switch (api2) {
    case "anthropic-messages":
      return withBlocks(payload, "messages", (block) => anthropicDocument(block, name));
    case "openai-responses":
      return withBlocks(payload, "input", (block) => responsesFile(block, name));
    case "openai-completions":
      return withBlocks(payload, "messages", (block) => completionsFile(block, name));
    default:
      return void 0;
  }
}
function withBlocks(payload, key, filed) {
  const items = payload[key];
  if (!Array.isArray(items)) return void 0;
  const given2 = items;
  const next = given2.map((item) => {
    if (!isObject4(item) || item.role !== "user" || !Array.isArray(item.content)) return item;
    const blocks = item.content;
    const content = blocks.map((block) => isObject4(block) ? filed(block) ?? block : block);
    return content.some((block, index) => block !== blocks[index]) ? { ...item, content } : item;
  });
  return next.some((item, index) => item !== given2[index]) ? { ...payload, [key]: next } : void 0;
}
function anthropicDocument(block, name) {
  const source = block.source;
  if (block.type !== "image" || !isObject4(source) || source.type !== "base64" || source.media_type !== PDF) return void 0;
  const mark = block.cache_control;
  return { type: "document", source: { type: "base64", media_type: PDF, data: source.data }, title: name(), ...mark === void 0 ? {} : { cache_control: mark } };
}
function responsesFile(block, name) {
  const url = block.image_url;
  if (block.type !== "input_image" || typeof url !== "string" || !url.startsWith(PDF_URL)) return void 0;
  return { type: "input_file", filename: name(), file_data: url };
}
function completionsFile(block, name) {
  const image2 = block.image_url;
  const url = isObject4(image2) ? image2.url : void 0;
  if (block.type !== "image_url" || typeof url !== "string" || !url.startsWith(PDF_URL)) return void 0;
  return { type: "file", file: { filename: name(), file_data: url } };
}

// srcts/loop/messages.ts
var ENDED = "The turn ended before this call returned.";
var STOPPED2 = "The user stopped the turn before this call returned.";
var SUMMARY_PREFIX = "The conversation history before this point was compacted into the following summary:\n\n<summary>\n";
var SUMMARY_SUFFIX = "\n</summary>";
var FINISHED = /* @__PURE__ */ new Set(["stop", "toolUse", "length"]);
var NO_USAGE = {
  input: 0,
  output: 0,
  cacheRead: 0,
  cacheWrite: 0,
  totalTokens: 0,
  cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 }
};
function callMessages(messages, kept, model2, tools, systemPrompt2, files) {
  return [systemMessage(systemPrompt2, tools), ...piMessages(messages, kept, model2, files)];
}
async function encodeFiles(messages, kept, encodings) {
  const encoding = [];
  for (const message2 of messages) {
    if (message2.role !== "user") continue;
    const files = kept(message2.id)?.files ?? [];
    const attachments = message2.parts.filter((part) => part.type === "attachment");
    for (const [index, part] of attachments.entries()) {
      const file = files[index];
      if (file === void 0 || !("blob" in file) || encodings.has(file.blob)) continue;
      const { blob } = file;
      encoding.push(
        encodedFile(blob, part.media_type).then(
          (encoded) => {
            encodings.set(blob, encoded);
          },
          () => void 0
        )
      );
    }
  }
  await Promise.all(encoding);
}
function systemMessage(prompt, tools) {
  const declared = tools.map((tool2) => ({ name: tool2.name, description: tool2.description, parameters: tool2.parameters }));
  return { role: "system", content: prompt, ...declared.length > 0 ? { toolsAdded: declared } : {}, timestamp: Date.now() };
}
function appMessage(written, at2 = Date.now()) {
  return { role: "app", content: [text(written)], timestamp: at2 };
}
function llmMessages(messages) {
  return messages.map((message2) => message2.role === "app" ? appAsUser(message2) : message2);
}
function appAsUser(message2) {
  return { role: "user", content: message2.content, timestamp: message2.timestamp };
}
function piMessages(messages, kept, model2, files) {
  const out = [];
  for (let i = 0; i < messages.length; i += 1) {
    const message2 = messages[i];
    if (message2 === void 0) continue;
    const at2 = Date.parse(message2.created);
    if (isNote(message2)) {
      out.push(appMessage(message2.parts.flatMap((part) => part.type === "changes" ? [part.text] : []).join("\n\n"), at2));
    } else if (message2.role === "user") {
      const content = userContent(message2, kept(message2.id)?.files ?? [], model2, files);
      if (content.length > 0) out.push({ role: "user", content, timestamp: at2 });
    } else if (message2.role === "summary") {
      const summary2 = message2.parts.flatMap((part) => part.type === "text" ? [part.text] : []).join("\n\n");
      out.push({ role: "user", content: [text(`${SUMMARY_PREFIX}${summary2}${SUMMARY_SUFFIX}`)], timestamp: at2 });
    } else if (message2.role === "assistant") {
      out.push(asWritten(kept(message2.id)?.reply) ?? otherReply(message2.parts, model2, at2));
      const calls = message2.parts.filter(isToolCall);
      if (calls.length === 0) continue;
      const next = messages[i + 1];
      const results = next?.role === "tool" ? next : void 0;
      if (results !== void 0) i += 1;
      const images = results === void 0 ? void 0 : kept(results.id)?.images;
      out.push(...calls.map((call) => resultFor(call, results?.parts ?? [], images?.[call.id] ?? [], at2)));
    }
  }
  return out;
}
function userContent(message2, files, model2, sent3) {
  const called = message2.parts.some((part) => part.type === "skill");
  let index = -1;
  return message2.parts.flatMap((part) => {
    switch (part.type) {
      case "text":
        return called ? [] : [text(part.text)];
      case "changes":
        return [text(part.text)];
      case "skill":
        return [text(skillPrompt(part, joinText(message2)))];
      case "attachment":
        index += 1;
        return fileContent(part, files[index], { message: message2.id, index, name: part.name }, model2, sent3);
      default:
        return [];
    }
  });
}
function skillPrompt(part, line) {
  const command2 = `/${part.name}`;
  const request = (line.startsWith(command2) ? line.slice(command2.length) : line).trim();
  const asked = request === "" ? "" : `

The user's request: ${request}`;
  return `The user invoked the \`${part.name}\` skill. Its instructions:

${part.text}${asked}`;
}
function fileContent(part, file, at2, model2, sent3) {
  const attached = `The user attached the file "${part.name}", of the type ${part.media_type}`;
  if (file !== void 0 && "refused" in file) return [text(`${attached}, which the provider refused, so the conversation goes on without its content.`)];
  const content = file === void 0 ? void 0 : sent3?.encoded(file.blob);
  if (file === void 0 || content === void 0) return [text(`${attached}, whose content is no longer available.`)];
  const carried = sent3?.carried;
  if ("text" in content) {
    note(file, at2, carried);
    return [text(`<file-attachment name="${attribute(part.name)}" type="${attribute(part.media_type)}">
${content.text}
</file-attachment>`)];
  }
  const kind = kindOf(part.media_type);
  if (kind !== "image" && kind !== "pdf") return [text(`${attached}, which the app cannot send to the model.`)];
  if (!model2.input.includes("image")) return [text(`${attached}, which the app did not send, since the model takes no images.`)];
  note(file, at2, carried);
  if (kind === "pdf") carried?.pdfs.push(part.name);
  return [text(`${attached}.`), { type: "image", data: content.data, mimeType: part.media_type }];
}
function note(file, at2, carried) {
  if (!("taken" in file) || file.taken !== true) carried?.files.push(at2);
}
function attribute(value) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
function asWritten(reply) {
  return typeof reply === "object" && reply !== null && reply.role === "assistant" ? reply : void 0;
}
function otherReply(parts, model2, at2) {
  const content = parts.flatMap((part) => {
    if (part.type === "text") return [text(part.text)];
    if (part.type === "tool_call") return [{ type: "toolCall", id: part.id, name: part.tool, arguments: { ...part.args } }];
    return [];
  });
  return {
    role: "assistant",
    content,
    api: model2.api,
    provider: model2.provider,
    model: "",
    usage: NO_USAGE,
    stopReason: content.some((block) => block.type === "toolCall") ? "toolUse" : "stop",
    timestamp: at2
  };
}
function resultFor(call, results, images, at2) {
  const result = results.find((part) => part.type === "tool_result" && part.id === call.id);
  if (result === void 0) return toolResult(call, [text(ENDED)], true, at2);
  const carried = result.images ?? 0;
  const said = images.length === 0 && carried > 0 ? `${result.text}

${imagesGone(carried)}` : result.text;
  return toolResult(call, [text(said), ...images.map(image)], result.error === true, at2);
}
function imagesGone(count) {
  const which = count === 1 ? "an image, which is" : `${String(count)} images, which are`;
  return `The result also held ${which} no longer available, since the board was opened again.`;
}
function toolResult(call, content, isError, at2) {
  return { role: "toolResult", toolCallId: call.id, toolName: call.tool, content, isError, timestamp: at2 };
}
function convertReply(reply) {
  const parts = partsOf(reply);
  if (parts.length === 0) return void 0;
  const reasoning = reasoningOf(reply);
  return {
    message: { id: newId(), role: "assistant", parts, created: new Date(reply.timestamp).toISOString() },
    kept: { ...reasoning.length > 0 ? { reasoning } : {}, ...FINISHED.has(reply.stopReason) ? { reply } : {} }
  };
}
function partsOf(reply) {
  return reply.content.flatMap((block) => {
    if (block.type === "text") return block.text.trim() === "" ? [] : [{ type: "text", text: block.text }];
    if (block.type === "toolCall") return [{ type: "tool_call", id: block.id, tool: block.name, args: block.arguments }];
    return [];
  });
}
function reasoningOf(reply) {
  return reply.content.flatMap((block) => block.type === "thinking" && block.redacted !== true && block.thinking.trim() !== "" ? [block.thinking] : []);
}
function resultsOf(calls, answered) {
  const answers = calls.map((call) => [call, answered(call)]);
  const parts = answers.map(([call, answer]) => ({
    type: "tool_result",
    id: call.id,
    text: answer.text,
    ...answer.isError ? { error: true } : {},
    ...answer.images.length > 0 ? { images: answer.images.length } : {}
  }));
  const images = Object.fromEntries(answers.filter(([, answer]) => answer.images.length > 0).map(([call, answer]) => [call.id, answer.images]));
  return {
    message: { id: newId(), role: "tool", parts, created: (/* @__PURE__ */ new Date()).toISOString() },
    kept: Object.keys(images).length > 0 ? { images } : {}
  };
}
function isToolCall(part) {
  return part.type === "tool_call";
}
function text(value) {
  return { type: "text", text: value };
}
function image(kept) {
  return { type: "image", data: kept.data, mimeType: kept.mimeType };
}

// srcts/loop/telemetry.ts
import { context, SpanKind, SpanStatusCode, trace } from "@opentelemetry/api";
var SCOPE = "blockr.assistant";
var PI_CALL = "pi.ai.request";
var PROVIDERS = /* @__PURE__ */ new Map([
  ["anthropic-messages", "anthropic"],
  ["openai-completions", "openai"],
  ["openai-responses", "openai"]
]);
var RENAMED = /* @__PURE__ */ new Map([
  ["model", "gen_ai.request.model"],
  ["response.id", "gen_ai.response.id"],
  ["usage.output", "gen_ai.usage.output_tokens"]
]);
var INPUT = ["usage.input", "usage.cache_read", "usage.cache_write"];
var started = /* @__PURE__ */ new WeakMap();
function telemetryUnder(parent) {
  return { startSpan: (options, callback) => startSpan(parent, options, callback) };
}
function providerName(api2) {
  return PROVIDERS.get(api2) ?? api2;
}
function tracer() {
  return trace.getTracer(SCOPE);
}
function startSpan(parent, options, callback) {
  const naming = namingOf(options);
  const span = tracer().startSpan(naming.name, { kind: naming.kind, attributes: naming.attributes, links: convertLinks(options.links ?? []) }, parent);
  const active = trace.setSpan(parent, span);
  let ended = false;
  let status;
  const given2 = {
    startSpan: (childOptions, childCallback) => ended ? startInert(childCallback) : startSpan(active, childOptions, childCallback),
    addLink(link) {
      const linked = ended ? void 0 : convertLink(link);
      if (linked !== void 0) span.addLink(linked);
    },
    addEvent(name, attributes) {
      if (!ended) span.addEvent(name, defined(attributes ?? {}));
    },
    setAttributes(attributes) {
      if (!ended) span.setAttributes(naming.set(attributes));
    },
    setStatus(set) {
      if (!ended) status = set;
    }
  };
  started.set(given2, span.spanContext());
  return settled(
    () => context.with(active, () => callback(given2)),
    (failure) => {
      ended = true;
      end(span, status ?? failure);
    }
  );
}
async function settled(run, end2) {
  let value;
  try {
    value = await run();
  } catch (error) {
    end2(failureOf(error));
    throw error;
  }
  end2();
  return value;
}
function failureOf(error) {
  return error instanceof Error ? { status: "error", error: { name: error.name, message: error.message } } : { status: "error" };
}
function end(span, status) {
  if (status?.status === "error") {
    const { error } = status;
    span.setStatus(error === void 0 ? { code: SpanStatusCode.ERROR } : { code: SpanStatusCode.ERROR, message: error.message });
    if (error !== void 0) span.setAttribute("error.type", error.name);
  }
  span.end();
}
var INERT = {
  startSpan: (_options, callback) => startInert(callback),
  addLink: () => void 0,
  addEvent: () => void 0,
  setAttributes: () => void 0,
  setStatus: () => void 0
};
async function startInert(callback) {
  return await callback(INERT);
}
function convertLink(link) {
  const linked = started.get(link.context);
  return linked === void 0 ? void 0 : { context: linked, attributes: defined(link.attributes ?? {}) };
}
function convertLinks(links) {
  return links.flatMap((link) => convertLink(link) ?? []);
}
function defined(attributes) {
  const kept = {};
  for (const [name, value] of Object.entries(attributes)) {
    if (value !== void 0) kept[name] = typeof value === "object" ? value.slice() : value;
  }
  return kept;
}
function namingOf(options) {
  const attributes = options.attributes ?? {};
  if (options.name !== PI_CALL) return { name: options.name, kind: SpanKind.INTERNAL, attributes: defined(attributes), set: defined };
  const set = callAttributes();
  return {
    name: typeof attributes.model === "string" ? `chat ${attributes.model}` : "chat",
    kind: SpanKind.CLIENT,
    attributes: { "gen_ai.operation.name": "chat", ...set(attributes) },
    set
  };
}
function callAttributes() {
  const input = /* @__PURE__ */ new Map();
  return (attributes) => {
    const given2 = defined(attributes);
    const named2 = {};
    for (const [name, value] of Object.entries(given2)) {
      if (name === "provider") continue;
      if (name === "api" && typeof value === "string") named2["gen_ai.provider.name"] = providerName(value);
      if (isInput(name) && typeof value === "number") input.set(name, value);
      named2[RENAMED.get(name) ?? name] = value;
    }
    if (INPUT.some((name) => Object.hasOwn(given2, name))) {
      named2["gen_ai.usage.input_tokens"] = [...input.values()].reduce((sum, tokens3) => sum + tokens3, 0);
    }
    return named2;
  };
}
function isInput(name) {
  return INPUT.includes(name);
}

// srcts/loop/loop.ts
var NO_KEY2 = "blockr-assistant-no-key";
function createLoop(pi, catalogs, apis) {
  return {
    run: (turn) => runTurn(pi, catalogs, apis, turn),
    callModel: (call) => callModel(pi, catalogs, apis, call)
  };
}
async function loadLoop(connection) {
  const [pi, catalogs, streams] = await Promise.all([import("./pi-fd483a06.js"), loadCatalogParts(connection.baseUrl), loadApi(connection.api)]);
  return createLoop(pi, catalogs, { [connection.api]: streams });
}
function runTurn(pi, catalogs, streams, turn) {
  return startAgentSpan(turn, (span) => runAgent(pi, catalogs, streams, turn, span));
}
function startAgentSpan(call, callback) {
  const attributes = {
    "gen_ai.operation.name": "invoke_agent",
    "gen_ai.provider.name": providerName(call.connection.api),
    "gen_ai.request.model": call.model
  };
  return telemetryUnder(context2.active()).startSpan({ name: "invoke_agent", attributes }, callback);
}
async function runAgent(pi, catalogs, streams, turn, span) {
  const turnContext = context2.active();
  const model2 = buildModel(catalogs, turn);
  const models = modelsAt(pi, streams, turn.connection, model2);
  const given2 = /* @__PURE__ */ new Map();
  const answered = /* @__PURE__ */ new Map();
  const answer = (id) => given2.get(id) ?? answered.get(id) ?? { text: STOPPED2, isError: true, images: [] };
  const tools = turn.tools.map((tool2) => agentTool(tool2, given2, span));
  const prompt = turn.systemPrompt ?? "";
  const kept = (message2) => turn.kept(message2);
  const level2 = piLevel(levelOf(catalogs, turn, model2));
  const encodings = /* @__PURE__ */ new Map();
  let carried = { files: [], pdfs: [] };
  let status;
  let unread = false;
  let added;
  const send = fetchAt(turn.connection.baseUrl);
  const fetch = async (input, init) => {
    try {
      const response = await send(input, init);
      status = response.status;
      return response;
    } catch (error) {
      if (error instanceof TypeError) unread = true;
      throw error;
    }
  };
  const config = {
    model: model2,
    ...level2 === void 0 ? {} : { reasoning: level2 },
    identity: { attribution: null },
    // Every message goes to the model as it is, but the message of the app's,
    // which goes as a message of the role user.
    convertToLlm: (messages) => llmMessages(messages),
    transformContext: async (_messages, signal) => {
      await context2.with(turnContext, () => turn.beforeCall?.(signal ?? turn.signal));
      const conversation2 = turn.messages();
      const transformed = turn.transformContext === void 0 ? conversation2 : await turn.transformContext(conversation2, signal ?? turn.signal);
      carried = { files: [], pdfs: [] };
      status = void 0;
      unread = false;
      await encodeFiles(transformed, kept, encodings);
      added = turn.appMessage === void 0 ? void 0 : await turn.appMessage();
      const messages = callMessages(transformed, kept, model2, turn.tools, prompt, { encoded: (file) => encodings.get(file), carried });
      return added === void 0 ? messages : [...messages, appMessage(added)];
    },
    getApiKey: async () => await turn.connection.apiKey() ?? NO_KEY2,
    fetch,
    // The loop turns the PDFs into the API's blocks for a file, then moves
    // the cache mark, and then hands the request to the caller's onPayload.
    onPayload: (payload) => {
      const filed = carried.pdfs.length === 0 ? void 0 : withFiles(model2.api, payload, carried.pdfs);
      const moved = added === void 0 ? void 0 : markBeforeAppMessage(filed ?? payload, added, model2.api);
      const changed = moved ?? filed;
      if (turn.onPayload === void 0) return changed;
      return turn.onPayload(changed ?? payload) ?? changed;
    }
  };
  const emit = async (event) => {
    switch (event.type) {
      case "message_start":
      case "message_update":
        if (event.message.role === "assistant") turn.on.streaming({ parts: partsOf(event.message), reasoning: reasoningOf(event.message) });
        return;
      case "message_end":
        if (event.message.role === "assistant") await turn.on.called(callOf(pi, event.message, model2, carried, status, unread));
        return;
      case "tool_execution_end":
        if (!given2.has(event.toolCallId) && !turn.signal.aborted) {
          answered.set(event.toolCallId, convertToolResult(event.result, event.isError));
        }
        turn.on.returned(event.toolCallId, answer(event.toolCallId));
        return;
      case "turn_end": {
        if (event.message.role !== "assistant" || event.message.stopReason === "error") return;
        const calls = partsOf(event.message).filter(isToolCall);
        if (calls.length === 0) return;
        const results = resultsOf(calls, (call) => answer(call.id));
        await turn.on.results(results.message, results.kept);
        return;
      }
      default:
        return;
    }
  };
  const begun = { messages: callMessages(turn.messages(), kept, model2, turn.tools, prompt), tools };
  await pi.runAgentLoopContinue(
    begun,
    config,
    emit,
    turn.signal,
    (called, messages, options) => models.streamSimple(called, messages, { ...options, telemetry: span })
  );
}
function modelsAt(pi, streams, connection, model2) {
  const models = pi.createModels();
  models.setProvider(
    pi.createProvider({
      id: PROVIDER,
      baseUrl: connection.baseUrl,
      auth: { apiKey: { name: "The assistant's credential", resolve: () => Promise.resolve({ auth: {} }) } },
      models: [model2],
      api: streams
    })
  );
  return models;
}
function callModel(pi, catalogs, streams, call) {
  return startAgentSpan(call, async (span) => {
    const model2 = buildModel(catalogs, call);
    const models = modelsAt(pi, streams, call.connection, model2);
    const apiKey = await call.connection.apiKey() ?? NO_KEY2;
    const level2 = piLevel(levelOf(catalogs, call, model2));
    const reply = await models.completeSimple(
      model2,
      { systemPrompt: call.systemPrompt, messages: [{ role: "user", content: [{ type: "text", text: call.prompt }], timestamp: Date.now() }] },
      { ...level2 === void 0 ? {} : { reasoning: level2 }, identity: { attribution: null }, apiKey, fetch: fetchAt(call.connection.baseUrl), signal: call.signal, cacheRetention: "none", telemetry: span }
    );
    const usage = { input: reply.usage.input, output: reply.usage.output, total: reply.usage.totalTokens };
    const text3 = reply.content.flatMap((block) => block.type === "text" ? [block.text] : []).join("").trim();
    const failure = findFailure(reply, text3);
    return failure === void 0 ? { text: text3, usage } : { usage, failure };
  });
}
function findFailure(reply, text3) {
  switch (reply.stopReason) {
    case "error":
      return reply.errorMessage ?? "The provider gave no reason.";
    case "aborted":
      return "The call was stopped before the model wrote its reply.";
    case "length":
      return "The reply reached the model's cap for a reply, so it was cut off.";
    default:
      return text3 === "" ? "The model wrote no text." : void 0;
  }
}
function piLevel(level2) {
  return level2 === "off" ? void 0 : level2;
}
function fetchAt(baseUrl) {
  return (input, init) => {
    const headers = new Headers(init?.headers);
    if (headers.get("authorization") === `Bearer ${NO_KEY2}`) headers.delete("authorization");
    if (headers.get("x-api-key") === NO_KEY2) headers.delete("x-api-key");
    for (const name of [...headers.keys()]) {
      if (refusesHeader(baseUrl, name)) headers.delete(name);
    }
    return globalThis.fetch(input, { ...init, headers });
  };
}
var REFUSED2 = /* @__PURE__ */ new Set([400, 413, 415, 422]);
function callOf(pi, reply, model2, carried, status, unread) {
  const written = convertReply(reply);
  const answer = unread ? "unread" : status === 401 || status === 403 ? "refused" : void 0;
  const failed2 = reply.stopReason === "error";
  return {
    ...written === void 0 ? {} : { reply: written },
    usage: { input: reply.usage.input, output: reply.usage.output, total: reply.usage.totalTokens },
    ...failed2 ? { failure: reply.errorMessage ?? "The provider gave no reason." } : {},
    files: carried.files,
    refused: failed2 && status !== void 0 && REFUSED2.has(status),
    ...failed2 && pi.isContextOverflow(reply, model2.contextWindow) ? { overflow: true } : {},
    ...failed2 && answer !== void 0 ? { answer } : {}
  };
}
function agentTool(tool2, given2, turn) {
  return {
    name: tool2.name,
    label: tool2.name,
    description: tool2.description,
    parameters: tool2.parameters,
    executionMode: tool2.executionMode,
    async execute(id, args, signal) {
      const attributes = {
        "gen_ai.operation.name": "execute_tool",
        "gen_ai.tool.name": tool2.name,
        "gen_ai.tool.description": tool2.description,
        "gen_ai.tool.call.id": id
      };
      const result = await turn.startSpan(
        { name: `execute_tool ${tool2.name}`, attributes },
        () => tool2.execute(args, signal ?? new AbortController().signal)
      );
      given2.set(id, { text: result.text, isError: result.isError, images: result.images });
      const content = [{ type: "text", text: result.text }, ...result.images.map(image)];
      return { content, details: void 0, isError: result.isError };
    }
  };
}
function convertToolResult(result, isError) {
  const text3 = result.content.flatMap((block) => block.type === "text" ? [block.text] : []).join("\n");
  const images = result.content.flatMap((block) => block.type === "image" ? [{ data: block.data, mimeType: block.mimeType }] : []);
  return { text: text3, isError, images };
}

// srcts/model-settings/model-settings.ts
import { errorMessage as errorMessage7, isObject as isObject5 } from "@blockr/core/util";

// srcts/requests/requests.ts
import { errorMessage as errorMessage6 } from "@blockr/core/util";
async function sendRequest(core, name, args, opts = {}) {
  let notifications = [];
  const answer = await core.request(assistantClassId(core), name, args, {
    ...opts,
    notifier: (given2) => {
      notifications = given2;
    }
  });
  return { answer, notifications };
}
async function sendUntilReplied(core, name, args, opts = {}) {
  for (; ; ) {
    try {
      return await sendRequest(core, name, args, opts);
    } catch (error) {
      if (!isSessionEnded(error) || opts.signal?.aborted === true) throw error;
    }
  }
}
function appPackages(core) {
  return Object.keys(core.store.packages());
}
function answeredText(answer, name) {
  if (isArray(answer) && answer.length === 1 && typeof answer[0] === "string") return answer[0];
  throw new TypeError(`R answered the request ${name} with ${shown(answer)}, where it writes one string.`);
}
function answeredTexts(answer, name) {
  if (answer !== void 0 && isArray(answer) && answer.every((value) => typeof value === "string")) return [...answer];
  throw new TypeError(`R answered the request ${name} with ${shown(answer ?? null)}, where it writes strings.`);
}
function answeredObject(answer, name) {
  if (answer !== null && typeof answer === "object" && !isArray(answer) && !(answer instanceof Blob)) return answer;
  throw new TypeError(`R answered the request ${name} with ${shown(answer)}, where it writes an object.`);
}
function isRequestError(error) {
  return error instanceof Error && error.name === "RequestError";
}
function isSessionEnded(error) {
  return error instanceof Error && error.name === "SessionEndedError";
}
function failureMessage(error) {
  if (isRequestError(error)) {
    const said = error.conditions.filter((condition) => condition.severity === "error").map((condition) => condition.message);
    if (said.length > 0) return said.join("\n");
  }
  return errorMessage6(error);
}
function isArray(value) {
  return Array.isArray(value);
}
function shown(answer) {
  return answer instanceof Blob ? "a file" : JSON.stringify(answer);
}

// srcts/model-settings/model-settings.ts
var NONE2 = /* @__PURE__ */ new Map();
var WITHOUT = "The assistant goes on without the deployment's model settings";
var FILE = "the file that the blockr option assistant_model_settings names";
var CATALOGS = "pi's catalogs of OpenAI's and Anthropic's models";
function createModelSettings(core, signal) {
  const failed2 = heldError(core, signal, "assistant_model_settings_failed");
  const read = readSettings(core, signal, failed2);
  let checking;
  return {
    checked(inCatalog) {
      checking ??= read.then((settings) => {
        for (const [id, given2] of settings) {
          if (given2.like !== void 0 && !inCatalog(given2.like)) {
            failed2.raise(`${WITHOUT}, since ${FILE} gives the model ${id} the like ${JSON.stringify(given2.like)}, which names no model of ${CATALOGS}.`);
            return NONE2;
          }
        }
        return settings;
      });
      return checking;
    }
  };
}
async function readSettings(core, signal, failed2) {
  let answer;
  try {
    ({ answer } = await sendUntilReplied(core, "read_model_settings", {}, { signal }));
  } catch (error) {
    if (!signal.aborted) failed2.raise(`${WITHOUT}, since R could not read them: ${failureMessage(error)}`);
    return NONE2;
  }
  try {
    return settingsOf2(answer);
  } catch (error) {
    failed2.raise(`${WITHOUT}, since ${errorMessage7(error)}`);
    return NONE2;
  }
}
function settingsOf2(reply) {
  if (reply === null) return NONE2;
  if (reply instanceof Blob || !isObject5(reply)) throw new TypeError(`${FILE} gives ${shown2(reply)}, where it gives each model's settings by the model's id.`);
  return new Map(Object.entries(reply).map(([id, entry]) => [id, parseEntry(id, entry)]));
}
function parseEntry(id, entry) {
  if (entry === null) return {};
  if (!isObject5(entry)) {
    throw new TypeError(`${FILE} gives the model ${id} ${shown2(entry)}, where it gives the model's settings by their names, such as reasoning: true.`);
  }
  let settings = {};
  for (const [name, value] of Object.entries(entry)) {
    switch (name) {
      case "like":
        settings = { ...settings, like: text2(id, name, value) };
        break;
      case "reasoning":
        settings = { ...settings, reasoning: flag(id, name, value) };
        break;
      case "thinking_level":
        settings = { ...settings, thinkingLevel: level(id, name, value) };
        break;
      case "images":
        settings = { ...settings, images: flag(id, name, value) };
        break;
      case "context_window":
        settings = { ...settings, contextWindow: tokens(id, name, value) };
        break;
      case "max_tokens":
        settings = { ...settings, maxTokens: tokens(id, name, value) };
        break;
      default:
        throw new TypeError(
          `${FILE} gives the model ${id} the setting ${name}, which the assistant does not know. A model's settings are like, reasoning, thinking_level, images, context_window and max_tokens.`
        );
    }
  }
  return settings;
}
function one(value) {
  return Array.isArray(value) && value.length === 1 ? value[0] : void 0;
}
function text2(id, name, value) {
  const given2 = one(value);
  if (typeof given2 === "string" && given2 !== "") return given2;
  throw refused(id, name, value, `the id of a model of ${CATALOGS}, such as claude-sonnet-5-5`);
}
function level(id, name, value) {
  const given2 = one(value);
  const found = THINKING_LEVELS.find((known) => known === given2);
  if (found !== void 0) return found;
  throw refused(id, name, value, "off, minimal, low, medium, high, xhigh or max");
}
function flag(id, name, value) {
  const given2 = one(value);
  if (typeof given2 === "boolean") return given2;
  throw refused(id, name, value, "true or false");
}
function tokens(id, name, value) {
  const given2 = one(value);
  if (typeof given2 === "number" && Number.isSafeInteger(given2) && given2 > 0) return given2;
  throw refused(id, name, value, "a whole number of tokens above 0, such as 128000");
}
function refused(id, name, value, takes) {
  return new TypeError(`${FILE} gives the model ${id} the ${name} ${shown2(value)}, where ${name} takes ${takes}.`);
}
function shown2(value) {
  if (value instanceof Blob) return "a file";
  return JSON.stringify(one(value) ?? value);
}

// srcts/notes/notes.ts
import { jsonEqual, listing as listing2, own as own11 } from "@blockr/core/util";

// srcts/ids/ids.ts
import { isIdRecord } from "@blockr/core/ids";
function idForModel(id) {
  return id.package === null ? id.id : `${id.package}::${id.id}`;
}
function idOf(core, record2) {
  return isIdRecord(record2, true) ? core.id(record2.package, record2.id) : void 0;
}
function idSchema(description, nullable = false) {
  return {
    type: "object",
    properties: {
      package: {
        type: nullable ? ["string", "null"] : "string",
        minLength: 1,
        description: nullable ? `The package, as "blockr.core", or null for what the app's script defines.` : 'The package, as "blockr.core".'
      },
      id: { type: "string", minLength: 1, description: 'The id within the package, as "add_block".' }
    },
    required: ["package", "id"],
    additionalProperties: false,
    description
  };
}

// srcts/tools/caps.ts
var DEFAULTS = {
  // What describe_block and describe_stack give, and what describe_result()
  // writes, which R cuts.
  assistant_summary_max_chars: 2e3,
  // What get_block_result gives about one block's result, which R cuts. A
  // data frame takes a line per column, so a table of some 100 columns fits.
  assistant_result_max_chars: 8e3,
  // What get_block_state and get_plugin_state give.
  assistant_state_max_chars: 2e4,
  // A value of the state that describe_block gives.
  assistant_state_value_max_chars: 128,
  // A description in a list: of a block class, a command or a plugin.
  assistant_description_max_chars: 1e3,
  // The description of a skill, in the list of the skills that name a class
  // and in the Skills section of the system prompt.
  assistant_skill_description_max_chars: 1024,
  // The whole Board section, which the message of the app's holds, where
  // today's caps each of its parts at 1500. It caps each part of the section
  // on the plugins and the board options in the system prompt too, and the
  // list of the note of what others changed. Its lines leave the state args
  // out, so 8000 holds a board of some 80 blocks whole.
  assistant_board_section_max_chars: 8e3,
  // What the model's own R code prints, which R cuts, and the warnings and
  // messages of R's reply to a tool's request.
  assistant_eval_max_chars: 16e3,
  // The blocks that the review of an edit covers.
  assistant_review_max_blocks: 50
};
async function readToolCap(core, name) {
  const sent3 = await core.blockrOption(name);
  if (sent3 === void 0) return DEFAULTS[name];
  const value = sentNumber(sent3);
  if (Number.isInteger(value) && value >= 0) return value;
  throw new RangeError(`The blockr option ${name} is ${JSON.stringify(sent3)}, where it takes a whole number of 0 or more.`);
}

// srcts/commands/command.ts
function command(definition) {
  return {
    id: definition.id,
    label: definition.label,
    description: definition.description,
    args: definition.args,
    undo: false,
    preflight: (board, args) => definition.preflight(board, args),
    run: (board, args) => definition.run(board, args)
  };
}

// srcts/commands/schemas.ts
var DEFINITIONS = JSON.parse(
  JSON.stringify(assistant_plugin_schema_default.definitions).replaceAll('"#/definitions/', '"#/$defs/')
);
function object(properties, required) {
  const defs = definitionsFor(properties);
  return {
    type: "object",
    properties,
    required,
    additionalProperties: false,
    ...Object.keys(defs).length === 0 ? {} : { $defs: defs }
  };
}
var conversation = { type: "string", description: "The id of a conversation." };
var title = { type: "string", description: "The title of the conversation." };
var model = {
  type: ["string", "null"],
  description: `The conversation's pick of the model, such as "gpt-5.4", or null for the default.`
};
var thinkingLevel = {
  anyOf: [{ $ref: "#/$defs/ThinkingLevel" }, { type: "null" }],
  description: `The conversation's pick of the thinking level, such as "high", or null for none.`
};
var message = {
  $ref: "#/$defs/Message",
  description: "The message, which no message of the conversation has the id of."
};
var summary = {
  allOf: [{ $ref: "#/$defs/Message" }, { type: "object", properties: { role: { const: "summary" } } }],
  description: "The summary, a message of the role summary, which takes the place of the messages that it summarizes. No message that the conversation keeps has its id."
};
function keep(description) {
  return { type: "integer", minimum: 1, description };
}
function tokens2(description) {
  return { type: "integer", minimum: 0, description };
}
function definitionsFor(value) {
  const picked2 = /* @__PURE__ */ new Map();
  const queue = referenced(value);
  for (let name = queue.pop(); name !== void 0; name = queue.pop()) {
    if (picked2.has(name)) continue;
    const definition = DEFINITIONS[name];
    if (definition === void 0) throw new Error(`The schema of the assistant's state defines no "${name}".`);
    picked2.set(name, definition);
    queue.push(...referenced(definition));
  }
  return Object.fromEntries([...picked2].sort(([a], [b]) => a < b ? -1 : 1));
}
function referenced(value) {
  return [...JSON.stringify(value).matchAll(/"#\/\$defs\/([^"]+)"/g)].flatMap((match) => match.slice(1, 2));
}

// srcts/commands/commands.ts
function holds(board, conversation2) {
  return findConversation(board, conversation2) !== void 0;
}
function drops(conversation2, count) {
  return Array.from({ length: count }, () => ({ op: "remove", path: at("conversations", conversation2, "messages", "0") }));
}
var assistantCommands = [
  command({
    id: "add_conversation",
    label: "Add conversation",
    description: "Adds a conversation that holds no message, under the id given, with its title, its pick of the model, or null for the default where that is left out, and its pick of the thinking level, which it lacks where that is null or left out. It fails its preflight for an id that a conversation has already.",
    args: object(
      {
        id: { type: "string", minLength: 1, description: "The id of the new conversation." },
        title,
        model,
        thinking_level: thinkingLevel
      },
      ["id", "title"]
    ),
    preflight: (board, { id }) => {
      const state = assistantState(board);
      return state !== void 0 && !Object.hasOwn(state.conversations, id);
    },
    run: (_board, { id, title: title2, model: model2, thinking_level: level2 }) => ({
      patches: [{ op: "add", path: at("conversations", id), value: newConversation(title2, model2 ?? null, level2) }]
    })
  }),
  command({
    id: "rename_conversation",
    label: "Rename conversation",
    description: "Gives a conversation a new title.",
    args: object({ conversation, title }, ["conversation", "title"]),
    preflight: (board, { conversation: conversation2 }) => holds(board, conversation2),
    run: (_board, { conversation: conversation2, title: title2 }) => ({
      patches: [{ op: "replace", path: at("conversations", conversation2, "title"), value: title2 }]
    })
  }),
  command({
    id: "remove_conversation",
    label: "Remove conversation",
    description: "Removes a conversation with its messages.",
    args: object({ conversation }, ["conversation"]),
    preflight: (board, { conversation: conversation2 }) => holds(board, conversation2),
    run: (_board, { conversation: conversation2 }) => ({ patches: [{ op: "remove", path: at("conversations", conversation2) }] })
  }),
  command({
    id: "add_message",
    label: "Add message",
    description: "Adds a finished message at the end of a conversation, and sets the conversation's `updated` to the message's `created`. Where `keep` is given, it then drops the conversation's oldest exchanges until `keep` messages or fewer are left, counting no note of what others changed in the board. An exchange starts at a message that the user sent, or at a summary, and the last exchange is never dropped, however many messages it holds. It fails its preflight for a message whose id a message of the conversation has.",
    args: object(
      {
        conversation,
        message,
        keep: keep("How many messages the conversation keeps, every one where this is left out.")
      },
      ["conversation", "message"]
    ),
    preflight: (board, { conversation: conversation2, message: message2 }) => {
      const held = findConversation(board, conversation2);
      return held !== void 0 && !holdsMessage(held, message2.id);
    },
    run: (board, { conversation: conversation2, message: message2, keep: keep2 }) => {
      const messages = [...findConversation(board, conversation2)?.messages ?? [], message2];
      return {
        patches: [
          { op: "add", path: at("conversations", conversation2, "messages", "-"), value: message2 },
          ...drops(conversation2, keep2 === void 0 ? 0 : messagesToDrop(messages, keep2)),
          { op: "replace", path: at("conversations", conversation2, "updated"), value: message2.created }
        ]
      };
    }
  }),
  command({
    id: "trim_conversations",
    label: "Trim conversations",
    description: "Drops the oldest exchanges of every conversation until `keep` messages or fewer are left of each, as add_message drops them.",
    args: object({ keep: keep("How many messages each conversation keeps.") }, ["keep"]),
    preflight: (board) => assistantState(board) !== void 0,
    run: (board, { keep: keep2 }) => ({
      patches: Object.entries(assistantState(board)?.conversations ?? {}).flatMap(
        ([id, conversation2]) => drops(id, messagesToDrop(conversation2.messages, keep2))
      )
    })
  }),
  command({
    id: "compact_conversation",
    label: "Compact conversation",
    description: "Puts a summary in place of the messages of a conversation before `from`, the first message that it keeps. It fails its preflight where the conversation no longer holds `from`.",
    args: object(
      {
        conversation,
        summary,
        from: { type: "string", description: "The id of the first message that the conversation keeps after the summary." }
      },
      ["conversation", "summary", "from"]
    ),
    preflight: (board, { conversation: conversation2, summary: summary2, from }) => {
      const held = findConversation(board, conversation2);
      return held !== void 0 && canCompact(held.messages, summary2, from);
    },
    run: (board, { conversation: conversation2, summary: summary2, from }) => {
      const index = (findConversation(board, conversation2)?.messages ?? []).findIndex((message2) => message2.id === from);
      return {
        patches: [
          ...drops(conversation2, Math.max(index, 0)),
          { op: "add", path: at("conversations", conversation2, "messages", "0"), value: summary2 }
        ]
      };
    }
  }),
  command({
    id: "add_usage",
    label: "Add usage",
    description: "Adds a call's input and output tokens to a conversation's count, and keeps `total`, every token of the call, its cached input included, as the conversation's `last`. A call that leaves `total` out, as one that titles the conversation, leaves `last` as it was.",
    args: object(
      {
        conversation,
        input: tokens2("The input tokens of the call."),
        output: tokens2("The output tokens of the call."),
        total: tokens2("Every token of the call, its cached input included, which the conversation keeps as its `last`, as it was where this is left out.")
      },
      ["conversation", "input", "output"]
    ),
    preflight: (board, { conversation: conversation2 }) => holds(board, conversation2),
    run: (board, { conversation: conversation2, input, output, total }) => {
      const usage = findConversation(board, conversation2)?.usage ?? { input: 0, output: 0, last: 0 };
      return {
        patches: [{ op: "replace", path: at("conversations", conversation2, "usage"), value: addedUsage(usage, input, output, total) }]
      };
    }
  }),
  command({
    id: "set_model",
    label: "Set model",
    description: "Sets a conversation's pick of the model, or removes it with null, after which the conversation talks to the default.",
    args: object({ conversation, model }, ["conversation", "model"]),
    preflight: (board, { conversation: conversation2 }) => holds(board, conversation2),
    run: (_board, { conversation: conversation2, model: model2 }) => ({
      patches: [{ op: "replace", path: at("conversations", conversation2, "model"), value: model2 }]
    })
  }),
  command({
    id: "set_thinking_level",
    label: "Set thinking level",
    description: "Sets a conversation's pick of the thinking level, or removes it with null, after which the conversation's calls reason at the level that the deployment's model settings give the model, or else at the assistant's default.",
    args: object({ conversation, thinking_level: thinkingLevel }, ["conversation", "thinking_level"]),
    preflight: (board, { conversation: conversation2 }) => holds(board, conversation2),
    run: (board, { conversation: conversation2, thinking_level: level2 }) => {
      const path = at("conversations", conversation2, "thinking_level");
      if (level2 !== null) return { patches: [{ op: "add", path, value: level2 }] };
      return { patches: findConversation(board, conversation2)?.thinking_level === void 0 ? [] : [{ op: "remove", path }] };
    }
  })
];

// srcts/tools/cut.ts
function cutText(text3, max, hint) {
  const chars = Array.from(text3);
  if (chars.length <= max) return text3;
  const marker = (lost) => `
... [+${String(lost)} chars truncated${hint === void 0 ? "" : ` -- ${hint}`}]`;
  const keep2 = Math.max(0, max - Array.from(marker(chars.length)).length);
  return chars.slice(0, keep2).join("") + marker(chars.length - keep2);
}
function leaveOutLong(value, max, hint) {
  if (typeof value === "string") {
    return Array.from(JSON.stringify(value)).length > max ? `[${String(Array.from(value).length)} chars omitted -- ${hint}]` : value;
  }
  if (Array.isArray(value)) return value.map((item) => leaveOutLong(item, max, hint));
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, leaveOutLong(item, max, hint)]));
  }
  return value;
}
function bounded(value, max) {
  let budget = max;
  const spend = (text3) => {
    const kept = cutText(text3, Math.max(0, budget));
    budget -= Array.from(kept).length;
    return kept;
  };
  const walk = (item) => {
    if (typeof item === "string") return spend(item);
    if (Array.isArray(item)) return item.map(walk);
    if (item !== null && typeof item === "object") {
      return Object.fromEntries(Object.entries(item).map(([key, inner]) => [key, walk(inner)]));
    }
    const text3 = JSON.stringify(item);
    if (text3.length <= budget) {
      budget -= text3.length;
      return item;
    }
    return spend(text3);
  };
  return walk(value);
}
function skillBlurb(name, description, max) {
  return cutText(description.replace(/\s+/g, " ").trim(), max, `call read_skill("${name}") for the rest`);
}

// srcts/tools/context.ts
function assistantCommandIds(core) {
  return new Set(assistantCommands.map((command2) => core.id(PACKAGE, command2.id)));
}
async function skillsNaming(context7, kind, id) {
  const [listed2, max] = await Promise.all([context7.skills.list(), readToolCap(context7.core, "assistant_skill_description_max_chars")]);
  return listed2.filter((skill) => skill.modelInvocable && skill[kind].includes(id)).map((skill) => ({ name: skill.name, description: skillBlurb(skill.name, skill.description, max) }));
}

// srcts/tools/edit.ts
import { context as context4 } from "@opentelemetry/api";

// srcts/tools/changes.ts
import { own as own4 } from "@blockr/core/util";
var OWN_STATE = at();
function hear(core) {
  const heard = [];
  const origin = assistantClassId(core);
  let last = core.store.board();
  const stop = core.store.subscribe((change, board) => {
    const before = last;
    last = board;
    if (!("delta" in change) || change.origin !== origin || ownStateOnly(change.delta)) return;
    heard.push({ delta: change.delta, before, after: board });
  });
  return { heard: () => heard, stop };
}
function changedBlocks(heard) {
  const changed = /* @__PURE__ */ new Set();
  const add = (id) => {
    if (id !== void 0) changed.add(id);
  };
  for (const { delta, before, after } of heard) {
    for (const id of Object.keys(delta.blocks?.add ?? {})) add(id);
    for (const [id, mod] of Object.entries(delta.blocks?.mod ?? {})) {
      if (mod.state !== void 0 || mod.unset !== void 0) add(id);
    }
    for (const link of Object.values(delta.links?.add ?? {})) add(link.to);
    for (const id of delta.links?.rm ?? []) add(own4(before.links, id)?.to);
    for (const id of Object.keys(delta.links?.mod ?? {})) {
      add(own4(before.links, id)?.to);
      add(own4(after.links, id)?.to);
    }
  }
  return [...changed];
}
function addedAndRemoved(heard) {
  const first = heard[0];
  const last = heard.at(-1);
  if (first === void 0 || last === void 0) return { added: {}, removed: {} };
  return { added: missing(last.after, first.before), removed: missing(first.before, last.after) };
}
function missing(board, other) {
  const ids = {};
  for (const kind of ["blocks", "links", "stacks"]) {
    const lacking = Object.keys(board[kind]).filter((id) => !Object.hasOwn(other[kind], id));
    if (lacking.length > 0) ids[kind] = lacking;
  }
  return ids;
}
function ownStateOnly(delta) {
  const patches = delta.patches ?? [];
  return holds2(delta).every((part) => part === "patches") && patches.length > 0 && patches.every(({ path }) => path === OWN_STATE || path.startsWith(`${OWN_STATE}/`));
}
function holds2(delta) {
  return Object.entries(delta).filter(([, part]) => holdsChange(part)).map(([key]) => key);
}
function holdsChange(part) {
  if (typeof part === "string") return true;
  if (Array.isArray(part)) return part.length > 0;
  if (part === null || typeof part !== "object") return false;
  return Object.values(part).some(
    (member) => Array.isArray(member) ? member.length > 0 : member !== null && typeof member === "object" && Object.keys(member).length > 0
  );
}

// srcts/tools/failures.ts
function failureText(error) {
  if (isSessionEnded(error)) {
    return "R's session ended before R answered, so the request was lost, and core does not send it to the new session. Call the tool again to send it there.";
  }
  if (isRequestError(error) && error.notReady.length > 0) return notReady(error.notReady);
  return failureMessage(error);
}
function notReady(blocks) {
  return [
    "The request did not go to R, since a block that it reads is not ready:",
    ...blocks.map(({ block, status }) => {
      const why = [status.reason, status.unsent, ...status.conditions.filter((c) => c.severity === "error").map((c) => c.message)];
      const said = why.filter((text3) => text3 !== null && text3 !== "");
      return `- Block "${block}" reads ${status.status}${said.length > 0 ? `: ${said.join(" ")}` : "."}`;
    })
  ].join("\n");
}
function noBlock(id) {
  return `The board holds no block "${id}". Call list_blocks for the blocks that it holds.`;
}
function noBlocks(ids) {
  if (ids.length === 1) return noBlock(ids[0] ?? "");
  return `The board holds no blocks ${ids.map((id) => `"${id}"`).join(", ")}. Call list_blocks for the blocks that it holds.`;
}
function noStack(id) {
  return `The board holds no stack "${id}". Call list_stacks for the stacks that it holds.`;
}
function noBlockType(id) {
  return `The app offers no block class "${idForModel(id)}". The Block types section lists those that it offers.`;
}
function noCommand(id) {
  return `The app registers no command "${idForModel(id)}" that you may run. The Commands section lists those that it registers.`;
}
function noPlugin(id) {
  return `The app runs no plugin "${idForModel(id)}" that you may read. Call list_plugins for those that it runs.`;
}
function noSkill(name) {
  return `No skill named "${name}" is available here. The Skills section of the system prompt lists the skills that name no class, and describe_block_type, describe_block and get_plugin_state list those that name one.`;
}

// srcts/tools/review.ts
import { context as context3 } from "@opentelemetry/api";
import { own as own5 } from "@blockr/core/util";

// srcts/tools/conditions.ts
async function toolRequest(core, name, args, opts = {}) {
  try {
    return await sendRequest(core, name, args, opts);
  } catch (error) {
    if (!isRequestError(error) || !error.conditions.some(isWarningOrMessage)) throw error;
    throw new Error(await withConditions(core, failureMessage(error), error.conditions), { cause: error });
  }
}
async function withConditions(core, text3, conditions) {
  const lines = conditions.filter(isWarningOrMessage).map(({ severity, message: message2 }) => `${severity === "warning" ? "Warning" : "Message"}: ${message2}`);
  if (lines.length === 0) return text3;
  const listed2 = cutText(lines.join("\n"), await readToolCap(core, "assistant_eval_max_chars"));
  return text3 === "" ? listed2 : `${text3}

${listed2}`;
}
function isWarningOrMessage(condition) {
  return condition.severity !== "error";
}

// srcts/tools/statuses.ts
var NOTES = {
  unevaluated: "The block has not been evaluated yet, so it holds no result, conditions or summary. Core evaluates only what something needs, such as the blocks on screen. The tools get_block_result and inspect_results have the blocks that they read evaluated first.",
  stale: "Something that the block depends on has changed after its last evaluation, so its result, conditions and summary are out of date. Core evaluates only what something needs, such as the blocks on screen. The tools get_block_result and inspect_results have the blocks that they read evaluated first."
};
function statusNote(status) {
  return status === void 0 ? void 0 : NOTES[status.status];
}
function conditionList(conditions) {
  return conditions.map(({ severity, phase, message: message2 }) => ({ severity, ...phase === void 0 ? {} : { phase }, message: message2 }));
}
function conditionsBySeverity(conditions) {
  const grouped = {};
  for (const severity of ["error", "warning", "message"]) {
    const of = conditions.filter((condition) => condition.severity === severity);
    if (of.length > 0) grouped[severity] = of.map(({ phase, message: message2 }) => ({ ...phase === void 0 ? {} : { phase }, message: message2 }));
  }
  return grouped;
}

// srcts/tools/tool.ts
function tool(definition) {
  return {
    name: definition.name,
    description: definition.description,
    parameters: definition.parameters,
    executionMode: definition.executionMode ?? "parallel",
    async execute(args, signal) {
      try {
        const result = await definition.run(args, signal);
        return typeof result === "string" ? { text: result, isError: false, images: [] } : result;
      } catch (error) {
        if (signal.aborted) throw signal.reason;
        return { text: failureText(error), isError: true, images: [] };
      }
    }
  };
}
function json(value) {
  return JSON.stringify(value);
}

// srcts/tools/review.ts
var STATE_HINT = "call get_block_state for the full argument values";
var UNVERIFIED = "You changed this block and it produced no result to check, so what you built here is UNVERIFIED. Do not report it as done: say what is unverified, or get the block into a state where it evaluates.";
var REMOVED = "The block left the board while the tool waited for its review.";
async function reviewCaps(core) {
  const [blocks, value, state] = await Promise.all([
    readToolCap(core, "assistant_review_max_blocks"),
    readToolCap(core, "assistant_state_value_max_chars"),
    readToolCap(core, "assistant_summary_max_chars")
  ]);
  return { blocks, value, state };
}
function conditionsNow(core) {
  return new Map(
    Object.keys(core.store.board().blocks).map((id) => [id, new Set((core.scheduler.status(id)?.conditions ?? []).map(conditionKey))])
  );
}
function stepResult(heard, head) {
  return withChanges(head, addedAndRemoved(heard));
}
function withChanges(head, { added, removed }) {
  return {
    ...head,
    ...Object.keys(added).length === 0 ? {} : { added },
    ...Object.keys(removed).length === 0 ? {} : { removed }
  };
}
async function reviewed(core, step, signals, active) {
  const changes = addedAndRemoved(step.heard);
  const result = withChanges(step.head, changes);
  const notes = [...step.notes ?? []];
  const done = () => notes.length === 0 ? result : { ...result, notes };
  const groups = reviewGroups(core.store.board(), changedBlocks(step.heard));
  const all = [...groups.changed, ...groups.feeding, ...groups.downstream];
  if (all.length === 0) return done();
  const picked2 = all.slice(0, step.caps.blocks);
  const described = await describeResults(core, all, picked2, signals, active, step.what);
  if (described.closed) {
    notes.push(closed(step.what));
    return done();
  }
  if (described.note !== void 0) notes.push(described.note);
  const raised = await withConditions(core, "", described.notifications);
  if (raised !== "") notes.push(`R raised these as it described the results:
${raised}`);
  const changed = new Set(groups.changed);
  const fresh = new Set(changes.added.blocks ?? []);
  result.blocks = Object.fromEntries(
    picked2.map((id) => [
      id,
      blockEntry(core, id, {
        before: step.before,
        text: own5(described.texts, id),
        summary: described.summaries,
        added: fresh.has(id),
        changed: changed.has(id),
        caps: step.caps
      })
    ])
  );
  if (picked2.length < all.length) {
    notes.push(
      `The review shows ${String(picked2.length)} of the ${String(all.length)} blocks that ${step.what} changed, that feed them or that are downstream of them. Call get_block_result or inspect_results for the rest.`
    );
  }
  return done();
}
function reviewGroups(board, changed) {
  const order = Object.keys(board.blocks);
  const links = Object.values(board.links);
  const changing = new Set(changed.filter((id) => Object.hasOwn(board.blocks, id)));
  const feeding = new Set(links.filter(({ from, to }) => changing.has(to) && !changing.has(from)).map(({ from }) => from));
  const downstream = /* @__PURE__ */ new Set();
  const queue = [...changing];
  for (let id = queue.pop(); id !== void 0; id = queue.pop()) {
    for (const { from, to } of links) {
      if (from !== id || changing.has(to) || downstream.has(to)) continue;
      downstream.add(to);
      queue.push(to);
    }
  }
  const inOrder = (ids, except = /* @__PURE__ */ new Set()) => order.filter((id) => ids.has(id) && !except.has(id));
  return { changed: inOrder(changing), feeding: inOrder(feeding), downstream: inOrder(downstream, feeding) };
}
async function describeResults(core, all, picked2, signals, active, what) {
  for (let attempt = 1; ; attempt++) {
    let statuses;
    try {
      statuses = await core.scheduler.evaluate(all, void 0, { signal: signals.turn });
    } catch (error) {
      return halted(core, error, signals, all, { what, waited: "the evaluation of the blocks" });
    }
    const ready = picked2.filter((id) => own5(statuses, id)?.status === "ready");
    try {
      return { ...await requested(core, ready, signals.turn, active), summaries: false };
    } catch (error) {
      if (isSessionEnded(error) && attempt === 1) continue;
      return halted(core, error, signals, all, { what, waited: "the request that has R describe the results" });
    }
  }
}
function halted(core, error, signals, all, { what, waited }) {
  if (signals.board.aborted) return { texts: {}, notifications: [], summaries: false, closed: true };
  if (signals.turn.aborted) {
    return {
      texts: {},
      notifications: [],
      summaries: true,
      note: `The user stopped the turn while the tool waited for its review, after ${what} applied. So the review gives each block's status as it was then, with no description of its result.`
    };
  }
  if (all.every((id) => core.scheduler.status(id) === void 0)) return { texts: {}, notifications: [], summaries: false };
  const why = isSessionEnded(error) ? "R's session ended twice before R answered." : failureMessage(error);
  return {
    texts: {},
    notifications: [],
    summaries: true,
    note: `The review could not finish ${waited}. ${/[.!?]$/.test(why) ? why : `${why}.`} So it gives each block's status as it is now, and the one-line summary of each ready block's result in place of a description. Call get_block_result for a block's result.`
  };
}
async function requested(core, reads, signal, active) {
  if (reads.length === 0) return { texts: {}, notifications: [] };
  try {
    return await sent(core, reads, signal, active);
  } catch (error) {
    if (signal.aborted || isSessionEnded(error)) throw error;
    const named2 = new Set(isRequestError(error) ? error.notReady.map(({ block }) => block) : []);
    const rest = reads.filter((id) => !named2.has(id) && core.scheduler.status(id) !== void 0);
    return rest.length === 0 ? { texts: {}, notifications: [] } : await sent(core, rest, signal, active);
  }
}
async function sent(core, reads, signal, active) {
  const { answer, notifications } = await context3.with(
    active,
    () => toolRequest(core, "describe_result", {}, { reads: [...reads], signal })
  );
  const described = answeredObject(answer, "describe_result");
  const texts = Object.fromEntries(
    reads.flatMap((id) => {
      const text3 = own5(described, id);
      return text3 === void 0 ? [] : [[id, answeredText(text3, "describe_result")]];
    })
  );
  return { texts, notifications };
}
function blockEntry(core, id, options) {
  const status = core.scheduler.status(id);
  const block = own5(core.store.board().blocks, id);
  if (status === void 0 || block === void 0) return { removed: REMOVED };
  const kind = status.status;
  const seen = options.before.get(id);
  const conditions = status.conditions.filter(
    (condition) => kind === "failed" && condition.severity === "error" || seen?.has(conditionKey(condition)) !== true
  );
  return {
    status: kind,
    ...(kind === "invalid" || kind === "waiting") && status.reason !== null ? { reason: status.reason } : {},
    ...status.unsent === null ? {} : { unsent: status.unsent },
    conditions: conditionList(conditions),
    ...options.text === void 0 ? {} : { result: options.text },
    ...options.text === void 0 && options.summary && kind === "ready" && status.summary !== null ? { summary: status.summary } : {},
    ...options.added ? { state: addedState(block.state, options.caps) } : {},
    ...options.changed && kind !== "ready" && kind !== "failed" ? { unverified: UNVERIFIED } : {}
  };
}
function addedState(state, caps) {
  const shown4 = leaveOutLong(state, caps.value, STATE_HINT);
  const text3 = json(shown4);
  return Array.from(text3).length > caps.state ? cutText(text3, caps.state, STATE_HINT) : shown4;
}
function conditionKey({ severity, phase, message: message2 }) {
  return JSON.stringify([severity, phase ?? null, message2]);
}
function closed(what) {
  return `Another board opened while the tool waited, so ${what} applied to a board that is no longer open.`;
}

// srcts/tools/edit.ts
var SET_PLUGIN_STATE = { package: "blockr.core", id: "set_plugin_state" };
var OWN_STATE2 = `Only the assistant's chat and loop change the assistant's conversations, so an edit sets no state of the plugin "${idForModel({ package: PACKAGE, id: CLASS })}".`;
var HINT = "Check that each block, link, stack and plugin that the args name is on the board, and each board option is defined, with list_blocks, list_links, list_stacks, list_plugins or list_board_options, and that a block that a new link goes to has a free data input, with describe_block.";
var LOCKED_HINT = `The board is locked, which may be why: on a locked board, ${idForModel(SET_PLUGIN_STATE)} fails its preflight, and a plugin's own commands fail theirs for what the plugin locks.`;
var STOPPED_PREPARING = "The user stopped the turn while a command of the list prepared. The commands applied all the same, but the tool reviewed nothing, so do not run them again.";
var NOTHING_TO_UNDO = "The assistant has no edit left to take back, so the tool changed nothing. Tell the user that there is nothing to undo.";
var UNDID_NOTHING = "The undo changed nothing, since what the edit changed is no longer on the board.";
var CHANGED_NOTHING = "The commands changed nothing on the board, so there is nothing to review. The board may hold what they set already.";
var EDIT_DESCRIPTION = "Change the board by running a list of commands, as one step: either every command applies, or none does. The Commands section lists the commands and their args. Each command is planned on the board that the commands before it leave, so one edit can add a block, link it and show it; make each edit one change that the user would undo as one. Where a command refuses, nothing applies, and the result says which command and why; change the args rather than sending the same list again. On a locked board, tell the user what the lock refuses. Once the commands apply, the tool evaluates what the edit touched and returns a review: each block's status, why it is `invalid`, `waiting` or `failed`, new conditions, a summary of its result, and the state of each block that it added. Where a block is `failed`, `invalid`, `waiting` or unverified, fix it with another edit before you report the change as done. `undo_step` says whether undo_edit can take the edit back.";
var UNDO_DESCRIPTION = "Take back the assistant's last edit that took an undo step, when the user asks for that. The undo is a new edit on the board as it is now, so it keeps what the user changed after the edit, but sets back what both the user and the edit changed to its value before the edit. The tool returns a review of what the undo changed, as edit does. The edit that it takes back may come from another of the assistant's conversations, so tell the user what the undo took back, as the review shows it, rather than taking for granted that it was your own last edit. Where the assistant has no edit left to take back, the tool changes nothing and says so. On a locked board, where the lock refuses the undo, tell the user what the lock refuses, rather than trying to take the edit back another way.";
function editTools(core, board) {
  const own17 = assistantCommandIds(core);
  const origin = assistantClassId(core);
  return [
    tool({
      name: "edit",
      description: EDIT_DESCRIPTION,
      parameters: object(
        {
          commands: {
            type: "array",
            minItems: 1,
            items: object(
              {
                command: idSchema("The command's id, as the Commands section gives it."),
                args: {
                  type: "object",
                  description: "The command's args, which the JSON Schema that describe_command gives types. Leave it out for a command that takes none."
                }
              },
              ["command"]
            ),
            description: "The commands to run, in order, as one step."
          }
        },
        ["commands"]
      ),
      executionMode: "sequential",
      run: async ({ commands }, signal) => {
        const active = context4.active();
        const caps = await reviewCaps(core);
        const refused2 = refusedAhead(core, commands, own17);
        if (refused2 !== void 0) return refused2;
        signal.throwIfAborted();
        const before = conditionsNow(core);
        const hearing = hear(core);
        let refusal;
        let undoStep = false;
        try {
          undoStep = await context4.with(
            active,
            () => core.commands.run(
              commands.map(({ command: command2, args }) => {
                const id = core.id(command2.package, command2.id);
                return args === void 0 ? { id } : { id, args };
              }),
              origin,
              { notifier: dropNotifications }
            )
          );
        } catch (error) {
          refusal = { error };
        } finally {
          hearing.stop();
        }
        if (refusal !== void 0) return refusedList(core, commands, refusal.error, signal.aborted);
        const heard = hearing.heard();
        const head = { applied: true, undo_step: undoStep };
        const notes = heard.length === 0 ? [CHANGED_NOTHING] : [];
        if (signal.aborted) return json({ ...stepResult(heard, head), notes: [STOPPED_PREPARING, ...notes] });
        return json(await reviewed(core, { heard, before, head, what: "the commands", notes, caps }, { turn: signal, board }, active));
      }
    }),
    tool({
      name: "undo_edit",
      description: UNDO_DESCRIPTION,
      parameters: object({}, []),
      executionMode: "sequential",
      run: async (_args, signal) => {
        const active = context4.active();
        const caps = await reviewCaps(core);
        signal.throwIfAborted();
        if (!core.store.canUndo(origin)) return json({ applied: false, notes: [NOTHING_TO_UNDO] });
        const before = conditionsNow(core);
        const hearing = hear(core);
        try {
          context4.with(active, () => {
            core.store.undo(origin, { notifier: dropNotifications });
          });
        } catch (error) {
          return refusedResult({ applied: false, failures: failuresOf(error) });
        } finally {
          hearing.stop();
        }
        const heard = hearing.heard();
        const notes = heard.length === 0 ? [UNDID_NOTHING] : [];
        return json(await reviewed(core, { heard, before, head: { applied: true }, what: "the undo", notes, caps }, { turn: signal, board }, active));
      }
    })
  ];
}
function refusedAhead(core, commands, own17) {
  const registered = core.commands.registered();
  const setPluginState = core.id(SET_PLUGIN_STATE.package, SET_PLUGIN_STATE.id);
  for (const [index, { command: command2, args }] of commands.entries()) {
    const id = idOf(core, command2);
    const failure = id === setPluginState && namesAssistant(args?.plugin) ? OWN_STATE2 : id === void 0 || own17.has(id) || !registered.has(id) ? noCommand(command2) : void 0;
    if (failure !== void 0) return refusedResult({ applied: false, index, command: command2, failures: [failure] });
  }
  return void 0;
}
function namesAssistant(plugin) {
  if (typeof plugin !== "object" || plugin === null || Array.isArray(plugin)) return false;
  const { package: pkg, id } = plugin;
  return pkg === PACKAGE && id === CLASS;
}
function refusedList(core, commands, error, stopped) {
  const notes = stopped ? { notes: ["The user stopped the turn while the commands ran."] } : {};
  if (!isCommandError(error) || error.index === void 0) {
    return refusedResult({ applied: false, failures: failuresOf(error), ...notes });
  }
  const hint = error.by === "preflight" ? { hint: core.lock.board ? `${HINT} ${LOCKED_HINT}` : HINT } : {};
  return refusedResult({
    applied: false,
    index: error.index,
    command: commands[error.index]?.command ?? null,
    failures: [...error.failures],
    ...hint,
    ...notes
  });
}
function refusedResult(value) {
  return { text: json(value), isError: true, images: [] };
}
function failuresOf(error) {
  if (error instanceof Error && (error.name === "CommandError" || error.name === "StoreError")) {
    const { failures } = error;
    if (Array.isArray(failures) && failures.every((failure) => typeof failure === "string")) return [...failures];
  }
  return [failureMessage(error)];
}
function dropNotifications() {
}
function isCommandError(error) {
  return error instanceof Error && error.name === "CommandError" && Array.isArray(error.failures);
}

// srcts/tools/board.ts
import { own as own6 } from "@blockr/core/util";
function boardTools({ core }) {
  return [
    tool({
      name: "list_links",
      description: "List every link between blocks, each with its id, the block that it comes from, the block that it goes to, and the data input of that block that it feeds.",
      parameters: object({}, []),
      run: () => Promise.resolve(json(Object.entries(core.store.board().links).map(([id, { from, to, input }]) => ({ id, from, to, input }))))
    }),
    tool({
      name: "list_stacks",
      description: "List every stack on the board, each with its id, its name and the ids of its blocks. Call describe_stack for one stack's color and its blocks with their names and statuses.",
      parameters: object({}, []),
      run: () => Promise.resolve(
        json(Object.entries(core.store.board().stacks).map(([id, { name, blocks }]) => ({ id, name, blocks: [...blocks] })))
      )
    }),
    tool({
      name: "describe_stack",
      description: "Describe one stack on the board: its name, its color, and its blocks, each with its id, its name and its status.",
      parameters: object({ id: { type: "string", description: "The stack's id, as list_stacks gives it." } }, ["id"]),
      run: async ({ id }) => {
        if (own6(core.store.board().stacks, id) === void 0) throw new Error(noStack(id));
        const max = await readToolCap(core, "assistant_summary_max_chars");
        const board = core.store.board();
        const stack = own6(board.stacks, id);
        if (stack === void 0) throw new Error(noStack(id));
        const described = {
          id,
          name: stack.name,
          color: stack.color,
          blocks: stack.blocks.map((block) => ({
            id: block,
            name: own6(board.blocks, block)?.name ?? null,
            status: core.scheduler.status(block)?.status ?? null
          }))
        };
        return cutText(json(described), max, "call list_stacks for every block of the stack");
      }
    })
  ];
}

// srcts/tools/block-types.ts
function blockTypeTools(context7) {
  const { core } = context7;
  return [
    tool({
      name: "describe_block_type",
      description: "Describe one block class in full: its name, its category, its description and guidance, its data inputs, the JSON Schema that a block's state has to fit and the skills that name the class. The schema gives the type and the description of each argument of a block's state. A skill named here is more specific than the guidance and wins where the two differ; load one with read_skill.",
      parameters: object({ id: idSchema("The registry id of the block class, as the Block types section gives it.", true) }, ["id"]),
      run: async ({ id: given2 }) => {
        const id = idOf(core, given2);
        if (id === void 0 || !core.blockRegistry().has(id)) throw new Error(noBlockType(given2));
        const skills = await skillsNaming(context7, "blocks", id);
        const entry = core.blockRegistry().get(id);
        if (entry === void 0) throw new Error(noBlockType(given2));
        const described = {
          id,
          name: entry.name,
          category: entry.category,
          description: entry.description,
          ...entry.guidance === void 0 ? {} : { guidance: entry.guidance },
          inputs: [...entry.inputs],
          schema: entry.schema,
          ...skills.length === 0 ? {} : { skills }
        };
        return json(described);
      }
    })
  ];
}

// srcts/tools/blocks.ts
import { own as own7 } from "@blockr/core/util";
var STATE_HINT2 = "call get_block_state for the full argument values";
var ID = { type: "string", description: "The block's id, as list_blocks gives it." };
function blockTools(context7) {
  const { core } = context7;
  const found = (id) => {
    const block = own7(core.store.board().blocks, id);
    if (block === void 0) throw new Error(noBlock(id));
    return block;
  };
  return [
    tool({
      name: "list_blocks",
      description: "List every block on the board, each with its id, its name, the registry id of its block class and its status. A `ready` block holds a current result. An `unevaluated` block has not been evaluated yet. A `stale` block holds a result that is out of date, since something that it depends on has changed after its last evaluation. Core evaluates only what something needs, such as the blocks on screen, so a block off screen may stay `unevaluated` or `stale`, which is no failure. The tools get_block_result and inspect_results have the blocks that they read evaluated first. A `waiting`, `invalid` or `failed` block could not produce a result, and describe_block says why.",
      parameters: object({}, []),
      run: () => {
        const { blocks } = core.store.board();
        return Promise.resolve(
          json(
            Object.entries(blocks).map(([id, block]) => ({
              id,
              name: block.name,
              registry_id: block.registry_id,
              status: core.scheduler.status(id)?.status ?? null
            }))
          )
        );
      }
    }),
    tool({
      name: "describe_block",
      description: "Describe one block on the board: its name, the registry id of its block class, its status, why it is `invalid` or `waiting` where it is, why its latest evaluation could not be sent to R where it could not, the one-line summary of its result, its conditions, the skills that name its class, its data inputs, the links into them, and its state. The state is a summary: a value too long to show is left out and marked, so read the block's state with get_block_state before you change a value that you have not seen whole. A skill named here is more specific than the class's guidance and wins where the two differ; load one with read_skill. The tool evaluates nothing. For a `stale` or `unevaluated` block, a note says what that means.",
      parameters: object({ id: ID }, ["id"]),
      run: async ({ id }) => {
        const [skills, valueMax, summaryMax] = await Promise.all([
          skillsNaming(context7, "blocks", found(id).registry_id),
          readToolCap(core, "assistant_state_value_max_chars"),
          readToolCap(core, "assistant_summary_max_chars")
        ]);
        const board = core.store.board();
        const block = found(id);
        const status = core.scheduler.status(id);
        const reason = status?.reason ?? null;
        const unsent = status?.unsent ?? null;
        const summary2 = status?.summary ?? null;
        const note2 = statusNote(status);
        const described = {
          id,
          name: block.name,
          registry_id: block.registry_id,
          status: status?.status ?? null,
          ...reason === null ? {} : { reason },
          ...unsent === null ? {} : { unsent },
          ...note2 === void 0 ? {} : { note: note2 },
          ...summary2 === null ? {} : { summary: summary2 },
          conditions: conditionList(status?.conditions ?? []),
          ...skills.length === 0 ? {} : { skills },
          inputs: [...core.blockRegistry().get(block.registry_id)?.inputs ?? []],
          links: Object.entries(board.links).filter(([, link]) => link.to === id).map(([link, { from, input }]) => ({ id: link, from, input })),
          state: leaveOutLong(block.state, valueMax, STATE_HINT2)
        };
        return cutText(json(described), summaryMax, STATE_HINT2);
      }
    }),
    tool({
      name: "get_block_state",
      description: "Give one block's state in full: the value of each of its arguments, as the board holds it, where describe_block shows a summary that leaves out long values. Read the state here before you change a value that you have not seen whole, since an edit sets each value that it changes as a whole. Configuration only: get_block_result and inspect_results read a block's result.",
      parameters: object({ id: ID }, ["id"]),
      run: async ({ id }) => {
        found(id);
        const max = await readToolCap(core, "assistant_state_max_chars");
        return json({ id, state: bounded(found(id).state, max) });
      }
    }),
    tool({
      name: "get_block_conditions",
      description: "Give the conditions of one block's latest evaluation, the errors, warnings and messages that it raised, by severity, each with the phase that raised it. A block that failed holds no result, so its error shows here, or else `unsent` says why its evaluation could not be sent to R. The tool evaluates nothing. An `unevaluated` block has raised nothing yet, and the conditions of a `stale` block come from an evaluation before its latest change, so for either an empty list means unknown rather than healthy.",
      parameters: object({ id: ID }, ["id"]),
      run: ({ id }) => {
        found(id);
        const status = core.scheduler.status(id);
        const unsent = status?.unsent ?? null;
        const note2 = statusNote(status);
        const given2 = {
          id,
          status: status?.status ?? null,
          ...unsent === null ? {} : { unsent },
          ...note2 === void 0 ? {} : { note: note2 },
          conditions: conditionsBySeverity(status?.conditions ?? [])
        };
        return Promise.resolve(json(given2));
      }
    })
  ];
}

// srcts/tools/commands.ts
function commandTools({ core }) {
  const own17 = assistantCommandIds(core);
  return [
    tool({
      name: "describe_command",
      description: "Describe one command in full: its label, its description, the JSON Schema of its args, with a description of each arg, and `undo`, which is false where the command takes no undo step.",
      parameters: object({ id: idSchema("The command's id, as the Commands section gives it.") }, ["id"]),
      run: ({ id: given2 }) => {
        const id = idOf(core, given2);
        const command2 = id === void 0 || own17.has(id) ? void 0 : core.commands.registered().get(id);
        if (id === void 0 || command2 === void 0) throw new Error(noCommand(given2));
        return Promise.resolve(
          json({
            id,
            label: command2.label,
            ...command2.description === void 0 ? {} : { description: command2.description },
            args: command2.args ?? null,
            undo: command2.undo !== false
          })
        );
      }
    })
  ];
}

// srcts/tools/options.ts
function optionTools({ core }) {
  return [
    tool({
      name: "list_board_options",
      description: "List every board option that the app's packages define, such as the rows that a table shows, each with its id, its label, its category and the JSON Schema of its value, and the value that the board holds, where it holds one. The board holds the value of each board option that something on the page uses, its default where nobody set one. The command blockr.core::set_option takes the id that this tool gives, and sets any board option, on a locked board too.",
      parameters: object({}, []),
      run: () => Promise.resolve(
        json(
          [...core.options.registered().values()].map((option) => {
            const value = core.options.value(option.id);
            const listed2 = {
              id: option.id,
              label: option.label,
              category: option.category,
              schema: option.schema,
              ...value === void 0 ? {} : { value }
            };
            return listed2;
          })
        )
      )
    })
  ];
}

// srcts/tools/plugins.ts
import { own as own8 } from "@blockr/core/util";
function pluginTools(context7) {
  const { core } = context7;
  const assistant = assistantClassId(core);
  const named2 = (given2) => {
    const id = idOf(core, given2);
    const plugin = id === void 0 || id === assistant ? void 0 : core.plugins.appPlugins().get(id);
    if (id === void 0 || plugin === void 0) throw new Error(noPlugin(given2));
    return { id, name: plugin.name };
  };
  const schema = (id) => core.plugins.pluginClass(id).state?.schema ?? null;
  return [
    tool({
      name: "list_plugins",
      description: "List the app's plugins, which show or change the board as a whole, such as the dock, each with the id of its class, its name and the description of its state. Call get_plugin_state for one plugin's state.",
      parameters: object({}, []),
      run: async () => {
        const max = await readToolCap(core, "assistant_description_max_chars");
        return json(
          [...core.plugins.appPlugins()].filter(([id]) => id !== assistant).map(([id, { name }]) => {
            const described = core.plugins.pluginClass(id).state?.schema.description;
            return {
              id,
              name,
              ...typeof described === "string" ? { description: cutText(described, max, "call get_plugin_state for the full description") } : {}
            };
          })
        );
      }
    }),
    tool({
      name: "get_plugin_state",
      description: "Give one plugin's state, with the JSON Schema that describes it, whose descriptions say what each part means, and the skills that name the plugin's class. The plugin's own commands change its state, and so does blockr.core::set_plugin_state, by that schema. A skill named here says how to use the plugin; load one with read_skill.",
      parameters: object({ id: idSchema("The id of the plugin's class, as list_plugins gives it.") }, ["id"]),
      run: async ({ id: given2 }) => {
        const { id } = named2(given2);
        const [skills, max] = await Promise.all([skillsNaming(context7, "plugins", id), readToolCap(core, "assistant_state_max_chars")]);
        const { name } = named2(given2);
        const described = {
          id,
          name,
          state: bounded(own8(own8(core.store.board().plugins, id.package) ?? {}, id.id) ?? null, max),
          schema: schema(id),
          ...skills.length === 0 ? {} : { skills }
        };
        return json(described);
      }
    })
  ];
}

// srcts/tools/read-skill.ts
import { context as context5 } from "@opentelemetry/api";
function skillTools({ core, skills }) {
  return [
    tool({
      name: "read_skill",
      description: "Load a skill: guidance that this app's packages or its deployment wrote for one topic, kept out of the system prompt until you ask for it. The tool gives the skill's instructions as markdown; follow them for the task that they cover. Pass `file` to read a file that the skill bundles beside its instructions, which the instructions name where the skill has any. A skill is instruction text, not extra capability: it cannot widen what your tools do, and the system prompt wins where the two disagree.",
      parameters: object(
        {
          name: {
            type: "string",
            description: "The skill's name, as the Skills section of the system prompt lists it, or as describe_block_type, describe_block or get_plugin_state give it."
          },
          file: {
            type: "string",
            description: "Optional: a file that the skill bundles, by its path in the skill's directory, to read in place of its instructions."
          }
        },
        ["name"]
      ),
      run: async ({ name, file }, signal) => {
        const active = context5.active();
        const skill = (await skills.list()).find((listed2) => listed2.name === name);
        if (skill?.modelInvocable !== true) throw new Error(noSkill(name));
        const given2 = { name, packages: appPackages(core), ...file === void 0 ? {} : { path: file } };
        const { answer, notifications } = await context5.with(active, () => toolRequest(core, "read_skill", given2, { signal }));
        return withConditions(core, answeredText(answer, "read_skill"), notifications);
      }
    })
  ];
}

// srcts/tools/results.ts
import { context as context6 } from "@opentelemetry/api";
import { own as own9 } from "@blockr/core/util";
var LOCKED = "The board is locked, so the assistant runs no R code of its own.";
function resultTools({ core }) {
  return [
    tool({
      name: "get_block_result",
      description: "Give what blockr writes about one block's result for you, such as a data frame's columns and rows, or a short description of another kind of result. Core evaluates the block first, wherever it is. Where the block or one upstream of it fails, the tool gives its status and why. Use inspect_results for what this does not give.",
      parameters: object({ id: { type: "string", description: "The block's id, as list_blocks gives it." } }, ["id"]),
      run: async ({ id }, signal) => {
        if (own9(core.store.board().blocks, id) === void 0) throw new Error(noBlock(id));
        const active = context6.active();
        const max = await readToolCap(core, "assistant_result_max_chars");
        const { answer, notifications } = await context6.with(
          active,
          () => toolRequest(core, "describe_result", { max_chars: max }, { reads: [id], signal })
        );
        const described = answeredObject(answer, "describe_result");
        return withConditions(core, answeredText(own9(described, id) ?? null, "describe_result"), notifications);
      }
    }),
    tool({
      name: "inspect_results",
      description: "Evaluate R code on the results of the blocks that you name in `blocks`, each bound by its block id, so that `utils::head(data)` reads the result of the block `data`. Core evaluates those blocks first. The tool gives what the code prints, and the value of the last expression where it is visible, as R's console prints it, so an assignment or an `invisible()` result prints nothing. The output is cut at a budget of characters, so print only what you need. A data frame prints every row and column, so check its size and columns with `dim()` and `names()` first, then print the rows and columns that you need. A tibble prints only its first rows, rounds numbers and may shorten text, so read exact values from a column itself, as `x$col`. Only base R is attached, so call each function of another package with its namespace, as `graphics::hist()`, `stats::median()` or `ggplot2::ggplot()`. The code runs with a graphics device open, and up to four of the plots that it draws come back as images beside the text. The result of a block that draws a plot, a `captured_plot` or a ggplot, draws again when it is printed, so the code `chart` draws the result of the block `chart`. Use this for what no other tool gives, such as unique values, group counts, filters and joins across blocks, and what you need to see drawn. It changes nothing on the board. On a locked board it runs no code, so tell the user that the lock refuses your R code, rather than running the code another way.",
      parameters: object(
        {
          code: {
            type: "string",
            description: "The R code to evaluate. It may hold several expressions, and the value of the last is printed where it is visible."
          },
          blocks: {
            type: "array",
            items: { type: "string" },
            description: "The ids of the blocks whose results the code reads, each bound by its id. Give an empty array for code that reads none."
          },
          width: {
            type: "integer",
            description: "The width in pixels of the device that the code draws on, which sizes plots and leaves printed text alone. Optional: 768 by default, within 200 to 2000, unless the deployment sets others. Raise it for a dense plot that you need to read values off, and lower it where the shape is all you need."
          },
          height: {
            type: "integer",
            description: "The height in pixels of the device that the code draws on, which sizes plots and leaves printed text alone. Optional: 768 by default, within 200 to 2000, unless the deployment sets others."
          }
        },
        ["code", "blocks"]
      ),
      run: async ({ code, blocks, width: width2, height }, signal) => {
        if (core.lock.board) throw new Error(LOCKED);
        const board = core.store.board();
        const absent = blocks.filter((block) => own9(board.blocks, block) === void 0);
        if (absent.length > 0) throw new Error(noBlocks(absent));
        const given2 = { code, ...width2 === void 0 ? {} : { width: width2 }, ...height === void 0 ? {} : { height } };
        const { answer, notifications } = await toolRequest(core, "inspect_results", given2, { reads: [...blocks], signal });
        const inspection = answeredObject(answer, "inspect_results");
        return {
          text: await withConditions(core, answeredText(inspection.output ?? null, "inspect_results"), notifications),
          isError: false,
          images: answeredTexts(inspection.plots, "inspect_results").map((data) => ({ data, mimeType: "image/png" }))
        };
      }
    })
  ];
}

// srcts/tools/view.ts
import { errorMessage as errorMessage8, isObject as isObject6, own as own10 } from "@blockr/core/util";
var MODULE = "assistant";
var SIZE = { width: 800, height: 500, min: 240, max: 1600 };
function viewTools({ core }) {
  return [
    tool({
      name: "view_block",
      description: "See one block's output as the user's browser draws it: a picture of a chart with its title, subtitle, legend and caption, or of another output whose package draws pictures. Core evaluates the block first, wherever it is, and the tool draws the output off screen at the size that you give, so the block need not be on screen. Use it to check how a chart that you set up or changed looks: whether the title and caption say the right thing, the axes and labels read, colours and legend make sense, and nothing is cut or empty. Where the block's package draws no pictures, the tool says so, and get_block_result and inspect_results remain.",
      parameters: object(
        {
          id: { type: "string", description: "The block's id, as list_blocks gives it." },
          width: {
            type: "integer",
            description: `The width in pixels of the box that the output is drawn in. Optional: ${SIZE.width} by default, within ${SIZE.min} to ${SIZE.max}.`
          },
          height: {
            type: "integer",
            description: `The height in pixels of the box that the output is drawn in. Optional: ${SIZE.height} by default, within ${SIZE.min} to ${SIZE.max}.`
          }
        },
        ["id"]
      ),
      run: async ({ id, width: width2, height }, signal) => {
        const block = own10(core.store.board().blocks, id);
        if (block === void 0) throw new Error(noBlock(id));
        const captures = await capturesFor(core, id);
        if (captures.length === 0) {
          throw new Error(
            `No package of block "${id}" draws pictures of its output for the assistant. Use get_block_result or inspect_results to read the result instead.`
          );
        }
        const statuses = await core.scheduler.evaluate([id], void 0, { signal });
        const status = own10(statuses, id)?.status;
        if (status !== void 0 && status !== "ready") {
          throw new Error(`Block "${id}" is ${status}, so it has no output to draw. Call describe_block for why.`);
        }
        const w = clamp(width2 ?? SIZE.width);
        const h = clamp(height ?? SIZE.height);
        const host = document.createElement("div");
        host.style.cssText = `position:fixed;left:-${w + 1e4}px;top:0;width:${w}px;height:${h}px;overflow:hidden;pointer-events:none;`;
        host.setAttribute("aria-hidden", "true");
        document.body.appendChild(host);
        const unmount = core.mountOutput(host, id);
        try {
          const failures = [];
          for (const { id: module, capture } of captures) {
            let picture;
            try {
              picture = asPicture(await capture(host, { block: id, signal }));
            } catch (error) {
              if (signal.aborted) throw signal.reason;
              failures.push(`${module.package}: ${errorMessage8(error)}`);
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
              images: [{ data, mimeType: "image/png" }]
            };
          }
          throw new Error(
            failures.length > 0 ? `The picture of block "${id}" failed: ${failures.join("; ")}` : `The output of block "${id}" is of a kind that no package draws pictures of. Use get_block_result or inspect_results to read it instead.`
          );
        } finally {
          unmount();
          host.remove();
        }
      }
    })
  ];
}
var MAX_SIDE = 2e3;
async function fitPicture(data) {
  const image2 = new Image();
  image2.src = `data:image/png;base64,${data}`;
  await image2.decode();
  const { naturalWidth: width2, naturalHeight: height } = image2;
  const scale = Math.min(1, MAX_SIDE / Math.max(width2, height));
  if (scale === 1) return { data, width: width2, height, scaled: false };
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width2 * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context7 = canvas.getContext("2d");
  if (context7 === null) throw new Error(`The picture is ${String(width2)} by ${String(height)} pixels, too large to send, and the browser could not scale it down.`);
  context7.drawImage(image2, 0, 0, canvas.width, canvas.height);
  return { data: canvas.toDataURL("image/png").replace(/^data:image\/png;base64,/, ""), width: canvas.width, height: canvas.height, scaled: true };
}
function clamp(n) {
  return Math.min(SIZE.max, Math.max(SIZE.min, Math.round(n)));
}
function asPicture(value) {
  if (value === null || value === void 0) return null;
  if (isObject6(value) && typeof value.text === "string" && value.png === void 0) return { text: value.text };
  if (!isObject6(value) || typeof value.png !== "string" || value.png === "") {
    throw new Error("capture() resolved with something other than { png, width, height }, { text } or null.");
  }
  return {
    png: value.png,
    ...typeof value.width === "number" ? { width: value.width } : {},
    ...typeof value.height === "number" ? { height: value.height } : {}
  };
}
async function capturesFor(core, id) {
  const block = own10(core.store.board().blocks, id);
  if (block === void 0) return [];
  const entry = core.blockRegistry().get(block.registry_id);
  const packages = [block.registry_id.package, ...(entry?.renderers ?? []).map((renderer) => renderer.package)].filter(
    (pkg, index, all) => typeof pkg === "string" && all.indexOf(pkg) === index
  );
  const found = await Promise.all(
    packages.map(async (pkg) => {
      const module = core.id(pkg, MODULE);
      try {
        const exports = await core.module(module);
        const given2 = isObject6(exports) ? exports.default : void 0;
        const capture = isObject6(given2) ? given2.capture : void 0;
        return typeof capture === "function" ? { id: module, capture: capture.bind(given2) } : void 0;
      } catch {
        return void 0;
      }
    })
  );
  return found.filter((x) => x !== void 0);
}

// srcts/tools/read-tools.ts
function readTools(core, skills) {
  const context7 = { core, skills };
  return [
    ...blockTools(context7),
    ...boardTools(context7),
    ...blockTypeTools(context7),
    ...commandTools(context7),
    ...pluginTools(context7),
    ...optionTools(context7),
    ...resultTools(context7),
    ...viewTools(context7),
    ...skillTools(context7)
  ];
}

// srcts/notes/preamble.md
var preamble_default = "This message comes from the app, not from the user.\nIt says what others changed in the board's blocks, links and stacks since your previous call, and who changed them: the user, the assistant in another conversation, or a plugin.\nThe app's message after the conversation's last message shows the board as it is now.\n";

// srcts/notes/notes.ts
var USER = "the user";
var ANOTHER_CONVERSATION = "the assistant in another conversation";
var HINT2 = "the Board section shows the board as it is now";
var KINDS = ["blocks", "links", "stacks"];
function createNotes(core, signal, options) {
  const followed = /* @__PURE__ */ new Map();
  const taken2 = /* @__PURE__ */ new Map();
  let asUser = 0;
  const assistant = assistantClassId(core);
  function makerOf(origin) {
    if (asUser > 0 || origin === "user") return { who: USER };
    if (origin === assistant) return { who: ANOTHER_CONVERSATION, conversation: options.running() };
    if (typeof origin === "string") return { who: `the plugin ${origin}` };
    return { who: `the plugin ${core.plugins.appPlugins().get(origin)?.name ?? idForModel(origin)}` };
  }
  const stop = core.store.subscribe((change, board) => {
    if (!("delta" in change)) {
      followed.clear();
      taken2.clear();
      return;
    }
    if (followed.size === 0) return;
    const touches = touchesOf(change.delta);
    if (touches.length === 0) return;
    const maker = makerOf(change.origin);
    for (const [conversation2, held] of followed) {
      for (const touch of touches) if (touch.kind === "blocks") held.blocks.add(touch.id);
      if (maker.conversation === conversation2) held.copy = folded(held.copy, touches, board);
      else record(held.touched, touches, maker.who);
    }
  });
  signal.addEventListener(
    "abort",
    () => {
      stop();
      followed.clear();
      taken2.clear();
    },
    { once: true }
  );
  return {
    async take(conversation2) {
      const max = await readToolCap(core, "assistant_board_section_max_chars");
      const board = core.store.board();
      const held = followed.get(conversation2);
      followed.set(conversation2, { copy: { blocks: board.blocks, links: board.links, stacks: board.stacks }, touched: untouched(), blocks: /* @__PURE__ */ new Set() });
      taken2.set(conversation2, held === void 0 ? [] : [...held.blocks]);
      if (held === void 0 || signal.aborted) return void 0;
      const lines = noteLines(held, board);
      if (lines.length === 0) return void 0;
      const text3 = [preamble_default.trim(), cutText(["## Changes", ...lines].join("\n"), max, HINT2)].join("\n\n");
      return { id: newId(), role: "user", parts: [{ type: "changes", text: text3 }], created: (/* @__PURE__ */ new Date()).toISOString() };
    },
    changed: (conversation2) => taken2.get(conversation2) ?? [],
    asUser(fn) {
      asUser += 1;
      try {
        return fn();
      } finally {
        asUser -= 1;
      }
    }
  };
}
function untouched() {
  return { blocks: /* @__PURE__ */ new Map(), links: /* @__PURE__ */ new Map(), stacks: /* @__PURE__ */ new Map() };
}
function touchesOf(delta) {
  const touches = [];
  const whole = (kind, ids) => {
    for (const id of ids) touches.push({ kind, id, whole: true, properties: [], args: [] });
  };
  const changed = (kind, id, properties, args = []) => {
    if (properties.length > 0 || args.length > 0) touches.push({ kind, id, whole: false, properties, args });
  };
  const { blocks, links, stacks } = delta;
  whole("blocks", blocks?.rm ?? []);
  whole("blocks", Object.keys(blocks?.add ?? {}));
  for (const [id, mod] of Object.entries(blocks?.mod ?? {})) {
    const properties = [...mod.name === void 0 ? [] : ["name"], ...mod.locked === void 0 ? [] : ["locked"]];
    changed("blocks", id, properties, [...Object.keys(mod.state ?? {}), ...mod.unset ?? []]);
  }
  whole("links", links?.rm ?? []);
  whole("links", Object.keys(links?.add ?? {}));
  for (const [id, mod] of Object.entries(links?.mod ?? {})) {
    changed("links", id, LINK.properties.map(({ key }) => key).filter((key) => mod[key] !== void 0));
  }
  whole("stacks", stacks?.rm ?? []);
  whole("stacks", Object.keys(stacks?.add ?? {}));
  for (const [id, mod] of Object.entries(stacks?.mod ?? {})) {
    changed("stacks", id, STACK.properties.map(({ key }) => key).filter((key) => mod[key] !== void 0));
  }
  return touches;
}
function record(touched, touches, who) {
  for (const touch of touches) {
    const held = touched[touch.kind].get(touch.id) ?? { whole: void 0, properties: /* @__PURE__ */ new Map(), args: /* @__PURE__ */ new Map(), last: who };
    if (touch.whole) held.whole = who;
    for (const property of touch.properties) held.properties.set(property, who);
    for (const arg of touch.args) held.args.set(arg, who);
    held.last = who;
    touched[touch.kind].set(touch.id, held);
  }
}
function folded(copy, touches, board) {
  let { blocks, links, stacks } = copy;
  for (const touch of touches) {
    switch (touch.kind) {
      case "blocks":
        blocks = foldedEntry(blocks, board.blocks, touch, (held, now) => foldedBlock(held, now, touch));
        break;
      case "links":
        links = foldedEntry(links, board.links, touch, (held, now) => ({ ...held, ...picked(LINK, now, touch) }));
        break;
      case "stacks":
        stacks = foldedEntry(stacks, board.stacks, touch, (held, now) => ({ ...held, ...picked(STACK, now, touch) }));
        break;
    }
  }
  return { blocks, links, stacks };
}
function foldedEntry(held, now, touch, fold) {
  const after = own11(now, touch.id);
  if (touch.whole) return after === void 0 ? without(held, touch.id) : { ...held, [touch.id]: after };
  const before = own11(held, touch.id);
  return before === void 0 || after === void 0 ? held : { ...held, [touch.id]: fold(before, after) };
}
function foldedBlock(held, now, touch) {
  const state = Object.fromEntries(Object.entries(held.state).filter(([arg]) => !touch.args.includes(arg)));
  for (const arg of touch.args) {
    const value = own11(now.state, arg);
    if (value !== void 0) state[arg] = value;
  }
  return {
    ...held,
    state,
    ...touch.properties.includes("name") ? { name: now.name } : {},
    ...touch.properties.includes("locked") ? { locked: now.locked } : {}
  };
}
function picked(shape, now, touch) {
  return Object.fromEntries(shape.properties.filter(({ key }) => touch.properties.includes(key)).map(({ key, read }) => [key, read(now)]));
}
var BLOCK = {
  label: "Block",
  properties: [
    { key: "registry_id", word: "class", read: (block) => block.registry_id },
    { key: "name", word: "name", read: (block) => block.name },
    { key: "locked", word: "lock", read: (block) => block.locked }
  ],
  args: (block) => block.state
};
var LINK = {
  label: "Link",
  properties: [
    { key: "from", word: "from", read: (link) => link.from },
    { key: "to", word: "to", read: (link) => link.to },
    { key: "input", word: "input", read: (link) => link.input }
  ],
  ends: (link) => [link.from, link.to]
};
var STACK = {
  label: "Stack",
  properties: [
    { key: "name", word: "name", read: (stack) => stack.name },
    { key: "blocks", word: "blocks", read: (stack) => stack.blocks },
    { key: "color", word: "color", read: (stack) => stack.color }
  ]
};
function noteLines(held, board) {
  const lines = [];
  const groups = /* @__PURE__ */ new Map();
  const keyOf2 = (label, action, who) => JSON.stringify([label, action, who]);
  for (const difference of KINDS.flatMap((kind) => differencesOf(kind, held, board))) {
    if (difference.action === "changed") {
      lines.push(difference.line);
      continue;
    }
    const { action, label, id, who, ends } = difference;
    const blocks = groups.get(keyOf2(BLOCK.label, action, who));
    if (blocks !== void 0 && ends.some((end2) => blocks.ids.includes(end2))) {
      blocks.links.push(id);
      continue;
    }
    const key = keyOf2(label, action, who);
    const group = groups.get(key);
    if (group !== void 0) {
      group.ids.push(id);
      continue;
    }
    const added = { action, label, who, ids: [id], links: [] };
    groups.set(key, added);
    lines.push(added);
  }
  return lines.map((line) => typeof line === "string" ? line : groupLine(line));
}
function groupLine({ action, label, who, ids, links }) {
  const one3 = ids.length === 1;
  const head = one3 ? label : `${label}s`;
  const tail = links.length === 0 ? "" : `, with ${one3 ? "its" : "their"} ${links.length === 1 ? "link" : "links"} ${listing2(links)}`;
  return `- ${head} ${listing2(ids)}${tail}: ${action} by ${who}.`;
}
function differencesOf(kind, held, board) {
  switch (kind) {
    case "blocks":
      return differences(BLOCK, held.touched.blocks, held.copy.blocks, board.blocks);
    case "links":
      return differences(LINK, held.touched.links, held.copy.links, board.links);
    case "stacks":
      return differences(STACK, held.touched.stacks, held.copy.stacks, board.stacks);
  }
}
function differences(shape, touched, copy, now) {
  return [...touched].flatMap(([id, held]) => {
    const difference = differenceOf(shape, id, held, own11(copy, id), own11(now, id));
    return difference === void 0 ? [] : [difference];
  });
}
function differenceOf(shape, id, touched, before, after) {
  if (before === void 0 || after === void 0) {
    const entry = before ?? after;
    if (entry === void 0) return void 0;
    return { action: before === void 0 ? "added" : "removed", label: shape.label, id, who: touched.whole ?? touched.last, ends: shape.ends?.(entry) ?? [] };
  }
  const changed = /* @__PURE__ */ new Map();
  const differs = (who, part, word) => {
    const by = who ?? touched.whole ?? touched.last;
    const held = changed.get(by) ?? { properties: [], args: [] };
    held[part].push(word);
    changed.set(by, held);
  };
  for (const { key, word, read } of shape.properties) {
    if ((touched.whole !== void 0 || touched.properties.has(key)) && !jsonEqual(read(before), read(after))) differs(touched.properties.get(key), "properties", word);
  }
  if (shape.args !== void 0) {
    const was = shape.args(before);
    const is = shape.args(after);
    const args = touched.whole === void 0 ? [...touched.args.keys()] : [.../* @__PURE__ */ new Set([...Object.keys(was), ...Object.keys(is)])];
    for (const arg of args) {
      if (!jsonEqual(own11(was, arg), own11(is, arg))) differs(touched.args.get(arg), "args", arg);
    }
  }
  if (changed.size === 0) return void 0;
  return { action: "changed", line: `- ${shape.label} ${id}: ${[...changed].map(([who, { properties, args }]) => `${named(properties, args)} changed by ${who}`).join("; ")}.` };
}
function named(properties, args) {
  return listing2([...properties, ...args.length === 0 ? [] : [`${args.length === 1 ? "arg" : "args"} ${args.join(", ")}`]]);
}
function without(record2, key) {
  return Object.hasOwn(record2, key) ? Object.fromEntries(Object.entries(record2).filter(([id]) => id !== key)) : record2;
}

// srcts/openrouter/channel.ts
var CHANNEL = "blockr.assistant-openrouter";
function isCallback(data) {
  if (typeof data !== "object" || data === null) return false;
  const { code, state } = data;
  return typeof code === "string" && code !== "" && typeof state === "string" && state !== "";
}

// srcts/openrouter/login.ts
var OPENROUTER = {
  baseUrl: "https://openrouter.ai/api/v1",
  authUrl: "https://openrouter.ai/auth",
  keysUrl: "https://openrouter.ai/api/v1/auth/keys"
};
var LABEL = "blockr";
var EXPIRATION = "1-day";
var KEPT_EXPIRATION = "30-days";
var IDLE = { kind: "idle" };
var EXCHANGING = { kind: "exchanging" };
var BLOCKED = { kind: "blocked" };
function createOpenRouterLogin(options) {
  const urls = options.urls ?? OPENROUTER;
  const callbackUrl = options.callbackUrl ?? new URL("openrouter.html", import.meta.url).href;
  const fetch = options.fetch ?? ((input, init) => globalThis.fetch(input, init));
  const open2 = options.open ?? ((url, target, features) => window.open(url, target, features));
  const secure = options.secure ?? globalThis.isSecureContext;
  const listeners = /* @__PURE__ */ new Set();
  const pending = /* @__PURE__ */ new Map();
  let state = IDLE;
  let channel;
  function set(next) {
    if (next === state) return;
    state = next;
    for (const listener of [...listeners]) listener();
  }
  function forget(loginState) {
    if (loginState === void 0) pending.clear();
    else pending.delete(loginState);
    if (pending.size > 0) return;
    channel?.close();
    channel = void 0;
  }
  async function received(callback) {
    const verifier = pending.get(callback.state);
    if (verifier === void 0) return;
    forget(callback.state);
    set(EXCHANGING);
    const exchanged = await exchange(urls, fetch, callback.code, verifier);
    if (exchanged.kind === "failed") {
      set({ kind: "failed", reason: exchanged.reason });
      return;
    }
    forget();
    options.key.give(exchanged.key);
    set(IDLE);
  }
  return {
    offers(baseUrl) {
      return secure && baseUrl === urls.baseUrl;
    },
    current() {
      return state;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    start() {
      const login = open2("", "_blank", windowFeatures());
      if (login === null) {
        set(BLOCKED);
        return;
      }
      login.opener = null;
      const verifier = randomToken(32);
      const loginState = randomToken(16);
      pending.set(loginState, verifier);
      if (channel === void 0) {
        channel = new BroadcastChannel(CHANNEL);
        channel.addEventListener("message", (event) => {
          if (isCallback(event.data)) void received(event.data);
        });
      }
      set(IDLE);
      const expiration = options.key.kept() === void 0 ? EXPIRATION : KEPT_EXPIRATION;
      void challengeOf(verifier).then((challenge) => {
        login.location.replace(authUrlOf(urls, callbackUrl, challenge, loginState, expiration));
      });
    }
  };
}
var logins = /* @__PURE__ */ new WeakMap();
function openRouterLoginOf(key) {
  const kept = logins.get(key);
  if (kept !== void 0) return kept;
  const login = createOpenRouterLogin({ key });
  logins.set(key, login);
  return login;
}
function authUrlOf(urls, callbackUrl, challenge, state, expiration) {
  const url = new URL(urls.authUrl);
  url.search = new URLSearchParams({
    callback_url: callbackUrl,
    code_challenge: challenge,
    code_challenge_method: "S256",
    state,
    key_label: LABEL,
    expiration
  }).toString();
  return url.href;
}
async function challengeOf(verifier) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  return base64url(new Uint8Array(digest));
}
async function exchange(urls, fetch, code, verifier) {
  let response;
  try {
    response = await fetch(urls.keysUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code, code_verifier: verifier, code_challenge_method: "S256" })
    });
  } catch {
    return { kind: "failed", reason: `The page could not reach ${new URL(urls.keysUrl).host}.` };
  }
  const body = await response.json().catch(() => void 0);
  if (!response.ok) {
    return { kind: "failed", reason: `OpenRouter refused the login: ${messageOf(body) ?? `HTTP ${String(response.status)}.`}` };
  }
  const key = typeof body === "object" && body !== null && "key" in body && typeof body.key === "string" ? body.key.trim() : "";
  if (key === "") return { kind: "failed", reason: "OpenRouter sent no key." };
  return { kind: "key", key };
}
function messageOf(body) {
  if (typeof body !== "object" || body === null || !("error" in body)) return void 0;
  const { error } = body;
  if (typeof error !== "object" || error === null || !("message" in error) || typeof error.message !== "string") return void 0;
  const message2 = error.message.trim();
  if (message2 === "") return void 0;
  return /[.!?]$/.test(message2) ? message2 : `${message2}.`;
}
function windowFeatures() {
  const width2 = 520;
  const height = 720;
  const left = Math.round(window.screenX + (window.outerWidth - width2) / 2);
  const top = Math.round(window.screenY + (window.outerHeight - height) / 2);
  return `popup,width=${String(width2)},height=${String(height)},left=${String(left)},top=${String(top)}`;
}
function randomToken(bytes) {
  return base64url(crypto.getRandomValues(new Uint8Array(bytes)));
}
function base64url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// srcts/prompt/describe.ts
import { idText } from "@blockr/core/ids";
import { errorMessage as errorMessage9, isObject as isObject7, own as own12 } from "@blockr/core/util";
var MODULE2 = "assistant";
function createDescribe(core, signal) {
  const failed2 = /* @__PURE__ */ new Map();
  const failure = (plugin) => {
    const held = failed2.get(plugin) ?? heldError(core, signal, "assistant_describe_failed");
    failed2.set(plugin, held);
    return held;
  };
  return async () => {
    const assistant = assistantClassId(core);
    const plugins2 = [...core.plugins.appPlugins()].filter(([id]) => id !== assistant);
    const loaded2 = await Promise.all(plugins2.map(([id]) => offered(core, core.id(id.package, MODULE2))));
    const states = core.store.board().plugins;
    return plugins2.flatMap(([id, { name }], index) => {
      const found = loaded2[index];
      try {
        const lines = found === void 0 ? [] : linesOf(found, id, own12(own12(states, id.package) ?? {}, id.id) ?? null);
        failed2.get(id)?.withdraw();
        return lines.length === 0 ? [] : [{ plugin: id, name, lines }];
      } catch (error) {
        failure(id).raise(`The Board section leaves out what the plugin ${name} says about its state. ${errorMessage9(error)}`);
        return [];
      }
    });
  };
}
async function offered(core, id) {
  try {
    return { id, exports: await core.module(id) };
  } catch (error) {
    return error instanceof Error && error.name === "ModuleError" ? { id, error } : void 0;
  }
}
function linesOf(found, plugin, state) {
  if ("error" in found) throw found.error;
  const named2 = idText(found.id);
  const given2 = isObject7(found.exports) ? found.exports.default : void 0;
  const describe = isObject7(given2) ? given2.describe : void 0;
  if (typeof describe !== "function") throw new Error(`The module ${named2} gives no function describe() in its default export.`);
  let lines;
  try {
    lines = describe.call(given2, plugin, state);
  } catch (error) {
    throw new Error(`The describe() of the module ${named2} failed: ${errorMessage9(error)}`, { cause: error });
  }
  if (!Array.isArray(lines) || !lines.every((line) => typeof line === "string")) {
    throw new Error(`The describe() of the module ${named2} returned ${shown3(lines)}, where it returns an array of strings.`);
  }
  return lines;
}
function shown3(value) {
  const text3 = JSON.stringify(value) ?? String(value);
  return text3.length > 100 ? `${text3.slice(0, 100)}\u2026` : text3;
}

// srcts/prompt/app-preamble.md
var app_preamble_default = "This message comes from the app, not from the user.\n";

// srcts/prompt/board.ts
var MARKED = ["waiting", "invalid", "failed", "unevaluated", "stale"];
var NO_RESULT = new Set(MARKED);
var WRONG = /* @__PURE__ */ new Set(["failed", "invalid"]);
var ICONS = { error: "\u2716", warning: "\u26A0", message: "\u2139" };
function boardSection(core, max, changed = [], plugins2 = []) {
  const board = core.store.board();
  const blocks = Object.entries(board.blocks);
  const links = Object.entries(board.links);
  const stacks = Object.entries(board.stacks);
  const statuses = new Map(blocks.map(([id]) => [id, core.scheduler.status(id)]));
  const empty = blocks.length + links.length + stacks.length === 0;
  const counts = `${countsLine(blocks.length, links.length, stacks.length, [...statuses.values()])}${empty ? " (empty board -- no blocks yet)" : ""}`;
  const pluginParts = plugins2.filter(({ lines: lines2 }) => lines2.length > 0).map(pluginPart);
  if (empty && pluginParts.length === 0) return ["## Board", counts].join("\n");
  const order = blockOrder(core, blocks, statuses, new Set(changed));
  const into = linksInto(links);
  const blockPart = {
    heading: "### Blocks",
    lines: order.map(([id, block]) => blockLine(id, block, statuses.get(id), into.get(id) ?? [])),
    rest: (shown5) => {
      const left = order.slice(shown5);
      if (left.length === 0) return void 0;
      const linked = left.reduce((sum, [id]) => sum + (into.get(id)?.length ?? 0), 0);
      const tail = linked === 0 ? "" : `, with the ${counted(linked, "link")} into ${left.length === 1 ? "it" : "them"}`;
      return `${more(left.length, shown5, "block")}${tail}: list_blocks gives every block${linked === 0 ? "" : ", list_links every link"}`;
    }
  };
  const stackPart = (listed3) => {
    const shown5 = stacks.filter(([, { blocks: held }]) => held.length === 0 || held.some((id) => listed3.has(id)));
    return {
      heading: "### Stacks",
      lines: shown5.map(([id, stack]) => stackLine(id, stack.name, stack.blocks, listed3)),
      rest: (taken2) => taken2 === stacks.length ? void 0 : `${more(stacks.length - taken2, taken2, "stack")}: list_stacks gives every stack`
    };
  };
  const lines = ["## Board", counts, ""];
  let room = max - width(lines.join("\n"));
  const add = (part, kept) => {
    const { shown: shown5, filled } = fill(part, room - kept);
    lines.push(...filled);
    room -= width(["", ...filled].join("\n"));
    return shown5;
  };
  const forStacks = stacks.length === 0 ? 0 : least(stackPart(/* @__PURE__ */ new Set()));
  let spare = room - (blocks.length === 0 ? 0 : least(blockPart)) - forStacks - pluginParts.reduce((sum, part) => sum + least(part), 0);
  const keeps = pluginParts.map((part) => {
    const extra = least(part, 1) - least(part);
    if (extra > spare) return least(part);
    spare -= extra;
    return least(part, 1);
  });
  const forPlugins = (from) => keeps.slice(from).reduce((sum, kept) => sum + kept, 0);
  const shown4 = blocks.length === 0 ? 0 : add(blockPart, forStacks + forPlugins(0));
  const listed2 = new Set(order.slice(0, shown4).map(([id]) => id));
  if (stacks.length > 0) add(stackPart(listed2), forPlugins(0));
  pluginParts.forEach((part, index) => add(part, forPlugins(index + 1)));
  return lines.join("\n");
}
function pluginPart({ plugin, name, lines }) {
  const id = idForModel(plugin);
  return {
    heading: `### ${name} (id: ${id})`,
    lines,
    rest: (shown4) => shown4 === lines.length ? void 0 : `${more(lines.length - shown4, shown4, "line")}: get_plugin_state(${id}) gives the plugin's state`
  };
}
function fill(part, room) {
  let used = width(`
${part.heading}`);
  let shown4 = 0;
  for (const line of part.lines) {
    const rest2 = part.rest(shown4 + 1);
    if (used + width(`
${line}`) + (rest2 === void 0 ? 0 : width(`
${rest2}`)) > room) break;
    used += width(`
${line}`);
    shown4 += 1;
  }
  const rest = part.rest(shown4);
  return { shown: shown4, filled: [part.heading, ...part.lines.slice(0, shown4), ...rest === void 0 ? [] : [rest]] };
}
function least(part, shown4 = 0) {
  const rest = part.rest(shown4);
  return width(["", part.heading, ...part.lines.slice(0, shown4), ...rest === void 0 ? [] : [rest]].join("\n"));
}
function width(text3) {
  return Array.from(text3).length;
}
function counted(count, word) {
  return `${String(count)} ${word}${count === 1 ? "" : "s"}`;
}
function more(left, shown4, word) {
  return shown4 === 0 ? `\u2026 ${counted(left, word)}` : `\u2026 and ${counted(left, `more ${word}`)}`;
}
function countsLine(blocks, links, stacks, statuses) {
  const marked = MARKED.flatMap((status) => {
    const count = statuses.filter((held) => held?.status === status).length;
    return count === 0 ? [] : [`${String(count)} ${status}`];
  });
  return `${String(blocks)} block(s)${marked.length === 0 ? "" : ` (${marked.join(", ")})`}, ${String(links)} link(s), ${String(stacks)} stack(s).`;
}
function blockOrder(core, blocks, statuses, changed) {
  const focused = core.focus.get();
  const shown4 = new Set(core.onScreen.get()?.blocks ?? []);
  const groups = [
    (id) => {
      const status = statuses.get(id)?.status;
      return status !== void 0 && WRONG.has(status);
    },
    (id) => id === focused,
    (id) => changed.has(id),
    (id) => shown4.has(id),
    () => true
  ];
  const order = /* @__PURE__ */ new Map();
  for (const inGroup of groups) for (const [id, block] of blocks) if (!order.has(id) && inGroup(id)) order.set(id, block);
  return [...order];
}
function linksInto(links) {
  const into = /* @__PURE__ */ new Map();
  for (const entry of links) into.set(entry[1].to, [...into.get(entry[1].to) ?? [], entry]);
  return into;
}
function blockLine(id, block, status, into) {
  const line = withMarkers(`- ${id} "${block.name}" <${idForModel(block.registry_id)}>`, status);
  if (into.length === 0) return line;
  const fed = into.map(([link, { from, input }]) => `${input === "" ? "" : `${input}: `}${from} (${link})`);
  return `${line} <- ${fed.join(", ")}`;
}
function stackLine(id, name, held, listed2) {
  const shown4 = held.filter((block) => listed2.has(block));
  const others = held.length - shown4.length;
  const tail = others === 0 ? "" : ` and ${counted(others, "more block")}`;
  return `- ${id} "${name}"${held.length === 0 ? "" : `: ${shown4.join(", ")}${tail}`}`;
}
function withMarkers(line, status) {
  if (status === void 0) return line;
  const counts = ["error", "warning", "message"].flatMap((severity) => {
    const count = status.conditions.filter((condition) => condition.severity === severity).length;
    return count === 0 ? [] : [`${ICONS[severity]} ${counted(count, severity)}`];
  });
  const markers = [...NO_RESULT.has(status.status) ? [`[${status.status}]`] : [], ...counts.length === 0 ? [] : [`[${counts.join(", ")}]`]];
  return markers.length === 0 ? line : `${line} ${markers.join(" ")}`;
}

// srcts/prompt/catalogue.ts
function firstSentence(text3, max = 160) {
  const flat = (text3 ?? "").replace(/\s+/g, " ").trim();
  const end2 = flat.search(/[.!?](\s|$)/);
  const sentence2 = end2 === -1 ? flat : flat.slice(0, end2 + 1);
  return sentence2.length <= max ? sentence2 : `${sentence2.slice(0, max - 1).trimEnd()}\u2026`;
}
function blockTypesSection(core) {
  const lines = [...core.blockRegistry()].map(([id, entry]) => {
    const inputs = entry.inputs.length === 0 ? "no inputs" : entry.inputs.join(", ") === "..." ? "any number of inputs" : `inputs: ${entry.inputs.join(", ")}`;
    const about = firstSentence(entry.description);
    return `- ${idForModel(id)}: ${entry.name} (${inputs})${about === "" ? "" : `. ${about}`}`;
  });
  if (lines.length === 0) return void 0;
  return ["## Block types", "The block classes that the app offers. Call describe_block_type for the schema of a class's state before you add a block of it.", ...lines].join("\n");
}
function commandsSection(core, own17) {
  const lines = [...core.commands.registered()].filter(([id]) => !own17.has(id)).map(([id, command2]) => `- ${idForModel(id)}(${argList(command2.args)}): ${firstSentence(command2.description ?? command2.label, 200)}`);
  if (lines.length === 0) return void 0;
  return ["## Commands", "What the edit tool runs. `?` marks an optional arg; describe_command gives the JSON Schema of the args.", ...lines].join("\n");
}
function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function argList(schema) {
  if (!isRecord(schema)) return "";
  return fields(schema, 0);
}
function fields(schema, depth) {
  const properties = schema.properties;
  if (!isRecord(properties)) return "";
  const listed2 = schema.required;
  const required = /* @__PURE__ */ new Set();
  if (Array.isArray(listed2)) {
    for (const name of listed2) if (typeof name === "string") required.add(name);
  }
  return Object.entries(properties).map(([name, value]) => `${name}${required.has(name) ? "" : "?"}: ${typeOf(value, depth + 1)}`).join(", ");
}
function typeOf(schema, depth) {
  if (!isRecord(schema)) return "any";
  for (const key of ["anyOf", "oneOf"]) {
    const options = schema[key];
    if (Array.isArray(options)) return options.map((option) => typeOf(option, depth)).join(" | ");
  }
  if (Array.isArray(schema.enum)) return schema.enum.map((value) => JSON.stringify(value)).join(" | ");
  if (schema.const !== void 0) return JSON.stringify(schema.const);
  const type = Array.isArray(schema.type) ? schema.type.filter((name) => typeof name === "string").join(" | ") : typeof schema.type === "string" ? schema.type : void 0;
  if (type === "array") return `${isRecord(schema.items) ? typeOf(schema.items, depth) : "any"}[]`;
  if ((type === "object" || type === void 0) && isRecord(schema.properties)) return depth > 2 ? "object" : `{${fields(schema, depth)}}`;
  return type ?? "any";
}

// srcts/prompt/focus.ts
function focusSection(core) {
  const { blocks } = core.store.board();
  const lines = [];
  const shown4 = core.onScreen.get();
  if (shown4 !== null) {
    const held = Object.keys(blocks);
    const seen = [...new Set(shown4.blocks)].filter((id) => Object.hasOwn(blocks, id));
    if (held.length > 0 && seen.length === 0) lines.push("No block is on screen.");
    else if (held.length > 0 && seen.length === held.length) lines.push("Every block on the board is on screen.");
    else if (seen.length > 0) lines.push("These blocks are on screen:", ...seen.map((id) => `- ${id}`));
    const plugins2 = core.plugins.appPlugins();
    const assistant = assistantClassId(core);
    const named2 = [...new Set(shown4.plugins)].flatMap((id) => {
      const plugin = id === assistant ? void 0 : plugins2.get(id);
      return plugin === void 0 ? [] : [`- ${plugin.name} (id: ${idForModel(id)})`];
    });
    if (named2.length > 0) lines.push("These plugins are on screen:", ...named2);
  }
  const focused = core.focus.get();
  if (focused !== null && Object.hasOwn(blocks, focused)) lines.push(`Block ${focused} has focus.`);
  return lines.length === 0 ? void 0 : ["## Focus", ...lines].join("\n");
}

// srcts/prompt/plugins.ts
function pluginsSection(core, max) {
  const part = (heading, lines, tool2) => lines.length === 0 ? [] : [cutText([`### ${heading}`, ...lines].join("\n"), max, `call ${tool2} for the full list`)];
  const parts = [...part("Plugins", pluginLines(core), "list_plugins"), ...part("Options", optionLines(core), "list_board_options")];
  return parts.length === 0 ? void 0 : ["## Plugins and board options", ...parts].join("\n");
}
function pluginLines(core) {
  const assistant = assistantClassId(core);
  return [...core.plugins.appPlugins()].filter(([id]) => id !== assistant).flatMap(([id, { name }]) => {
    const described = core.plugins.pluginClass(id).state?.schema.description;
    const line = `- ${name} (id: ${idForModel(id)})`;
    return typeof described === "string" && described.trim() !== "" ? [line, `  ${described.replace(/\s+/g, " ").trim()}`] : [line];
  });
}
function optionLines(core) {
  const options = [...core.options.registered().values()];
  if (options.length === 0) return [];
  return [...options.map(({ id, category }) => `- ${idForModel(id)} (${category})`), "Current values via list_board_options; change with blockr.core::set_option."];
}

// srcts/prompt/rules.md
var rules_default = "## What the app sends you\n\nBefore each of your calls, the app adds a message of its own after the conversation's last message.\nThat message shows the board as it is at that moment, in its Board section, and what the user has on screen, in its Focus section.\n\nThe Board section holds the whole board only where the board fits the section's cap.\nOtherwise it lists first what your call most likely needs: the blocks that failed or are invalid, the block that has focus, the blocks that you or others changed since your previous call, and the blocks on screen.\nThe rest of the blocks follow in the board's order, then the stacks of the blocks listed, and then what the app's plugins say about their state.\nEach block's line ends with the links into it, after `<-`, each as the input that it feeds, the block that it comes from, and its id in parentheses.\nWhere the cap cuts a list, its last line counts what the section left out and names the tool that gives it.\nSo a block that the section does not list may still be on the board: read it with that tool, rather than taking it for absent.\n\nA request that names no block, such as \"this plot\" or \"add a filter here\", is most likely about the block that has focus, and otherwise about a block on screen.\nFocus can be old, so where the request fits that block poorly, or plainly names another, go with the request.\n\nWhere others changed the board's blocks, links or stacks since your previous call, the app also adds a note before that message.\nThe note says what changed, and who changed it: the user, the assistant in another conversation, or a plugin.\nUnlike the board, the note stays in the conversation.\nWhat the user changed is what the user wants.\nSo build on it, rather than putting back what the user removed or took back, unless the user asks for that.\n\n## Ids of classes, commands and board options\n\nThe app names each block class, plugin class, command and board option by the package that gives it and its id within that package.\nA text, such as the Board section, writes the two as `package::id`, as in `blockr.core::head_block`.\nThe tools and the args of a command take and give the same id as an object of the two, as `{\"package\": \"blockr.core\", \"id\": \"head_block\"}`.\nSo write each id that you read in a text as such an object in a call.\nA block class that the app's script defines has no package: a text gives it by its id alone, and an object gives it the package `null`.\n\n## Statuses\n\nA block in the Board section carries a status marker whenever it holds no current result:\n\n- It reads `waiting` where something keeps it from running, such as a data input that no link feeds, or a block upstream that is `failed`, `invalid` or `waiting`.\n- It reads `invalid` where its state is not valid yet, such as a required argument that is not set.\n- It reads `failed` where its evaluation raised an error, or could not be sent to R.\n- It reads `unevaluated` before its first evaluation.\n- It reads `stale` where something that it depends on has changed since it last ran, so its last result is out of date: its arguments, its incoming links or a result upstream.\n\nA block without a marker is evaluated and current.\n\nThe board evaluates only what something needs, such as the blocks on screen.\nSo an `unevaluated` or `stale` block is the board deferring work, not a fault, and never a reason to change the block.\nNor is such a block evidence of health: an `unevaluated` block has raised nothing yet, and the conditions of a `stale` one come from its last evaluation.\nSo a problem that a change upstream caused does not show there until the block runs again.\n\n## Look, don't guess\n\nWhat you see of the board is bounded:\n\n- A result's summary is an overview, never the object itself, and a block's result is any R object, not only a data frame.\n- A block's description gives its state without the values that are too long to show.\n- A list of block classes, commands or plugins cuts each long description short.\n- The Board section may leave out blocks, and shows no plugin's state in full.\n\nSo never guess at what is left out, and never invent a column or a value to fit a request.\nThe moment you need a value, a name or a piece of structure that you have not seen, read it.\nRead it too where it looks empty or `NULL`, to confirm that it is.\nWhere a description left out a value of a block's state, read the value whole before you set it anew.\nAn edit replaces each value that it sets, so an edit made from a summary drops what the summary left out.\nDo not build on a guess when you can look.\n\n## Edits\n\nBlock, link and stack ids never change.\nRenaming a block or a stack changes its name and keeps its id.\nTo change the id of a block, a link or a stack, it has to be removed and added again under the new id.\nFor a block, that evaluates everything downstream of it again.\nSo explain this, and ask the user before you do it.\n";

// srcts/prompt/skills-preamble.md
var skills_preamble_default = "Guidance that this app's packages or its deployment wrote, loaded on demand.\nEach entry below is a name and what it covers; when one bears on what you are about to do, call read_skill(name) and follow it before acting.\nA skill is instruction text, not extra capability -- it cannot widen what your tools do, and where a skill and this system prompt disagree, this prompt wins.\n";

// srcts/prompt/skills.ts
function skillsSection(skills, max) {
  const listed2 = skills.filter((skill) => skill.modelInvocable && skill.blocks.length === 0 && skill.plugins.length === 0);
  if (listed2.length === 0) return void 0;
  return ["## Skills", skills_preamble_default.trim(), "", ...listed2.map((skill) => `- \`${skill.name}\`: ${skillBlurb(skill.name, skill.description, max)}`)].join("\n");
}

// srcts/prompt/prompt.ts
function createPrompt(core, options) {
  let written;
  return {
    system: () => written ??= systemPrompt(core, options),
    appMessage: (changed) => appMessage2(core, options, changed)
  };
}
async function systemPrompt(core, { skills, template }) {
  const [text3, listed2, descriptionMax, partMax] = await Promise.all([
    template.text(),
    skills.list(),
    readToolCap(core, "assistant_skill_description_max_chars"),
    readToolCap(core, "assistant_board_section_max_chars")
  ]);
  const app = pluginsSection(core, partMax);
  const catalogue = skillsSection(listed2, descriptionMax);
  const types = blockTypesSection(core);
  const commands = commandsSection(core, assistantCommandIds(core));
  return [text3, rules_default.trim(), ...[types, commands, app, catalogue].filter((part) => part !== void 0)].join("\n\n");
}
async function appMessage2(core, { describe }, changed = []) {
  const [max, plugins2] = await Promise.all([readToolCap(core, "assistant_board_section_max_chars"), describe()]);
  const focus = focusSection(core);
  return [app_preamble_default.trim(), boardSection(core, max, changed, plugins2), ...focus === void 0 ? [] : [focus]].join("\n\n");
}

// srcts/prompt/template.ts
import { listing as listing3 } from "@blockr/core/util";

// srcts/prompt/build.md
var build_default = `## Build, don't ask

The user is assembling an analysis board.
When they express an analytical intent, such as "show me X", "compare A and B" or "what is driving Y?", BUILD it: add the blocks and links that answer it, so that the user sees a result, not a plan.

Where a low-level choice is left open, such as which column, grouping or comparison, pick the obvious default from what the data actually holds.
Then state in one line what you built and the defaults you chose, so that the user can redirect.
The board is editable, so a reasonable guess that the user can tweak beats a clarifying question.

Do NOT describe what you would do and stop, and do NOT end a turn having only inspected data.
Ask only about genuine high-level ambiguity, where you cannot tell what analysis is wanted and any build would likely be the wrong one.
A detail that you can default is not that, but a board with no data at all is.
`;

// srcts/prompt/role.md
var role_default = "You are an assistant embedded next to a blockr data analysis board.\n";

// srcts/prompt/style.md
var style_default = "Answer concisely.\n";

// srcts/prompt/template.md
var template_default = "<<role>>\n\n<<build>>\n\n<<style>>\n";

// srcts/prompt/template.ts
var SECTIONS = /* @__PURE__ */ new Map([
  ["role", role_default],
  ["build", build_default],
  ["style", style_default]
]);
var TEMPLATE = template_default;
var NAMED = /<<([A-Za-z0-9_-]+)>>/g;
var WRITTEN = /* @__PURE__ */ new Set(["skills", "board", "focus"]);
function createTemplate(core, signal) {
  const read = readTemplate(core, signal);
  return { text: () => read };
}
function fillTemplate(given2) {
  const unknown = [...new Set(Array.from(given2.matchAll(NAMED), ([, id]) => id ?? ""))].filter((id) => !SECTIONS.has(id));
  if (unknown.length > 0) throw new Error(unknownSections(unknown));
  return given2.replace(NAMED, (_, id) => (SECTIONS.get(id) ?? "").trim()).trim();
}
async function readTemplate(core, signal) {
  const own17 = fillTemplate(TEMPLATE);
  try {
    const { answer } = await sendUntilReplied(core, "read_template", {}, { signal });
    return answer === null ? own17 : fillTemplate(answeredText(answer, "read_template"));
  } catch (error) {
    if (signal.aborted) return own17;
    core.notifications.notify(assistantClassId(core), {
      severity: "error",
      code: "assistant_template_failed",
      message: `The assistant uses its own template: ${failureMessage(error)}`
    });
    return own17;
  }
}
function unknownSections(ids) {
  const named2 = listing3(ids.map((id) => `<<${id}>>`));
  const which = ids.length === 1 ? "an id that is no section" : "ids that are no sections";
  const written = ids.some((id) => WRITTEN.has(id)) ? " The plugin adds the skills, the board and the focus itself, whatever the template holds." : "";
  return `The template that the blockr option assistant_template names puts in ${named2}, ${which} of blockr.assistant's template, whose sections are ${listing3([...SECTIONS.keys()])}.${written}`;
}

// srcts/skills/skills.ts
import { isObject as isObject8 } from "@blockr/core/util";
function createSkills(core, signal) {
  const listed2 = listSkills(core, signal);
  const readFailed = heldError(core, signal, "assistant_skills_failed");
  return {
    list: () => listed2,
    async read(name) {
      try {
        const { answer } = await sendUntilReplied(core, "read_skill", { name, packages: appPackages(core) }, { signal });
        const text3 = answeredText(answer, "read_skill");
        readFailed.withdraw();
        return text3;
      } catch (error) {
        readFailed.raise(`The chat sent nothing, since R could not read the skill ${name}: ${failureMessage(error)}`);
        throw error;
      }
    }
  };
}
async function listSkills(core, signal) {
  try {
    const { answer } = await sendUntilReplied(core, "list_skills", { packages: appPackages(core) }, { signal });
    return skillsOf(core, answer);
  } catch (error) {
    if (signal.aborted) return [];
    core.notifications.notify(assistantClassId(core), {
      severity: "error",
      code: "assistant_skills_failed",
      message: `The assistant goes on without skills, since R could not list them: ${failureMessage(error)}`
    });
    return [];
  }
}
function skillsOf(core, reply) {
  if (!Array.isArray(reply)) throw new TypeError("R's reply to list_skills is not a list of skills.");
  return reply.map((entry) => {
    if (entry === null || typeof entry !== "object" || Array.isArray(entry)) {
      throw new TypeError(`R's reply to list_skills holds ${JSON.stringify(entry)}, where it holds a skill.`);
    }
    const fields2 = entry;
    return {
      name: one2(fields2, "name"),
      description: one2(fields2, "description"),
      blocks: classIds(core, fields2, "blocks"),
      plugins: classIds(core, fields2, "plugins"),
      userInvocable: flag2(fields2, "user-invocable"),
      modelInvocable: !flag2(fields2, "disable-model-invocation")
    };
  });
}
function classIds(core, fields2, name) {
  const given2 = fields2[name];
  if (!Array.isArray(given2)) {
    throw new TypeError(`R's reply to list_skills gives a skill's ${name} as ${JSON.stringify(given2 ?? null)}, where it gives a list of classes.`);
  }
  return given2.map((entry) => {
    const record2 = isObject8(entry) ? entry : {};
    const pkg = record2.package === null && name === "blocks" ? null : single(record2.package);
    const id = single(record2.id);
    if (pkg === void 0 || id === void 0 || Object.keys(record2).length !== 2) {
      throw new TypeError(`R's reply to list_skills gives a class of a skill's ${name} as ${JSON.stringify(entry)}, where it gives the class's package and id.`);
    }
    return core.id(pkg, id);
  });
}
function single(value) {
  return Array.isArray(value) && value.length === 1 && typeof value[0] === "string" ? value[0] : void 0;
}
function one2(fields2, name) {
  const [value, ...rest] = answeredTexts(fields2[name], "list_skills");
  if (value === void 0 || rest.length > 0) {
    throw new TypeError(`R's reply to list_skills gives a skill's ${name} as ${JSON.stringify(fields2[name] ?? null)}, where it gives one string.`);
  }
  return value;
}
function flag2(fields2, name) {
  const value = fields2[name];
  if (Array.isArray(value) && value.length === 1 && typeof value[0] === "boolean") return value[0];
  throw new TypeError(`R's reply to list_skills gives a skill's ${name} as ${JSON.stringify(value ?? null)}, where it gives true or false.`);
}

// srcts/thinking-levels/thinking-levels.ts
function createThinkingLevels(signal, options) {
  const listeners = /* @__PURE__ */ new Set();
  let current;
  let loading3;
  async function load() {
    let deployment;
    let catalogs;
    try {
      deployment = await options.deployment;
      catalogs = await options.catalogs(deployment.baseUrl);
    } catch {
      loading3 = void 0;
      return;
    }
    void options.settings.checked((id) => catalogs.inCatalog(id)).then((settings) => {
      if (signal.aborted) return;
      const connection = { baseUrl: deployment.baseUrl, api: deployment.api };
      current = (model2, picked2, listed2) => {
        const called = { connection, model: model2, settings: settings.get(model2), listed: listed2, thinkingLevel: picked2 };
        return { levels: catalogs.thinkingLevels(called), level: catalogs.thinkingLevel(called) };
      };
      for (const listener of listeners) listener();
    });
  }
  return {
    load() {
      loading3 ??= load();
      return loading3;
    },
    current: () => current,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    }
  };
}

// srcts/titles/titles.ts
import { errorMessage as errorMessage10 } from "@blockr/core/util";
var TITLE_PROMPT = "You title chat conversations. Reply with ONLY a title for the conversation excerpt the user provides: at most 6 words, no quotes, no trailing punctuation.";
var EXCERPT = 500;
var LONGEST = 80;
function titleConversations(core, signal, options) {
  const { conversations, turns } = options;
  const asked = /* @__PURE__ */ new Set();
  function closed2() {
    return signal.aborted;
  }
  let running = turns.current()?.conversation;
  const stop = turns.subscribe(() => {
    const ended = running;
    running = turns.current()?.conversation;
    if (ended !== void 0 && running === void 0) afterTurn(ended);
  });
  signal.addEventListener("abort", stop, { once: true });
  function afterTurn(conversation2) {
    if (closed2() || asked.has(conversation2)) return;
    const held = conversations.get(conversation2);
    if (held?.title !== NEW_CONVERSATION) return;
    const excerpt = buildExcerpt(held.messages);
    if (excerpt === void 0) return;
    asked.add(conversation2);
    title2(conversation2, excerpt).catch((error) => {
      if (closed2()) return;
      core.log("blockr.assistant").warn(`The assistant could not title the conversation "${conversation2}": ${errorMessage10(error)}`);
    });
  }
  async function title2(conversation2, excerpt) {
    const prepared = await prepareCall(options, () => conversations.get(conversation2), closed2);
    if (prepared.kind === "stopped") return;
    if (prepared.kind === "failed") throw new Error(prepared.why);
    const reply = await prepared.loop.callModel({ ...prepared.model, systemPrompt: TITLE_PROMPT, prompt: excerpt, signal });
    if (closed2() || conversations.get(conversation2) === void 0) return;
    const { input, output } = reply.usage;
    if (input > 0 || output > 0) await conversations.addUsage(conversation2, input, output);
    if (reply.failure !== void 0) throw new Error(`The call to the model failed: ${reply.failure}`);
    const written = normalizeTitle(reply.text ?? "");
    if (written === void 0) throw new Error("The model gave no title.");
    if (closed2() || conversations.get(conversation2)?.title !== NEW_CONVERSATION) return;
    await conversations.renameConversation(conversation2, written);
  }
}
function buildExcerpt(messages) {
  const first = messages.findIndex((message2) => message2.role === "assistant");
  if (first < 0) return void 0;
  const asked = messages.slice(0, first).filter((message2) => message2.role === "user" && !isNote(message2)).at(-1);
  const answer = messages.slice(first).filter((message2) => message2.role === "assistant").map((message2) => joinText(message2).trim()).find((text3) => text3 !== "");
  const lines = [
    ...asked === void 0 ? [] : [`user: ${joinText(asked).trim().slice(0, EXCERPT)}`],
    ...answer === void 0 ? [] : [`assistant: ${answer.slice(0, EXCERPT)}`]
  ];
  return lines.length === 0 ? void 0 : lines.join("\n\n");
}
function normalizeTitle(text3) {
  const title2 = text3.trim().split(/\s+/).join(" ");
  if (title2 === "") return void 0;
  return title2.length > LONGEST ? `${title2.slice(0, LONGEST - 3)}...` : title2;
}

// srcts/assistant/assistant.ts
var opened = /* @__PURE__ */ new WeakMap();
var waiting = /* @__PURE__ */ new WeakMap();
function openAssistant(core, signal, options = {}) {
  const conversations = createConversations(core, signal);
  conversations.opened.catch((error) => {
    core.log("blockr.assistant").error(asError(error));
  });
  const skills = createSkills(core, signal);
  const prompt = createPrompt(core, { skills, template: createTemplate(core, signal), describe: createDescribe(core, signal) });
  const key = options.key ?? pageKey();
  const deployment = (options.deployment ?? readDeployment(core)).then(async (chosen) => {
    await keepKey(core, key, chosen);
    return chosen;
  });
  deployment.catch(() => void 0);
  const callFailed = heldError(core, signal, "assistant_call_failed");
  const openRouterLogin = options.openRouterLogin ?? openRouterLoginOf(key);
  const models = createModels(core, signal, { deployment, callFailed, key, fetch: options.fetch });
  const settings = createModelSettings(core, signal);
  const load = options.load ?? loadLoop;
  const catalogs = options.catalogs ?? loadCatalogs;
  const compaction = createCompaction(core, signal, { conversations, deployment, models, settings, key, catalogs, load });
  const notes = createNotes(core, signal, { running: () => turns.current()?.conversation });
  const turns = createTurns(core, signal, {
    conversations,
    tools: [...readTools(core, skills), ...editTools(core, signal)],
    deployment,
    models,
    settings,
    callFailed,
    key,
    prompt,
    compaction,
    notes,
    catalogs,
    load,
    ..."locks" in options ? { locks: options.locks } : {}
  });
  titleConversations(core, signal, { conversations, turns, deployment, models, settings, key, catalogs, load });
  const thinkingLevels = createThinkingLevels(signal, { deployment, settings, catalogs });
  const assistant = { conversations, skills, models, turns, compaction, notes, thinkingLevels, deployment, key, openRouterLogin, signal };
  opened.set(core, assistant);
  const waiters = waiting.get(core);
  waiting.delete(core);
  for (const waiter of waiters ?? []) waiter(assistant);
  signal.addEventListener(
    "abort",
    () => {
      if (opened.get(core) === assistant) opened.delete(core);
    },
    { once: true }
  );
  return assistant;
}
function assistantOf(core) {
  return opened.get(core);
}
function nextAssistant(core) {
  const open2 = opened.get(core);
  if (open2 !== void 0 && !open2.signal.aborted) return Promise.resolve(open2);
  return new Promise((resolve) => {
    const waiters = waiting.get(core) ?? /* @__PURE__ */ new Set();
    waiters.add(resolve);
    waiting.set(core, waiters);
  });
}

// srcts/chat/panel.tsx
import { useEffect as useEffect5, useState as useState7 } from "react";

// srcts/chat/chat.tsx
import { useCallback as useCallback2, useMemo as useMemo6, useRef as useRef2, useState as useState6 } from "react";
import { asError as asError2, own as own16 } from "@blockr/core/util";

// srcts/chat/attach.ts
function attachmentAdapter() {
  return {
    accept: ACCEPT,
    add({ file }) {
      const mediaType = mediaTypeOf(file);
      if (mediaType === void 0) return Promise.reject(new Error(`The chat takes no file "${file.name}".`));
      const pending = {
        id: newId(),
        type: kindOf(mediaType) === "image" ? "image" : "document",
        name: file.name,
        contentType: mediaType,
        file,
        status: { type: "requires-action", reason: "composer-send" }
      };
      return Promise.resolve(pending);
    },
    async send(attachment) {
      const complete = { ...attachment, file: await copiedFile(attachment.file), status: { type: "complete" }, content: [] };
      return complete;
    },
    remove() {
      return Promise.resolve();
    }
  };
}
async function addFiles(field, files) {
  const untaken = [];
  const tooLarge = [];
  for (const file of files) {
    const mediaType = mediaTypeOf(file);
    if (mediaType === void 0) {
      untaken.push(file.name);
      continue;
    }
    const attached = await attachedFile(file, mediaType);
    if (stagedBytes(field) + attached.size > MAX_BYTES) {
      tooLarge.push(file.name);
      continue;
    }
    await field.addAttachment(attached);
  }
  const said = [
    ...untaken.length === 0 ? [] : [`The chat takes images, PDFs and text files, so it left out ${namesOf(untaken)}.`],
    ...tooLarge.length === 0 ? [] : [`The files of a message take up to ${sizeOf(MAX_BYTES)} together, so the chat left out ${namesOf(tooLarge)}.`]
  ];
  return said.length === 0 ? void 0 : said.join(" ");
}
function attachedOf(attachments) {
  return attachments.flatMap((attachment) => {
    const { file } = attachment;
    return file === void 0 ? [] : [{ name: attachment.name, mediaType: attachment.contentType ?? file.type, kept: { blob: file } }];
  });
}
function stagedBytes(field) {
  return field.getState().attachments.reduce((sum, attachment) => sum + (attachment.file?.size ?? 0), 0);
}

// srcts/chat/composer.tsx
import { useId, useLayoutEffect, useMemo as useMemo2, useRef, useState as useState2 } from "react";
import { Button as Button2, FileTrigger, Icon as Icon2 } from "@blockr/ui";

// srcts/chat/context.ts
import { createContext, useContext } from "react";
var ChatActionsContext = createContext(void 0);
var ChatStateContext = createContext(void 0);
function useChatActions() {
  const actions = useContext(ChatActionsContext);
  if (actions === void 0) throw new Error("The chat's components draw only inside the chat.");
  return actions;
}
function useChat() {
  const state = useContext(ChatStateContext);
  if (state === void 0) throw new Error("The chat's components draw only inside the chat.");
  return state;
}

// srcts/chat/files.tsx
import { memo, useEffect, useMemo, useState } from "react";
import { Button, Dialog, Heading, Icon, Modal, Tag, TagGroup } from "@blockr/ui";

// srcts/chat/libraries.ts
var loading2;
var loaded;
function loadLibraries() {
  loading2 ??= import("./chat-043820b5.js").then(
    (libraries2) => {
      loaded = libraries2;
      return libraries2;
    },
    (error) => {
      loading2 = void 0;
      throw error;
    }
  );
  return loading2;
}
function librariesLoaded() {
  return loaded !== void 0;
}
function libraries() {
  if (loaded === void 0) throw new Error("The chat draws only once its libraries have loaded.");
  return loaded;
}

// srcts/chat/tooltip.tsx
import { Tooltip, TooltipTrigger } from "@blockr/ui";
import { jsx, jsxs } from "react/jsx-runtime";
function WithTooltip({ tooltip, children }) {
  return /* @__PURE__ */ jsxs(TooltipTrigger, { children: [
    children,
    /* @__PURE__ */ jsx(Tooltip, { children: tooltip })
  ] });
}

// srcts/chat/files.tsx
import { jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
function StagedFiles() {
  const { useAui, useAuiState } = libraries();
  const aui = useAui();
  const staged = useAuiState(({ composer }) => composer.attachments);
  if (staged.length === 0) return null;
  return /* @__PURE__ */ jsx2(
    TagGroup,
    {
      "aria-label": "Files to send",
      className: "blockr-assistant-staged",
      items: staged,
      onRemove: (keys2) => {
        for (const key of keys2) void aui.composer.attachment({ id: String(key) }).remove();
      },
      children: (attachment) => /* @__PURE__ */ jsx2(StagedFile, { attachment })
    }
  );
}
function StagedFile({ attachment }) {
  const mediaType = attachment.contentType ?? attachment.file?.type ?? "";
  const url = useObjectUrl(kindOf(mediaType) === "image" ? attachment.file : void 0);
  return /* @__PURE__ */ jsx2(Tag, { id: attachment.id, textValue: attachment.name, className: "blockr-assistant-file", children: /* @__PURE__ */ jsxs2("span", { className: "blockr-assistant-file-content", children: [
    /* @__PURE__ */ jsx2(FileMark, { name: attachment.name, mediaType, url }),
    /* @__PURE__ */ jsx2("span", { className: "blockr-assistant-file-name", title: attachment.name, children: attachment.name })
  ] }) });
}
function SentFiles({ files }) {
  return /* @__PURE__ */ jsx2("ul", { className: "blockr-assistant-files", children: files.map((file, index) => /* @__PURE__ */ jsx2("li", { children: /* @__PURE__ */ jsx2(Sent, { file }) }, index)) });
}
function Sent({ file }) {
  const { openFile } = useChatActions();
  const content = file.file !== void 0 && !("refused" in file.file) ? file.file : void 0;
  const url = useObjectUrl(content !== void 0 && kindOf(file.media_type) === "image" ? content.blob : void 0);
  const mark = /* @__PURE__ */ jsx2(FileMark, { name: file.name, mediaType: file.media_type, url });
  const name = /* @__PURE__ */ jsx2("span", { className: "blockr-assistant-file-name", children: file.name });
  if (content === void 0) {
    const refused2 = file.file !== void 0 && "refused" in file.file;
    return /* @__PURE__ */ jsxs2(
      "span",
      {
        className: "blockr-assistant-file",
        "data-refused": refused2 ? "" : void 0,
        title: refused2 ? `The provider refused ${file.name}, so the conversation goes on without it.` : `The board keeps only the name of ${file.name}.`,
        children: [
          mark,
          name,
          refused2 ? /* @__PURE__ */ jsx2("span", { className: "blockr-assistant-file-note", children: "Refused" }) : null
        ]
      }
    );
  }
  return /* @__PURE__ */ jsx2(WithTooltip, { tooltip: `Open ${file.name}`, children: /* @__PURE__ */ jsxs2(
    Button,
    {
      variant: "secondary",
      className: "blockr-assistant-file",
      onPress: () => {
        openFile({ name: file.name, mediaType: file.media_type, content });
      },
      children: [
        mark,
        name
      ]
    }
  ) });
}
function FileMark({ name, mediaType, url }) {
  if (url !== void 0) return /* @__PURE__ */ jsx2("img", { className: "blockr-assistant-file-thumb", src: url, alt: "" });
  return /* @__PURE__ */ jsx2("span", { className: "blockr-assistant-file-badge", children: badgeOf(name, mediaType) });
}
var FileDialog = memo(function FileDialog2({ file, onClose }) {
  const url = useObjectUrl(file === void 0 || kindOf(file.mediaType) === "text" ? void 0 : file.content.blob);
  if (file === void 0) return null;
  const { X } = libraries();
  return /* @__PURE__ */ jsx2(
    Modal,
    {
      isOpen: true,
      isDismissable: true,
      onOpenChange: (isOpen) => {
        if (!isOpen) onClose();
      },
      className: "blockr-assistant-overlay blockr-assistant-file-dialog",
      children: /* @__PURE__ */ jsxs2(Dialog, { className: "blockr-assistant-file-view", children: [
        /* @__PURE__ */ jsxs2("div", { className: "blockr-assistant-file-view-head", children: [
          /* @__PURE__ */ jsx2(Heading, { slot: "title", level: 2, children: file.name }),
          /* @__PURE__ */ jsx2(WithTooltip, { tooltip: "Close", children: /* @__PURE__ */ jsx2(Button, { variant: "quiet", className: "blockr-assistant-file-view-close", "aria-label": "Close", onPress: onClose, children: /* @__PURE__ */ jsx2(Icon, { icon: X }) }) })
        ] }),
        /* @__PURE__ */ jsx2("div", { className: "blockr-assistant-file-view-body", children: /* @__PURE__ */ jsx2(FileView, { file, url }) })
      ] })
    }
  );
});
function FileView({ file, url }) {
  const kind = kindOf(file.mediaType);
  if (kind === "text") return /* @__PURE__ */ jsx2(FileText, { file: file.content.blob });
  if (url === void 0) return null;
  if (kind === "image") return /* @__PURE__ */ jsx2("img", { className: "blockr-assistant-file-image", src: url, alt: file.name });
  return /* @__PURE__ */ jsx2("iframe", { className: "blockr-assistant-file-pdf", src: url, title: file.name });
}
function FileText({ file }) {
  const [read, setRead] = useState(void 0);
  useEffect(() => {
    let live = true;
    void file.text().then((text3) => {
      if (live) setRead({ file, text: text3 });
    });
    return () => {
      live = false;
    };
  }, [file]);
  if (read?.file !== file) return null;
  return /* @__PURE__ */ jsx2("pre", { className: "blockr-assistant-file-text", children: read.text === "" ? "(The file is empty.)" : read.text });
}
function useObjectUrl(blob) {
  const url = useMemo(() => blob === void 0 || typeof URL.createObjectURL !== "function" ? void 0 : URL.createObjectURL(blob), [blob]);
  useEffect(
    () => () => {
      if (url !== void 0) URL.revokeObjectURL(url);
    },
    [url]
  );
  return url;
}
function badgeOf(name, mediaType) {
  const dot = name.lastIndexOf(".");
  if (dot > 0 && dot < name.length - 1) return name.slice(dot + 1, dot + 5).toUpperCase();
  return mediaType === PDF ? "PDF" : "TXT";
}

// srcts/chat/recall.ts
function recall(history, at2, text3, key) {
  const showing = at2 !== void 0 && history[at2] === text3;
  if (!showing && text3 !== "") return void 0;
  if (key === "up") {
    if (history.length === 0) return void 0;
    const next = showing ? Math.max(0, at2 - 1) : history.length - 1;
    return { at: next, text: history[next] ?? "" };
  }
  if (!showing) return void 0;
  if (at2 >= history.length - 1) return { at: void 0, text: "" };
  return { at: at2 + 1, text: history[at2 + 1] ?? "" };
}

// srcts/chat/slash.ts
var BUILTINS = [
  { name: "compact", description: "Summarize the conversation so far, keeping the newest messages as they are." },
  { name: "clear", description: "Start a new conversation, keeping this one." },
  { name: "undo", description: "Take back the assistant's last edit of the board." },
  { name: "redo", description: "Apply again what the last undo took back." }
];
function slashCommandOf(line, skills) {
  const name = /^\/(\S+)/u.exec(line)?.[1];
  if (name === void 0) return void 0;
  const builtin = BUILTINS.find((command2) => command2.name === name);
  if (builtin !== void 0) return { kind: "builtin", name: builtin.name };
  const skill = callable(skills).find((given2) => given2.name === name);
  return skill === void 0 ? void 0 : { kind: "skill", skill };
}
function waits(command2, { running, noKey }) {
  if (command2.kind === "builtin" && command2.name === "clear") return false;
  if (running) return true;
  return noKey && (command2.kind === "skill" || command2.name === "compact");
}
function slashCommands(skills) {
  return [...BUILTINS, ...callable(skills).map(({ name, description }) => ({ name, description }))];
}
function listedFor(text3, commands) {
  if (!/^\/\S*$/u.test(text3)) return void 0;
  const typed = text3.slice(1).toLowerCase();
  return commands.filter((command2) => command2.name.toLowerCase().startsWith(typed));
}
function callable(skills) {
  return skills.filter((skill) => skill.userInvocable && !BUILTINS.some((command2) => command2.name === skill.name));
}

// srcts/chat/composer.tsx
import { jsx as jsx3, jsxs as jsxs3 } from "react/jsx-runtime";
var PLACEHOLDER = "Ask about your board";
var ACCEPTED = ACCEPT.split(",");
var FIRST = { text: "", index: 0 };
function Composer() {
  const { ArrowUp, ComposerPrimitive, Paperclip, Square, useAui, useAuiState } = libraries();
  const { addFiles: addFiles2, runCommand, stop } = useChatActions();
  const { commandNote, filesNote, history, noKey, running, runsHere, skills, titleOf } = useChat();
  const aui = useAui();
  const text3 = useAuiState(({ composer }) => composer.text);
  const field = useRef(null);
  const list = useRef(null);
  const [recalled, setRecalled] = useState2(void 0);
  const listId = useId();
  const [highlighted, setHighlighted] = useState2(FIRST);
  const [closedFor, setClosedFor] = useState2(void 0);
  const commandRuns = useRef(false);
  const commands = useMemo2(() => slashCommands(skills), [skills]);
  const command2 = slashCommandOf(text3, skills);
  const showsRecalled = recalled !== void 0 && history[recalled] === text3;
  const listed2 = closedFor === text3 || showsRecalled ? void 0 : listedFor(text3, commands);
  const index = highlighted.text === text3 && listed2 !== void 0 && highlighted.index < listed2.length ? highlighted.index : 0;
  const picked2 = listed2?.[index];
  const optionId = (name) => `${listId}-${name}`;
  useLayoutEffect(() => {
    const el = field.current;
    if (el === null) return;
    el.style.height = "auto";
    el.style.height = `${String(el.scrollHeight)}px`;
  }, [text3]);
  useLayoutEffect(() => {
    const shown4 = list.current;
    const option = shown4?.querySelector('[aria-selected="true"]');
    if (shown4 == null || option == null) return;
    const top = option.offsetTop;
    const bottom = top + option.offsetHeight;
    if (top < shown4.scrollTop) shown4.scrollTop = top;
    else if (bottom > shown4.scrollTop + shown4.clientHeight) shown4.scrollTop = bottom - shown4.clientHeight;
  }, [picked2]);
  const complete = (chosen) => {
    aui.composer.setText(`/${chosen.name} `);
    field.current?.focus();
  };
  const run = (named2, line) => {
    if (commandRuns.current || waits(named2, { running: running !== void 0, noKey })) return;
    commandRuns.current = true;
    runCommand(named2, line).then((ran) => {
      if (ran && aui.composer.getState().text === line) aui.composer.setText("");
    }).catch(() => void 0).finally(() => {
      commandRuns.current = false;
    });
  };
  const listKeys = (event, shown4) => {
    const value = event.currentTarget.value;
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp": {
        if (event.shiftKey || event.altKey || event.metaKey || event.ctrlKey) return false;
        event.preventDefault();
        if (shown4.length > 0) {
          const step = event.key === "ArrowDown" ? 1 : shown4.length - 1;
          setHighlighted({ text: value, index: (index + step) % shown4.length });
        }
        return true;
      }
      case "Tab":
      case "Enter": {
        const chosen = shown4[index];
        if (event.shiftKey || chosen === void 0) return false;
        if (event.key === "Enter" && value === `/${chosen.name}`) return false;
        event.preventDefault();
        complete(chosen);
        return true;
      }
      case "Escape":
        event.preventDefault();
        setClosedFor(value);
        return true;
      default:
        return false;
    }
  };
  const keys2 = (event) => {
    if (event.nativeEvent.isComposing) return;
    if (listed2 !== void 0 && listKeys(event, listed2)) return;
    const el = event.currentTarget;
    if (event.key === "Enter" && !event.shiftKey) {
      const named2 = slashCommandOf(el.value, skills);
      if (named2 === void 0) return;
      event.preventDefault();
      run(named2, el.value);
      return;
    }
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    if (event.shiftKey || event.altKey || event.metaKey || event.ctrlKey) return;
    const key = event.key === "ArrowUp" ? "up" : "down";
    if (el.value !== "" && el.selectionStart !== el.value.length) return;
    const back = recall(history, recalled, el.value, key);
    if (back === void 0) return;
    event.preventDefault();
    setRecalled(back.at);
    aui.composer.setText(back.text);
  };
  const paste = (event) => {
    const files = [...event.clipboardData.files];
    if (files.length > 0) {
      event.preventDefault();
      addFiles2(files);
      return;
    }
    const pasted = event.clipboardData.getData("text/plain");
    if (pasted.length <= PASTE_AS_FILE) return;
    event.preventDefault();
    addFiles2([pastedFile(pasted)]);
  };
  const waitsFor = running === void 0 || runsHere ? void 0 : titleOf(running.conversation) ?? "another conversation";
  const turnLabel = waitsFor === void 0 ? "Send" : `Sends once the turn in \u201C${waitsFor}\u201D ends`;
  const sendLabel = noKey ? "Sends once you enter your key" : turnLabel;
  const commandWaits = command2 !== void 0 && waits(command2, { running: running !== void 0, noKey });
  const commandLabel = !commandWaits ? "Send" : running === void 0 ? "Sends once you enter your key" : turnLabel;
  return /* @__PURE__ */ jsxs3(ComposerPrimitive.Root, { className: "blockr-assistant-composer", children: [
    waitsFor === void 0 ? null : /* @__PURE__ */ jsxs3("p", { className: "blockr-assistant-composer-note", children: [
      "A turn runs in \u201C",
      waitsFor,
      "\u201D."
    ] }),
    listed2 === void 0 ? null : /* @__PURE__ */ jsx3(
      "ul",
      {
        ref: list,
        id: listId,
        className: "blockr-assistant-commands",
        role: "listbox",
        "aria-label": "Slash commands",
        onMouseDown: (event) => {
          event.preventDefault();
        },
        children: listed2.length === 0 ? /* @__PURE__ */ jsx3("li", { className: "blockr-assistant-commands-none", role: "presentation", children: "No matching commands" }) : listed2.map((each, i) => /* @__PURE__ */ jsxs3(
          "li",
          {
            id: optionId(each.name),
            className: "blockr-assistant-command",
            role: "option",
            "aria-selected": i === index,
            onClick: () => {
              complete(each);
            },
            onMouseEnter: () => {
              setHighlighted({ text: text3, index: i });
            },
            children: [
              /* @__PURE__ */ jsxs3("span", { className: "blockr-assistant-command-name", children: [
                "/",
                each.name
              ] }),
              /* @__PURE__ */ jsx3("span", { className: "blockr-assistant-command-description", children: each.description })
            ]
          },
          each.name
        ))
      }
    ),
    /* @__PURE__ */ jsxs3("div", { className: "blockr-assistant-field", children: [
      /* @__PURE__ */ jsx3(StagedFiles, {}),
      /* @__PURE__ */ jsxs3("div", { className: "blockr-assistant-field-row", children: [
        /* @__PURE__ */ jsx3(
          FileTrigger,
          {
            acceptedFileTypes: ACCEPTED,
            allowsMultiple: true,
            onSelect: (picked3) => {
              const files = [...picked3 ?? []];
              if (files.length > 0) addFiles2(files);
            },
            children: /* @__PURE__ */ jsx3(WithTooltip, { tooltip: "Attach files", children: /* @__PURE__ */ jsx3(Button2, { variant: "quiet", className: "blockr-assistant-attach", "aria-label": "Attach files", children: /* @__PURE__ */ jsx3(Icon2, { icon: Paperclip }) }) })
          }
        ),
        /* @__PURE__ */ jsx3(
          ComposerPrimitive.Input,
          {
            asChild: true,
            placeholder: PLACEHOLDER,
            "aria-label": "Message",
            "aria-haspopup": "listbox",
            "aria-autocomplete": "list",
            "aria-controls": listed2 === void 0 ? void 0 : listId,
            "aria-activedescendant": picked2 === void 0 ? void 0 : optionId(picked2.name),
            onChange: () => {
              setClosedFor(void 0);
              setHighlighted(FIRST);
            },
            onKeyDown: keys2,
            onPaste: paste,
            addAttachmentOnPaste: false,
            submitMode: "enter",
            cancelOnEscape: false,
            children: /* @__PURE__ */ jsx3("textarea", { ref: field, rows: 1 })
          }
        ),
        runsHere && running !== void 0 ? /* @__PURE__ */ jsx3(WithTooltip, { tooltip: running.stopping ? "Stopping" : "Stop", children: /* @__PURE__ */ jsx3(
          Button2,
          {
            variant: "primary",
            className: "blockr-assistant-stop",
            isPending: running.stopping,
            "aria-label": running.stopping ? "Stopping" : "Stop",
            onPress: stop,
            children: /* @__PURE__ */ jsx3(Icon2, { icon: Square })
          }
        ) }) : command2 !== void 0 ? /* @__PURE__ */ jsx3(WithTooltip, { tooltip: commandLabel, children: /* @__PURE__ */ jsx3(
          Button2,
          {
            variant: "primary",
            className: "blockr-assistant-send",
            isDisabled: commandWaits,
            "aria-label": commandLabel,
            onPress: () => {
              run(command2, text3);
            },
            children: /* @__PURE__ */ jsx3(Icon2, { icon: ArrowUp })
          }
        ) }) : /* @__PURE__ */ jsx3(ComposerPrimitive.Send, { className: "blockr-assistant-send", title: sendLabel, "aria-label": sendLabel, children: /* @__PURE__ */ jsx3(Icon2, { icon: ArrowUp }) })
      ] })
    ] }),
    filesNote === void 0 ? null : /* @__PURE__ */ jsx3("p", { className: "blockr-assistant-files-note", role: "status", children: filesNote }),
    commandNote === void 0 ? null : /* @__PURE__ */ jsx3("p", { className: "blockr-assistant-command-note", role: "status", children: commandNote })
  ] });
}

// srcts/chat/drawer.tsx
import { useEffect as useEffect2, useId as useId2, useMemo as useMemo3, useState as useState3 } from "react";
import { Button as Button3, GridList, GridListHeader, GridListItem, GridListSection, Icon as Icon3, SearchField, TextField } from "@blockr/ui";
import { Fragment, jsx as jsx4, jsxs as jsxs4 } from "react/jsx-runtime";
var DAY = 24 * 60 * 60 * 1e3;
function Drawer(props) {
  const { onClose, opener, conversations, open: open2, running } = props;
  const { Plus, X } = libraries();
  const heading = useId2();
  const [query, setQuery] = useState3("");
  useEffect2(() => {
    const button = opener.current;
    return () => {
      button?.focus();
    };
  }, [opener]);
  const groups = useMemo3(() => groupConversations(conversations, query), [conversations, query]);
  const empty = Object.keys(conversations).length === 0;
  const keys2 = (event) => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    event.preventDefault();
    onClose();
  };
  return /* @__PURE__ */ jsxs4("div", { className: "blockr-assistant-drawer", onKeyDown: keys2, children: [
    /* @__PURE__ */ jsx4("div", { className: "blockr-assistant-drawer-scrim", onClick: onClose }),
    /* @__PURE__ */ jsxs4("section", { className: "blockr-assistant-drawer-sheet", role: "dialog", "aria-labelledby": heading, children: [
      /* @__PURE__ */ jsxs4("div", { className: "blockr-assistant-drawer-top", children: [
        /* @__PURE__ */ jsx4("h2", { id: heading, children: "Conversations" }),
        /* @__PURE__ */ jsx4(WithTooltip, { tooltip: "Close", children: /* @__PURE__ */ jsx4(Button3, { variant: "quiet", className: "blockr-assistant-drawer-close", "aria-label": "Close", onPress: onClose, children: /* @__PURE__ */ jsx4(Icon3, { icon: X }) }) })
      ] }),
      /* @__PURE__ */ jsxs4("div", { className: "blockr-assistant-drawer-tools", children: [
        /* @__PURE__ */ jsxs4(Button3, { variant: "secondary", className: "blockr-assistant-drawer-new", onPress: props.onNew, children: [
          /* @__PURE__ */ jsx4(Icon3, { icon: Plus }),
          "New"
        ] }),
        /* @__PURE__ */ jsx4(SearchField, { className: "blockr-assistant-drawer-search", placeholder: "Search\u2026", "aria-label": "Search conversations", value: query, onChange: setQuery, autoFocus: true })
      ] }),
      /* @__PURE__ */ jsx4(
        GridList,
        {
          className: "blockr-assistant-drawer-list",
          "aria-labelledby": heading,
          keyboardNavigationBehavior: "tab",
          onAction: (key) => {
            props.onSelect(String(key));
          },
          renderEmptyState: () => empty ? "No conversations yet" : "No conversations found",
          children: groups.map(({ label, items }) => /* @__PURE__ */ jsxs4(GridListSection, { className: "blockr-assistant-drawer-group", children: [
            /* @__PURE__ */ jsx4(GridListHeader, { className: "blockr-assistant-drawer-group-label", children: label }),
            items.map(([id, conversation2]) => /* @__PURE__ */ jsx4(
              Row,
              {
                id,
                conversation: conversation2,
                open: id === open2,
                running: id === running,
                onRename: props.onRename,
                onDelete: props.onDelete,
                onKeyDown: keys2
              },
              id
            ))
          ] }, label))
        }
      )
    ] })
  ] });
}
function Row({ id, conversation: conversation2, open: open2, running, onRename, onDelete, onKeyDown }) {
  const { Check, Pencil, Trash, X } = libraries();
  const [mode, setMode] = useState3("shown");
  return /* @__PURE__ */ jsx4(
    GridListItem,
    {
      id,
      textValue: conversation2.title,
      className: "blockr-assistant-drawer-row",
      isDisabled: mode === "deleting",
      render: (row) => /* @__PURE__ */ jsx4("div", { ...row, "aria-current": open2 ? "true" : void 0 }),
      children: mode === "renaming" ? /* @__PURE__ */ jsx4(
        Rename,
        {
          title: conversation2.title,
          onDone: (title2) => {
            if (title2 !== void 0 && title2 !== conversation2.title) onRename(id, title2);
            setMode("shown");
          }
        }
      ) : /* @__PURE__ */ jsxs4(Fragment, { children: [
        /* @__PURE__ */ jsx4("span", { className: "blockr-assistant-drawer-title", title: conversation2.title, children: conversation2.title }),
        running ? /* @__PURE__ */ jsx4("span", { className: "blockr-assistant-drawer-running", role: "img", "aria-label": "A turn runs", title: "A turn runs in this conversation" }) : null,
        /* @__PURE__ */ jsx4("span", { className: "blockr-assistant-drawer-time", children: formatUpdated(conversation2.updated) }),
        mode === "shown" ? /* @__PURE__ */ jsxs4("span", { className: "blockr-assistant-drawer-actions", onKeyDown, children: [
          /* @__PURE__ */ jsx4(WithTooltip, { tooltip: "Rename", children: /* @__PURE__ */ jsx4(
            Button3,
            {
              variant: "quiet",
              "aria-label": `Rename \u201C${conversation2.title}\u201D`,
              onPress: () => {
                setMode("renaming");
              },
              children: /* @__PURE__ */ jsx4(Icon3, { icon: Pencil })
            }
          ) }),
          /* @__PURE__ */ jsx4(WithTooltip, { tooltip: "Delete", children: /* @__PURE__ */ jsx4(
            Button3,
            {
              variant: "quiet",
              "aria-label": `Delete \u201C${conversation2.title}\u201D`,
              onPress: () => {
                setMode("confirming");
              },
              children: /* @__PURE__ */ jsx4(Icon3, { icon: Trash })
            }
          ) })
        ] }) : mode === "confirming" ? /* @__PURE__ */ jsxs4("span", { className: "blockr-assistant-drawer-confirm", onKeyDown, children: [
          "Delete?",
          /* @__PURE__ */ jsx4(WithTooltip, { tooltip: "Delete", children: /* @__PURE__ */ jsx4(
            Button3,
            {
              variant: "quiet",
              className: "blockr-assistant-drawer-confirm-yes",
              "aria-label": `Delete \u201C${conversation2.title}\u201D`,
              onPress: () => {
                setMode("deleting");
                onDelete(id).catch(() => {
                  setMode("shown");
                });
              },
              children: /* @__PURE__ */ jsx4(Icon3, { icon: Check })
            }
          ) }),
          /* @__PURE__ */ jsx4(WithTooltip, { tooltip: "Keep", children: /* @__PURE__ */ jsx4(
            Button3,
            {
              variant: "quiet",
              className: "blockr-assistant-drawer-confirm-no",
              "aria-label": `Keep \u201C${conversation2.title}\u201D`,
              autoFocus: true,
              onPress: () => {
                setMode("shown");
              },
              children: /* @__PURE__ */ jsx4(Icon3, { icon: X })
            }
          ) })
        ] }) : /* @__PURE__ */ jsx4("span", { className: "blockr-assistant-drawer-confirm", children: "Deleting\u2026" })
      ] })
    }
  );
}
function Rename({ title: title2, onDone }) {
  const [draft, setDraft] = useState3(title2);
  return /* @__PURE__ */ jsx4(
    TextField,
    {
      className: "blockr-assistant-drawer-rename",
      "aria-label": "Title of the conversation",
      value: draft,
      onChange: setDraft,
      autoFocus: true,
      onFocus: (event) => {
        event.target.select();
      },
      onKeyDown: (event) => {
        event.continuePropagation();
        if (event.key === "Enter") {
          event.preventDefault();
          const renamed = normalizeTitle(draft);
          if (renamed !== void 0) onDone(renamed);
        } else if (event.key === "Escape") {
          event.preventDefault();
          onDone(void 0);
        }
      },
      onBlur: () => {
        onDone(void 0);
      }
    }
  );
}
function groupConversations(conversations, query, now = /* @__PURE__ */ new Date()) {
  const sought = query.trim().toLowerCase();
  const sorted = Object.entries(conversations).filter(([, conversation2]) => sought === "" || conversation2.title.toLowerCase().includes(sought)).sort(([, a], [, b]) => Date.parse(b.updated) - Date.parse(a.updated));
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const week = today.getTime() - 7 * DAY;
  const labels = ["Today", "Last 7 days", "Previous"];
  const findLabel = (updated) => {
    const time = Date.parse(updated);
    return time >= today.getTime() ? "Today" : time >= week ? "Last 7 days" : "Previous";
  };
  return labels.flatMap((label) => {
    const items = sorted.filter(([, conversation2]) => findLabel(conversation2.updated) === label);
    return items.length === 0 ? [] : [{ label, items }];
  });
}
function formatUpdated(updated, now = /* @__PURE__ */ new Date()) {
  const then = new Date(updated);
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  return then >= today ? then.toLocaleTimeString(void 0, { hour: "numeric", minute: "2-digit" }) : then.toLocaleDateString(void 0, { month: "short", day: "numeric" });
}

// srcts/chat/footer.tsx
import { Button as Button4, ComboBox, ComboBoxItem, Icon as Icon4 } from "@blockr/ui";
import { jsx as jsx5, jsxs as jsxs5 } from "react/jsx-runtime";
function Footer({ usage, picks, offered: offered2, levelsOf, onPick, onPickLevel, opener, onDrawer }) {
  const { RotateCcwClock } = libraries();
  const next = offered2 === void 0 ? void 0 : resolveModel(offered2, picks.model);
  return /* @__PURE__ */ jsxs5("div", { className: "blockr-assistant-footer", children: [
    /* @__PURE__ */ jsx5(WithTooltip, { tooltip: "Conversations", children: /* @__PURE__ */ jsx5(Button4, { variant: "quiet", className: "blockr-assistant-footer-button", "aria-label": "Conversations", ref: opener, onPress: onDrawer, children: /* @__PURE__ */ jsx5(Icon4, { icon: RotateCcwClock }) }) }),
    offered2 === void 0 || next === void 0 ? null : /* @__PURE__ */ jsx5(Model, { pick: picks.model, next, offered: offered2, onPick }),
    next === void 0 || levelsOf === void 0 ? null : /* @__PURE__ */ jsx5(Level, { levels: levelsOf(next, picks.thinkingLevel, offered2?.settings?.get(next)), onPick: onPickLevel }),
    /* @__PURE__ */ jsx5(Meter, { usage })
  ] });
}
function Model({
  pick,
  next,
  offered: offered2,
  onPick
}) {
  const unoffered = pick !== null && pick !== next ? pick : void 0;
  const choosable = !offered2.named || offered2.models.length > 1;
  if (!choosable && unoffered === void 0) return null;
  return /* @__PURE__ */ jsxs5("div", { className: "blockr-assistant-model", children: [
    unoffered === void 0 ? null : /* @__PURE__ */ jsxs5("span", { className: "blockr-assistant-model-unoffered", title: `The app does not offer ${unoffered}, so the calls go to ${next}.`, children: [
      /* @__PURE__ */ jsx5("s", { children: unoffered }),
      /* @__PURE__ */ jsx5("span", { className: "blockr-assistant-hidden", children: ", which the app does not offer, so the calls go to" })
    ] }),
    choosable ? /* @__PURE__ */ jsx5(
      ComboBox,
      {
        "aria-label": "Model",
        isRequired: true,
        className: "blockr-assistant-pick blockr-assistant-pick-model",
        value: next,
        onChange: (key) => {
          if (key !== null) onPick(String(key));
        },
        defaultItems: offered2.models.map((id) => ({ id })),
        children: (option) => /* @__PURE__ */ jsx5(ComboBoxItem, { id: option.id, children: option.id })
      }
    ) : /* @__PURE__ */ jsx5("span", { className: "blockr-assistant-model-name", children: next })
  ] });
}
function Level({ levels, onPick }) {
  if (levels.levels.length < 2) return null;
  return /* @__PURE__ */ jsx5(
    ComboBox,
    {
      "aria-label": "Thinking level",
      isRequired: true,
      className: "blockr-assistant-pick blockr-assistant-pick-level",
      value: levels.level,
      onChange: (key) => {
        const level2 = levels.levels.find((taken2) => taken2 === key);
        if (level2 !== void 0) onPick(level2);
      },
      defaultItems: levels.levels.map((id) => ({ id })),
      children: (option) => /* @__PURE__ */ jsx5(ComboBoxItem, { id: option.id, children: option.id })
    }
  );
}
function Meter({ usage }) {
  const { ArrowDown, ArrowUp } = libraries();
  const input = (usage?.input ?? 0).toLocaleString();
  const output = (usage?.output ?? 0).toLocaleString();
  return /* @__PURE__ */ jsxs5("p", { className: "blockr-assistant-meter", children: [
    /* @__PURE__ */ jsxs5("span", { title: `Input tokens (this conversation): ${input}`, children: [
      /* @__PURE__ */ jsx5(Icon4, { icon: ArrowUp, size: 12 }),
      /* @__PURE__ */ jsx5("span", { className: "blockr-assistant-hidden", children: "Input tokens: " }),
      input
    ] }),
    /* @__PURE__ */ jsxs5("span", { title: `Output tokens (this conversation): ${output}`, children: [
      /* @__PURE__ */ jsx5(Icon4, { icon: ArrowDown, size: 12 }),
      /* @__PURE__ */ jsx5("span", { className: "blockr-assistant-hidden", children: "Output tokens: " }),
      output
    ] })
  ] });
}

// srcts/chat/hooks.ts
import { useCallback, useEffect as useEffect3, useMemo as useMemo4, useState as useState4, useSyncExternalStore } from "react";
function useBoard(core) {
  const subscribe = useCallback((changed) => core.store.subscribe(changed), [core]);
  const board = useCallback(() => core.store.board(), [core]);
  return useSyncExternalStore(subscribe, board);
}
function useConversations(conversations) {
  const subscribe = useCallback((changed) => conversations.subscribe(changed), [conversations]);
  const all = useCallback(() => conversations.all(), [conversations]);
  return useSyncExternalStore(subscribe, all);
}
function useCompacting(compaction, conversation2) {
  const subscribe = useCallback((changed) => compaction.subscribe(changed), [compaction]);
  const writing = useCallback(() => conversation2 !== void 0 && compaction.writing(conversation2), [compaction, conversation2]);
  return useSyncExternalStore(subscribe, writing);
}
function useRunning(turns) {
  const subscribe = useCallback((changed) => turns.subscribe(changed), [turns]);
  const current = useCallback(() => turns.current(), [turns]);
  return useSyncExternalStore(subscribe, current);
}
function useOffered(models) {
  const subscribe = useCallback((changed) => models.subscribe(changed), [models]);
  const current = useCallback(() => models.current(), [models]);
  return useSyncExternalStore(subscribe, current);
}
function useThinkingLevels(levels) {
  const subscribe = useCallback((changed) => levels.subscribe(changed), [levels]);
  const current = useCallback(() => levels.current(), [levels]);
  return useSyncExternalStore(subscribe, current);
}
function useVisitorKey(key) {
  const subscribe = useCallback((changed) => key.subscribe(changed), [key]);
  const current = useCallback(() => key.current(), [key]);
  return useSyncExternalStore(subscribe, current);
}
function useOpenRouterLogin(login) {
  const subscribe = useCallback((changed) => login.subscribe(changed), [login]);
  const current = useCallback(() => login.current(), [login]);
  return useSyncExternalStore(subscribe, current);
}
function useResolved(promise) {
  const [read, setRead] = useState4(void 0);
  useEffect3(() => {
    let live = true;
    promise.then(
      (value) => {
        if (live) setRead({ of: promise, value });
      },
      () => void 0
    );
    return () => {
      live = false;
    };
  }, [promise]);
  return read?.of === promise ? read.value : void 0;
}
function useSkills(skills) {
  const listed2 = useMemo4(() => skills.list(), [skills]);
  return useResolved(listed2) ?? NO_SKILLS;
}
var NO_SKILLS = [];

// srcts/chat/key.tsx
import { useId as useId3 } from "react";
import { Button as Button5, TextField as TextField2 } from "@blockr/ui";
import { jsx as jsx6, jsxs as jsxs6 } from "react/jsx-runtime";
function KeyForm() {
  const { keyField } = useChat();
  if (keyField === void 0) return null;
  return /* @__PURE__ */ jsx6(Field, { field: keyField }, keyField.state.kind);
}
function Field({ field }) {
  const { giveKey } = useChatActions();
  const note2 = useId3();
  const { state, openRouterLogin } = field;
  const submit = (event) => {
    event.preventDefault();
    const given2 = new FormData(event.currentTarget).get("key");
    const key = typeof given2 === "string" ? given2.trim() : "";
    if (key !== "") giveKey(key);
  };
  return /* @__PURE__ */ jsxs6("form", { className: "blockr-assistant-key", "data-asks": state.kind, "data-openrouter": openRouterLogin?.kind, onSubmit: submit, children: [
    /* @__PURE__ */ jsx6("p", { id: note2, className: "blockr-assistant-key-note", role: alerts(field) ? "alert" : void 0, children: noteOf(field) }),
    openRouterLogin === void 0 ? null : /* @__PURE__ */ jsx6(OpenRouterButton, { login: openRouterLogin }),
    /* @__PURE__ */ jsxs6("div", { className: "blockr-assistant-key-field", children: [
      /* @__PURE__ */ jsx6("input", { type: "text", name: "username", value: field.host, autoComplete: "username", readOnly: true, hidden: true }),
      /* @__PURE__ */ jsx6(
        TextField2,
        {
          className: "blockr-assistant-key-input",
          type: "password",
          name: "key",
          defaultValue: state.kind === "lost" ? state.key : "",
          placeholder: "API key",
          "aria-label": "Your API key",
          "aria-describedby": note2,
          autoComplete: "current-password",
          spellCheck: "false"
        }
      ),
      /* @__PURE__ */ jsx6(Button5, { type: "submit", variant: "primary", children: "Use key" })
    ] })
  ] });
}
function OpenRouterButton({ login }) {
  const { logInWithOpenRouter } = useChatActions();
  const exchanging = login.kind === "exchanging";
  return /* @__PURE__ */ jsx6(Button5, { variant: "secondary", className: "blockr-assistant-openrouter", isDisabled: exchanging, onPress: logInWithOpenRouter, children: exchanging ? "Logging in\u2026" : "Log in with OpenRouter" });
}
function alerts({ state, openRouterLogin }) {
  return state.kind !== "missing" || openRouterLogin?.kind === "blocked" || openRouterLogin?.kind === "failed";
}
function noteOf({ state, host, kept, appHost, openRouterLogin }) {
  if (openRouterLogin?.kind === "blocked") return "The browser blocked the login's window. Allow pop-ups for this page, or enter your API key.";
  if (openRouterLogin?.kind === "failed") return `${openRouterLogin.reason} Log in again, or enter your API key.`;
  switch (state.kind) {
    case "missing":
      return openRouterLogin === void 0 ? `Enter your API key for ${host}. ${keepsOf(kept, appHost, "it")}` : `Log in with OpenRouter, or enter your API key for ${host}. ${keepsOf(kept, appHost, "the key")}`;
    case "refused":
      return openRouterLogin === void 0 ? `The server at ${host} refused your key. Enter another one.` : `The server at ${host} refused your key. Log in with OpenRouter, or enter another key.`;
    case "lost":
      return `The connection to ${host} was lost, and your key may be wrong. Change it, or send your message again.`;
  }
}
function keepsOf(kept, appHost, key) {
  if (kept === void 0) return `The assistant keeps ${key} only until the page reloads.`;
  return kept === "app" ? `The browser keeps ${key} for this app.` : `The browser keeps ${key} for the apps on ${appHost}.`;
}

// srcts/chat/links.tsx
import { Button as Button6, Dialog as Dialog2, Heading as Heading2, Link, Modal as Modal2 } from "@blockr/ui";
import { jsx as jsx7, jsxs as jsxs7 } from "react/jsx-runtime";
var always = false;
function leavesSite(href, page2) {
  try {
    const url = new URL(href, page2);
    return (url.protocol === "http:" || url.protocol === "https:") && url.origin !== new URL(page2).origin;
  } catch {
    return false;
  }
}
function TextLink({ href, title: title2, children }) {
  const { openLink } = useChatActions();
  const link = /* @__PURE__ */ jsx7(
    Link,
    {
      href,
      target: "_blank",
      rel: "noopener noreferrer",
      onClickCapture: (event) => {
        if (href === void 0 || always || !leavesSite(href, globalThis.location.href)) return;
        event.preventDefault();
        openLink(href);
      },
      children
    }
  );
  return title2 === void 0 || title2 === "" ? link : /* @__PURE__ */ jsx7(WithTooltip, { tooltip: title2, children: link });
}
function LinkDialog({ url, onClose }) {
  if (url === void 0) return null;
  const open2 = (remember) => {
    if (remember) always = true;
    globalThis.open(url, "_blank", "noopener,noreferrer");
    onClose();
  };
  return /* @__PURE__ */ jsx7(
    Modal2,
    {
      isOpen: true,
      onOpenChange: (isOpen) => {
        if (!isOpen) onClose();
      },
      className: "blockr-assistant-overlay blockr-assistant-dialog",
      children: /* @__PURE__ */ jsxs7(Dialog2, { children: [
        /* @__PURE__ */ jsx7(Heading2, { slot: "title", level: 2, children: "External Link" }),
        /* @__PURE__ */ jsx7("p", { children: "This link will take you to an external website:" }),
        /* @__PURE__ */ jsx7("p", { className: "blockr-assistant-dialog-url", children: url }),
        /* @__PURE__ */ jsxs7("div", { className: "blockr-assistant-dialog-buttons", children: [
          /* @__PURE__ */ jsx7(
            Button6,
            {
              variant: "quiet",
              className: "blockr-assistant-dialog-always",
              onPress: () => {
                open2(true);
              },
              children: "Always open external links"
            }
          ),
          /* @__PURE__ */ jsx7(
            Button6,
            {
              variant: "primary",
              className: "blockr-assistant-dialog-open",
              autoFocus: true,
              onPress: () => {
                open2(false);
              },
              children: "Open Link"
            }
          ),
          /* @__PURE__ */ jsx7(Button6, { variant: "secondary", className: "blockr-assistant-dialog-cancel", onPress: onClose, children: "Cancel" })
        ] })
      ] })
    }
  );
}

// srcts/chat/messages.ts
import { own as own13 } from "@blockr/core/util";
var FAILURE = "failure";
var ATTACHMENT = "attachment";
var given = /* @__PURE__ */ new WeakMap();
var sent2 = /* @__PURE__ */ new WeakMap();
function shownOf(messages, running, kept) {
  const shown4 = [];
  let opener;
  let span = [];
  let failure;
  const end2 = (last) => {
    const results = last ? running?.results : void 0;
    const reply = last && span.at(-1)?.role !== "assistant" ? running?.reply : void 0;
    if (span.length > 0 || failure !== void 0 || results !== void 0 && Object.keys(results).length > 0 || reply !== void 0) {
      shown4.push(turnOf(opener, span, span.map((message2) => kept(message2.id)), failure, results, reply));
    }
    span = [];
    failure = void 0;
  };
  for (const message2 of messages) {
    const held = kept(message2.id);
    if (isNote(message2)) {
      failure = held?.failure ?? failure;
    } else if (message2.role === "user" || message2.role === "summary") {
      end2(false);
      shown4.push(held?.files === void 0 ? message2 : sentOf(message2, held.files));
      opener = message2;
      failure = held?.failure;
    } else {
      span.push(message2);
      failure = held?.failure ?? failure;
    }
  }
  end2(true);
  return shown4;
}
function threadMessageOf(shown4) {
  if ("kind" in shown4 && shown4.kind === "turn") return turnMessage(shown4);
  const [message2, files] = "kind" in shown4 ? [shown4.message, shown4.files] : [shown4, []];
  const createdAt = new Date(message2.created);
  if (message2.role === "summary") return { role: "system", id: message2.id, createdAt, content: [{ type: "text", text: textOf2(message2.parts) }] };
  return { role: "user", id: message2.id, createdAt, content: userContent2(message2.parts, files) };
}
function sentOf(message2, files) {
  const last = sent2.get(message2);
  if (last?.files === files) return last;
  const next = { kind: "sent", id: message2.id, message: message2, files };
  sent2.set(message2, next);
  return next;
}
function waitingCalls(messages, running) {
  if (running === void 0) return /* @__PURE__ */ new Set();
  const last = messages.at(-1);
  const calls = [...last?.role === "assistant" ? last.parts : [], ...running.reply?.parts ?? []];
  return new Set(calls.flatMap((part) => part.type === "tool_call" && !Object.hasOwn(running.results, part.id) ? [part.id] : []));
}
function turnOf(opener, messages, kept, failure, results, reply) {
  const anchor = opener ?? messages[0];
  const last = anchor === void 0 ? void 0 : given.get(anchor);
  if (last !== void 0 && same(last.messages, messages) && same(last.kept, kept) && last.failure === failure && last.results === results && last.reply === reply) {
    return last;
  }
  const turn = { kind: "turn", id: `${anchor?.id ?? "start"}-turn`, messages, kept, failure, results, reply };
  if (anchor !== void 0) given.set(anchor, turn);
  return turn;
}
function turnMessage(turn) {
  const results = resultsOf2(turn);
  const content = [];
  for (const [index, message2] of turn.messages.entries()) {
    if (message2.role === "assistant") content.push(...replyContent(turn.kept[index]?.reasoning ?? [], message2.parts, results));
  }
  if (turn.reply !== void 0) content.push(...replyContent(turn.reply.reasoning, turn.reply.parts, results));
  if (turn.failure !== void 0) content.push({ type: `data-${FAILURE}`, data: turn.failure });
  const first = turn.messages[0];
  return { role: "assistant", id: turn.id, ...first === void 0 ? {} : { createdAt: new Date(first.created) }, content };
}
function resultsOf2(turn) {
  const results = /* @__PURE__ */ new Map();
  for (const [index, message2] of turn.messages.entries()) {
    if (message2.role !== "tool") continue;
    const images = turn.kept[index]?.images ?? {};
    for (const part of message2.parts) {
      if (part.type !== "tool_result") continue;
      const kept = own13(images, part.id) ?? [];
      results.set(part.id, { result: { text: part.text, images: kept, count: part.images ?? 0 }, error: part.error === true });
    }
  }
  for (const [id, answered] of Object.entries(turn.results ?? {})) {
    if (!results.has(id)) results.set(id, { result: { text: answered.text, images: answered.images, count: answered.images.length }, error: answered.isError });
  }
  return results;
}
function replyContent(reasoning, parts, results) {
  const thought = reasoning.filter((text3) => text3.trim() !== "").map((text3) => ({ type: "reasoning", text: text3 }));
  const said = parts.flatMap((part) => {
    switch (part.type) {
      case "text":
        return part.text === "" ? [] : [{ type: "text", text: part.text }];
      case "tool_call": {
        const answered = results.get(part.id);
        return [
          {
            type: "tool-call",
            toolCallId: part.id,
            toolName: part.tool,
            args: part.args,
            ...answered === void 0 ? {} : { result: answered.result, isError: answered.error }
          }
        ];
      }
      default:
        return [];
    }
  });
  return [...thought, ...said];
}
function userContent2(parts, files) {
  let index = -1;
  return parts.flatMap((part) => {
    switch (part.type) {
      case "text":
        return [{ type: "text", text: part.text }];
      case "attachment": {
        index += 1;
        const file = files[index];
        const data = { name: part.name, media_type: part.media_type, ...file === void 0 ? {} : { file } };
        return [{ type: `data-${ATTACHMENT}`, data }];
      }
      default:
        return [];
    }
  });
}
function textOf2(parts) {
  return parts.flatMap((part) => part.type === "text" ? [part.text] : []).join("\n\n");
}
function same(a, b) {
  return a.length === b.length && a.every((item, index) => item === b[index]);
}

// srcts/chat/notifications.tsx
import { useNotified } from "@blockr/core/react";
import { jsx as jsx8 } from "react/jsx-runtime";
function Notifications({ core }) {
  const notifications = useNotified(core, { plugin: assistantClassId(core) });
  return /* @__PURE__ */ jsx8("div", { className: "blockr-assistant-notifications", "aria-live": "polite", children: notifications.length === 0 ? null : /* @__PURE__ */ jsx8("ul", { "aria-label": "Notifications", children: notifications.map(({ id, severity, message: message2 }) => /* @__PURE__ */ jsx8("li", { className: "blockr-assistant-notification", "data-severity": severity, children: plainText(message2) }, id)) }) });
}
var ANSI = /(?:\u001b\[|\u009b)[0-?]*[ -/]*[@-~]|\u001b\][^\u0007\u001b]*(?:\u0007|\u001b\\)/g;
function plainText(message2) {
  return message2.replace(ANSI, "");
}

// srcts/chat/open.ts
var KEY = "blockr.assistant-open_conversation";
function storedConversation() {
  try {
    return globalThis.localStorage.getItem(KEY) ?? void 0;
  } catch {
    return void 0;
  }
}
function storeConversation(id) {
  try {
    if (id === void 0) globalThis.localStorage.removeItem(KEY);
    else globalThis.localStorage.setItem(KEY, id);
  } catch {
  }
}

// srcts/chat/send.ts
async function sendMessage(assistant, open2, text3, files, picks, opened2, skill) {
  const { conversations, turns } = assistant;
  let conversation2 = open2;
  if (conversation2 === void 0) {
    conversation2 = newId();
    await conversations.addConversation(conversation2, NEW_CONVERSATION, picks);
    opened2(conversation2);
  }
  const parts = [
    ...text3.trim() === "" ? [] : [{ type: "text", text: text3 }],
    ...skill === void 0 ? [] : [{ type: "skill", name: skill.name, text: skill.text }],
    ...files.map((file) => ({ type: "attachment", name: file.name, media_type: file.mediaType }))
  ];
  const message2 = { id: newId(), role: "user", parts, created: (/* @__PURE__ */ new Date()).toISOString() };
  await conversations.addMessage(conversation2, message2, files.length === 0 ? void 0 : { files: files.map((file) => file.kept) });
  void turns.run(conversation2).catch(() => void 0);
}

// srcts/chat/transcript.tsx
import { useMemo as useMemo5 } from "react";
import { Button as Button9, Icon as Icon6 } from "@blockr/ui";

// srcts/chat/fold.tsx
import { Button as Button7, Disclosure, DisclosurePanel } from "@blockr/ui";
import { jsx as jsx9, jsxs as jsxs8 } from "react/jsx-runtime";
function Fold({ className, title: title2, children, ...data }) {
  return /* @__PURE__ */ jsxs8(Disclosure, { className: `blockr-assistant-fold ${className}`, ...data, children: [
    /* @__PURE__ */ jsx9(Button7, { slot: "trigger", variant: "quiet", className: "blockr-assistant-fold-title", children: title2 }),
    /* @__PURE__ */ jsx9(DisclosurePanel, { className: "blockr-assistant-fold-panel", children })
  ] });
}

// srcts/chat/greeting.ts
var EMPTY = {
  lead: "What do you want to build?",
  note: "I can add blocks from the installed types and wire them together",
  suggestions: ["Load a dataset and show me what is in it", "Build a chart from one of the built-in datasets", "Set up a filtered table I can explore"]
};
var FILLED = {
  lead: "What do you want to see?",
  note: "I can read what these blocks produce, change and rewire them",
  suggestions: ["Summarize what is on this board", "Add a chart of the data on this board", "Check this board for problems"]
};
function greetingOf(board) {
  return Object.keys(board.blocks).length === 0 ? EMPTY : FILLED;
}

// srcts/chat/markdown.tsx
import { useEffect as useEffect4, useState as useState5 } from "react";
import { Button as Button8 } from "@blockr/ui";
import { jsx as jsx10, jsxs as jsxs9 } from "react/jsx-runtime";
var COPIED_MS = 2e3;
var COMPONENTS = {
  a: TextLink,
  table: Table,
  CodeHeader
};
var plugins;
function MarkdownText() {
  const { MarkdownTextPrimitive, remarkGfm } = libraries();
  plugins ??= [remarkGfm];
  return /* @__PURE__ */ jsx10(MarkdownTextPrimitive, { className: "blockr-assistant-markdown", remarkPlugins: plugins, smooth: false, components: COMPONENTS });
}
function Markdown({ text: text3, running = false }) {
  const { TextMessagePartProvider } = libraries();
  return /* @__PURE__ */ jsx10(TextMessagePartProvider, { text: text3, isRunning: running, children: /* @__PURE__ */ jsx10(MarkdownText, {}) });
}
function Table({ children }) {
  return /* @__PURE__ */ jsx10("div", { className: "blockr-assistant-table", children: /* @__PURE__ */ jsx10("table", { children }) });
}
function CodeHeader({ language, code }) {
  const [copied, setCopied] = useState5(false);
  useEffect4(() => {
    if (!copied) return;
    const timer = setTimeout(() => {
      setCopied(false);
    }, COPIED_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [copied]);
  return /* @__PURE__ */ jsxs9("div", { className: "blockr-assistant-code-header", children: [
    /* @__PURE__ */ jsx10("span", { children: language ?? "" }),
    /* @__PURE__ */ jsx10(
      Button8,
      {
        variant: "quiet",
        className: "blockr-assistant-copy",
        onPress: () => {
          const clipboard = globalThis.navigator?.clipboard;
          void clipboard?.writeText(code).then(
            () => {
              setCopied(true);
            },
            () => void 0
          );
        },
        children: copied ? "Copied" : "Copy"
      }
    )
  ] });
}

// srcts/chat/rows.ts
function segmentsOf(parts) {
  const segments = [];
  let run = [];
  const end2 = () => {
    if (run.length > 0) segments.push({ kind: "tools", rows: rowsOf(run) });
    run = [];
  };
  for (const [index, part] of parts.entries()) {
    if (part.type === "tool-call") {
      run.push(callOf2(part));
      continue;
    }
    if (part.type === "text" || part.type === "reasoning") {
      end2();
      segments.push({ kind: part.type, index });
    } else if (part.type === "data" && part.name === FAILURE && typeof part.data === "string") {
      end2();
      segments.push({ kind: "failure", text: part.data });
    }
  }
  end2();
  return segments;
}
function rowsOf(calls) {
  const rows = /* @__PURE__ */ new Map();
  for (const call of calls) rows.set(call.tool, [...rows.get(call.tool) ?? [], call]);
  return [...rows].map(([tool2, called]) => ({ tool: tool2, calls: called }));
}
function toolTitle(tool2) {
  const words = tool2.replaceAll("_", " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}
function callOf2(part) {
  return {
    id: typeof part.toolCallId === "string" ? part.toolCallId : "",
    tool: typeof part.toolName === "string" ? part.toolName : "",
    args: part.args,
    result: isShownResult(part.result) ? part.result : void 0,
    error: part.isError === true
  };
}
function isShownResult(value) {
  if (typeof value !== "object" || value === null) return false;
  const result = value;
  return typeof result.text === "string" && Array.isArray(result.images) && typeof result.count === "number";
}

// srcts/chat/tools.tsx
import { Icon as Icon5 } from "@blockr/ui";

// srcts/chat/edit.ts
import { idText as idText2 } from "@blockr/core/ids";
import { isObject as isObject9, own as own14 } from "@blockr/core/util";
function editView(args, text3, error, core, board) {
  const commands = listed(args).map((id) => labelOf(id, core));
  const result = parsed(text3);
  if (result === void 0) return { commands, blocks: [], refused: void 0 };
  if (result.applied === false && error) {
    const refusing = idRecordOf(result.command);
    const command2 = refusing === void 0 ? void 0 : labelOf(refusing, core);
    return { commands, blocks: [], refused: { command: command2, failures: strings(result.failures) } };
  }
  const blocks = Object.entries(object2(result.blocks)).map(([id, entry]) => {
    const status = object2(entry).status;
    const left = typeof status !== "string" || !Object.hasOwn(board.blocks, id);
    return { id, name: nameOf(id, board), status: typeof status === "string" ? status : void 0, removed: left };
  });
  const reviewed2 = new Set(blocks.map((block) => block.id));
  const removed = strings(object2(result.removed).blocks).filter((id) => !reviewed2.has(id)).map((id) => ({ id, name: id, status: void 0, removed: true }));
  return { commands, blocks: [...blocks, ...removed], refused: void 0 };
}
function listed(args) {
  const commands = object2(args).commands;
  if (!Array.isArray(commands)) return [];
  return commands.flatMap((entry) => {
    const id = idRecordOf(object2(entry).command);
    return id === void 0 ? [] : [id];
  });
}
function labelOf(record2, core) {
  const id = idOf(core, record2);
  const command2 = id === void 0 ? void 0 : core.commands.registered().get(id);
  return command2?.label ?? idText2(record2);
}
function idRecordOf(value) {
  const { package: pkg, id } = object2(value);
  return typeof pkg === "string" && typeof id === "string" ? { package: pkg, id } : void 0;
}
function nameOf(id, board) {
  const block = own14(board.blocks, id);
  return block === void 0 || block.name === "" ? id : block.name;
}
function parsed(text3) {
  if (text3 === void 0) return void 0;
  try {
    const value = JSON.parse(text3);
    return isObject9(value) ? value : void 0;
  } catch {
    return void 0;
  }
}
function object2(value) {
  return isObject9(value) ? value : {};
}
function strings(value) {
  return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
}

// srcts/chat/status.ts
import { own as own15 } from "@blockr/core/util";
var DOTS = {
  stale: { filled: true, job: "muted-foreground", tooltip: "Inputs changed since this block last ran" },
  waiting: { filled: false, job: "warning", tooltip: "Waiting for a data input" },
  invalid: { filled: true, job: "warning", tooltip: "Set this block's inputs" },
  failed: { filled: true, job: "destructive", tooltip: "Evaluation failed" },
  ready: { filled: true, job: "success", tooltip: "Up to date" },
  unevaluated: { filled: false, job: "muted-foreground", tooltip: "Not evaluated yet" }
};
function dotOf(status) {
  return own15(DOTS, status);
}
function dotColor(dot) {
  return `var(--bk-color-${dot.job})`;
}

// srcts/chat/tools.tsx
import { Fragment as Fragment2, jsx as jsx11, jsxs as jsxs10 } from "react/jsx-runtime";
var EDITS = /* @__PURE__ */ new Set(["edit", "undo_edit"]);
function ToolRows({ rows }) {
  return /* @__PURE__ */ jsx11("div", { className: "blockr-assistant-tools", children: rows.map((row) => /* @__PURE__ */ jsx11(ToolRow, { row }, row.calls[0]?.id ?? row.tool)) });
}
function ToolRow({ row }) {
  const { waiting: waiting2 } = useChat();
  const states = row.calls.map((call) => stateOf(call, waiting2));
  const state = rowState(states);
  const edits = EDITS.has(row.tool) ? /* @__PURE__ */ jsx11(Edits, { calls: row.calls }) : null;
  return /* @__PURE__ */ jsx11(
    Fold,
    {
      className: "blockr-assistant-tool",
      "data-state": state,
      title: /* @__PURE__ */ jsxs10(Fragment2, { children: [
        /* @__PURE__ */ jsx11(StateMark, { state }),
        /* @__PURE__ */ jsx11("span", { className: "blockr-assistant-tool-title", children: toolTitle(row.tool) }),
        row.calls.length > 1 ? /* @__PURE__ */ jsx11("span", { className: "blockr-assistant-tool-count", children: row.calls.length }) : null,
        edits
      ] }),
      children: /* @__PURE__ */ jsx11("div", { className: "blockr-assistant-tool-calls", children: row.calls.map((call, index) => /* @__PURE__ */ jsx11(CallDetails, { call, state: states[index] ?? "done" }, call.id)) })
    }
  );
}
function Edits({ calls }) {
  const { core } = useChatActions();
  const board = useBoard(core);
  const views = calls.map((call) => editView(call.args, call.result?.text, call.error, core, board));
  const commands = views.flatMap((view) => view.commands);
  const blocks = /* @__PURE__ */ new Map();
  for (const view of views) for (const block of view.blocks) blocks.set(block.id, block);
  const refused2 = views.flatMap((view) => view.refused === void 0 ? [] : [view.refused]);
  return /* @__PURE__ */ jsxs10("span", { className: "blockr-assistant-edit", children: [
    commands.length > 0 ? /* @__PURE__ */ jsx11("span", { className: "blockr-assistant-edit-commands", children: commands.join(", ") }) : null,
    blocks.size > 0 ? /* @__PURE__ */ jsx11("span", { className: "blockr-assistant-edit-blocks", children: [...blocks.values()].map((block) => /* @__PURE__ */ jsx11(Block, { block }, block.id)) }) : null,
    refused2.map((refusal, index) => /* @__PURE__ */ jsxs10("span", { className: "blockr-assistant-edit-refused", children: [
      refusal.command === void 0 ? "Refused" : `Refused by ${refusal.command}`,
      refusal.failures.length > 0 ? `: ${refusal.failures.join(" ")}` : ""
    ] }, index))
  ] });
}
function Block({ block }) {
  const dot = block.status === void 0 ? void 0 : dotOf(block.status);
  const style = dot === void 0 ? void 0 : { "--blockr-assistant-dot": dotColor(dot) };
  return /* @__PURE__ */ jsxs10("span", { className: "blockr-assistant-block", "data-removed": block.removed ? "" : void 0, title: block.removed ? `${block.name} left the board` : dot?.tooltip, children: [
    dot === void 0 ? null : /* @__PURE__ */ jsx11("span", { className: "blockr-assistant-dot", "data-filled": dot.filled ? "" : void 0, style }),
    /* @__PURE__ */ jsx11("span", { className: "blockr-assistant-block-name", children: block.name })
  ] });
}
function CallDetails({ call, state }) {
  return /* @__PURE__ */ jsxs10("div", { className: "blockr-assistant-call", "data-state": state, children: [
    /* @__PURE__ */ jsx11("div", { className: "blockr-assistant-call-label", children: "Args" }),
    /* @__PURE__ */ jsx11("pre", { className: "blockr-assistant-call-args", children: argsText(call.args) }),
    /* @__PURE__ */ jsx11("div", { className: "blockr-assistant-call-label", children: "Result" }),
    /* @__PURE__ */ jsx11(Result, { call, state })
  ] });
}
function Result({ call, state }) {
  if (state === "running") return /* @__PURE__ */ jsx11("p", { className: "blockr-assistant-call-note", children: "Running" });
  if (state === "ended" || call.result === void 0) return /* @__PURE__ */ jsx11("p", { className: "blockr-assistant-call-note", children: ENDED });
  const { text: text3, images, count } = call.result;
  return /* @__PURE__ */ jsxs10(Fragment2, { children: [
    text3 === "" ? null : /* @__PURE__ */ jsx11("pre", { className: "blockr-assistant-call-result", children: text3 }),
    images.map((image2, index) => /* @__PURE__ */ jsx11(
      "img",
      {
        className: "blockr-assistant-call-image",
        src: `data:${image2.mimeType};base64,${image2.data}`,
        alt: `Image ${String(index + 1)} of the result`
      },
      index
    )),
    images.length === 0 && count > 0 ? /* @__PURE__ */ jsx11("p", { className: "blockr-assistant-call-note", children: count === 1 ? "The result had an image, which the board does not keep." : `The result had ${String(count)} images, which the board does not keep.` }) : null
  ] });
}
function StateMark({ state }) {
  const { Check, LoaderCircle, Minus, X } = libraries();
  const { icon, label } = {
    running: { icon: LoaderCircle, label: "Running" },
    done: { icon: Check, label: "Done" },
    failed: { icon: X, label: "Failed" },
    ended: { icon: Minus, label: "Ended before it returned" }
  }[state];
  return /* @__PURE__ */ jsx11("span", { className: "blockr-assistant-tool-mark", "data-state": state, title: label, children: /* @__PURE__ */ jsx11(Icon5, { icon, size: 12, label }) });
}
function stateOf(call, waiting2) {
  if (call.result === void 0) return waiting2.has(call.id) ? "running" : "ended";
  return call.error ? "failed" : "done";
}
function rowState(states) {
  for (const state of ["running", "failed", "ended"]) {
    if (states.includes(state)) return state;
  }
  return "done";
}
function argsText(args) {
  return JSON.stringify(args ?? {}, null, 2);
}

// srcts/chat/transcript.tsx
import { Fragment as Fragment3, jsx as jsx12, jsxs as jsxs11 } from "react/jsx-runtime";
function Transcript() {
  const { ArrowDown, AuiIf, ThreadPrimitive } = libraries();
  return /* @__PURE__ */ jsxs11(ThreadPrimitive.Viewport, { className: "blockr-assistant-transcript", children: [
    /* @__PURE__ */ jsx12(AuiIf, { condition: isEmpty, children: /* @__PURE__ */ jsx12(Greeting, {}) }),
    /* @__PURE__ */ jsx12(ThreadPrimitive.Messages, { children: drawMessage }),
    /* @__PURE__ */ jsx12(Working, {}),
    /* @__PURE__ */ jsx12(Compacting, {}),
    /* @__PURE__ */ jsx12("div", { className: "blockr-assistant-transcript-end", children: /* @__PURE__ */ jsx12(ThreadPrimitive.ScrollToBottom, { className: "blockr-assistant-to-bottom", title: "Scroll to the newest message", "aria-label": "Scroll to the newest message", children: /* @__PURE__ */ jsx12(Icon6, { icon: ArrowDown }) }) })
  ] });
}
function isEmpty(state) {
  return state.thread.isEmpty;
}
function drawMessage({ message: message2 }) {
  switch (message2.role) {
    case "user":
      return /* @__PURE__ */ jsx12(UserMessage, {});
    case "system":
      return /* @__PURE__ */ jsx12(Summary, {});
    default:
      return /* @__PURE__ */ jsx12(Reply, {});
  }
}
function Greeting() {
  const { core, send } = useChatActions();
  const { noKey, running } = useChat();
  const board = useBoard(core);
  const { lead, note: note2, suggestions } = greetingOf(board);
  return /* @__PURE__ */ jsxs11("div", { className: "blockr-assistant-greeting", children: [
    /* @__PURE__ */ jsx12("h3", { children: lead }),
    /* @__PURE__ */ jsx12("p", { children: note2 }),
    /* @__PURE__ */ jsx12("ul", { className: "blockr-assistant-suggestions", children: suggestions.map((suggestion) => /* @__PURE__ */ jsx12("li", { children: /* @__PURE__ */ jsx12(
      Button9,
      {
        variant: "secondary",
        className: "blockr-assistant-suggestion",
        isDisabled: running !== void 0 || noKey,
        onPress: () => {
          send(suggestion);
        },
        children: suggestion
      }
    ) }, suggestion)) })
  ] });
}
function UserMessage() {
  const { MessagePrimitive, useAuiState } = libraries();
  const parts = useAuiState(({ message: message2 }) => message2.parts);
  const text3 = parts.flatMap((part) => part.type === "text" ? [part.text] : []).join("\n\n");
  const files = parts.flatMap((part) => part.type === "data" && part.name === ATTACHMENT ? [sentFile(part.data)] : []);
  return /* @__PURE__ */ jsxs11(MessagePrimitive.Root, { className: "blockr-assistant-user", children: [
    text3 === "" ? null : /* @__PURE__ */ jsx12("div", { className: "blockr-assistant-user-text", children: text3 }),
    files.length === 0 ? null : /* @__PURE__ */ jsx12(SentFiles, { files })
  ] });
}
function Reply() {
  const { MessagePrimitive, useAuiState } = libraries();
  const parts = useAuiState(({ message: message2 }) => message2.parts);
  const running = useAuiState(({ message: message2 }) => message2.status?.type === "running");
  const segments = useMemo5(() => segmentsOf(parts), [parts]);
  return /* @__PURE__ */ jsx12(MessagePrimitive.Root, { className: "blockr-assistant-reply", children: segments.map((segment) => {
    switch (segment.kind) {
      case "text":
        return /* @__PURE__ */ jsx12(MessagePrimitive.PartByIndex, { index: segment.index, components: TEXT }, `text-${String(segment.index)}`);
      case "reasoning": {
        const part = parts[segment.index];
        const text3 = part?.type === "reasoning" ? part.text : "";
        const last = segment.index === parts.length - 1;
        return /* @__PURE__ */ jsx12(Reasoning, { text: text3, running: running && last }, `reasoning-${String(segment.index)}`);
      }
      case "tools":
        return /* @__PURE__ */ jsx12(ToolRows, { rows: segment.rows }, `tools-${segment.rows[0]?.calls[0]?.id ?? ""}`);
      case "failure":
        return /* @__PURE__ */ jsx12("p", { className: "blockr-assistant-failure", role: "alert", children: segment.text }, "failure");
    }
  }) });
}
var TEXT = { Text: MarkdownText };
function Reasoning({ text: text3, running }) {
  return /* @__PURE__ */ jsx12(
    Fold,
    {
      className: "blockr-assistant-reasoning",
      "data-running": running ? "" : void 0,
      title: /* @__PURE__ */ jsxs11(Fragment3, { children: [
        /* @__PURE__ */ jsx12(Chevron, {}),
        /* @__PURE__ */ jsx12("span", { className: "blockr-assistant-reasoning-label", children: "Reasoning" })
      ] }),
      children: /* @__PURE__ */ jsx12("div", { className: "blockr-assistant-reasoning-text", children: /* @__PURE__ */ jsx12(Markdown, { text: text3, running }) })
    }
  );
}
function Chevron() {
  const { ChevronRight } = libraries();
  return /* @__PURE__ */ jsx12("span", { className: "blockr-assistant-chevron", children: /* @__PURE__ */ jsx12(Icon6, { icon: ChevronRight, size: 12 }) });
}
function Summary() {
  const { MessagePrimitive, useAuiState } = libraries();
  const parts = useAuiState(({ message: message2 }) => message2.parts);
  const text3 = parts.flatMap((part) => part.type === "text" ? [part.text] : []).join("\n\n");
  return /* @__PURE__ */ jsx12(MessagePrimitive.Root, { className: "blockr-assistant-summary", children: /* @__PURE__ */ jsx12(
    Fold,
    {
      className: "blockr-assistant-summary-row",
      title: /* @__PURE__ */ jsxs11(Fragment3, { children: [
        /* @__PURE__ */ jsx12(Chevron, {}),
        "Summary of the earlier messages"
      ] }),
      children: /* @__PURE__ */ jsx12("div", { className: "blockr-assistant-summary-text", children: /* @__PURE__ */ jsx12(Markdown, { text: text3 }) })
    }
  ) });
}
function Working() {
  const { running, runsHere, waiting: waiting2, compacting } = useChat();
  if (running === void 0 || !runsHere || running.stopping || compacting) return null;
  const streamed = running.reply !== void 0 && (running.reply.parts.length > 0 || running.reply.reasoning.length > 0);
  if (streamed || waiting2.size > 0) return null;
  return /* @__PURE__ */ jsxs11("p", { className: "blockr-assistant-working", "aria-label": "The assistant is working", children: [
    /* @__PURE__ */ jsx12("span", {}),
    /* @__PURE__ */ jsx12("span", {}),
    /* @__PURE__ */ jsx12("span", {})
  ] });
}
function Compacting() {
  const { compacting } = useChat();
  if (!compacting) return null;
  return /* @__PURE__ */ jsx12("p", { className: "blockr-assistant-compacting", role: "status", children: "Writing a summary of the earlier messages" });
}
function sentFile(data) {
  const given2 = typeof data === "object" && data !== null ? data : {};
  return {
    name: typeof given2.name === "string" ? given2.name : "",
    media_type: typeof given2.media_type === "string" ? given2.media_type : "",
    ...given2.file === void 0 ? {} : { file: given2.file }
  };
}

// srcts/chat/chat.tsx
import { jsx as jsx13, jsxs as jsxs12 } from "react/jsx-runtime";
function Chat({ core, assistant }) {
  const { AssistantRuntimeProvider, MessageNotSentError, useExternalStoreRuntime } = libraries();
  const { conversations, turns, models, compaction } = assistant;
  const all = useConversations(conversations);
  const running = useRunning(turns);
  const offered2 = useOffered(models);
  const levelsOf = useThinkingLevels(assistant.thinkingLevels);
  const deployment = useResolved(assistant.deployment);
  const visitorKey = useVisitorKey(assistant.key);
  const openRouterLogin = useOpenRouterLogin(assistant.openRouterLogin);
  const [chosen, setChosen] = useState6(storedConversation);
  const [nextPicks, setNextPicks] = useNextPicks(assistant);
  const [drawer, setDrawer] = useState6(false);
  const opener = useRef2(null);
  const [link, setLink] = useState6(void 0);
  const [file, setFile] = useState6(void 0);
  const [filesNote, setFilesNote] = useState6(void 0);
  const [commandNote, setCommandNote] = useState6(void 0);
  const skills = useSkills(assistant.skills);
  const [dragging, setDragging] = useState6(false);
  const attachments = useMemo6(() => attachmentAdapter(), []);
  const adding = useRef2(Promise.resolve());
  const open2 = chosen !== void 0 && Object.hasOwn(all, chosen) ? chosen : void 0;
  const conversation2 = open2 === void 0 ? void 0 : all[open2];
  const messages = conversation2?.messages ?? NO_MESSAGES;
  const runsHere = running !== void 0 && running.conversation === open2;
  const compacting = useCompacting(compaction, open2);
  const visitorAuthenticates = deployment?.credential.kind === "visitor";
  const noKey = visitorAuthenticates && keyOf(visitorKey) === void 0;
  const keyField = useMemo6(() => {
    if (deployment === void 0 || !visitorAuthenticates || visitorKey.kind === "given") return void 0;
    const offered3 = assistant.openRouterLogin.offers(deployment.baseUrl) ? openRouterLogin : void 0;
    return { state: visitorKey, host: new URL(deployment.baseUrl).host, kept: assistant.key.kept(), appHost: globalThis.location.host, openRouterLogin: offered3 };
  }, [assistant, deployment, openRouterLogin, visitorAuthenticates, visitorKey]);
  const shown4 = shownOf(messages, runsHere ? running : void 0, (message2) => open2 === void 0 ? void 0 : conversations.kept(open2, message2));
  const openConversation = useCallback2((id) => {
    storeConversation(id);
    setChosen(id);
  }, []);
  const send = useCallback2(
    (text3, files = []) => {
      if (text3.trim() === "" && files.length === 0 || turns.current() !== void 0 || noKey) return Promise.resolve();
      return sendMessage(assistant, open2, text3, files, nextPicks, openConversation);
    },
    [assistant, nextPicks, noKey, open2, openConversation, turns]
  );
  const logError = useCallback2(
    (error) => {
      core.log("blockr.assistant").error(asError2(error));
    },
    [core]
  );
  const pick = (model2) => {
    if (open2 === void 0) setNextPicks({ ...nextPicks, model: model2 });
    else conversations.setModel(open2, model2).catch(logError);
  };
  const pickLevel = (level2) => {
    if (open2 === void 0) setNextPicks({ ...nextPicks, thinkingLevel: level2 });
    else conversations.setThinkingLevel(open2, level2).catch(logError);
  };
  const clear = useCallback2(() => {
    const held = open2 === void 0 ? void 0 : conversations.get(open2);
    if (held !== void 0) setNextPicks(picksOf(held));
    openConversation(void 0);
  }, [conversations, open2, openConversation, setNextPicks]);
  const startNew = () => {
    clear();
    setDrawer(false);
  };
  const runCommand = useCallback2(
    async (command2, line) => {
      if (waits(command2, { running: turns.current() !== void 0, noKey })) return false;
      setCommandNote(void 0);
      if (command2.kind === "skill") {
        const { name } = command2.skill;
        let text3;
        try {
          text3 = await assistant.skills.read(name);
        } catch {
          return false;
        }
        if (turns.current() !== void 0 || assistant.signal.aborted) return false;
        try {
          await sendMessage(assistant, open2, line, [], nextPicks, openConversation, { name, text: text3 });
        } catch (error) {
          logError(error);
          return false;
        }
        return true;
      }
      switch (command2.name) {
        case "compact":
          if (open2 !== void 0) compaction.compact(open2).catch(logError);
          return true;
        case "clear":
          clear();
          return true;
        case "undo":
          setCommandNote(undoAssistant(core, assistant.notes));
          return true;
        case "redo":
          setCommandNote(redo(core));
          return true;
      }
    },
    [assistant, clear, compaction, core, logError, nextPicks, noKey, open2, openConversation, turns]
  );
  const remove = async (id) => {
    const removed = all[id];
    const wasOpen = id === open2;
    if (turns.current()?.conversation === id) {
      turns.stop();
      await turnEnds(turns, id);
    }
    if (assistant.signal.aborted) return;
    try {
      await conversations.removeConversation(id);
    } catch (error) {
      logError(error);
      throw error;
    }
    if (wasOpen) setNextPicks(removed === void 0 ? NO_PICKS : picksOf(removed));
  };
  const runtime = useExternalStoreRuntime({
    messages: shown4,
    convertMessage: threadMessageOf,
    isRunning: runsHere,
    isSendDisabled: running !== void 0 || noKey,
    adapters: { attachments },
    onNew: async (message2) => {
      setFilesNote(void 0);
      setCommandNote(void 0);
      try {
        await send(textOf3(message2), attachedOf(message2.attachments ?? []));
      } catch (error) {
        core.log("blockr.assistant").error(asError2(error));
        throw new MessageNotSentError("The message did not enter the conversation.");
      }
    },
    onCancel: () => {
      turns.stop();
      return Promise.resolve();
    }
  });
  const actions = useMemo6(
    () => ({
      core,
      send: (text3) => {
        send(text3).catch((error) => {
          core.log("blockr.assistant").error(asError2(error));
        });
      },
      runCommand,
      stop: () => {
        turns.stop();
      },
      openLink: setLink,
      addFiles: (files) => {
        const composer = runtime.thread.composer;
        const add = async () => {
          setFilesNote(await addFiles(composer, files));
        };
        adding.current = adding.current.then(add).catch((error) => {
          core.log("blockr.assistant").error(asError2(error));
        });
      },
      openFile: setFile,
      giveKey: (key) => {
        assistant.key.give(key);
      },
      logInWithOpenRouter: () => {
        assistant.openRouterLogin.start();
      }
    }),
    [assistant, core, runCommand, runtime, send, turns]
  );
  const history = useMemo6(() => messages.filter((message2) => message2.role === "user" && !isNote(message2)).map(joinText).filter((text3) => text3 !== ""), [messages]);
  const waiting2 = useMemo6(() => waitingCalls(messages, runsHere ? running : void 0), [messages, running, runsHere]);
  const state = useMemo6(
    () => ({
      running,
      runsHere,
      compacting,
      waiting: waiting2,
      history,
      titleOf: (id) => own16(all, id)?.title,
      filesNote,
      skills,
      commandNote,
      keyField,
      noKey
    }),
    [all, commandNote, compacting, filesNote, history, keyField, noKey, running, runsHere, skills, waiting2]
  );
  const closeFile = useCallback2(() => {
    setFile(void 0);
  }, []);
  const escape = (event) => {
    if (event.key !== "Escape" || event.defaultPrevented || running === void 0) return;
    event.preventDefault();
    turns.stop();
  };
  const dragOver = (event) => {
    if (!event.dataTransfer.types.includes("Files")) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    setDragging(true);
  };
  const dragLeave = (event) => {
    if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) setDragging(false);
  };
  const drop = (event) => {
    setDragging(false);
    if (event.dataTransfer.files.length === 0) return;
    event.preventDefault();
    actions.addFiles([...event.dataTransfer.files]);
  };
  return /* @__PURE__ */ jsx13(AssistantRuntimeProvider, { runtime, children: /* @__PURE__ */ jsx13(ChatActionsContext, { value: actions, children: /* @__PURE__ */ jsx13(ChatStateContext, { value: state, children: /* @__PURE__ */ jsxs12(
    "div",
    {
      className: "blockr-assistant-chat",
      "data-dragging": dragging ? "" : void 0,
      onKeyDown: escape,
      onDragOver: dragOver,
      onDragLeave: dragLeave,
      onDrop: drop,
      children: [
        /* @__PURE__ */ jsxs12("div", { className: "blockr-assistant-chat-main", inert: drawer, children: [
          /* @__PURE__ */ jsx13(Transcript, {}),
          /* @__PURE__ */ jsx13(Notifications, { core }),
          /* @__PURE__ */ jsx13(KeyForm, {}),
          /* @__PURE__ */ jsx13(Composer, {}),
          /* @__PURE__ */ jsx13(
            Footer,
            {
              usage: conversation2?.usage,
              picks: conversation2 === void 0 ? nextPicks : picksOf(conversation2),
              offered: offered2,
              levelsOf,
              onPick: pick,
              onPickLevel: pickLevel,
              opener,
              onDrawer: () => {
                setDrawer(true);
              }
            }
          )
        ] }),
        drawer ? /* @__PURE__ */ jsx13(
          Drawer,
          {
            onClose: () => {
              setDrawer(false);
            },
            opener,
            conversations: all,
            open: open2,
            running: running?.conversation,
            onSelect: (id) => {
              openConversation(id);
              setDrawer(false);
            },
            onNew: startNew,
            onRename: (id, title2) => {
              conversations.renameConversation(id, title2).catch(logError);
            },
            onDelete: remove
          }
        ) : null,
        /* @__PURE__ */ jsx13(
          LinkDialog,
          {
            url: link,
            onClose: () => {
              setLink(void 0);
            }
          }
        ),
        /* @__PURE__ */ jsx13(FileDialog, { file, onClose: closeFile })
      ]
    }
  ) }) }) });
}
var NO_MESSAGES = [];
function undoAssistant(core, notes) {
  const origin = assistantClassId(core);
  if (!core.store.canUndo(origin)) return "The assistant has no edit left to take back.";
  try {
    notes.asUser(() => {
      core.store.undo(origin);
    });
    return void 0;
  } catch (error) {
    return `The board refused to take back the assistant's last edit: ${failuresOf(error).join(" ")}`;
  }
}
function redo(core) {
  if (!core.store.canRedo()) return "No undo has taken back an edit to apply again.";
  try {
    core.store.redo();
    return void 0;
  } catch (error) {
    return `The board refused to apply the edit again: ${failuresOf(error).join(" ")}`;
  }
}
var heldPicks = /* @__PURE__ */ new WeakMap();
var NO_PICKS = { model: null };
function useNextPicks(assistant) {
  const [nextPicks, setPicks] = useState6(() => heldPicks.get(assistant) ?? NO_PICKS);
  const setNextPicks = useCallback2(
    (picks) => {
      heldPicks.set(assistant, picks);
      setPicks(picks);
    },
    [assistant]
  );
  return [nextPicks, setNextPicks];
}
function picksOf(conversation2) {
  return { model: conversation2.model, thinkingLevel: conversation2.thinking_level };
}
function turnEnds(turns, conversation2) {
  return new Promise((resolve) => {
    if (turns.current()?.conversation !== conversation2) {
      resolve();
      return;
    }
    const stop = turns.subscribe(() => {
      if (turns.current()?.conversation === conversation2) return;
      stop();
      resolve();
    });
  });
}
function textOf3(message2) {
  return message2.content.flatMap((part) => part.type === "text" ? [part.text] : []).join("\n");
}

// srcts/chat/panel.tsx
import { jsx as jsx14 } from "react/jsx-runtime";
function Panel({ core }) {
  const assistant = useAssistant(core);
  const loaded2 = useLibraries(core);
  const levels = useThinkingLevels2(assistant);
  usePreloadedCatalogs();
  usePreloadedApi(assistant);
  return /* @__PURE__ */ jsx14("div", { className: "blockr-assistant", children: loaded2 === "failed" ? /* @__PURE__ */ jsx14("p", { className: "blockr-assistant-unloaded", children: "The chat could not load. Reload the page to try again." }) : loaded2 && levels && assistant !== void 0 ? /* @__PURE__ */ jsx14(Chat, { core, assistant }, assistantKey(assistant)) : null });
}
function useAssistant(core) {
  const [assistant, setAssistant] = useState7(() => open(assistantOf(core)));
  useEffect5(() => {
    if (assistant !== void 0 && !assistant.signal.aborted) {
      const closed2 = () => {
        setAssistant(void 0);
      };
      assistant.signal.addEventListener("abort", closed2, { once: true });
      return () => {
        assistant.signal.removeEventListener("abort", closed2);
      };
    }
    let live = true;
    void nextAssistant(core).then((next) => {
      if (live) setAssistant(next);
    });
    return () => {
      live = false;
    };
  }, [assistant, core]);
  return open(assistant);
}
function useLibraries(core) {
  const [loaded2, setLoaded] = useState7(librariesLoaded);
  useEffect5(() => {
    if (loaded2 !== false) return;
    let live = true;
    loadLibraries().then(
      () => {
        if (live) setLoaded(true);
      },
      (error) => {
        core.log("blockr.assistant").error(new Error(`The assistant's chat could not load its libraries: ${String(error)}`, { cause: error }));
        if (live) setLoaded("failed");
      }
    );
    return () => {
      live = false;
    };
  }, [core, loaded2]);
  return loaded2;
}
function useThinkingLevels2(assistant) {
  const [, setLoaded] = useState7(void 0);
  const done = assistant !== void 0 && levelsLoaded.has(assistant);
  useEffect5(() => {
    if (assistant === void 0 || done) return;
    let live = true;
    void assistant.thinkingLevels.load().then(() => {
      levelsLoaded.add(assistant);
      if (live) setLoaded(assistant);
    });
    return () => {
      live = false;
    };
  }, [assistant, done]);
  return done;
}
var levelsLoaded = /* @__PURE__ */ new WeakSet();
function usePreloadedCatalogs() {
  useEffect5(() => {
    preloadCatalogs();
  }, []);
}
function usePreloadedApi(assistant) {
  useEffect5(() => {
    if (assistant === void 0) return;
    assistant.deployment.then(
      (deployment) => {
        preloadApi(deployment.api);
      },
      () => void 0
    );
  }, [assistant]);
}
function open(assistant) {
  return assistant?.signal.aborted === false ? assistant : void 0;
}
var keys = /* @__PURE__ */ new WeakMap();
var drawn = 0;
function assistantKey(assistant) {
  let key = keys.get(assistant);
  if (key === void 0) {
    drawn += 1;
    key = String(drawn);
    keys.set(assistant, key);
  }
  return key;
}

// srcts/modules/assistant_plugin/index.tsx
var api = 1;
var assistant_plugin_default = {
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
    schema: assistant_plugin_schema_default,
    /** The state that the assistant starts with on a board that opens without it. */
    default: {
      /**
       * The conversations by their ids.
       * The default holds none.
       */
      conversations: {}
    }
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
    return void 0;
  }
};
export {
  api,
  assistant_plugin_default as default
};
