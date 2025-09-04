'use client';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { nanoid } from 'nanoid';
import { Note } from './types';

type NotesState = {
  notes: Note[];
  query: string;
  addNote: (partial: { title: string; content: string; color?: string; labels?: string[] }) => void;
  updateNote: (id: string, changes: Partial<Pick<Note, 'title' | 'content' | 'pinned' | 'archived' | 'color' | 'labels'>>) => void;
  removeNote: (id: string) => void;
  togglePin: (id: string) => void;
  toggleArchive: (id: string) => void;
  setQuery: (q: string) => void;
  filtered: () => Note[];
};

export const useNotesStore = create<NotesState>()(persist((set, get) => ({
  notes: [],
  query: '',
  addNote: (partial) => set(state => ({
    notes: [
      {
        id: nanoid(),
        title: partial.title,
        content: partial.content,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        color: partial.color,
        labels: partial.labels ?? []
      },
      ...state.notes
    ]
  })),
  updateNote: (id, changes) => set(state => ({
    notes: state.notes.map(n => n.id === id ? { ...n, ...changes, updatedAt: new Date().toISOString() } : n)
  })),
  removeNote: (id) => set(state => ({ notes: state.notes.filter(n => n.id !== id) })),
  togglePin: (id) => set(state => ({
    notes: state.notes.map(n => n.id === id ? { ...n, pinned: !n.pinned, updatedAt: new Date().toISOString() } : n)
  })),
  toggleArchive: (id) => set(state => ({
    notes: state.notes.map(n => n.id === id ? { ...n, archived: !n.archived, updatedAt: new Date().toISOString() } : n)
  })),
  setQuery: (q) => set({ query: q }),
  filtered: () => {
    const { notes, query } = get();
    if (!query.trim()) return notes.filter(n => !n.archived);
    const q = query.toLowerCase();
    return notes.filter(n => !n.archived && (
      n.title.toLowerCase().includes(q) ||
      n.content.toLowerCase().includes(q) ||
      (n.labels || []).some(l => l.toLowerCase().includes(q))
    ));
  }
}), { 
  name: 'keep-notes',
  storage: createJSONStorage(() => {
    if (typeof window !== 'undefined') {
      return localStorage;
    }
    return {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {}
    };
  })
}));
