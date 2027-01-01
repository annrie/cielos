<?php
/**
 * 画像の大きさと、srcset・sizes
 *
 * @package Cielos
 */

/**
 * WordPress 本体の大きさ（300・768・1024・1536・2048px）の間を埋める。本体の名前は上書きしない
 */
function cielos_image_sizes() {
    add_image_size( 'cielos-small', 640 );
    add_image_size( 'cielos-wide', 1200 );
}
add_action( 'after_setup_theme', 'cielos_image_sizes' );

/**
 * 画像を挿入するときの大きさの一覧に足す
 */
function cielos_custom_sizes( $sizes ) {
    $sizes['cielos-small'] = __( '640px wide', 'cielos' );
    $sizes['cielos-wide']  = __( '1200px wide', 'cielos' );
    return $sizes;
}
add_filter( 'image_size_names_choose', 'cielos_custom_sizes' );

// Add custom image sizes attribute to enhance responsive image functionality for content images
function cielos_adjust_image_sizes_attr($sizes, $size)
{
    // Actual width of image
    $width = $size[0];

    // Full width page template
    if (is_page_template('page-templates/page-full-width.php')) {
        if (1200 < $width) {
            $sizes = '(max-width: 1199px) 98vw, 1200px';
        } else {
            $sizes = '(max-width: 1199px) 98vw, ' . $width . 'px';
        }
    } else { // Default 3/4 column post/page layout
        if (770 < $width) {
            $sizes = '(max-width: 639px) 98vw, (max-width: 1199px) 64vw, 770px';
        } else {
            $sizes = '(max-width: 639px) 98vw, (max-width: 1199px) 64vw, ' . $width . 'px';
        }
    }

    return $sizes;
}
add_filter('wp_calculate_image_sizes', 'cielos_adjust_image_sizes_attr', 10, 2);

// Remove inline width and height attributes for post thumbnails
function cielos_remove_thumbnail_dimensions($html, $post_id, $post_image_id)
{
    if (! strpos($html, 'attachment-shop_single')) {
        $html = preg_replace('/^(width|height)="[0-9]*"\s/', '', $html);
    }
    return $html;
}
add_filter('post_thumbnail_html', 'cielos_remove_thumbnail_dimensions', 10, 3);
