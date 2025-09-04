"use client";
import { useState, useRef, useEffect } from "react";
import { useNotesStore } from "../store/notes-store-supabase";

interface Props {
  expanded: boolean;
  onExpand: () => void;
  onCollapse: () => void;
  existingId?: string;
}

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

export function NoteEditor({
  expanded,
  onExpand,
  onCollapse,
  existingId,
}: Props) {
  const addNote = useNotesStore((s) => s.addNote);
  const updateNote = useNotesStore((s) => s.updateNote);
  const existing = useNotesStore((s) =>
    s.notes.find((n) => n.id === existingId)
  );
  const [title, setTitle] = useState(existing?.title ?? "");
  const [content, setContent] = useState(existing?.content ?? "");
  const [color, setColor] = useState(existing?.color ?? NOTE_COLORS[0].value);
  const editorRef = useRef<HTMLDivElement>(null);

  function saveNote() {
    if (!title.trim() && !content.trim()) {
      onCollapse();
      return;
    }
    if (existing) updateNote(existing.id, { title, content, color });
    else addNote({ title, content, color });
    setTitle("");
    setContent("");
    setColor(NOTE_COLORS[0].value);
    onCollapse();
  }

  function handleClickOutside(e: MouseEvent) {
    if (
      expanded &&
      editorRef.current &&
      !editorRef.current.contains(e.target as Node)
    ) {
      saveNote();
    }
  }

  useEffect(() => {
    if (expanded) {
      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [expanded, title, content, color]);

  const currentColor =
    NOTE_COLORS.find((c) => c.value === color) || NOTE_COLORS[0];
  const isDarkMode = false; // You can get this from theme store if needed
  const displayColor =
    currentColor.value === "#ffffff"
      ? isDarkMode
        ? "#202124"
        : "#ffffff"
      : currentColor.value;

  // Determine text color based on background
  const getTextColor = (bgColor: string) => {
    if (bgColor === "#000000") return "text-white";
    if (bgColor === "#f28b82" || bgColor === "#fbbc04" || bgColor === "#d7aefb")
      return "text-neutral-800";
    return "text-neutral-800";
  };

  const textColorClass = getTextColor(displayColor);

  return (
    <div
      ref={editorRef}
      className={`w-full shadow-sm border border-neutral-200 dark:border-neutral-700 rounded-xl focus-within:shadow-md transition overflow-hidden ${textColorClass}`}
      style={{ backgroundColor: displayColor }}
    >
      {expanded && (
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title"
          className="w-full px-4 pt-3 pb-1 bg-transparent outline-none text-sm font-medium"
        />
      )}
      <textarea
        value={content}
        onClick={() => {
          if (!expanded) onExpand();
        }}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Take a note..."
        rows={expanded ? 4 : 1}
        className="w-full resize-none px-4 py-3 bg-transparent outline-none text-sm"
      />
      {expanded && (
        <div className="flex items-center justify-between px-3 pb-2">
          <div className="flex items-center gap-1">
            {/* Color Palette */}
            <div className="flex items-center gap-1 mr-2">
              {/* Color palette icon button */}
              <button
                type="button"
                className="p-1.5 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-700"
                title="Background options"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <circle cx="13.5" cy="6.5" r=".5" />
                  <circle cx="17.5" cy="10.5" r=".5" />
                  <circle cx="8.5" cy="7.5" r=".5" />
                  <circle cx="6.5" cy="11.5" r=".5" />
                  <circle cx="12.5" cy="13.5" r=".5" />
                  <circle cx="16.5" cy="17.5" r=".5" />
                  <circle cx="8.5" cy="16.5" r=".5" />
                  <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
                </svg>
              </button>

              {NOTE_COLORS.map((noteColor) => (
                <button
                  key={noteColor.name}
                  type="button"
                  onClick={() => setColor(noteColor.value)}
                  className={`w-6 h-6 rounded-full border-2 transition-colors relative ${
                    color === noteColor.value
                      ? "border-neutral-800 dark:border-neutral-200"
                      : "border-neutral-300 dark:border-neutral-600"
                  } ${
                    noteColor.value === "#ffffff" ? "border-neutral-400 dark:border-neutral-500" : ""
                  }`}
                  style={{ backgroundColor: noteColor.value }}
                  title={noteColor.name}
                >
                  {/* Show checkmark for selected color */}
                  {color === noteColor.value && (
                    <svg
                      className={`w-3 h-3 absolute inset-0 m-auto ${
                        noteColor.value === '#ffffff'
                          ? 'text-neutral-800' 
                          : 'text-white'
                      }`}
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </button>
              ))}
            </div>
{/* 
            <button
              type="button"
              className="p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-700"
              title="Archive"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <polyline points="21,8 21,21 3,21 3,8" />
                <rect x="1" y="3" width="22" height="5" />
                <line x1="10" y1="12" x2="14" y2="12" />
              </svg>
            </button> */}
          </div>

          <button
            type="button"
            onClick={saveNote}
            className="text-sm px-4 py-1.5"
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}
