'use client';
import { useState, useRef, useEffect } from 'react';
import { useNotesStore } from '../store/notes-store';

interface Props {
  expanded: boolean;
  onExpand: () => void;
  onCollapse: () => void;
  existingId?: string;
}

export function NoteEditor({ expanded, onExpand, onCollapse, existingId }: Props) {
  const addNote = useNotesStore(s => s.addNote);
  const updateNote = useNotesStore(s => s.updateNote);
  const existing = useNotesStore(s => s.notes.find(n => n.id === existingId));
  const [title, setTitle] = useState(existing?.title ?? '');
  const [content, setContent] = useState(existing?.content ?? '');
  const [color, setColor] = useState(existing?.color ?? '');
  const [labels, setLabels] = useState<string[]>(existing?.labels ?? []);
  const [labelsInput, setLabelsInput] = useState('');
  const editorRef = useRef<HTMLDivElement>(null);

  function saveNote() {
    if (!title.trim() && !content.trim()) {
      onCollapse();
      return;
    }
    if (existing) updateNote(existing.id, { title, content, color, labels });
    else addNote({ title, content, color, labels });
    setTitle('');
    setContent('');
    setColor('');
    setLabels([]);
    setLabelsInput('');
    onCollapse();
  }

  function handleClickOutside(e: MouseEvent) {
    if (expanded && editorRef.current && !editorRef.current.contains(e.target as Node)) {
      saveNote();
    }
  }

  useEffect(() => {
    if (expanded) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [expanded, title, content, color, labels]);  return (
    <div ref={editorRef} className="mx-auto max-w-xl shadow-sm border border-neutral-200 dark:border-neutral-700 rounded-xl bg-white dark:bg-neutral-800 focus-within:shadow-md transition overflow-hidden" style={{ background: color || undefined }}>
      {expanded && (
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Title"
          className="w-full px-4 pt-3 pb-1 bg-transparent outline-none text-sm font-medium"
        />
      )}
      <textarea
        value={content}
        onClick={() => { if (!expanded) onExpand(); }}
        onChange={e => setContent(e.target.value)}
        placeholder="Take a note..."
        rows={expanded ? 4 : 1}
        className="w-full resize-none px-4 py-3 bg-transparent outline-none text-sm"
      />
      {expanded && (
        <div className="flex flex-col gap-2 px-3 pb-3">
          {/* Labels */}
          <div className="flex flex-wrap gap-1 items-center">
            {labels.map(l => (
              <span key={l} className="px-2 py-0.5 bg-neutral-200 dark:bg-neutral-700 rounded text-xs flex items-center gap-1">
                {l}
                <button type="button" onClick={() => setLabels(labels.filter(x => x !== l))} className="text-neutral-500 hover:text-red-500">×</button>
              </span>
            ))}
            <input
              value={labelsInput}
              onChange={e => setLabelsInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && labelsInput.trim()) { 
                  e.preventDefault(); 
                  if (!labels.includes(labelsInput.trim())) setLabels([...labels, labelsInput.trim()]); 
                  setLabelsInput(''); 
                }
              }}
              placeholder="Add label"
              className="text-xs px-2 py-1 bg-transparent border-none outline-none flex-1 min-w-0"
            />
          </div>
          
          {/* Action Toolbar */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              {/* Reminder */}
              <button type="button" className="p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-700" title="Remind me">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4" />
                </svg>
              </button>
              
              {/* Collaborator */}
              <button type="button" className="p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-700" title="Collaborator">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </button>
              
              {/* Color palette */}
              <button type="button" className="p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-700" title="Background options">
                <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-4 h-4 border-none bg-transparent cursor-pointer" />
              </button>
              
              {/* Image */}
              <button type="button" className="p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-700" title="Add image">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                  <circle cx="8.5" cy="8.5" r="1.5"/>
                  <polyline points="21,15 16,10 5,21"/>
                </svg>
              </button>
              
              {/* Archive */}
              <button type="button" className="p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-700" title="Archive">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <polyline points="21,8 21,21 3,21 3,8"/>
                  <rect x="1" y="3" width="22" height="5"/>
                  <line x1="10" y1="12" x2="14" y2="12"/>
                </svg>
              </button>
              
              {/* More */}
              <button type="button" className="p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-700" title="More">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="1"/>
                  <circle cx="19" cy="12" r="1"/>
                  <circle cx="5" cy="12" r="1"/>
                </svg>
              </button>
            </div>
            
            <button type="button" onClick={saveNote} className="text-sm px-4 py-1.5 rounded hover:bg-neutral-100 dark:hover:bg-neutral-700">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
