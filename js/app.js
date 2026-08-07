/* NoteSphere Global Application Helper & Toast System */

// Toast Notifications System
window.showToast = function(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  
  let iconClass = 'fa-info-circle text-blue-500';
  let borderClass = 'border-blue-500';
  
  if (type === 'success') {
    iconClass = 'fa-check-circle text-emerald-500';
    borderClass = 'border-emerald-500';
  } else if (type === 'warning') {
    iconClass = 'fa-exclamation-triangle text-amber-500';
    borderClass = 'border-amber-500';
  } else if (type === 'error') {
    iconClass = 'fa-times-circle text-red-500';
    borderClass = 'border-red-500';
  }

  toast.className = `toast glass-card border-l-4 ${borderClass} rounded-xl p-4 flex items-center gap-3 min-w-[280px] max-w-sm`;
  toast.innerHTML = `
    <i class="fa-solid ${iconClass} text-xl flex-shrink-0"></i>
    <span class="text-sm font-medium text-gray-800 dark:text-gray-100 flex-grow">${message}</span>
    <button class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors" onclick="this.parentElement.remove()">
      <i class="fa-solid fa-xmark"></i>
    </button>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('hiding');
    setTimeout(() => {
      if (toast.parentElement) toast.remove();
    }, 300);
  }, 3500);
};

// Global Keyboard Shortcuts
document.addEventListener('keydown', (e) => {
  // Ctrl + D -> Toggle Dark Mode
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
    e.preventDefault();
    if (window.toggleTheme) window.toggleTheme();
  }

  // Ctrl + N -> Focus New Note input if on app page
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') {
    const noteInput = document.getElementById('new-note-title');
    if (noteInput) {
      e.preventDefault();
      noteInput.focus();
      noteInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  // Ctrl + F -> Focus Search input if on app page
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
      e.preventDefault();
      searchInput.focus();
    }
  }

  // Esc -> Close Modals
  if (e.key === 'Escape') {
    const activeModal = document.querySelector('.modal-active');
    if (activeModal) {
      activeModal.classList.add('hidden');
      activeModal.classList.remove('modal-active', 'flex');
    }
  }
});

// Mobile Hamburger Menu Setup
document.addEventListener('DOMContentLoaded', () => {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
    });
  }
});
