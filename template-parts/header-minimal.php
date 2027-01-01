<?php
/**
 * Header Pattern: Minimal
 *
 * Logo left + hamburger menu only (both mobile & desktop).
 * Opens a full-screen overlay navigation.
 *
 * @package Cielos
 * @since   Cielos 1.0.0
 */

?>
<header id="header" class="min-h-[var(--header-h)] sticky top-0 z-10 bg-[var(--header-bg)] text-[var(--header-fg)] backdrop-blur">
  <div class="flex items-center justify-between px-4 py-2">
    <a rel="home" href="<?php echo esc_url(home_url('/')); ?>" class="flex items-center">
      <?php cielos_site_logo(); ?>
    </a>
    <div class="flex items-center gap-x-2">
      <?php get_template_part('template-parts/header', 'theme-toggle', array('id' => 'minimal', 'size' => '18')); ?>
      <button id="fullscreen-nav-toggle" type="button"
        class="p-2 w-9 h-9 inline-flex items-center justify-center rounded-md bg-[var(--header-hover-bg)] hover:bg-[var(--header-active-bg)]"
        aria-haspopup="dialog" aria-label="<?php esc_attr_e('Open menu', 'cielos'); ?>">
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>
    </div>
  </div>
</header>

<!-- Full-screen overlay navigation -->
<dialog id="fullscreen-nav" class="fullscreen-nav text-[var(--header-fg)]" aria-label="<?php esc_attr_e('Navigation', 'cielos'); ?>">
  <button id="fullscreen-nav-close" class="fullscreen-nav__close p-3 rounded-md hover:bg-[var(--header-hover-bg)]" type="button"
    aria-label="<?php esc_attr_e('Close menu', 'cielos'); ?>">
    <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    </svg>
  </button>
  <nav aria-label="<?php esc_attr_e('Main menu', 'cielos'); ?>">
    <?php
    wp_nav_menu(array(
      'theme_location' => 'primary-menu',
      'container'      => false,
      'menu_class'     => 'menu',
      'fallback_cb'    => '__return_empty_string',
    ));
    ?>
  </nav>
</dialog>
