<?php
/**
 * メニューの場所の登録
 *
 * PHP Version >=7.0
 *
 * @category Theme
 * @package  Cielos
 * @author   annrie
 * @license  GPL-2.0-or-later
 * @link     https://github.com/annrie/cielos
 */

/**
 * メニューの場所を登録する
 *
 * ファイルを読み込んだ時点で __() を呼ぶと、WordPress 6.7 以降は
 * 「翻訳の読み込みが早すぎる」notice が出るため、after_setup_theme で登録する。
 * 翻訳を読み込む cielos_theme_support（theme-support.php）は先に同じ優先度で
 * 登録されているので、こちらより先に実行される。
 */
if ( ! function_exists('cielos_register_nav_menus') ) {
    function cielos_register_nav_menus() {
        register_nav_menus(
            array(
                'primary-menu' => __('Primary Menu', 'cielos'),
                'top-bar-r'   => esc_html__('Right Top Bar', 'cielos'),
                'privacy-nav' => esc_html__('Privacy', 'cielos'),
                'hero-record' => esc_html__('Tracks on the Record hero', 'cielos'),
            )
        );
    }
}
add_action('after_setup_theme', 'cielos_register_nav_menus');


/**
 * Add support for buttons in the top-bar menu:
 * 1) In WordPress admin, go to Apperance -> Menus.
 * 2) Click 'Screen Options' from the top panel and enable 'CSS CLasses' and 'Link Relationship (XFN)'
 * 3) On your menu item, type 'has-form' in the CSS-classes field. Type 'button' in the XFN field
 * 4) Save Menu. Your menu item will now appear as a button in your top-menu
*/
if ( ! function_exists('cielos_add_menuclass') ) {
    function cielos_add_menuclass( $ulclass ) {
        $find    = array( '/<a rel="button"/', '/<a title=".*?" rel="button"/' );
        $replace = array( '<a rel="button" class="button"', '<a rel="button" class="button"' );

        return preg_replace($find, $replace, $ulclass, 1);
    }
    add_filter('wp_nav_menu', 'cielos_add_menuclass');
}