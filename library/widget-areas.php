<?php
/**
 * ウィジェットエリアの登録
 *
 * @package Cielos
 * @since 1.0.0
 */

if (! defined('ABSPATH')) {
    exit;
}

// 独自のウィジェットとエリアの名前の前に付ける印
define('CIELOS_WIDGET_PREFIX', '[C] ');

if (! function_exists('cielos_register_widget_areas')) :
/**
 * サイドバー（sidebar.php）とフッター（template-parts/footer-*.php）に出すエリアを登録する
 */
function cielos_register_widget_areas()
{
    $areas = array(
        'sidebar'        => array( __('Sidebar', 'cielos'), __('The main sidebar. Appears on every page.', 'cielos') ),
        'sidebar-scroll' => array( __('Sidebar (sticky)', 'cielos'), __('A sidebar area that stays in view while scrolling.', 'cielos') ),
        'footer-left'    => array( __('Footer (left)', 'cielos'), __('Appears in the left column of the footer.', 'cielos') ),
        'footer-center'  => array( __('Footer (center)', 'cielos'), __('Appears in the center column of the footer.', 'cielos') ),
        'footer-right'   => array( __('Footer (right)', 'cielos'), __('Appears in the right column of the footer.', 'cielos') ),
        'footer-mobile'  => array( __('Footer (mobile)', 'cielos'), __('A footer area that appears only on mobile.', 'cielos') ),
    );

    foreach ( $areas as $id => list( $name, $description ) ) {
        register_sidebar( array(
            'id'            => $id,
            'name'          => CIELOS_WIDGET_PREFIX . $name,
            'description'   => $description,
            'before_widget' => '<aside id="%1$s" class="widget %2$s">',
            'after_widget'  => '</aside>',
            'before_title'  => '<h4 class="widget-title text-xl font-bold mb-4 pb-2 border-b-2 border-[var(--c-border)] text-[var(--c-fg)]">',
            'after_title'   => '</h4>',
        ) );
    }
}

add_action('widgets_init', 'cielos_register_widget_areas');
endif;
