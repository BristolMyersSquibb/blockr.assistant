// The parts of assistant-ui, of its Markdown and of remark-gfm that the chat
// draws with, and the icons of Lucide that it draws. The build bundles them,
// minified, into a file of their own, chat-<hash>.js, as it bundles pi's
// parts into pi-<hash>.js. The chat imports this file as it first mounts
// (./libraries.ts), so the page fetches the bundle only once a frontend shows
// the chat.
// Only the files of the chat import these packages, so that a move away from
// assistant-ui rewrites the chat alone.

export {
  AssistantRuntimeProvider,
  AuiIf,
  ComposerPrimitive,
  MessageNotSentError,
  MessagePrimitive,
  TextMessagePartProvider,
  ThreadPrimitive,
  // The chat calls useAui() without args, which gives the client of the
  // nearest provider. Only its overload that takes args is deprecated.
  // eslint-disable-next-line @typescript-eslint/no-deprecated
  useAui,
  useAuiState,
  useExternalStoreRuntime,
} from "@assistant-ui/react";
export { MarkdownTextPrimitive } from "@assistant-ui/react-markdown";
export { default as remarkGfm } from "remark-gfm";

// The icons of Lucide that the chat draws with Icon of @blockr/ui, from
// @blockr/ui/icons, which offers some 2,100 of them
// (https://github.com/BristolMyersSquibb/blockr/wiki/Rewrite-1.7.3#the-icons).
// The build bundles these alone into chat-<hash>.js. The chat's files take
// them from there, so the module holds none of Lucide's code, which its vendor
// check refuses (../build/build.ts).
// - Paperclip on the button that attaches files, ArrowUp on the send button,
//   and Square on the stop button, which the stylesheet fills while the
//   pointer rests on the button (./composer.tsx).
// - ArrowDown on the button that scrolls to the newest message, and
//   ChevronRight before the title of the reasoning and of a summary
//   (./transcript.tsx).
// - LoaderCircle, Check, X and Minus as the mark of a tool's row: while a call
//   runs, once every call returned, where one failed, and where the turn ended
//   before one returned (./tools.tsx).
// - X on the button that closes the dialog of a file (./files.tsx). The tag of
//   a staged file draws blockr.ui's own button that removes it.
// - RotateCcwClock on the footer's button that opens the drawer of
//   conversations, and ArrowUp and ArrowDown beside the tokens in and out
//   (./footer.tsx).
// - X on the button that closes the drawer, and Plus on its button New.
//   Pencil and Trash on the buttons of a conversation's row that rename and
//   delete it, and Check and X on the buttons that confirm and cancel the
//   delete (./drawer.tsx).
// An icon that the chat starts to draw goes here.
export {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronRight,
  LoaderCircle,
  Minus,
  Paperclip,
  Pencil,
  Plus,
  RotateCcwClock,
  Square,
  Trash,
  X,
} from "@blockr/ui/icons";
