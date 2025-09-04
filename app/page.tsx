"use client";
import { useState, useEffect } from "react";
import NoteBoard from "../components/note-board";
import Toolbar from "../components/toolbar";
import { Sidebar } from "../components/sidebar";
import { AuthForm } from "../components/auth-form";
import { useAuth } from "../contexts/auth-context";
import { useNotesStore } from "../store/notes-store-supabase";

export default function HomePage() {
  const { user, loading } = useAuth();
  const fetchNotes = useNotesStore(s => s.fetchNotes);
  const [sidebarOpen, setSidebarOpen] = useState(true); 
  const [currentView, setCurrentView] = useState("notes");

  // Fetch notes when user is authenticated
  useEffect(() => {
    if (user) {
      fetchNotes();
    }
  }, [user, fetchNotes]);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  const handleViewChange = (view: string) => {
    setCurrentView(view);
    // Close sidebar on mobile when selecting a view
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  // Show loading spinner while checking auth
  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-neutral-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Show auth form if not authenticated
  if (!user) {
    return <AuthForm />;
  }

  return (
    <main className="flex flex-col h-screen bg-white dark:bg-neutral-900">
      <Toolbar sidebarOpen={sidebarOpen} onToggleSidebar={toggleSidebar} />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          isOpen={sidebarOpen}
          currentView={currentView}
          onViewChange={handleViewChange}
          onClose={() => setSidebarOpen(false)}
        />
        <div className="flex-1 overflow-y-auto">
          <NoteBoard currentView={currentView} sidebarOpen={sidebarOpen} />
        </div>
      </div>
    </main>
  );
}
