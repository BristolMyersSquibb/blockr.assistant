// The icon that an element shows, for the tests of the chat, which draws
// Lucide's icons with blockr.ui's Icon, as blockr.core's tests read the icons
// that core draws.

import type { IconNode } from "@blockr/ui/icons";

// The shape of the first svg in the element given, or of the element itself
// where it is one: each element of the svg as its tag with its attributes,
// as an icon of @blockr/ui/icons holds its shape. So a test compares it with
// the icon that the chat is to show, as `expect(shownIcon(button)).toEqual(X)`.
// It throws where there is no element, or where the element holds no svg.
export function shownIcon(el: Element | null | undefined): IconNode {
  if (el === null || el === undefined) throw new Error("There is no element to show an icon.");
  const svg = el.localName === "svg" ? el : el.querySelector("svg");
  if (svg === null) throw new Error(`The element ${el.localName} shows no icon.`);
  return [...svg.children].map((child) => [child.localName, Object.fromEntries([...child.attributes].map(({ name, value }) => [name, value]))]);
}
