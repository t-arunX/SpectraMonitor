---
description: Create an optimized Flutter development workspace configuration that eliminates friction and maximizes productivity:
---

WORKSPACE LAYOUT:
- Primary editor: Full-width code view with distraction-free mode
- Right sidebar: Hot reload preview (always visible, auto-refreshes)
- Bottom panel: Collapsible terminal, logs, and debug console
- Floating widgets: Quick actions palette, device simulator controls
- Multi-monitor setup: Code on primary, live preview on secondary

CUSTOM KEYBINDINGS:
- Single key hot reload (e.g., F5 or Cmd+S auto-reloads)
- Quick widget wrap (Cmd+Shift+W): Container, Padding, Center, etc.
- Instant navigation: Jump between related files (widget ↔ state ↔ model)
- Quick comment/uncomment entire widget trees
- Fast import organizer (one key to sort and remove unused)

IDE EXTENSIONS & PLUGINS:
- Flutter Widget Snippets: Custom shortcuts for common patterns
- Bloc/Riverpod snippets: Generate state management boilerplate
- Auto-import on paste: Automatically add imports for copied code
- Rainbow brackets: Visual hierarchy for nested widgets
- Indent guides: See widget tree structure clearly
- Git lens inline: See commit history without context switch
- Error lens: Inline error messages, no need to hover
- Tailwind/Material color picker: Visual color selection

CODE SNIPPETS & TEMPLATES:
- "fpage" → Full page scaffold with AppBar
- "fcard" → Material card with elevation and padding
- "flist" → ListView.builder with proper itemBuilder
- "fform" → Form with TextFormField and validation
- "fapi" → API service class with error handling
- "fmodel" → JSON serializable model class
- "fbloc" → Complete Bloc pattern setup
- "ftest" → Widget test template

AUTOMATED WORKFLOWS:
- Pre-commit hooks: Auto-format, lint, fix imports
- Background build: Compile while coding (no wait time)
- Smart suggestions: Context-aware code completions
- Instant documentation: Hover tooltips with examples
- Auto-generate assets: Convert SVG to Flutter widgets on save
- Database sync: Auto-update models when schema changes

FILE ORGANIZATION:
- Feature-first structure auto-scaffolding
- Quick file creation with templates (right-click → New Feature)
- Auto-generate index.dart barrel files
- Smart file search (fuzzy search across project)
- Recently used files quick switcher (Cmd+E)

VISUAL CUSTOMIZATION:
- High-contrast theme for code (reduce eye strain)
- Semantic highlighting (different colors for widgets, functions, variables)
- Custom font (Fira Code, JetBrains Mono with ligatures)
- Minimap with widget tree visualization
- Breadcrumb navigation at top showing widget hierarchy

LIVE DEVELOPMENT TOOLS:
- Widget inspector overlay on preview
- Tap any widget in preview to jump to code
- Real-time performance graph (FPS, memory, build time)
- Layout bounds visualizer (toggle with keyboard shortcut)
- Network traffic inspector with mock response editor

INTEGRATION SETUP:
- GitHub Copilot configured for Flutter patterns
- Firebase emulator auto-start with project
- Backend API mock server running locally
- Design system Figma plugin (export to Flutter code)
- Automated screenshot generation for app stores

PRODUCTIVITY ENHANCEMENTS:
- Focus mode: Hide everything except code and preview
- Pomodoro timer integrated (25min code, 5min review)
- TODO comments highlighted with priorities
- Quick access to Flutter docs (hover → documentation)
- Device manager: One-click switch between iOS/Android/Web
- Package version checker: Alert for outdated dependencies

TERMINAL OPTIMIZATION:
- Persistent Flutter doctor status
- One-command project setup script
- Aliases for common commands (fr = flutter run, fb = flutter build)
- Build output filtering (show only errors and warnings)
- Parallel test execution visualization

COLLABORATION FEATURES:
- Live share for pair programming
- Code review tools inline
- Shared snippets library with team
- Design token sync (colors, typography from Figma)

BACKUP & SYNC:
- Auto-save every 30 seconds
- Cloud sync for settings and snippets
- Version control integration (stage hunks inline)
- Automatic stash before branch switches

CUSTOMIZE FOR YOUR STYLE:
- Vim keybindings (optional)
- Emacs mode (optional)
- VS Code, Android Studio, or IntelliJ base
- Dark/Light theme with custom accent colors
- Font size and line height optimized for your display