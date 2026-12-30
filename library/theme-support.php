<?php
/**
 * Theme supports
 *
 * PHP Version >=7.0
 *
 * @category Theme
 * @package  Cielos
 * @author   annrie <blastspinner @gmail.com>
 * @license  GPL-2.0-or-later
 * @link     https://github.com/annrie/cielos
 */

if (! function_exists('cielos_theme_support')) :
function cielos_theme_support()
{       // Add language support
    load_theme_textdomain('cielos', get_template_directory() . '/languages');

    // Switch default core markup for search form, comment form, and comments to output valid HTML5
    add_theme_support(
        'html5',
        array(
            'style',
            'script',
            'search-form',
            'comment-form',
            'comment-list',
            'gallery',
            'caption',
            'navigation-widgets',
        )
    );

    // Let WordPress manage the document title
    add_theme_support('title-tag');

    // Add post thumbnail support: http://codex.wordpress.org/Post_Thumbnails
    add_theme_support('post-thumbnails');

    // RSS thingy
    add_theme_support('automatic-feed-links');

    // Add post formats support: http://codex.wordpress.org/Post_Formats
    add_theme_support('post-formats', array( 'aside', 'gallery', 'link', 'image', 'quote', 'status', 'video', 'audio', 'chat' ));

    $args = array(
      'flex-width'    => true,
      'width'         => 1200,
      'flex-width'    => true,
      'height'        => 200,
      'default-image' => get_template_directory_uri() . '/dist/assets/images/top/cielos_main.jpg',
    );
    add_theme_support('custom-header', $args);

    $defaults = array(
      'default-color'          => '',
      'default-image'          => '',
      'default-repeat'         => '',
      'default-position-x'     => '',
      'default-attachment'     => '',
      'wp-head-callback'       => '_custom_background_cb',
      'admin-head-callback'    => '',
      'admin-preview-callback' => ''
    );
    add_theme_support('custom-background', $defaults);

    // Additional theme support for woocommerce 3.0.+
    add_theme_support('wc-product-gallery-zoom');
    add_theme_support('wc-product-gallery-lightbox');
    add_theme_support('wc-product-gallery-slider');

    // Add theme support for selective refresh for widgets.
    add_theme_support('customize-selective-refresh-widgets');

    /* ▼ ブロックの追加スタイルを有効化 */
    // add_theme_support( 'wp-block-styles' );

    // ピクセル以外の単位を有効化
    add_theme_support('custom-units', array());

    // 埋め込みコンテンスのレスポンシブ化
    add_theme_support('responsive-embeds');

    // Add support for full and wide align images.
    add_theme_support('align-wide');

    // Add support for custom line height controls.
    add_theme_support('custom-line-height');

    // Add support for experimental link color control.
    add_theme_support('link-color');

    // Add support for experimental cover block spacing.
    add_theme_support('custom-spacing');

    // Custom background color.
add_theme_support(
'custom-background',
array(
'default-color' => '#dcedc8',
)
);

// グラデーションで使う色。文字や背景の色は theme.json で決める
$green = '#D1E4DD';
$purple = '#D1D1E4';
$red = '#E4D1D1';
$yellow = '#EEEADD';

add_theme_support(
'editor-gradient-presets',
array(
array(
'name'     => esc_html__( 'Purple to yellow', 'cielos' ),
'gradient' => 'linear-gradient(160deg, ' . $purple . ' 0%, ' . $yellow . ' 100%)',
'slug'     => 'purple-to-yellow',
),
array(
'name'     => esc_html__( 'Yellow to purple', 'cielos' ),
'gradient' => 'linear-gradient(160deg, ' . $yellow . ' 0%, ' . $purple . ' 100%)',
'slug'     => 'yellow-to-purple',
),
array(
'name'     => esc_html__( 'Green to yellow', 'cielos' ),
'gradient' => 'linear-gradient(160deg, ' . $green . ' 0%, ' . $yellow . ' 100%)',
'slug'     => 'green-to-yellow',
),
array(
'name'     => esc_html__( 'Yellow to green', 'cielos' ),
'gradient' => 'linear-gradient(160deg, ' . $yellow . ' 0%, ' . $green . ' 100%)',
'slug'     => 'yellow-to-green',
),
array(
'name'     => esc_html__( 'Red to yellow', 'cielos' ),
'gradient' => 'linear-gradient(160deg, ' . $red . ' 0%, ' . $yellow . ' 100%)',
'slug'     => 'red-to-yellow',
),
array(
'name'     => esc_html__( 'Yellow to red', 'cielos' ),
'gradient' => 'linear-gradient(160deg, ' . $yellow . ' 0%, ' . $red . ' 100%)',
'slug'     => 'yellow-to-red',
),
array(
'name'     => esc_html__( 'Purple to red', 'cielos' ),
'gradient' => 'linear-gradient(160deg, ' . $purple . ' 0%, ' . $red . ' 100%)',
'slug'     => 'purple-to-red',
),
array(
'name'     => esc_html__( 'Red to purple', 'cielos' ),
'gradient' => 'linear-gradient(160deg, ' . $red . ' 0%, ' . $purple . ' 100%)',
'slug'     => 'red-to-purple',
),
)
);

}

add_action('after_setup_theme', 'cielos_theme_support');
endif;