/**
 * Global Theme Configuration - Black & White with Red Gradient
 * 
 * IMPORTANT: Theme colors are now defined in index.css using CSS variables!
 * 
 * To change the theme:
 * 1. Edit /frontend/index.css
 * 2. Modify the CSS variables under :root (light mode) and .dark (dark mode)
 * 3. Changes will apply globally across the entire app
 */

/**
 * CSS Variable Reference
 * 
 * These are defined in index.css and can be changed there:
 * 
 * Light Mode (:root):
 * --color-bg-primary: 255 255 255        (white)
 * --color-bg-secondary: 249 250 251      (gray-50)
 * --color-text-primary: 0 0 0            (black)
 * --color-accent: 239 68 68              (red-500)
 * 
 * Dark Mode (.dark):
 * --color-bg-primary: 0 0 0              (black)
 * --color-bg-secondary: 3 7 18           (gray-950)
 * --color-text-primary: 255 255 255      (white)
 * --color-accent: 248 113 113            (red-400)
 * 
 * Usage in components:
 * bg-[rgb(var(--color-bg-primary))]
 * text-[rgb(var(--color-text-primary))]
 * bg-[rgb(var(--color-accent))]
 */

export const THEME_MODE = 'black-white-red';

/**
 * Quick reference for current color scheme
 */
export const colorScheme = {
    light: {
        background: 'white',
        text: 'black',
        accent: 'red-500',
    },
    dark: {
        background: 'black',
        text: 'white',
        accent: 'red-400',
    },
} as const;

/**
 * To change theme colors:
 * 1. Open: /frontend/index.css
 * 2. Find: :root { } for light mode
 * 3. Find: .dark { } for dark mode
 * 4. Edit: CSS variable values
 * 5. Save: Changes apply automatically
 */

export default THEME_MODE;
