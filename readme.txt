=== Cielos ===
Contributors: annrie
Requires at least: 6.0
Tested up to: 7.2
Requires PHP: 8.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

A WordPress theme with illustrated, animated heroes that switch between day and night. Built with Vite, UnoCSS, Vue, and TypeScript.

== Description ==

Cielos is a theme for blogs, small businesses, and shops. The front page opens with a hero scene that changes between day and night, and you choose the scene in the Customizer.

**Features:**

* **Hero scenes**: A record sleeve, a sandy beach, a weather map, office windows, a departure board, a shop sign, and three scenes made for your own photo
* **Dark mode**: Follows the system setting, and visitors can switch between light, dark, and system
* **Customizer options**: Hero scene and button, colors, header and footer layouts, and copyright text
* **Keyboard support**: Skip links and keyboard-operable menus
* **Responsive layout**: Designed for phones first
* **Bundled fonts**: Fonts are served from the theme, not from an external service

== Installation ==

1. In your WordPress admin panel, go to Appearance > Themes and click the "Add New" button.
2. Click "Upload Theme" and choose the downloaded zip file.
3. Click "Install Now" and then "Activate" to use the theme.

= Development =

The files in `dist` are built from the source code, which is included in this theme: `src`, `preflight` and `shortcuts`, with the build settings in `package.json`, `vite.config.ts` and `uno.config.ts`. It is also at https://github.com/annrie/cielos .

To build the files in `dist` yourself, run `pnpm install` and then `pnpm build` in the theme folder.

To use the development server with hot reloading:

1. Clone the repository and run `pnpm install`
2. Set `WP_ENVIRONMENT_TYPE` to `local` or `development` in `wp-config.php`
3. Run `pnpm dev`

== Frequently Asked Questions ==

= How do I show a hero scene on the front page? =

1. Create a page and choose the "Front" template for it.
2. Go to Settings > Reading, choose "A static page", and select that page as the homepage.
3. Go to Appearance > Customize and choose a hero scene.

= Does this theme support WooCommerce? =

Yes, Cielos includes basic WooCommerce support.

= How do I use dark mode? =

Dark mode follows the visitor's system setting. Visitors can also choose light, dark, or system with the button in the header. The choice is saved only in the visitor's browser (localStorage).

= How do I show breadcrumbs? =

Install and activate the Breadcrumb NavXT plugin. The theme displays its breadcrumbs automatically.

== Changelog ==

= 1.1.2 =
* With the Transparent header, pages without a hero show the header color from the start, so the logo is readable in light mode. The header no longer leaves the screen and comes back while you scroll
* You can reach every item in a mobile menu that is taller than the screen. The menu scrolls inside itself
* The mobile menu stays open when the address bar shows or hides, and its button stays on screen near the footer
* Opening the mobile menu no longer pushes the page down. The menu opens over the page
* The mobile menu button has the same background as the light and dark mode button next to it

= 1.1.1 =
* Faint text is easier to read in light and dark mode: buttons, the current menu item, labels, tags, post counts, callout titles, search fields, and the small text in every header and footer layout
* Text inside blocks with a background color stays readable in dark mode
* Button blocks follow the primary color chosen in the Customizer. A button with a light background gets dark text unless you choose a text color. This also changes buttons already placed in your posts
* Blue text follows the chosen primary color and stays readable with any color
* Pages printed from dark mode use the light mode colors
* A button fixed to the bottom of the screen no longer covers the copyright text
* Screen readers announce whether a submenu in the mobile menu is open. If your child theme styles "#mobile-menu li[aria-expanded]", use "li[data-expanded]" instead

= 1.1.0 =
* Widgets that had display conditions are now shown to everyone on every page. If a widget was limited to logged-in users, remove it or move it to a plugin before updating
* Removed the built-in favicon. Choose a Site Icon under Settings > General before updating
* The logo now comes from the Customizer, with an optional logo for dark mode. Without a logo, the site title is shown
* The hero button appears only after you enter a link for it. Its default text is now "Learn more", and it opens in the same tab
* Reduced the hero types to nine. "Record" is now the default, also on sites where no type was ever chosen, and a removed type falls back to it
* Moved the Hero Showcase page template to the Cielos Companion plugin 1.2.0. Install the plugin first if you use it
* Removed the links to the author in the footer, the social links in the profile widget, the unused widget areas and menu location, and the unused header image screen
* The "Border" color keeps its name, but its slug changed from "border" to "line". Choose the color again in blocks that used it
* New uploads use the WordPress sizes for "medium" and "large" images
* Fixed deep submenus that widened the page, unreadable text on button blocks, and overflow from long words, captions, and tables
* Fixed faint glowing text in dark mode
* index.php lists posts

