// @vitest-environment node

// How the build writes the schema of the assistant's state.

import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";
import { stateSchema } from "./build.ts";

let root: string;

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), "blockr-assistant-build-"));
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

async function write(files: Readonly<Record<string, string>>): Promise<void> {
  for (const [path, content] of Object.entries(files)) {
    const file = join(root, path);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, content);
  }
}

test("takes the descriptions of the state's schema from the state's own types alone", async () => {
  // A package that npm installed, as core's declarations are, whose types
  // carry comments.
  await write({
    "tsconfig.client.json": JSON.stringify({ compilerOptions: { module: "preserve", strict: true, types: [] } }),
    "node_modules/pkg/package.json": JSON.stringify({ name: "pkg", types: "index.d.ts" }),
    "node_modules/pkg/index.d.ts": [
      "/** A value of the package's. */",
      "export type Value = string;",
      "/** A name of the package's. */",
      "export type Name = string;",
      "/** A pair of the package's. */",
      "export type Pair = {",
      "  /** The first of the pair. */",
      "  readonly first: string;",
      "  /** What the pair is for. */",
      "  readonly description: string;",
      "};",
      "",
    ].join("\n"),
    "srcts/state/types.ts": [
      'import type { Name, Pair, Value } from "pkg";',
      "",
      "export type { Name };",
      "",
      "/** The state. */",
      "export type AssistantState = {",
      "  /** The value of the state. */",
      "  readonly value: Value;",
      "  readonly name: Name;",
      "  readonly pair: Pair;",
      "  readonly own: Own;",
      "};",
      "",
      "/** A type of the state's own. */",
      "export type Own = {",
      "  /** A member of the type. */",
      "  readonly member: string;",
      "};",
      "",
    ].join("\n"),
  });
  const out = join(root, "inst", "js");
  await mkdir(out, { recursive: true });

  expect(await stateSchema(root, out)).toBe(join("inst", "js", "assistant_plugin.schema.json"));

  const schema = JSON.parse(await readFile(join(out, "assistant_plugin.schema.json"), "utf8")) as {
    readonly description: string;
    readonly properties: Readonly<Record<string, Readonly<Record<string, unknown>>>>;
    readonly definitions: Readonly<Record<string, Readonly<Record<string, unknown>>>>;
  };
  expect(schema.description).toBe("The state.");
  expect(schema.properties.value).toEqual({ $ref: "#/definitions/Value", description: "The value of the state." });
  expect(schema.definitions.Own).toMatchObject({
    description: "A type of the state's own.",
    properties: { member: { type: "string", description: "A member of the type." } },
  });
  // The package's types get no description, and neither do their members.
  // That holds for Name too, which the state's file exports again.
  // The property of Pair named description keeps its schema.
  expect(schema.definitions.Value).toEqual({ type: "string" });
  expect(schema.definitions.Name).toEqual({ type: "string" });
  expect(schema.definitions.Pair).toEqual({
    type: "object",
    properties: { first: { type: "string" }, description: { type: "string" } },
    required: ["first", "description"],
    additionalProperties: false,
  });
});
