=== Cielos ===
Contributors: annrie
Requires at least: 6.0
Tested up to: 6.7
Requires PHP: 8.0
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html
Tags: accessibility-ready, blog, block-patterns, block-styles, custom-background, custom-colors, custom-header, custom-logo, custom-menu, editor-style, featured-images, footer-widgets, full-width-template, grid-layout, one-column, responsive-layout, right-sidebar, rtl-language-support, sticky-post, theme-options, translation-ready, two-columns, wide-blocks

A modern WordPress theme built with Vite, UnoCSS, Vue, and TypeScript.

== Description ==

Cielos is a modern, fast, and accessible WordPress theme designed for blogs, portfolios, and business websites. Built with cutting-edge technologies including Vite, UnoCSS, Vue 3, and TypeScript, it offers excellent performance and developer experience.

**Key Features:**

* **Modern Build System**: Powered by Vite for lightning-fast development with Hot Module Replacement (HMR)
* **Atomic CSS**: Uses UnoCSS for highly optimized, on-demand CSS generation
* **Vue 3 Components**: Interactive components built with Vue 3 Composition API
* **TypeScript**: Full TypeScript support for better code quality
* **Dark Mode**: Built-in dark mode support with system preference detection
* **Accessibility Ready**: WCAG 2.1 compliant with skip links, ARIA attributes, and keyboard navigation
* **Block Editor Support**: Full Gutenberg compatibility with custom block styles
* **Responsive Design**: Mobile-first approach with fluid typography
* **Performance Optimized**: Lazy loading, code splitting, and optimized asset delivery

== Installation ==

1. In your WordPress admin panel, go to Appearance > Themes and click the "Add New" button.
2. Click "Upload Theme" and choose the downloaded zip file.
3. Click "Install Now" and then "Activate" to use the theme.

= Development Setup =

For developers who want to customize the theme:

1. Navigate to the theme directory
2. Run `pnpm install` to install dependencies
3. Set `WP_ENVIRONMENT_TYPE` to `local` or `development` in `wp-config.php` (required for HMR)
4. Run `pnpm dev` to start the development server with HMR
5. Run `pnpm build` to create production assets

== Frequently Asked Questions ==

= Does this theme support WooCommerce? =

Yes, Cielos includes basic WooCommerce support. You can use it for e-commerce websites.

= How do I enable dark mode? =

Dark mode is automatically enabled based on the user's system preferences. Users can also toggle between light, dark, and system modes using the theme toggle button in the header.

= What are the recommended plugins? =

* Breadcrumb NavXT - For breadcrumb navigation
* Advanced Custom Fields - For additional customization options

== Changelog ==

= 1.0.0 =
* Initial release

== Credits ==

* Based on modern WordPress theme development best practices
* UnoCSS - https://unocss.dev/ (MIT License)
* Vue.js - https://vuejs.org/ (MIT License)
* Vite - https://vitejs.dev/ (MIT License)

== Copyright ==

Cielos WordPress Theme, Copyright 2025 annrie
Cielos is distributed under the terms of the GNU GPL v2 or later.

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License as published by
the Free Software Foundation, either version 2 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU General Public License for more details.
