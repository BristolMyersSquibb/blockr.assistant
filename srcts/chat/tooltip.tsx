// The tooltip of a button of the chat, which is blockr.ui's
// (https://github.com/BristolMyersSquibb/blockr/wiki/Rewrite-1.4.4#the-panel).
// React Aria shows it once the pointer has rested on the button for half a
// second, and at once as the keyboard's focus reaches the button. It draws the
// tooltip in a portal at the end of the page's body.
// React Aria shows no tooltip for a disabled button, so the chat says why a
// button waits in another way too, as the note above the message field does.
// While the tooltip shows, Escape hides it alone. React Aria takes that key
// at the document, before the chat sees it, so the key neither stops a turn
// nor closes the drawer.
// The button keeps its name for assistive technology, in its aria-label or
// its text. The tooltip describes the button while it shows.
// An element that takes no focus cannot hold a tooltip of React Aria's, so it
// keeps its title, which the browser shows. Those are the mark of the
// conversation whose turn runs, the name of a conversation or of a staged
// file, the mark of a tool call's state and a block in an edit's row.
// The send button that sends a message is assistant-ui's, and keeps its title
// too. The browser shows the title while the button is disabled as well, and
// the title then says what the send waits for. The button that scrolls to the
// newest message is assistant-ui's as well, and keeps its title.

import type { ReactElement } from "react";
import { Tooltip, TooltipTrigger } from "@blockr/ui";

// The button given, a Button or a Link of blockr.ui, with the tooltip.
export function WithTooltip({ tooltip, children }: { readonly tooltip: string; readonly children: ReactElement }): ReactElement {
  return (
    <TooltipTrigger>
      {children}
      <Tooltip>{tooltip}</Tooltip>
    </TooltipTrigger>
  );
}
