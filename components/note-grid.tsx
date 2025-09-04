'use client';
import { useNotesStore } from '../store/notes-store-supabase';
import { NoteItem } from './note-item';
import { Note } from '../store/notes-store-supabase';

export function NoteGrid({ notes }: { notes: Note[] }) {
  if (!notes.length) return <p className="text-sm text-neutral-500">No notes yet</p>;
  return (
    <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
      {notes.map(n => (
        <NoteItem key={n.id} note={n} />
      ))}
    </div>
  );
}
