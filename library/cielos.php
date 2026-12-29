<?php
/**
 * ACF Option Pages
 *
 * PHP Version >=7.0
 *
 * @category Theme
 * @package  Cielos
 * @author   annrie <blastspinner@gmail.com>
 * @license  GPL-2.0-or-later
 * @link     https://github.com/annrie/cielos
 */


/**
 * A fallback when no navigation is selected by default.
 */

if ( ! function_exists('cielos_menu_fallback') ) :
    function cielos_menu_fallback() {         echo '<div class="bg-[var(--c-primary-light)] text-[var(--c-primary)] p-4 rounded">';
        printf(
        /* translators: %1$s: link to menus, %2$s: link to customize. */
            __('Please assign a menu to the primary menu location under %1$s or %2$s the design.', 'cielos'),
            sprintf(
            /* translators: %s: menu url */
                __('<a href="%s">Menus</a>', 'cielos'),
                get_admin_url(get_current_blog_id(), 'nav-menus.php')
            ),
            sprintf(
            /* translators: %s: customize url */
                __('<a href="%s">Customize</a>', 'cielos'),
                get_admin_url(get_current_blog_id(), 'customize.php')
            )
        );
        echo '</div>';
    }
endif;

// Add Foundation 'is-active' class for the current menu item.
if ( ! function_exists('cielos_active_nav_class') ) :
    function cielos_active_nav_class( $classes, $item ) {
        if (1 === $item->current || true === $item->current_item_ancestor ) {
            $classes[] = 'is-active';
        }
        return $classes;
    }
    add_filter('nav_menu_css_class', 'cielos_active_nav_class', 10, 2);
endif;

/**
 * Use the is-active class of ZURB Foundation on wp_list_pages output.
 * From required+ Foundation http://themes.required.ch.
 */
if ( ! function_exists('cielos_active_list_pages_class') ) :
    function cielos_active_list_pages_class( $input ) {
        $pattern = '/current_page_item/';
        $replace = 'current_page_item is-active';

        $output = preg_replace($pattern, $replace, $input);

        return $output;
    }
    add_filter('wp_list_pages', 'cielos_active_list_pages_class', 10, 2);
endif;



/**
 * Get mobile menu ID
 */

if ( ! function_exists('cielos_mobile_menu_id') ) :
    function cielos_mobile_menu_id() {         if (get_theme_mod('wpt_mobile_menu_layout') === 'offcanvas' ) {
            echo 'off-canvas-menu';
        } else {
		echo 'mobile-menu';
        }
    }
endif;

/**
 * Get title bar responsive toggle attribute
 */

if ( ! function_exists('cielos_title_bar_responsive_toggle') ) :
    function cielos_title_bar_responsive_toggle() {         if ( ! get_theme_mod('wpt_mobile_menu_layout') || get_theme_mod('wpt_mobile_menu_layout') === 'topbar' ) {
            echo 'data-responsive-toggle="mobile-menu"';
        }
    }
endif;

if ( ! function_exists('cielos_sidebar_widget_styler') ) {
    function cielos_sidebar_widget_styler($params) {
        $params[0]['before_widget'] = '<aside class="widget %1$s %2$s">';
        $params[0]['after_widget'] = '</aside>';
        $params[0]['before_title'] = '<h4 class="widget-title text-xl font-bold mb-4 pb-2 border-b-2 border-[var(--c-border)] text-[var(--c-fg)]">';
        $params[0]['after_title'] = '</h4>';

        return $params;
    }
    add_filter('dynamic_sidebar_params', 'cielos_sidebar_widget_styler');
}
