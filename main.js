/* ===================================
   MAIN.JS - Main Application Functions
   Utility functions and helpers
   =================================== */

/* ===================================
   NAVIGATION TOGGLE (Hamburger Menu)
   =================================== */
function initNavigationToggle() {
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.querySelector('.nav-links');

  if (!navToggle || !navLinks) return;

  navToggle.addEventListener('click', function () {
    const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';

    // Toggle aria-expanded
    navToggle.setAttribute('aria-expanded', !isExpanded);

    // Toggle active class on nav-links
    navLinks.classList.toggle('active');

    // Toggle active class on button for animation
    navToggle.classList.toggle('active');
  });

  // Close menu when clicking outside
  document.addEventListener('click', function (event) {
    if (!event.target.closest('.navbar')) {
      navLinks.classList.remove('active');
      navToggle.classList.remove('active');
      navToggle.setAttribute('aria-expanded', 'false');
    }
  });

  // Close menu when clicking on a link
  const links = navLinks.querySelectorAll('a');
  links.forEach(link => {
    link.addEventListener('click', function () {
      navLinks.classList.remove('active');
      navToggle.classList.remove('active');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// Initialize navigation toggle when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initNavigationToggle);
} else {
  initNavigationToggle();
}

/**
 * Format date to readable string
 * @param {string} dateString - ISO date string
 * @returns {string} - Formatted date (e.g., "Jan 15, 2024")
 */
function formatDate(dateString) {
  const date = new Date(dateString);
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return date.toLocaleDateString('en-US', options);
}

/**
 * Validate GitHub URL
 * @param {string} url - URL to validate
 * @returns {boolean} - True if valid GitHub URL
 */
function isValidGitHubUrl(url) {
  if (!url) return true; // Empty is okay (optional field)

  const githubPattern = /^https?:\/\/(www\.)?github\.com\/.+/i;
  return githubPattern.test(url);
}

/**
 * Validate email address
 * @param {string} email - Email to validate
 * @returns {boolean} - True if valid email
 */
function isValidEmail(email) {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailPattern.test(email);
}

/**
 * Truncate text to specified length
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string} - Truncated text with ellipsis
 */
function truncateText(text, maxLength) {
  if (text.length <= maxLength) {
    return text;
  }
  return text.substring(0, maxLength) + '...';
}

/**
 * Sort projects by date (newest first)
 * @param {Array} projects - Array of project objects
 * @returns {Array} - Sorted array
 */
function sortProjectsByDate(projects) {
  return projects.sort((a, b) => {
    return new Date(b.submittedAt) - new Date(a.submittedAt);
  });
}

/**
 * Sort projects by title (alphabetically)
 * @param {Array} projects - Array of project objects
 * @returns {Array} - Sorted array
 */
function sortProjectsByTitle(projects) {
  return projects.sort((a, b) => {
    return a.title.localeCompare(b.title);
  });
}

/**
 * Get unique tech stacks from all projects
 * @returns {Array} - Array of unique tech stack items
 */
async function getAllTechStacks() {
  const projects = await getAllProjects();
  const techStacks = new Set();

  projects.forEach(project => {
    if (Array.isArray(project.techStack)) {
      project.techStack.forEach(tech => techStacks.add(tech));
    }
  });

  return Array.from(techStacks).sort();
}

/**
 * Get project statistics
 * @returns {Object} - Object containing various statistics
 */
async function getProjectStatistics() {
  const projects = await getAllProjects();

  const stats = {
    total: projects.length,
    byYear: {
      FY: projects.filter(p => p.year === 'FY').length,
      SY: projects.filter(p => p.year === 'SY').length,
      TY: projects.filter(p => p.year === 'TY').length
    },
    withGitHub: projects.filter(p => p.githubLink).length,
    recentProjects: projects.filter(p => {
      const daysSinceSubmit = (Date.now() - new Date(p.submittedAt)) / (1000 * 60 * 60 * 24);
      return daysSinceSubmit <= 30;
    }).length
  };

  return stats;
}

/**
 * Show notification/alert message
 * @param {string} message - Message to display
 * @param {string} type - Type of message ('success', 'error', 'info')
 */
function showNotification(message, type = 'info') {
  // Keep simple alert fallback
  alert(message);
  console.log(`[${type.toUpperCase()}] ${message}`);
}

/**
 * Show an Undo toast with callback
 * @param {string} message
 * @param {Function} onUndo
 * @param {number} timeout
 */
function showUndoToast(message, onUndo, timeout = 8000) {
  // Create toast container
  const toast = document.createElement('div');
  toast.className = 'undo-toast';
  toast.innerHTML = `
        <div class="undo-toast-msg">${message}</div>
        <div class="undo-toast-actions">
            <button class="btn btn-secondary btn-small undo-btn">Undo</button>
            <button class="btn btn-danger btn-small close-btn">Close</button>
        </div>
    `;

  document.body.appendChild(toast);

  const undoBtn = toast.querySelector('.undo-btn');
  const closeBtn = toast.querySelector('.close-btn');

  let removed = false;

  const timer = setTimeout(() => {
    if (!removed) {
      toast.remove();
    }
  }, timeout);

  undoBtn.addEventListener('click', () => {
    removed = true;
    clearTimeout(timer);
    toast.remove();
    try { onUndo(); } catch (e) { console.error('Undo callback failed', e); }
  });

  closeBtn.addEventListener('click', () => {
    removed = true;
    clearTimeout(timer);
    toast.remove();
  });

  return toast;
}

/**
 * Validate project form data
 * @param {Object} projectData - Project data object
 * @returns {Object} - Object with isValid boolean and errors array
 */
function validateProjectData(projectData) {
  const errors = [];

  // Validate title
  if (!projectData.title || projectData.title.trim().length < 3) {
    errors.push('Project title must be at least 3 characters long');
  }

  // Validate student name
  if (!projectData.studentName || projectData.studentName.trim().length < 2) {
    errors.push('Student name must be at least 2 characters long');
  }

  // Validate academic year
  if (!projectData.year || !['FY', 'SY', 'TY'].includes(projectData.year)) {
    errors.push('Please select a valid academic year');
  }

  // Validate description
  if (!projectData.description || projectData.description.trim().length < 20) {
    errors.push('Project description must be at least 20 characters long');
  }

  // Validate tech stack
  if (!projectData.techStack || projectData.techStack.length === 0) {
    errors.push('Please select at least one technology');
  }

  // Validate GitHub URL if provided
  if (projectData.githubLink && !isValidGitHubUrl(projectData.githubLink)) {
    errors.push('Please enter a valid GitHub URL (e.g., https://github.com/username/repo)');
  }

  return {
    isValid: errors.length === 0,
    errors: errors
  };
}

/**
 * Scroll to top of page smoothly
 */
function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
}

/**
 * Check if localStorage is available
 * @returns {boolean} - True if localStorage is available
 */
function isLocalStorageAvailable() {
  try {
    const test = '__localStorage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Export projects as JSON file
 */
async function exportProjectsAsJSON() {
  const projects = await getAllProjects();
  const dataStr = JSON.stringify(projects, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });

  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'sankalp_projects_' + new Date().toISOString().split('T')[0] + '.json';
  link.click();

  URL.revokeObjectURL(url);
}

/**
 * Initialize the application
 * Runs when DOM is fully loaded
 */
document.addEventListener('DOMContentLoaded', async function () {
  console.log('Sankalp Software Club - Website Initialized');
  const projectCount = await getProjectsCount();
  console.log('Total Projects:', projectCount);

  // Check localStorage availability
  if (!isLocalStorageAvailable()) {
    console.warn('LocalStorage is not available. Data will not persist!');
  }

  // Set active navigation link based on current page
  setActiveNavLink();
});

/**
 * Set active class on current page's navigation link
 */
function setActiveNavLink() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.nav-links a');

  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === currentPage) {
      link.classList.add('active');
    }
  });
}

