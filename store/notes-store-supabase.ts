'use client';
import { create } from 'zustand';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import toast from 'react-hot-toast';

export type DatabaseNote = {
  id: string;
  user_id: string;
  title: string | null;
  content: string | null;
  color: string | null;
  pinned: boolean;
  archived: boolean;
  labels: string[];
  created_at: string;
  updated_at: string;
};

export type Note = {
  id: string;
  title: string;
  content: string;
  color?: string;
  pinned?: boolean;
  archived?: boolean;
  labels?: string[];
  createdAt: string;
  updatedAt: string;
};

type NotesState = {
  notes: Note[];
  query: string;
  loading: boolean;
  setQuery: (q: string) => void;
  fetchNotes: () => Promise<void>;
  addNote: (partial: { title: string; content: string; color?: string; labels?: string[] }) => Promise<void>;
  updateNote: (id: string, changes: Partial<Pick<Note, 'title' | 'content' | 'pinned' | 'archived' | 'color' | 'labels'>>, showToast?: boolean) => Promise<void>;
  removeNote: (id: string) => Promise<void>;
  togglePin: (id: string) => Promise<void>;
  toggleArchive: (id: string) => Promise<void>;
  filtered: () => Note[];
};

// Transform database note to app note
const transformNote = (dbNote: DatabaseNote): Note => ({
  id: dbNote.id,
  title: dbNote.title || '',
  content: dbNote.content || '',
  color: dbNote.color || '#ffffff',
  pinned: dbNote.pinned,
  archived: dbNote.archived,
  labels: dbNote.labels,
  createdAt: dbNote.created_at,
  updatedAt: dbNote.updated_at,
});

export const useNotesStore = create<NotesState>((set, get) => {
  const supabase = createClientComponentClient();

  return {
  notes: [],
  query: '',
  loading: false,

  setQuery: (q: string) => set({ query: q }),

  fetchNotes: async () => {
    set({ loading: true });
    try {
      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const transformedNotes = data?.map(transformNote) || [];
      set({ notes: transformedNotes });
    } catch (error) {
      console.error('Error fetching notes:', error);
    } finally {
      set({ loading: false });
    }
  },

  addNote: async (partial) => {
    try {
      const supabase = createClientComponentClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error('Please sign in to create notes');
        return;
      }

      const { data, error } = await supabase
        .from('notes')
        .insert({
          user_id: user.id,
          title: partial.title,
          content: partial.content,
          color: partial.color || '#ffffff',
          labels: partial.labels || [],
        })
        .select()
        .single();

      if (error) throw error;

      const newNote = transformNote(data);
      set(state => ({
        notes: [newNote, ...state.notes]
      }));
      
      toast.success('Note created successfully!');
    } catch (error) {
      console.error('Error adding note:', error);
      toast.error('Failed to create note');
    }
  },

  updateNote: async (id, changes, showToast = true) => {
    try {
      const supabase = createClientComponentClient();
      const { error } = await supabase
        .from('notes')
        .update({
          title: changes.title,
          content: changes.content,
          color: changes.color,
          pinned: changes.pinned,
          archived: changes.archived,
          labels: changes.labels,
        })
        .eq('id', id);

      if (error) throw error;

      set(state => ({
        notes: state.notes.map(note =>
          note.id === id
            ? { ...note, ...changes, updatedAt: new Date().toISOString() }
            : note
        )
      }));
      
      if (showToast) {
        toast.success('Note updated successfully!');
      }
    } catch (error) {
      console.error('Error updating note:', error);
      if (showToast) {
        toast.error('Failed to update note');
      }
      throw error;
    }
  },

  removeNote: async (id) => {
    try {
      const supabase = createClientComponentClient();
      const { error } = await supabase
        .from('notes')
        .delete()
        .eq('id', id);

      if (error) throw error;

      set(state => ({
        notes: state.notes.filter(note => note.id !== id)
      }));
      
      toast.success('Note deleted successfully!');
    } catch (error) {
      console.error('Error removing note:', error);
      toast.error('Failed to delete note');
    }
  },

  togglePin: async (id) => {
    const note = get().notes.find(n => n.id === id);
    if (note) {
      try {
        await get().updateNote(id, { pinned: !note.pinned }, false);
        toast.success(note.pinned ? 'Note unpinned' : 'Note pinned');
      } catch (error) {
        toast.error('Failed to update pin status');
      }
    }
  },

  toggleArchive: async (id) => {
    const note = get().notes.find(n => n.id === id);
    if (note) {
      try {
        await get().updateNote(id, { archived: !note.archived }, false);
        toast.success(note.archived ? 'Note unarchived' : 'Note archived');
      } catch (error) {
        toast.error('Failed to update archive status');
      }
    }
  },

  filtered: () => {
    const { notes, query } = get();
    if (!query.trim()) return notes.filter(n => !n.archived);
    const q = query.toLowerCase();
    return notes.filter(n =>
      !n.archived &&
      (n.title.toLowerCase().includes(q) ||
       n.content.toLowerCase().includes(q) ||
       n.labels?.some(label => label.toLowerCase().includes(q)))
    );
  }
  };
});
