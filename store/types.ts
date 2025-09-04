export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  pinned?: boolean; // surfaced at top
  archived?: boolean; // hidden from main list
  color?: string; // background color token
  labels?: string[]; // simple text labels
}
