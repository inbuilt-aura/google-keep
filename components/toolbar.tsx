"use client";
import { useState } from "react";
import { useThemeStore } from "../store/theme-store";
import { useNotesStore } from "../store/notes-store-supabase";
import { useAuth } from "../contexts/auth-context";
import { ClientOnly } from "./client-only";
import toast from 'react-hot-toast';

interface ToolbarProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
}

export default function Toolbar({
  sidebarOpen,
  onToggleSidebar,
}: ToolbarProps) {
  return (
    <header className="flex items-center h-16 px-4 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
      {/* Left: Menu & Keep */}
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <span className="text-xl font-normal text-neutral-600 dark:text-neutral-400">
          Keep
        </span>
      </div>

      {/* Center: Search - Aligned with note editor */}
      <div className="flex-1 flex justify-center">
        <div className={`w-full max-w-xl transition-all duration-200 ${sidebarOpen ? 'lg:-ml-16' : ''}`}>
          <ClientOnly>
            <SearchBar />
          </ClientOnly>
        </div>
      </div>

      {/* Right: Theme & Profile */}
      <div className="flex items-center gap-2">
        <ClientOnly>
          <ThemeToggle />
        </ClientOnly>
        <ClientOnly>
          <UserMenu />
        </ClientOnly>
      </div>
    </header>
  );
}

function SearchBar() {
  const query = useNotesStore((s) => s.query);
  const setQuery = useNotesStore((s) => s.setQuery);

  return (
    <div className="relative">
      <svg
        className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.35-4.35" />
      </svg>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search"
        className="w-full pl-10 pr-4 py-2 rounded-lg bg-neutral-100 dark:bg-neutral-800 outline-none focus:bg-white dark:focus:bg-neutral-700 focus:shadow-md transition text-sm"
      />
    </div>
  );
}

function UserMenu() {
  const { user, signOut } = useAuth();
  const [showMenu, setShowMenu] = useState(false);
  
  if (!user) return null;
  
  const userInitial = user.email?.charAt(0).toUpperCase() || 'U';
  
  const handleSignOut = async () => {
    try {
      await signOut();
      setShowMenu(false);
      toast.success('Signed out successfully');
    } catch (error) {
      toast.error('Failed to sign out');
    }
  };
  
  return (
    <div className="relative">
      <button 
        onClick={() => setShowMenu(!showMenu)}
        className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white font-medium text-sm hover:bg-red-600 transition"
      >
        {userInitial}
      </button>
      
      {/* Dropdown menu */}
      {showMenu && (
        <div className="absolute right-0 top-10 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg shadow-lg py-2 min-w-[200px] z-50">
          <div className="px-4 py-2 border-b border-neutral-200 dark:border-neutral-700">
            <p className="text-sm font-medium text-neutral-900 dark:text-white">{user.email}</p>
          </div>
          <button
            onClick={handleSignOut}
            className="w-full text-left px-4 py-2 text-sm text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700"
          >
            Sign out
          </button>
        </div>
      )}
      
      {/* Click outside to close */}
      {showMenu && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setShowMenu(false)}
        />
      )}
    </div>
  );
}

function ThemeToggle() {
  const theme = useThemeStore((state) => state.theme);
  const toggle = useThemeStore((state) => state.toggle);

  return (
    <button
      onClick={toggle}
      className="p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800"
    >
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d={
            theme === "light"
              ? "M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
              : "M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
          }
        />
      </svg>
    </button>
  );
}
