'use client';
import { useState } from 'react';
import { Note } from '../store/notes-store-supabase';
import { useNotesStore } from '../store/notes-store-supabase';
import { useThemeStore } from '../store/theme-store';

const NOTE_COLORS = [
  { name: "Default", value: "#ffffff", dark: "#202124" },
  { name: "Coral", value: "#ff6b6b", dark: "#ff4757" },
  { name: "Orange", value: "#ffa726", dark: "#ff8f00" },
  { name: "Yellow", value: "#ffeb3b", dark: "#fbc02d" },
  { name: "Green", value: "#66bb6a", dark: "#43a047" },
  { name: "Teal", value: "#26a69a", dark: "#00695c" },
  { name: "Blue", value: "#42a5f5", dark: "#1976d2" },
  { name: "Dark Blue", value: "#5c6bc0", dark: "#303f9f" },
  { name: "Purple", value: "#ab47bc", dark: "#7b1fa2" },
  { name: "Pink", value: "#ec407a", dark: "#c2185b" },
  { name: "Brown", value: "#8d6e63", dark: "#5d4037" },
  { name: "Gray", value: "#78909c", dark: "#455a64" },
];

export function NoteItem({ note }: { note: Note }) {
  const [showMenu, setShowMenu] = useState(false);
  const [showColorPalette, setShowColorPalette] = useState(false);
  const remove = useNotesStore(s => s.removeNote);
  const togglePin = useNotesStore(s => s.togglePin);
  const toggleArchive = useNotesStore(s => s.toggleArchive);
  const updateNote = useNotesStore(s => s.updateNote);
  const theme = useThemeStore(s => s.theme);

  // Get the proper display color based on theme
  const getDisplayColor = () => {
    const baseColor = note.color || '#ffffff';
    const colorConfig = NOTE_COLORS.find(c => c.value === baseColor);
    if (!colorConfig) return baseColor;
    
    return theme === 'dark' ? colorConfig.dark : colorConfig.value;
  };

  const displayColor = getDisplayColor();
  const isDarkMode = theme === 'dark';
  
  // Determine text color based on background
  const getTextColor = () => {
    if (isDarkMode) {
      // In dark mode, most note backgrounds are dark, so use light text
      return 'text-neutral-200';
    } else {
      // In light mode, check specific colors that need dark text
      const currentColor = note.color || '#ffffff';
      
      // Light colors that need dark text for readability
      const lightColors = [
        '#ffffff', // Default white
        '#ffeb3b', // Yellow
        '#fff475', // Light yellow (old)
        '#ccff90', // Light green (old)
        '#a7ffeb', // Light teal (old)
        '#cbf0f8', // Light blue (old)
        '#aecbfa', // Light dark blue (old)
        '#fdcfe8', // Light pink (old)
        '#e6c9a8', // Light brown (old)
        '#e8eaed', // Light gray (old)
        '#ffa726'  // Orange (also needs dark text)
      ];
      
      return lightColors.includes(currentColor) ? 'text-neutral-800' : 'text-neutral-100';
    }
  };

  const textColorClass = getTextColor();

  const handleColorChange = async (newColor: string) => {
    try {
      await updateNote(note.id, { color: newColor });
      setShowColorPalette(false);
      setShowMenu(false);
    } catch (error) {
      console.error('Failed to update note color:', error);
    }
  };

  return (
    <div 
      className={`break-inside-avoid border border-neutral-200 dark:border-neutral-700 rounded-lg p-3 shadow-sm hover:shadow group relative ${textColorClass}`}
      style={{ backgroundColor: displayColor }}
    >
      {note.title && <h3 className="font-medium mb-1 text-sm">{note.title}</h3>}
      {note.content && <p className="text-sm whitespace-pre-wrap">{note.content}</p>}
      
      {/* Action buttons */}
      <div className="absolute opacity-0 group-hover:opacity-100 transition top-1 right-1 flex gap-1">
        <button 
          onClick={() => togglePin(note.id)} 
          className="p-1 " 
          title={note.pinned ? "Unpin" : "Pin note"}
        >
          <svg className="w-4 h-4" fill={note.pinned ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2L8 6v6l-2 2v2h12v-2l-2-2V6l-4-4z" />
          </svg>
        </button>
        
        {/* Color palette button */}
        <div className="relative">
          <button 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setShowColorPalette(!showColorPalette);
            }}
            className="p-1" 
            title="Change color"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9c.83 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16c2.76 0 5-2.24 5-5 0-4.42-4.03-8-9-8zm-5.5 9c-.83 0-1.5-.67-1.5-1.5S5.67 9 6.5 9 8 9.67 8 10.5 7.33 12 6.5 12zm3-4C8.67 8 8 7.33 8 6.5S8.67 5 9.5 5s1.5.67 1.5 1.5S10.33 8 9.5 8zm5 0c-.83 0-1.5-.67-1.5-1.5S13.67 5 14.5 5s1.5.67 1.5 1.5S15.33 8 14.5 8zm3 4c-.83 0-1.5-.67-1.5-1.5S16.67 9 17.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/>
            </svg>
          </button>
          
          {showColorPalette && (
            <div className="absolute right-0 top-8 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg shadow-lg p-3 z-20 min-w-[180px]">
              <div className="grid grid-cols-6 gap-2">
                {NOTE_COLORS.map((color) => {
                  const paletteDisplayColor = theme === 'dark' ? color.dark : color.value;
                  const isSelected = note.color === color.value || (!note.color && color.value === '#ffffff');
                  return (
                    <button
                      key={color.value}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleColorChange(color.value);
                      }}
                      className={`w-6 h-6 rounded-full border-2 transition-colors relative ${
                        isSelected 
                          ? 'border-neutral-800 dark:border-neutral-200' 
                          : 'border-neutral-300 dark:border-neutral-600'
                      } ${
                        color.value === '#ffffff' 
                          ? 'border-neutral-400 dark:border-neutral-500' 
                          : ''
                      }`}
                      style={{ backgroundColor: paletteDisplayColor }}
                      title={color.name}
                    >
                      {isSelected && (
                        <svg 
                          className={`w-3 h-3 absolute inset-0 m-auto ${
                            color.value === '#ffffff' || paletteDisplayColor === '#ffffff'
                              ? 'text-neutral-800' 
                              : 'text-white'
                          }`} 
                          fill="currentColor" 
                          viewBox="0 0 20 20"
                        >
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
        
        <div className="relative">
          <button 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            className="p-1 rounded" 
            title="More options"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="1"/>
              <circle cx="12" cy="5" r="1"/>
              <circle cx="12" cy="19" r="1"/>
            </svg>
          </button>
          
          {showMenu && (
            <div className="absolute right-0 top-6 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg shadow-lg py-1 z-10 min-w-[120px]">
              <button 
                onClick={() => { toggleArchive(note.id); setShowMenu(false); }}
                className="w-full px-3 py-1 text-left text-sm dark:text-white text-black hover:bg-neutral-100 dark:hover:bg-neutral-700"
              >
                {note.archived ? 'Unarchive' : 'Archive'}
              </button>
              <button 
                onClick={() => { remove(note.id); setShowMenu(false); }}
                className="w-full px-3 py-1 text-left text-sm hover:bg-neutral-100 dark:hover:bg-neutral-700 text-red-600"
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
      
      {/* Click outside to close menu */}
      {showMenu && (
        <div 
          className="fixed inset-0 z-0" 
          onClick={() => {
            setShowMenu(false);
            setShowColorPalette(false);
          }}
        />
      )}
    </div>
  );
}
