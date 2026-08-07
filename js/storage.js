/* NoteSphere Local Storage Data Persistence Layer */
const StorageManager = (function() {
  const NOTES_KEY = 'notesphere_notes';
  const SETTINGS_KEY = 'notesphere_settings';

  const defaultNotes = [
    {
      id: 'note_welcome_1',
      title: '✨ Welcome to NoteSphere!',
      content: 'NoteSphere is your modern, beautifully designed notes workspace inspired by Google Keep. Organize your thoughts, pin important items, set vibrant colors, and enjoy auto-saving local storage!',
      color: 'orange',
      pinned: true,
      archived: false,
      favorite: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'note_demo_2',
      title: '🚀 Key Features & Shortcuts',
      content: '• Press Ctrl + N to quickly write a new note\n• Press Ctrl + F to jump into instant search\n• Press Ctrl + D to toggle Dark/Light Mode\n• Export your notes anytime as JSON or TXT files.',
      color: 'blue',
      pinned: true,
      archived: false,
      favorite: false,
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      updatedAt: new Date(Date.now() - 3600000).toISOString()
    },
    {
      id: 'note_demo_3',
      title: '🎨 Color Tagging & Sorting',
      content: 'Customize note cards with 9 curated color palettes. Filter by tags or view pinned items cleanly at the top of your dashboard.',
      color: 'purple',
      pinned: false,
      archived: false,
      favorite: true,
      createdAt: new Date(Date.now() - 7200000).toISOString(),
      updatedAt: new Date(Date.now() - 7200000).toISOString()
    }
  ];

  function getNotes() {
    try {
      const data = localStorage.getItem(NOTES_KEY);
      if (!data) {
        saveNotes(defaultNotes);
        return defaultNotes;
      }
      return JSON.parse(data);
    } catch (e) {
      console.error('Failed to load notes from localStorage', e);
      return defaultNotes;
    }
  }

  function saveNotes(notes) {
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    } catch (e) {
      console.error('Failed to save notes to localStorage', e);
    }
  }

  function getSettings() {
    try {
      const data = localStorage.getItem(SETTINGS_KEY);
      return data ? JSON.parse(data) : { viewMode: 'grid', sortBy: 'date-desc' };
    } catch (e) {
      return { viewMode: 'grid', sortBy: 'date-desc' };
    }
  }

  function saveSettings(settings) {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (e) {
      console.error('Failed to save settings', e);
    }
  }

  function exportNotesAsJSON() {
    const notes = getNotes();
    const jsonStr = JSON.stringify(notes, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `NoteSphere_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportNoteAsTXT(note) {
    const textContent = `Title: ${note.title}\nDate: ${new Date(note.updatedAt).toLocaleString()}\n----------------------------------------\n\n${note.content}`;
    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${note.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'note'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importNotesFromJSON(file, callback) {
    const reader = new FileReader();
    reader.onload = function(e) {
      try {
        const imported = JSON.parse(e.target.result);
        if (Array.isArray(imported)) {
          const currentNotes = getNotes();
          const merged = [...imported, ...currentNotes];
          // Deduplicate by ID
          const uniqueNotes = Array.from(new Map(merged.map(n => [n.id, n])).values());
          saveNotes(uniqueNotes);
          if (callback) callback(true, uniqueNotes.length);
        } else {
          if (callback) callback(false, 'Invalid JSON format. Expected array of notes.');
        }
      } catch (err) {
        if (callback) callback(false, 'Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
  }

  return {
    getNotes,
    saveNotes,
    getSettings,
    saveSettings,
    exportNotesAsJSON,
    exportNoteAsTXT,
    importNotesFromJSON
  };
})();
