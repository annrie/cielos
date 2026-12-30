<?php
/**
 * ACF Option Pages
 *
 * PHP Version >=7.0
 *
 * @category Theme
 * @package  Cielos
 * @author   annrie <blastspinner @gmail.com>
 * @license  GPL-2.0-or-later
 * @link     https://github.com/annrie/cielos
 */

// Add additional image sizes
add_image_size('xsmall', 300);
add_image_size('small', 640);
add_image_size('medium_large', 768);
add_image_size('medium', 1024);
add_image_size('large', 1200);
add_image_size('xlarge', 1536);
add_image_size('xxlarge', 2048);
add_image_size('full', 2560);

// Add custom sizes used in theme
add_image_size('fp-small', 150, 150, true); // For sidebar thumbnails
add_image_size('medium-hero', 600, 400, true); // For archive thumbnails

// Remove medium large srcset image
// add_filter(
// 'intermediate_image_sizes',
// function ( $sizes ) {
// return array_diff( $sizes, array( 'medium_large' ) );
// }
// );

// Adjust media library to new sizes
// function ajust_media_library($response, $attachment, $meta)
// {
//     if (! empty($response)) {
//         $sizes = array(
//             'xsmall',
//             'small', // WP default
//             'medium', // WP default
//             'large', // WP default
//             'medium_large', // WP default
//             'xlarge', // WP default
//             'xxlarge', // WP default
//             'full',
//         );
//         // $scount    = count($sizes) > 0;
//         while (count($sizes) > 0) {
//             $cur_size = array_pop($sizes);
//             if (isset($response['sizes'][ $cur_size ])) {
//                 $response['sizes']['medium'] = $response['sizes'][ $cur_size ];
//             }
//         }
//     }
//     return $response;
// }

// add_filter('wp_prepare_attachment_for_js', 'ajust_media_library', 999, 3);

// Register the new image sizes for use in the add media modal in wp-admin
function cielos_custom_sizes($sizes)
{
    // Unset WP Default sizes so they can be reordered with new custom sizes
    unset($sizes['thumbnail']);
    unset($sizes['medium']);
    unset($sizes['medium_large']);
    unset($sizes['large']);
    unset($sizes['full']);

    return array_merge(
        $sizes,
        array(
            'xsmall'       => _x('XSmall', 'image size name', 'cielos'),
            'medium_large' => _x('MediumLarge', 'image size name', 'cielos'),
            'medium'       => _x('Medium', 'image size name', 'cielos'),
            'small'        => _x('Small', 'image size name', 'cielos'),
            'large'        => _x('Large', 'image size name', 'cielos'),
            'xlarge'       => _x('XLarge', 'image size name', 'cielos'),
            'xxlarge'      => _x('XXLarge', 'image size name', 'cielos'),
            'full'         => _x('Full', 'image size name', 'cielos'),
        )
    );
}
add_filter('image_size_names_choose', 'cielos_custom_sizes');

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
