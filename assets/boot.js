    /* Apply the saved language and theme before first paint so there is no flash. */
    (function () {
      try {
        if (localStorage.getItem('nexus-lang') === 'ar') {
          document.documentElement.setAttribute('lang', 'ar');
          document.documentElement.setAttribute('dir', 'rtl');
        }
        // The visitor's own choice wins; with no choice yet, the system's preference decides.
        var saved = localStorage.getItem('nexus-theme');
        var theme = (saved === 'light' || saved === 'dark')
          ? saved
          : ((window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark');
        document.documentElement.setAttribute('data-theme', theme);
        document.documentElement.style.colorScheme = theme;
      } catch (e) {}
    })();
