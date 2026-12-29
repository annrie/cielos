<?php
/**
 * WooCommerce support
 *
 * Based on FoundationPress by Ole Fredrik Lie (https://github.com/olefredrik/FoundationPress), MIT License.
 *
 * @package Cielos
 * @since   Cielos 1.0.0
 */

function cielos_add_woocommerce_support() {
    add_theme_support(
        'woocommerce',
        array(

            'product_grid' => array(
                'default_rows'    => 3,
                'min_rows'        => 2,
                'max_rows'        => 8,
                'default_columns' => 4,
                'min_columns'     => 2,
                'max_columns'     => 5,
            ),
        )
    );
}
add_action('after_setup_theme', 'cielos_add_woocommerce_support');