/**
 * Console welcome message
 */
console.log('%c Welcome to Sankalp Software Club! ',
  'background: #1a3a6b; color: #fff; font-size: 16px; padding: 10px;');
console.log('%c Dr. D. Y. Patil College, Pimpri, Pune ',
  'background: #8b1538; color: #fff; font-size: 14px; padding: 8px;');
console.log('Website developed for student project showcase');
console.log('Technologies: HTML, CSS, JavaScript, LocalStorage');


// ...existing code...

/**
 * Initialize accessible navigation (mobile toggle, focus handling)
 */
function initAccessibleNav() {
  const toggle = document.querySelector('.nav-toggle');
  // CHANGED: the nav uses a class "nav-links" (not an id) across pages, so select by class
  const nav = document.querySelector('.nav-links');
  if (!toggle || !nav) return;

  const links = Array.from(nav.querySelectorAll('a'));
  const firstLink = links[0] || null;

  // Ensure initial ARIA states are set
  toggle.setAttribute('aria-expanded', toggle.getAttribute('aria-expanded') === 'true' ? 'true' : 'false');
  nav.setAttribute('aria-hidden', nav.classList.contains('open') ? 'false' : 'false');

  // Toggle handler
  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
    nav.setAttribute('aria-hidden', String(!isOpen));
    if (isOpen && firstLink) {
      // Move focus into menu for keyboard users
      firstLink.focus();
    } else {
      // Return focus to toggle
      toggle.focus();
    }
  });

  // Close when a link is clicked (mobile)
  nav.addEventListener('click', (e) => {
    if (e.target.tagName.toLowerCase() === 'a' && nav.classList.contains('open')) {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      nav.setAttribute('aria-hidden', 'true');
      toggle.focus();
    }
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      nav.setAttribute('aria-hidden', 'true');
      toggle.focus();
    }
  });

  // Reset on resize
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      nav.setAttribute('aria-hidden', 'false');
    }
  });
}

