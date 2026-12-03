// A row that folds: the model's reasoning, the calls of a tool and a summary
// (https://github.com/BristolMyersSquibb/blockr/wiki/Rewrite-1.4.4#tool-calls).
// Each is a Disclosure of blockr.ui, which is folded at first. Its title is
// the button that opens and folds it, a quiet Button of blockr.ui. The title
// is not a heading, as DisclosureHeader of blockr.ui would draw it, since a
// reply holds a row for each run of calls, and a heading for each would fill
// the page's outline.
// A folded row keeps its text on the page, hidden until found, so that the
// browser's search in the page finds it, and a match opens the row.
// The data attributes given go on the row's element, as data-state on a
// tool's row and data-running on the reasoning, which the stylesheet reads.

import type { ReactElement, ReactNode } from "react";
import { Button, Disclosure, DisclosurePanel } from "@blockr/ui";

export interface FoldProps {
  readonly className: string;
  // What the row's title shows, which the row shows while it is folded too.
  readonly title: ReactNode;
  // What the row shows below its title while it is open.
  readonly children: ReactNode;
  readonly "data-state"?: string | undefined;
  readonly "data-running"?: string | undefined;
}

export function Fold({ className, title, children, ...data }: FoldProps): ReactElement {
  return (
    <Disclosure className={`blockr-assistant-fold ${className}`} {...data}>
      <Button slot="trigger" variant="quiet" className="blockr-assistant-fold-title">
        {title}
      </Button>
      <DisclosurePanel className="blockr-assistant-fold-panel">{children}</DisclosurePanel>
    </Disclosure>
  );
}
