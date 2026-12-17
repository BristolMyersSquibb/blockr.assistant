// The assistant's state: its types, from which the build generates its
// schema, and what reads and changes it.

export {
  addedUsage,
  assistantClassId,
  assistantState,
  at,
  canCompact,
  CLASS,
  findConversation,
  holdsMessage,
  isNote,
  joinText,
  messagesToDrop,
  NEW_CONVERSATION,
  newConversation,
  opensExchange,
  PACKAGE,
  THINKING_LEVELS,
  withThinkingLevel,
} from "./state.ts";
export type {
  AssistantState,
  AttachmentPart,
  ChangesPart,
  Conversation,
  ConversationId,
  Message,
  MessageId,
  Part,
  Role,
  SkillPart,
  TextPart,
  ThinkingLevel,
  ToolCallPart,
  ToolResultPart,
  Usage,
} from "./types.ts";
