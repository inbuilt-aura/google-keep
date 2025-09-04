'use client';
import { useNotesStore } from '../store/notes-store';
import { ClientOnly } from './client-only';

interface SidebarProps {
  isOpen: boolean;
  currentView: string;
  onViewChange: (view: string) => void;
  onClose: () => void;
}

export function Sidebar({ isOpen, currentView, onViewChange, onClose }: SidebarProps) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <nav className={`
        w-64 bg-white dark:bg-neutral-900 
        border-r border-neutral-200 dark:border-neutral-800
        transition-all duration-200 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        fixed lg:static inset-y-0 left-0 z-50 lg:z-0
      `}>
        <div className="p-2 pt-4">
          <div className="space-y-1">
            <ClientOnly>
              <SidebarContent currentView={currentView} onViewChange={onViewChange} />
            </ClientOnly>
          </div>
        </div>
      </nav>
    </>
  );
}

function SidebarContent({ currentView, onViewChange }: { currentView: string; onViewChange: (view: string) => void }) {
  const notes = useNotesStore(s => s.notes);
  const notesCount = notes.filter(n => !n.archived).length;
  const archivedCount = notes.filter(n => n.archived).length;
  
  return (
    <>
      <SidebarItem 
        icon="💡" 
        label="Notes" 
        count={notesCount} 
        active={currentView === 'notes'}
        onClick={() => onViewChange('notes')}
      />
      <SidebarItem 
        icon="🗃️" 
        label="Archive" 
        count={archivedCount}
        active={currentView === 'archive'}
        onClick={() => onViewChange('archive')}
      />
      <SidebarItem 
        icon="🗑️" 
        label="Trash"
        active={currentView === 'trash'}
        onClick={() => onViewChange('trash')}
      />
    </>
  );
}

function SidebarItem({ 
  icon, 
  label, 
  count, 
  active = false,
  onClick
}: { 
  icon: string; 
  label: string; 
  count?: number; 
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2 rounded-r-full text-left hover:bg-neutral-100 dark:hover:bg-neutral-800 ${
        active ? 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200' : ''
      }`}
    >
      <span className="text-lg">{icon}</span>
      <span className="text-sm font-medium flex-1">{label}</span>
      {count !== undefined && count > 0 && (
        <span className="text-xs text-neutral-500">{count}</span>
      )}
    </button>
  );
}
