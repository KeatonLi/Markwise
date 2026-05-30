export interface FileEntry {
  name: string;
  path: string;
  is_directory: boolean;
  children?: FileEntry[];
}

export interface AIOperation {
  id: string;
  label: string;
  prompt: string;
}

export type AIOperationId =
  | "polish"
  | "continue"
  | "summarize"
  | "tone_formal"
  | "tone_casual"
  | "tone_concise"
  | "tone_detailed"
  | "fix_grammar";
