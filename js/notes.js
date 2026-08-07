/* NoteSphere Core Dashboard Notes Logic & Interactivity */
(function() {
  let notes = [];
  let currentFilter = 'all'; // 'all', 'pinned', 'archived', 'favorites', or 'color:yellow', etc.
  let currentSort = 'date-desc';
  let viewMode = 'grid'; // 'grid' or 'list'
  let searchQuery = '';
  let editingNoteId = null;
  let deletingNoteId = null;

  // Initializer
  document.addEventListener('DOMContentLoaded', () => {
    if (!document.getElementById('other-notes-grid')) return; // Exit if not on dashboard page

    // Load initial data
    notes = StorageManager.getNotes();
    const settings = StorageManager.getSettings();
    viewMode = settings.viewMode || 'grid';
    currentSort = settings.sortBy || 'date-desc';

    initEventListeners();
    updateCounters();
    render();
  });

  function initEventListeners() {
    // New Note Input Event Listeners
    const titleInput = document.getElementById('new-note-title');
    const contentInput = document.getElementById('new-note-content');
    const createBtn = document.getElementById('create-note-btn');
    const pinToggleBtn = document.getElementById('new-note-pin-toggle');
    const expandBox = document.getElementById('new-note-expand');
    const noteForm = document.getElementById('new-note-container');

    let isPinned = false;
    let selectedColor = 'white';

    if (noteForm) {
      noteForm.addEventListener('focusin', () => {
        if (expandBox) expandBox.classList.remove('hidden');
      });
    }

    if (titleInput) {
      titleInput.addEventListener('input', updateCounters);
    }
    if (contentInput) {
      contentInput.addEventListener('input', updateCounters);
    }

    // Color Pickers for New Note
    const colorSelectors = document.querySelectorAll('.new-note-color-opt');
    colorSelectors.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        selectedColor = btn.getAttribute('data-color');
        colorSelectors.forEach(b => b.classList.remove('ring-4', 'ring-red-500'));
        btn.classList.add('ring-4', 'ring-red-500');
        const container = document.getElementById('new-note-container');
        if (container) {
          container.className = container.className.replace(/note-color-\w+/g, '');
          container.classList.add(`note-color-${selectedColor}`);
        }
      });
    });

    if (pinToggleBtn) {
      pinToggleBtn.addEventListener('click', () => {
        isPinned = !isPinned;
        pinToggleBtn.classList.toggle('text-red-500');
        pinToggleBtn.classList.toggle('text-gray-400');
      });
    }

    if (createBtn) {
      createBtn.addEventListener('click', () => {
        const title = titleInput.value.trim();
        const content = contentInput.value.trim();

        if (!title && !content) {
          window.showToast('Note cannot be empty!', 'warning');
          return;
        }

        const newNote = {
          id: 'note_' + Date.now(),
          title: title || 'Untitled Note',
          content: content,
          color: selectedColor,
          pinned: isPinned,
          archived: false,
          favorite: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        notes.unshift(newNote);
        StorageManager.saveNotes(notes);

        // Reset form
        titleInput.value = '';
        contentInput.value = '';
        isPinned = false;
        if (pinToggleBtn) {
          pinToggleBtn.classList.remove('text-red-500');
          pinToggleBtn.classList.add('text-gray-400');
        }
        selectedColor = 'white';
        if (expandBox) expandBox.classList.add('hidden');
        
        updateCounters();
        render();
        window.showToast('Note created successfully!', 'success');
      });
    }

    // Search Bar
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase().trim();
        render();
      });
    }

    // View Mode Toggle (Grid / List)
    const viewGridBtn = document.getElementById('view-grid-btn');
    const viewListBtn = document.getElementById('view-list-btn');

    if (viewGridBtn && viewListBtn) {
      viewGridBtn.addEventListener('click', () => {
        viewMode = 'grid';
        StorageManager.saveSettings({ viewMode, sortBy: currentSort });
        updateViewButtons();
        render();
      });
      viewListBtn.addEventListener('click', () => {
        viewMode = 'list';
        StorageManager.saveSettings({ viewMode, sortBy: currentSort });
        updateViewButtons();
        render();
      });
    }

    // Sort Dropdown
    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        currentSort = e.target.value;
        StorageManager.saveSettings({ viewMode, sortBy: currentSort });
        render();
      });
    }

    // Sidebar Filters
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('bg-red-500/10', 'text-red-500', 'font-semibold'));
        btn.classList.add('bg-red-500/10', 'text-red-500', 'font-semibold');
        currentFilter = btn.getAttribute('data-filter');
        render();
      });
    });

    // Modal Edit listeners
    const saveEditBtn = document.getElementById('save-edit-btn');
    const cancelEditBtn = document.getElementById('cancel-edit-btn');
    if (saveEditBtn) {
      saveEditBtn.addEventListener('click', saveEditedNote);
    }
    if (cancelEditBtn) {
      cancelEditBtn.addEventListener('click', closeEditModal);
    }

    // Modal Delete listeners
    const confirmDeleteBtn = document.getElementById('confirm-delete-btn');
    const cancelDeleteBtn = document.getElementById('cancel-delete-btn');
    if (confirmDeleteBtn) {
      confirmDeleteBtn.addEventListener('click', executeDeleteNote);
    }
    if (cancelDeleteBtn) {
      cancelDeleteBtn.addEventListener('click', closeDeleteModal);
    }

    // Export & Import listeners
    const exportJsonBtn = document.getElementById('export-json-btn');
    const importJsonInput = document.getElementById('import-json-input');
    if (exportJsonBtn) {
      exportJsonBtn.addEventListener('click', () => {
        StorageManager.exportNotesAsJSON();
        window.showToast('Notes backup exported successfully', 'success');
      });
    }
    if (importJsonInput) {
      importJsonInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
          StorageManager.importNotesFromJSON(file, (success, msg) => {
            if (success) {
              notes = StorageManager.getNotes();
              render();
              window.showToast(`Imported backup successfully!`, 'success');
            } else {
              window.showToast(`Import failed: ${msg}`, 'error');
            }
          });
        }
      });
    }
  }

  function updateCounters() {
    const titleVal = document.getElementById('new-note-title')?.value || '';
    const contentVal = document.getElementById('new-note-content')?.value || '';

    const text = (titleVal + ' ' + contentVal).trim();
    const charCount = text.length;
    const wordCount = text ? text.split(/\s+/).filter(Boolean).length : 0;
    const readTime = Math.ceil(wordCount / 200);

    const charEl = document.getElementById('counter-chars');
    const wordEl = document.getElementById('counter-words');
    const readEl = document.getElementById('counter-readtime');

    if (charEl) charEl.textContent = `${charCount} chars`;
    if (wordEl) wordEl.textContent = `${wordCount} words`;
    if (readEl) readEl.textContent = `${readTime} min read`;
  }

  function updateViewButtons() {
    const viewGridBtn = document.getElementById('view-grid-btn');
    const viewListBtn = document.getElementById('view-list-btn');

    if (viewGridBtn && viewListBtn) {
      if (viewMode === 'grid') {
        viewGridBtn.classList.add('bg-red-500', 'text-white');
        viewGridBtn.classList.remove('text-gray-400');
        viewListBtn.classList.remove('bg-red-500', 'text-white');
        viewListBtn.classList.add('text-gray-400');
      } else {
        viewListBtn.classList.add('bg-red-500', 'text-white');
        viewListBtn.classList.remove('text-gray-400');
        viewGridBtn.classList.remove('bg-red-500', 'text-white');
        viewGridBtn.classList.add('text-gray-400');
      }
    }
  }

  function getFilteredAndSortedNotes() {
    let result = [...notes];

    // Filter
    if (currentFilter === 'pinned') {
      result = result.filter(n => n.pinned && !n.archived);
    } else if (currentFilter === 'archived') {
      result = result.filter(n => n.archived);
    } else if (currentFilter === 'favorites') {
      result = result.filter(n => n.favorite && !n.archived);
    } else if (currentFilter.startsWith('color:')) {
      const targetColor = currentFilter.split(':')[1];
      result = result.filter(n => n.color === targetColor && !n.archived);
    } else {
      // 'all'
      result = result.filter(n => !n.archived);
    }

    // Search
    if (searchQuery) {
      result = result.filter(n =>
        n.title.toLowerCase().includes(searchQuery) ||
        n.content.toLowerCase().includes(searchQuery)
      );
    }

    // Sort
    result.sort((a, b) => {
      if (currentSort === 'date-desc') {
        return new Date(b.updatedAt) - new Date(a.updatedAt);
      } else if (currentSort === 'date-asc') {
        return new Date(a.updatedAt) - new Date(b.updatedAt);
      } else if (currentSort === 'title-asc') {
        return a.title.localeCompare(b.title);
      } else if (currentSort === 'title-desc') {
        return b.title.localeCompare(a.title);
      }
      return 0;
    });

    return result;
  }

  function render() {
    const pinnedContainer = document.getElementById('pinned-notes-grid');
    const otherContainer = document.getElementById('other-notes-grid');
    const pinnedSection = document.getElementById('pinned-section');
    const emptyState = document.getElementById('empty-state');

    const filtered = getFilteredAndSortedNotes();

    // Split into pinned and unpinned if in 'all' filter mode and no search query active
    let pinnedList = [];
    let otherList = [];

    if (currentFilter === 'all' && !searchQuery) {
      pinnedList = filtered.filter(n => n.pinned);
      otherList = filtered.filter(n => !n.pinned);
    } else {
      otherList = filtered;
    }

    // Apply grid / list class to containers
    const layoutClass = viewMode === 'grid' 
      ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6' 
      : 'flex flex-col gap-4';

    if (pinnedContainer) pinnedContainer.className = layoutClass;
    if (otherContainer) otherContainer.className = layoutClass;

    if (pinnedSection) {
      if (pinnedList.length > 0) {
        pinnedSection.classList.remove('hidden');
        pinnedContainer.innerHTML = pinnedList.map(createNoteCardHTML).join('');
      } else {
        pinnedSection.classList.add('hidden');
        pinnedContainer.innerHTML = '';
      }
    }

    if (otherContainer) {
      otherContainer.innerHTML = otherList.map(createNoteCardHTML).join('');
    }

    // Handle Empty state visibility
    if (emptyState) {
      if (filtered.length === 0) {
        emptyState.classList.remove('hidden');
      } else {
        emptyState.classList.add('hidden');
      }
    }

    // Attach card event listeners
    attachCardListeners();
    updateCounterBadges();
  }

  function updateCounterBadges() {
    const totalCountEl = document.getElementById('badge-total');
    const pinnedCountEl = document.getElementById('badge-pinned');
    const favCountEl = document.getElementById('badge-fav');
    const archiveCountEl = document.getElementById('badge-archived');

    if (totalCountEl) totalCountEl.textContent = notes.filter(n => !n.archived).length;
    if (pinnedCountEl) pinnedCountEl.textContent = notes.filter(n => n.pinned && !n.archived).length;
    if (favCountEl) favCountEl.textContent = notes.filter(n => n.favorite && !n.archived).length;
    if (archiveCountEl) archiveCountEl.textContent = notes.filter(n => n.archived).length;
  }

  function createNoteCardHTML(note) {
    const dateFormatted = new Date(note.updatedAt).toLocaleDateString(undefined, {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });

    const isFav = note.favorite ? 'text-amber-500 fa-solid' : 'text-gray-400 fa-regular';
    const isPinned = note.pinned ? 'text-red-500 fa-solid' : 'text-gray-400 fa-solid';

    return `
      <div class="note-card note-card-hover note-color-${note.color} rounded-[20px] p-5 flex flex-col justify-between relative group shadow-md" data-id="${note.id}">
        <!-- Card Header -->
        <div>
          <div class="flex items-start justify-between gap-3 mb-2">
            <h3 class="font-heading font-semibold text-lg line-clamp-2">${escapeHTML(note.title)}</h3>
            <div class="flex items-center gap-2 flex-shrink-0">
              <button class="action-pin p-1.5 rounded-full hover:bg-black/10 transition-colors" title="${note.pinned ? 'Unpin Note' : 'Pin Note'}">
                <i class="fa-thumbtack ${isPinned} text-sm"></i>
              </button>
              <button class="action-fav p-1.5 rounded-full hover:bg-black/10 transition-colors" title="Favorite">
                <i class="fa-star ${isFav} text-sm"></i>
              </button>
            </div>
          </div>
          <!-- Card Content -->
          <p class="text-sm opacity-90 whitespace-pre-wrap line-clamp-6 leading-relaxed mb-4">${escapeHTML(note.content)}</p>
        </div>

        <!-- Card Footer -->
        <div class="pt-3 border-t border-black/10 dark:border-white/10 flex items-center justify-between text-xs opacity-75 mt-auto">
          <span>${dateFormatted}</span>
          
          <div class="flex items-center gap-1 opacity-90 group-hover:opacity-100 transition-opacity">
            <button class="action-color p-1.5 rounded-full hover:bg-black/10" title="Change Color">
              <i class="fa-solid fa-palette"></i>
            </button>
            <button class="action-edit p-1.5 rounded-full hover:bg-black/10" title="Edit Note">
              <i class="fa-solid fa-pen-to-square"></i>
            </button>
            <button class="action-duplicate p-1.5 rounded-full hover:bg-black/10" title="Duplicate">
              <i class="fa-solid fa-copy"></i>
            </button>
            <button class="action-export p-1.5 rounded-full hover:bg-black/10" title="Download TXT">
              <i class="fa-solid fa-download"></i>
            </button>
            <button class="action-archive p-1.5 rounded-full hover:bg-black/10" title="${note.archived ? 'Unarchive' : 'Archive'}">
              <i class="fa-solid ${note.archived ? 'fa-box-open' : 'fa-box-archive'}"></i>
            </button>
            <button class="action-delete p-1.5 rounded-full hover:bg-black/10 text-red-600" title="Delete Note">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function attachCardListeners() {
    document.querySelectorAll('.note-card').forEach(card => {
      const id = card.getAttribute('data-id');
      const note = notes.find(n => n.id === id);
      if (!note) return;

      card.querySelector('.action-pin')?.addEventListener('click', () => togglePin(note));
      card.querySelector('.action-fav')?.addEventListener('click', () => toggleFavorite(note));
      card.querySelector('.action-edit')?.addEventListener('click', () => openEditModal(note));
      card.querySelector('.action-duplicate')?.addEventListener('click', () => duplicateNote(note));
      card.querySelector('.action-export')?.addEventListener('click', () => StorageManager.exportNoteAsTXT(note));
      card.querySelector('.action-archive')?.addEventListener('click', () => toggleArchive(note));
      card.querySelector('.action-delete')?.addEventListener('click', () => openDeleteModal(note.id));
      card.querySelector('.action-color')?.addEventListener('click', (e) => openColorSelector(e, note));
    });
  }

  function togglePin(note) {
    note.pinned = !note.pinned;
    note.updatedAt = new Date().toISOString();
    StorageManager.saveNotes(notes);
    render();
    window.showToast(note.pinned ? 'Note pinned' : 'Note unpinned', 'info');
  }

  function toggleFavorite(note) {
    note.favorite = !note.favorite;
    note.updatedAt = new Date().toISOString();
    StorageManager.saveNotes(notes);
    render();
    window.showToast(note.favorite ? 'Added to favorites' : 'Removed from favorites', 'info');
  }

  function toggleArchive(note) {
    note.archived = !note.archived;
    note.updatedAt = new Date().toISOString();
    StorageManager.saveNotes(notes);
    render();
    window.showToast(note.archived ? 'Note archived' : 'Note restored', 'info');
  }

  function duplicateNote(note) {
    const copy = {
      ...note,
      id: 'note_' + Date.now(),
      title: `${note.title} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    notes.unshift(copy);
    StorageManager.saveNotes(notes);
    render();
    window.showToast('Note duplicated', 'success');
  }

  function openColorSelector(event, note) {
    event.stopPropagation();
    const colors = ['white', 'yellow', 'blue', 'green', 'orange', 'pink', 'purple', 'red', 'dark'];
    const popover = document.createElement('div');
    popover.className = 'absolute bottom-12 right-4 glass-card p-2 rounded-xl shadow-2xl z-50 flex gap-1.5 border border-white/20 animate-fade-in';

    colors.forEach(c => {
      const btn = document.createElement('button');
      btn.className = `w-6 h-6 rounded-full note-color-${c} border border-gray-300 dark:border-gray-600 hover:scale-110 transition-transform`;
      btn.onclick = () => {
        note.color = c;
        note.updatedAt = new Date().toISOString();
        StorageManager.saveNotes(notes);
        popover.remove();
        render();
      };
      popover.appendChild(btn);
    });

    const existing = document.querySelector('.color-popover');
    if (existing) existing.remove();

    popover.classList.add('color-popover');
    event.currentTarget.parentElement.appendChild(popover);

    setTimeout(() => {
      document.addEventListener('click', function closeColor(e) {
        if (!popover.contains(e.target)) {
          popover.remove();
          document.removeEventListener('click', closeColor);
        }
      });
    }, 100);
  }

  function openEditModal(note) {
    editingNoteId = note.id;
    const modal = document.getElementById('edit-note-modal');
    const titleInp = document.getElementById('edit-note-title');
    const contentInp = document.getElementById('edit-note-content');

    if (modal && titleInp && contentInp) {
      titleInp.value = note.title;
      contentInp.value = note.content;
      modal.classList.remove('hidden');
      modal.classList.add('modal-active', 'flex');
    }
  }

  function closeEditModal() {
    editingNoteId = null;
    const modal = document.getElementById('edit-note-modal');
    if (modal) {
      modal.classList.add('hidden');
      modal.classList.remove('modal-active', 'flex');
    }
  }

  function saveEditedNote() {
    if (!editingNoteId) return;
    const note = notes.find(n => n.id === editingNoteId);
    if (note) {
      const titleInp = document.getElementById('edit-note-title');
      const contentInp = document.getElementById('edit-note-content');
      note.title = titleInp.value.trim() || 'Untitled Note';
      note.content = contentInp.value.trim();
      note.updatedAt = new Date().toISOString();
      StorageManager.saveNotes(notes);
      render();
      window.showToast('Note updated', 'success');
    }
    closeEditModal();
  }

  function openDeleteModal(noteId) {
    deletingNoteId = noteId;
    const modal = document.getElementById('delete-note-modal');
    if (modal) {
      modal.classList.remove('hidden');
      modal.classList.add('modal-active', 'flex');
    }
  }

  function closeDeleteModal() {
    deletingNoteId = null;
    const modal = document.getElementById('delete-note-modal');
    if (modal) {
      modal.classList.add('hidden');
      modal.classList.remove('modal-active', 'flex');
    }
  }

  function executeDeleteNote() {
    if (!deletingNoteId) return;
    notes = notes.filter(n => n.id !== deletingNoteId);
    StorageManager.saveNotes(notes);
    render();
    window.showToast('Note deleted', 'error');
    closeDeleteModal();
  }

  function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
      tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
  }
})();
