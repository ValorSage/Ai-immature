
export enum AppState {
  HOME,
  WORKSPACE,
}

export interface Message {
  sender: 'user' | 'ai';
  text: string;
}

export enum FileType {
  FILE,
  FOLDER,
}

export interface FileNode {
  name: string;
  type: FileType;
  path: string;
  content?: string;
  children?: FileNode[];
}

export enum WorkspaceTab {
  PREVIEW = 'PREVIEW',
  EXPLORER = 'EXPLORER',
}

export type AiAction = 
  | { action: 'CREATE_FILE'; path: string; content: string; }
  | { action: 'UPDATE_FILE'; path: string; content: string; }
  | { action: 'DELETE_FILE'; path: string; };

export interface AiResponse {
  thought: string;
  actions: AiAction[];
  response: string;
}