= 1.0.55 =
* The post list follows the "Blog pages show at most" setting, and its pagination reaches every page
* Pagination on category, tag, date, and author archives stays inside the archive
* Date and author archives list only their own posts
* The post list works without JavaScript, and special characters in titles display correctly
* The recent posts box in the sidebar shows document icons instead of folders

= 1.0.54 =
* All text shown by the theme can now be translated, including the breadcrumb, footer, and comment dates
* Completed the Japanese translation, including the color and size names in the editor
* The breadcrumb is a navigation landmark only when it has content
* Removed the "#" and the folder icon from the tags in the sidebar
* Removed the unused editor color palette (theme.json defines the colors)

= 1.0.53 =
* The skip link now appears on focus and moves to the content on every page
* Submenus and the full-screen menu can be used from the keyboard, and close with Esc
* Focused elements always have a visible outline
* Submenus no longer run past the right edge of the window
* Fixed the colors of link targets and of "Read more" in search results
* Removed the unused Kitchen Sink page template

= 1.0.52 =
* Text in the heroes, the post list, and the widget settings can now be translated
* Fixed the license shown in the Scroll Reveal hero (GPL, not MIT)
* Replaced two claims in the Interactive Cards hero with facts that can be checked
* Removed outdated language files

= 1.0.51 =
* The theme is now licensed under GPLv2 or later as a whole
* Added the sources and licenses of all bundled resources
* Made more text translatable, with Japanese translations
* Removed unused images and sidebar templates

= 1.0.50 =
* Removed the custom blocks

= 1.0.49 =
* Removed the SEO tags and the head cleanup

= 1.0.48 =
* Removed the share buttons, analytics fields, and shortcodes

The full changelog is at https://github.com/annrie/cielos/blob/main/CHANGELOG.md

== Copyright ==

Cielos WordPress Theme, Copyright 2025-2026 annrie
Cielos is distributed under the terms of the GNU GPL v2 or later.

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License as published by
the Free Software Foundation, either version 2 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU General Public License for more details.

== Resources ==

Cielos bundles the following third-party resources.

= Code =

* Vue.js, Copyright (c) 2018-present Yuxi (Evan) You, MIT License, https://github.com/vuejs/core
* Animate.css 4.1.1, Copyright (c) 2020 Daniel Eden, MIT License, https://github.com/animate-css/animate.css
* UnoCSS (generated CSS), Copyright (c) 2021-present Anthony Fu, MIT License, https://github.com/unocss/unocss
* FoundationPress (parts of the menu walker and WooCommerce files), Ole Fredrik Lie, MIT License, https://github.com/olefredrik/FoundationPress
* Cocoon (reference for the widgets), yhira, GNU General Public License, https://wp-cocoon.com/
* Twenty Twenty-One (editor color and gradient presets), Copyright the WordPress team, GPLv2 or later, https://wordpress.org/themes/twentytwentyone/

= Fonts =

* Lobster, Copyright 2010 The Lobster Project Authors, SIL Open Font License 1.1, https://github.com/impallari/The-Lobster-Font
* Jost, Copyright 2020 The Jost Project Authors, SIL Open Font License 1.1, https://github.com/indestructible-type
* Zen Kaku Gothic New, Copyright 2022 The Zen Kaku Gothic Project Authors, SIL Open Font License 1.1, https://github.com/googlefonts/zen-kakugothic
* Zen Maru Gothic, Copyright 2021 The Zen Maru Gothic Project Authors, SIL Open Font License 1.1, https://github.com/googlefonts/zen-marugothic

= Icons =

* Carbon, Copyright IBM Corp., Apache License 2.0, https://github.com/carbon-design-system/carbon
* SVG Logos, Gil Barbara, CC0 1.0, https://github.com/gilbarbara/logos

The logos are trademarks of their respective owners.

= Images =

All images were made for this theme by annrie and are licensed under GPLv2 or later.

* record-night.webp and airport-night.webp: generated with ChatGPT (OpenAI)
* All other images in src/assets/images: generated with Nano Banana (Google Gemini)
* screenshot.png: a screenshot of the theme with the images above