/**
 * Initialize theme toggle behavior and persist preference
 */
function initThemeToggle() {
  const storageKey = 'sankalp-dark-theme';

  // CHANGED: Ensure the theme toggle exists on every page and survives DOM updates.
  // If the button is missing (some pages re-render navigation), create and insert it
  function createToggleButton() {
    const btn = document.createElement('button');
    btn.id = 'themeToggle';
    btn.className = 'btn btn-secondary btn-small theme-toggle';
    btn.setAttribute('aria-pressed', 'false');
    btn.setAttribute('aria-label', 'Toggle theme');
    btn.setAttribute('title', 'Toggle theme');
    btn.setAttribute('data-tooltip', 'Toggle theme');
    // Append to .navbar .navbar-actions (create container if missing)
    let navbarActions = document.querySelector('.navbar .navbar-actions');
    if (!navbarActions) {
      navbarActions = document.createElement('div');
      navbarActions.className = 'navbar-actions';
      const navContainer = document.querySelector('.navbar .container') || document.querySelector('.navbar');
      if (navContainer) navContainer.appendChild(navbarActions);
    }
    navbarActions.appendChild(btn);
    return btn;
  }

  // Ensure button reference (may be created dynamically)
  let btn = document.getElementById('themeToggle') || createToggleButton();

  // Inline SVGs for sun and moon (simple strokes, use currentColor)
  const sunSVG = '<span class="theme-icon" aria-hidden="true">' +
    '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<circle cx="12" cy="12" r="4" />' +
    '<path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg></span>';
  const moonSVG = '<span class="theme-icon" aria-hidden="true">' +
    '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg></span>';

  const apply = (isDark) => {
    document.body.classList.toggle('dark-theme', !!isDark);
    btn = document.getElementById('themeToggle') || btn; // refresh ref if recreated
    if (btn) {
      btn.setAttribute('aria-pressed', String(!!isDark));
      // Button icon
      btn.innerHTML = isDark ? moonSVG : sunSVG;
      // Tooltip and title indicate the ACTION when clicking (what will happen)
      const actionText = isDark ? 'Switch to light mode' : 'Switch to dark mode';
      btn.setAttribute('data-tooltip', actionText);
      btn.setAttribute('title', actionText);
      btn.setAttribute('aria-label', actionText);
    }
  };

  // Read stored preference (if any)
  let stored = null;
  try { stored = localStorage.getItem(storageKey); } catch (e) { /* ignore */ }

  if (stored === null) {
    // No stored preference -> respect OS preference
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    apply(prefersDark);
  } else {
    apply(stored === '1');
  }

  // Attach click handler (idempotent)
  function attachClick() {
    btn = document.getElementById('themeToggle') || btn;
    if (!btn) return;
    if (btn._sankalpThemeAttached) return;
    btn.addEventListener('click', () => {
      const isDark = !document.body.classList.contains('dark-theme');
      apply(isDark);
      try { localStorage.setItem(storageKey, isDark ? '1' : '0'); } catch (e) { /* ignore */ }
    });
    btn._sankalpThemeAttached = true;
  }

  attachClick();

  // CHANGED: observe the document body for DOM replacements (nav may be replaced entirely)
  // Add a debounced observer that will recreate the toggle if it's removed
  function debounce(fn, wait = 120) {
    let t = null;
    return (...args) => {
      if (t) clearTimeout(t);
      t = setTimeout(() => fn(...args), wait);
    };
  }

  (function setupBodyObserver() {
    if (window._sankalpThemeBodyObserver) return; // only one observer
    const checkAndRestore = debounce(() => {
      if (!document.getElementById('themeToggle')) {
        btn = createToggleButton();
        apply(document.body.classList.contains('dark-theme'));
        attachClick();
      }
    }, 120);

    const observer = new MutationObserver(checkAndRestore);
    observer.observe(document.body, { childList: true, subtree: true });
    window._sankalpThemeBodyObserver = observer;
  })();

  // DEBUG: Observe navbar mutations to detect removal of nav links (temporary)
  (function setupNavDebugger() {
    if (window._sankalpNavDebugger) return;
    try {
      const nav = document.querySelector('.navbar');
      if (!nav) return;
      const obs = new MutationObserver(mutations => {
        mutations.forEach(m => {
          if (m.removedNodes && m.removedNodes.length) {
            m.removedNodes.forEach(n => {
              try {
                if (n.nodeType === 1) {
                  // Check if the removed node contains the members link
                  if ((n.matches && n.matches('a[href="members.html"]')) || (n.querySelector && n.querySelector('a[href="members.html"]'))) {
                    console.warn('[NAV-DEBUG] members link removed:', n, m);
                  }
                }
              } catch (e) { console.warn('[NAV-DEBUG] error checking removed node', e); }
            });
          }
          if (m.addedNodes && m.addedNodes.length) {
            m.addedNodes.forEach(n => {
              try {
                if (n.nodeType === 1 && (n.matches && n.matches('a[href="members.html"]') || (n.querySelector && n.querySelector('a[href="members.html"]')))) {
                  console.warn('[NAV-DEBUG] members link added:', n, m);
                }
              } catch (e) { /* ignore */ }
            });
          }
        });
      });
      obs.observe(nav, { childList: true, subtree: true });
      window._sankalpNavDebugger = obs;
    } catch (e) {
      console.warn('[NAV-DEBUG] failed to install', e);
    }
  })();
}

