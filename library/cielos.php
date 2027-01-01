<?php
/**
 * メニューの「いまのページ」の印
 *
 * PHP Version >=7.0
 *
 * @category Theme
 * @package  Cielos
 * @author   annrie
 * @license  GPL-2.0-or-later
 * @link     https://github.com/annrie/cielos
 */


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
