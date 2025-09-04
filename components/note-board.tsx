'use client';
import { useState } from 'react';
import { NoteEditor } from './note-editor-simple';
import { NoteGrid } from './note-grid';
import { useNotesStore } from '../store/notes-store-supabase';
import { ClientOnly } from './client-only';

interface NoteBoardProps {
  currentView: string;
  sidebarOpen: boolean;
}

export default function NoteBoard({ currentView, sidebarOpen }: NoteBoardProps) {
  const [expanded, setExpanded] = useState(false);
  
  return (
    <div className="w-full p-4">
      {currentView === 'notes' && (
        <div className="mb-8 flex justify-center">
          <div className={`w-full max-w-xl transition-all duration-200 ${sidebarOpen ? 'lg:-ml-32' : ''}`}>
            <NoteEditor 
              expanded={expanded} 
              onExpand={() => setExpanded(true)} 
              onCollapse={() => setExpanded(false)} 
            />
          </div>
        </div>
      )}
      
      <div className="max-w-6xl mx-auto">
        <ClientOnly>
          <NotesContent currentView={currentView} />
        </ClientOnly>
      </div>
    </div>
  );
}

function NotesContent({ currentView }: { currentView: string }) {
  const allNotes = useNotesStore(s => s.notes);
  const query = useNotesStore(s => s.query);
  
  // Filter notes based on current view
  let notes;
  switch (currentView) {
    case 'archive':
      notes = allNotes.filter(n => n.archived);
      break;
    case 'trash':
      notes = allNotes.filter(n => n.archived); // For now, use archived as trash
      break;
    case 'notes':
    default:
      // Apply search and filter out archived
      if (!query.trim()) {
        notes = allNotes.filter(n => !n.archived);
      } else {
        const q = query.toLowerCase();
        notes = allNotes.filter(n => !n.archived && (
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          (n.labels || []).some(l => l.toLowerCase().includes(q))
        ));
      }
      break;
  }
  
  // Separate pinned and regular notes (only for main notes view)
  const pinnedNotes = currentView === 'notes' ? notes.filter(n => n.pinned) : [];
  const regularNotes = currentView === 'notes' ? notes.filter(n => !n.pinned) : notes;
  
  return (
    <>
      {pinnedNotes.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-4 px-2">
            Pinned
          </h2>
          <NoteGrid notes={pinnedNotes} />
        </div>
      )}
      
      {regularNotes.length > 0 && pinnedNotes.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-4 px-2">
            Others
          </h2>
          <NoteGrid notes={regularNotes} />
        </div>
      )}
      
      {regularNotes.length > 0 && pinnedNotes.length === 0 && (
        <NoteGrid notes={regularNotes} />
      )}
      
      {notes.length === 0 && (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">
            {currentView === 'archive' ? '�️' : currentView === 'trash' ? '🗑️' : '�💡'}
          </div>
          <p className="text-neutral-500 dark:text-neutral-400">
            {currentView === 'archive' 
              ? 'Your archived notes appear here' 
              : currentView === 'trash'
              ? 'No notes in trash'
              : 'Notes you add appear here'
            }
          </p>
        </div>
      )}
    </>
  );
}
