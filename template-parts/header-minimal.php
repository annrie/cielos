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

$theme_uri = get_template_directory_uri();
?>
<style>
.site-branding-icon{display:inline-flex;align-items:center;line-height:1}
.site-branding-icon .site-logo-light,.site-branding-icon .site-logo-dark{height:calc(var(--logo-h,40px) + 16px);width:auto;max-width:none;display:block}
.site-branding-icon .site-logo-dark{display:none}
html.dark .site-branding-icon .site-logo-light{display:none}
html.dark .site-branding-icon .site-logo-dark{display:block}
@media (max-width:1023.98px){.site-branding-icon .site-logo-light,.site-branding-icon .site-logo-dark{height:calc(var(--logo-h,48px) + 14px)}}
.fullscreen-nav{position:fixed;inset:0;box-sizing:border-box;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:4.5rem 1rem;border:0;overflow-y:auto;background:var(--header-bg);opacity:0;pointer-events:none;transition:opacity .3s ease,display .3s allow-discrete,overlay .3s allow-discrete}
.fullscreen-nav[open]{display:flex;opacity:1;pointer-events:auto}
@starting-style{.fullscreen-nav[open]{opacity:0}}
.fullscreen-nav nav{margin:auto}
.fullscreen-nav .menu{display:flex;flex-direction:column;align-items:center;gap:1.5rem;list-style:none;margin:0;padding:0;text-align:center}
.fullscreen-nav .menu .sub-menu{position:static;display:flex;flex-direction:column;align-items:center;gap:.75rem;min-width:0;margin:.75rem 0 0;padding:0;border:0;background:none!important;box-shadow:none!important;color:inherit!important;list-style:none}
.fullscreen-nav .menu a{font-size:1.5rem;font-weight:300;letter-spacing:.05em;color:var(--header-fg);text-decoration:none;transition:opacity .2s}
.fullscreen-nav .menu .sub-menu a{font-size:1rem;font-weight:400;letter-spacing:normal}
.fullscreen-nav .menu a:hover{opacity:.7}
.fullscreen-nav__close{position:fixed;top:1rem;right:1rem}
</style>
<header id="header" class="min-h-[var(--header-h)] sticky top-0 z-10 bg-[var(--header-bg)] text-[var(--header-fg)] backdrop-blur">
  <div class="flex items-center justify-between px-4 py-2">
    <a rel="home" href="<?php echo esc_url(home_url('/')); ?>" class="flex items-center">
      <span class="site-branding-icon">
        <img src="<?php echo esc_url($theme_uri); ?>/src/assets/images/site-logo-light.png"
             alt="<?php echo esc_attr(get_bloginfo('name')); ?>" class="site-logo-light">
        <img src="<?php echo esc_url($theme_uri); ?>/src/assets/images/site-logo-dark.png"
             alt="" class="site-logo-dark" aria-hidden="true">
      </span>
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