/* Initialize the application
   Runs when DOM is fully loaded
*/
document.addEventListener('DOMContentLoaded', async function () {
  console.log('Sankalp Software Club - Website Initialized');
  const projectCount = await getProjectsCount();
  console.log('Total Projects:', projectCount);

  // Ensure nav is initialized and accessible
  initAccessibleNav();

  // Initialize theme toggle (reads/stores preference in localStorage)
  initThemeToggle();

  // Check localStorage availability
  if (!isLocalStorageAvailable()) {
    showNotification('LocalStorage unavailable. Projects may not persist.', 'warning');
  }

  // Set active navigation link based on current page
  setActiveNavLink();

  // Display total projects count on home page (if element exists)
  try {
    const projects = (typeof getAllProjects === 'function') ? await getAllProjects() : [];
    const el = document.getElementById('totalProjects');
    if (el) el.textContent = projects.filter(p => p.status === 'approved' && !p.deleted).length;
  } catch (e) {
    console.warn('Could not load projects count', e);
  }
});

// Fallback: if script is loaded after DOMContentLoaded fired, ensure theme toggle is initialized
if (document.readyState !== 'loading') {
  try { initThemeToggle(); } catch (e) { /* ignore if not defined */ }
}

// Make functions global for inline scripts
window.showUndoToast = showUndoToast;

// ...existing code...
