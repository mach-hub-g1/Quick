// Accessibility features for StudyMate Assistant
// This file initializes accessibility features and keyboard shortcuts

// Initialize accessibility features
const initAccessibility = () => {
  // Request notification permission
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }

  // Add keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    // Alt + D: Dashboard
    if (e.altKey && e.key === 'd') {
      e.preventDefault();
      window.location.hash = '#/';
    }

    // Alt + S: Schedule
    if (e.altKey && e.key === 's') {
      e.preventDefault();
      window.location.hash = '#/schedule';
    }

    // Alt + T: Tasks
    if (e.altKey && e.key === 't') {
      e.preventDefault();
      window.location.hash = '#/tasks';
    }

    // Alt + H: Habits
    if (e.altKey && e.key === 'h') {
      e.preventDefault();
      window.location.hash = '#/habits';
    }

    // Escape: Close modals
    if (e.key === 'Escape') {
      const modals = document.querySelectorAll('[role="dialog"], .modal');
      modals.forEach(modal => {
        if (modal instanceof HTMLElement && modal.style.display !== 'none') {
          const closeButton = modal.querySelector('[aria-label="Close"]') as HTMLElement;
          if (closeButton) {
            closeButton.click();
          }
        }
      });
    }
  });

  // Add ARIA labels and roles for better screen reader support
  const addAriaLabels = () => {
    // Main navigation
    const nav = document.querySelector('nav');
    if (nav) {
      nav.setAttribute('role', 'navigation');
      nav.setAttribute('aria-label', 'Main navigation');
    }

    // Main content area
    const main = document.querySelector('main');
    if (main) {
      main.setAttribute('role', 'main');
    }

    // Buttons without labels
    const buttons = document.querySelectorAll('button:not([aria-label]):not([aria-labelledby])');
    buttons.forEach(button => {
      const text = button.textContent?.trim();
      if (text) {
        button.setAttribute('aria-label', text);
      }
    });
  };

  // Add focus indicators for keyboard navigation
  const addFocusIndicators = () => {
    const style = document.createElement('style');
    style.textContent = `
      .focus-visible:focus {
        outline: 2px solid #3B82F6 !important;
        outline-offset: 2px !important;
      }
      
      button:focus-visible,
      input:focus-visible,
      select:focus-visible,
      textarea:focus-visible,
      a:focus-visible {
        outline: 2px solid #3B82F6 !important;
        outline-offset: 2px !important;
      }
    `;
    document.head.appendChild(style);
  };

  // High contrast mode
  const addHighContrastMode = () => {
    const isHighContrast = localStorage.getItem('highContrast') === 'true';
    
    if (isHighContrast) {
      document.body.classList.add('high-contrast');
    }

    // Add high contrast styles
    const style = document.createElement('style');
    style.textContent = `
      .high-contrast {
        filter: contrast(150%) !important;
      }
      
      .high-contrast * {
        border-color: #000 !important;
        color: #000 !important;
        background-color: #fff !important;
      }
      
      .high-contrast button {
        border: 2px solid #000 !important;
        background-color: #fff !important;
        color: #000 !important;
      }
      
      .high-contrast button:hover {
        background-color: #000 !important;
        color: #fff !important;
      }
    `;
    document.head.appendChild(style);
  };

  // Initialize all accessibility features
  addAriaLabels();
  addFocusIndicators();
  addHighContrastMode();

  // Re-run accessibility enhancements on DOM changes
  const observer = new MutationObserver(() => {
    addAriaLabels();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  console.log('Accessibility features initialized');
};

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAccessibility);
} else {
  initAccessibility();
}

export default initAccessibility;