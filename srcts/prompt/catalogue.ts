// The sections of the system prompt that list what the model builds with: the
// block classes that the app offers and the commands that the edit tool runs.
// Neither changes while the board is open, so the cache serves them, and the
// model starts an edit without a round trip to list them first.
// - Each block class comes on one line: its registry id as `package::id`, its
//   name, its data inputs and the first sentence of its description.
//   describe_block_type gives the schema of its state.
// - Each command comes on one line: its id, its args with `?` after an
//   optional one, and the first sentence of its description.
//   describe_command gives the JSON Schema of its args.
// - The assistant's own commands are left out, as the edit tool refuses them.

import type { CommandId, CoreApi, Json } from "@blockr/core";
import { idForModel } from "../ids/index.ts";

export type Core = Pick<CoreApi, "blockRegistry" | "commands">;

// The first sentence of a description, on one line, at most `max` characters.
export function firstSentence(text: string | undefined, max = 160): string {
  const flat = (text ?? "").replace(/\s+/g, " ").trim();
  const end = flat.search(/[.!?](\s|$)/);
  const sentence = end === -1 ? flat : flat.slice(0, end + 1);
  return sentence.length <= max ? sentence : `${sentence.slice(0, max - 1).trimEnd()}…`;
}

export function blockTypesSection(core: Core): string | undefined {
  const lines = [...core.blockRegistry()].map(([id, entry]) => {
    const inputs = entry.inputs.length === 0 ? "no inputs" : entry.inputs.join(", ") === "..." ? "any number of inputs" : `inputs: ${entry.inputs.join(", ")}`;
    const about = firstSentence(entry.description);
    return `- ${idForModel(id)}: ${entry.name} (${inputs})${about === "" ? "" : `. ${about}`}`;
  });
  if (lines.length === 0) return undefined;
  return ["## Block types", "The block classes that the app offers. Call describe_block_type for the schema of a class's state before you add a block of it.", ...lines].join("\n");
}

export function commandsSection(core: Core, own: ReadonlySet<CommandId>): string | undefined {
  const lines = [...core.commands.registered()]
    .filter(([id]) => !own.has(id))
    .map(([id, command]) => `- ${idForModel(id)}(${argList(command.args)}): ${firstSentence(command.description ?? command.label, 200)}`);
  if (lines.length === 0) return undefined;
  return ["## Commands", "What the edit tool runs. `?` marks an optional arg; describe_command gives the JSON Schema of the args.", ...lines].join("\n");
}

type JsonRecord = Readonly<Record<string, Json>>;

function isRecord(value: Json | undefined): value is JsonRecord {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function argList(schema: Json | undefined): string {
  if (!isRecord(schema)) return "";
  return fields(schema, 0);
}

// The properties of an object schema as `name: type`, with `?` after an
// optional one, and nested objects one level deep.
function fields(schema: JsonRecord, depth: number): string {
  const properties = schema.properties;
  if (!isRecord(properties)) return "";
  const listed = schema.required;
  const required = new Set<string>();
  if (Array.isArray(listed)) for (const name of listed as readonly Json[]) if (typeof name === "string") required.add(name);
  return Object.entries(properties)
    .map(([name, value]) => `${name}${required.has(name) ? "" : "?"}: ${typeOf(value, depth + 1)}`)
    .join(", ");
}

function typeOf(schema: Json, depth: number): string {
  if (!isRecord(schema)) return "any";
  for (const key of ["anyOf", "oneOf"]) {
    const options = schema[key];
    if (Array.isArray(options)) return (options as readonly Json[]).map((option) => typeOf(option, depth)).join(" | ");
  }
  if (Array.isArray(schema.enum)) return (schema.enum as readonly Json[]).map((value) => JSON.stringify(value)).join(" | ");
  if (schema.const !== undefined) return JSON.stringify(schema.const);
  const type = Array.isArray(schema.type) ? (schema.type as readonly Json[]).filter((name): name is string => typeof name === "string").join(" | ") : typeof schema.type === "string" ? schema.type : undefined;
  if (type === "array") return `${isRecord(schema.items) ? typeOf(schema.items, depth) : "any"}[]`;
  if ((type === "object" || type === undefined) && isRecord(schema.properties)) return depth > 2 ? "object" : `{${fields(schema, depth)}}`;
  return type ?? "any";
}
