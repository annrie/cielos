<?php
/**
 * Cielos Theme Customizer
 *
 * @package Cielos
 * @since   Cielos 1.0.0
 */

/**
 * Register customizer settings
 */
function cielos_customize_register( $wp_customize ) {

    // ========== Theme Options Panel ==========
    $wp_customize->add_panel( 'cielos_theme_options', array(
        'title'       => __( 'Theme Options', 'cielos' ),
        'description' => __( 'Customize theme settings', 'cielos' ),
        'priority'    => 30,
    ) );

    // ========== Header Section ==========
    $wp_customize->add_section( 'cielos_header_section', array(
        'title'    => __( 'Header', 'cielos' ),
        'panel'    => 'cielos_theme_options',
        'priority' => 10,
    ) );

    // Header pattern
    $wp_customize->add_setting( 'cielos_header_pattern', array(
        'default'           => 'default',
        'sanitize_callback' => 'cielos_sanitize_header_pattern',
    ) );
    $wp_customize->add_control( 'cielos_header_pattern', array(
        'label'       => __( 'Header Layout', 'cielos' ),
        'description' => __( 'Select the header layout pattern', 'cielos' ),
        'section'     => 'cielos_header_section',
        'type'        => 'select',
        'choices'     => array(
            'default'     => __( 'Default (Logo left + Nav right)', 'cielos' ),
            'centered'    => __( 'Centered (Logo + Nav centered)', 'cielos' ),
            'transparent' => __( 'Transparent (Overlay on hero)', 'cielos' ),
            'minimal'     => __( 'Minimal (Fullscreen nav)', 'cielos' ),
            'split'       => __( 'Split (Top bar + Main bar two-tier)', 'cielos' ),
        ),
    ) );

    // Sticky header
    $wp_customize->add_setting( 'cielos_sticky_header', array(
        'default'           => true,
        'sanitize_callback' => 'wp_validate_boolean',
    ) );
    $wp_customize->add_control( 'cielos_sticky_header', array(
        'label'   => __( 'Enable sticky header', 'cielos' ),
        'section' => 'cielos_header_section',
        'type'    => 'checkbox',
    ) );

    // ========== Colors Section ==========
    $wp_customize->add_section( 'cielos_colors_section', array(
        'title'    => __( 'Theme Colors', 'cielos' ),
        'panel'    => 'cielos_theme_options',
        'priority' => 20,
    ) );

    // Primary color
    $wp_customize->add_setting( 'cielos_primary_color', array(
        'default'           => '#0ea5e9',
        'sanitize_callback' => 'sanitize_hex_color',
    ) );
    $wp_customize->add_control( new WP_Customize_Color_Control( $wp_customize, 'cielos_primary_color', array(
        'label'   => __( 'Primary Color', 'cielos' ),
        'section' => 'cielos_colors_section',
    ) ) );

    // Accent color
    $wp_customize->add_setting( 'cielos_accent_color', array(
        'default'           => '#f59e0b',
        'sanitize_callback' => 'sanitize_hex_color',
    ) );
    $wp_customize->add_control( new WP_Customize_Color_Control( $wp_customize, 'cielos_accent_color', array(
        'label'   => __( 'Accent Color', 'cielos' ),
        'section' => 'cielos_colors_section',
    ) ) );

    // ========== Footer Section ==========
    $wp_customize->add_section( 'cielos_footer_section', array(
        'title'    => __( 'Footer', 'cielos' ),
        'panel'    => 'cielos_theme_options',
        'priority' => 30,
    ) );

    // Footer pattern
    $wp_customize->add_setting( 'cielos_footer_pattern', array(
        'default'           => 'default',
        'sanitize_callback' => 'cielos_sanitize_footer_pattern',
    ) );
    $wp_customize->add_control( 'cielos_footer_pattern', array(
        'label'       => __( 'Footer Layout', 'cielos' ),
        'description' => __( 'Select the footer layout pattern', 'cielos' ),
        'section'     => 'cielos_footer_section',
        'type'        => 'select',
        'choices'     => array(
            'default'  => __( 'Default (3-column widgets)', 'cielos' ),
            'minimal'  => __( 'Minimal (Copyright only)', 'cielos' ),
            'rich'     => __( 'Rich (Full-featured 5-column)', 'cielos' ),
            'centered' => __( 'Centered (Logo + nav centered)', 'cielos' ),
            'band'     => __( 'Band (Two-tier dark bar)', 'cielos' ),
        ),
    ) );

    // Copyright text
    $wp_customize->add_setting( 'cielos_copyright_text', array(
        'default'           => '',
        'sanitize_callback' => 'wp_kses_post',
    ) );
    $wp_customize->add_control( 'cielos_copyright_text', array(
        'label'       => __( 'Copyright Text', 'cielos' ),
        'description' => __( 'Leave empty to use default', 'cielos' ),
        'section'     => 'cielos_footer_section',
        'type'        => 'textarea',
    ) );

    // ========== Hero Section ==========
    $wp_customize->add_section( 'cielos_hero_section', array(
        'title'    => __( 'Hero', 'cielos' ),
        'panel'    => 'cielos_theme_options',
        'priority' => 35,
    ) );

    $wp_customize->add_setting( 'cielos_hero_type', array(
        'default'           => 'record',
        'sanitize_callback' => 'cielos_sanitize_hero_type',
    ) );
    $wp_customize->add_control( 'cielos_hero_type', array(
        'label'       => __( 'Hero Component', 'cielos' ),
        'description' => __( 'Shown on pages that use the "Front" template.', 'cielos' ),
        'section'     => 'cielos_hero_section',
        'type'        => 'select',
        'choices'     => cielos_hero_types(),
    ) );

    // Hero button
    $hero_button = cielos_hero_button_defaults();
    $wp_customize->add_setting( 'cielos_hero_button_lead', array(
        'default'           => $hero_button['cielos_hero_button_lead'],
        'sanitize_callback' => 'sanitize_text_field',
    ) );
    $wp_customize->add_control( 'cielos_hero_button_lead', array(
        'label'       => __( 'Button: large text', 'cielos' ),
        'description' => __( 'Up to about 4 characters looks best. Leave empty to hide it.', 'cielos' ),
        'section'     => 'cielos_hero_section',
        'type'        => 'text',
    ) );

    $wp_customize->add_setting( 'cielos_hero_button_label', array(
        'default'           => $hero_button['cielos_hero_button_label'],
        'sanitize_callback' => 'sanitize_text_field',
    ) );
    $wp_customize->add_control( 'cielos_hero_button_label', array(
        'label'       => __( 'Button: text', 'cielos' ),
        'description' => __( 'Up to about 10 characters looks best. The button appears when you enter a link below.', 'cielos' ),
        'section'     => 'cielos_hero_section',
        'type'        => 'text',
    ) );

    // type を url にすると、/contact/ や #form のような書き方をブラウザが不正とみなす
    $wp_customize->add_setting( 'cielos_hero_button_url', array(
        'default'           => $hero_button['cielos_hero_button_url'],
        'sanitize_callback' => 'esc_url_raw',
    ) );
    $wp_customize->add_control( 'cielos_hero_button_url', array(
        'label'       => __( 'Button: link', 'cielos' ),
        'description' => __( 'For example https://example.com/, /contact/ or tel:0312345678. Leave empty to hide the button.', 'cielos' ),
        'section'     => 'cielos_hero_section',
        'type'        => 'text',
    ) );

    $wp_customize->add_setting( 'cielos_hero_button_new_tab', array(
        'default'           => $hero_button['cielos_hero_button_new_tab'],
        'sanitize_callback' => 'wp_validate_boolean',
    ) );
    $wp_customize->add_control( 'cielos_hero_button_new_tab', array(
        'label'   => __( 'Button: open in a new tab', 'cielos' ),
        'section' => 'cielos_hero_section',
        'type'    => 'checkbox',
    ) );

    // 「shop」の設定。ほかの種類を選んでいる間は隠す
    require_once __DIR__ . '/class-cielos-weekday-control.php';
    $is_shop = function ( $control ) {
        return 'shop' === $control->manager->get_setting( 'cielos_hero_type' )->value();
    };
    $wp_customize->add_setting( 'cielos_hero_shop_trade', array(
        'default'           => 'other',
        'sanitize_callback' => 'cielos_sanitize_hero_shop_trade',
    ) );
    $wp_customize->add_control( 'cielos_hero_shop_trade', array(
        'label'           => __( 'Shop: kind of shop', 'cielos' ),
        'description'     => __( 'Changes the goods in front of the shop and on the shelves.', 'cielos' ),
        'section'         => 'cielos_hero_section',
        'type'            => 'select',
        'choices'         => cielos_hero_shop_trades(),
        'active_callback' => $is_shop,
    ) );
    $wp_customize->add_setting( 'cielos_hero_shop_open', array(
        'default'           => '',
        'sanitize_callback' => 'cielos_sanitize_time',
    ) );
    $wp_customize->add_control( 'cielos_hero_shop_open', array(
        'label'           => __( 'Shop: opening time', 'cielos' ),
        'description'     => __( 'The sign on the door follows these hours in the site timezone (Settings > General). Leave either time empty to show a greeting instead.', 'cielos' ),
        'section'         => 'cielos_hero_section',
        'type'            => 'time',
        'active_callback' => $is_shop,
    ) );
    $wp_customize->add_setting( 'cielos_hero_shop_close', array(
        'default'           => '',
        'sanitize_callback' => 'cielos_sanitize_time',
    ) );
    $wp_customize->add_control( 'cielos_hero_shop_close', array(
        'label'           => __( 'Shop: closing time', 'cielos' ),
        'section'         => 'cielos_hero_section',
        'type'            => 'time',
        'active_callback' => $is_shop,
    ) );
    $wp_customize->add_setting( 'cielos_hero_shop_closed', array(
        'default'           => '',
        'sanitize_callback' => 'cielos_sanitize_weekdays',
    ) );
    $wp_customize->add_control( new Cielos_Weekday_Control( $wp_customize, 'cielos_hero_shop_closed', array(
        'label'           => __( 'Shop: closed on', 'cielos' ),
        'section'         => 'cielos_hero_section',
        'active_callback' => $is_shop,
    ) ) );

    // 写真が主役の種類の設定。写真は種類を替えても引き継ぐ
    $is_photo  = function ( $control ) {
        return in_array( $control->manager->get_setting( 'cielos_hero_type' )->value(), cielos_hero_photo_types(), true );
    };
    $has_photo = function ( $control ) use ( $is_photo ) {
        return $is_photo( $control ) && $control->manager->get_setting( 'cielos_hero_photo' )->value();
    };
    $wp_customize->add_setting( 'cielos_hero_photo', array(
        'default'           => 0,
        'sanitize_callback' => 'cielos_sanitize_hero_photo',
    ) );
    $wp_customize->add_control( new WP_Customize_Media_Control( $wp_customize, 'cielos_hero_photo', array(
        'label'           => __( 'Photo: image', 'cielos' ),
        'description'     => __( 'One daytime photo is enough; the night version is made from it. Landscape, 2000 pixels wide or more looks best. Without a photo, the sample that comes with the theme is shown.', 'cielos' ),
        'section'         => 'cielos_hero_section',
        'mime_type'       => 'image',
        'active_callback' => $is_photo,
    ) ) );
    $wp_customize->add_setting( 'cielos_hero_photo_position', array(
        'default'           => 'center center',
        'sanitize_callback' => 'cielos_sanitize_hero_photo_position',
    ) );
    $wp_customize->add_control( 'cielos_hero_photo_position', array(
        'label'           => __( 'Photo: part to keep', 'cielos' ),
        'description'     => __( 'The photo is cropped to fit the screen. Choose where the main subject is.', 'cielos' ),
        'section'         => 'cielos_hero_section',
        'type'            => 'select',
        'choices'         => cielos_hero_photo_positions(),
        'active_callback' => $has_photo,
    ) );
    $wp_customize->add_setting( 'cielos_hero_photo_night', array(
        'default'           => 'auto',
        'sanitize_callback' => 'cielos_sanitize_hero_photo_night',
    ) );
    $wp_customize->add_control( 'cielos_hero_photo_night', array(
        'label'           => __( 'Photo: color at night', 'cielos' ),
        'description'     => __( 'Choose "As it is" for a photo taken at sunset or at night.', 'cielos' ),
        'section'         => 'cielos_hero_section',
        'type'            => 'select',
        'choices'         => cielos_hero_photo_nights(),
        'active_callback' => $is_photo,
    ) );
}
add_action( 'customize_register', 'cielos_customize_register' );

/**
 * Sanitize header pattern selection
 */
function cielos_sanitize_header_pattern( $value ) {
    $valid = array( 'default', 'centered', 'transparent', 'minimal', 'split' );
    return in_array( $value, $valid, true ) ? $value : 'default';
}

/**
 * Sanitize footer pattern selection
 */
function cielos_sanitize_footer_pattern( $value ) {
    $valid = array( 'default', 'minimal', 'rich', 'centered', 'band' );
    return in_array( $value, $valid, true ) ? $value : 'default';
}

/**
 * Sanitize hero type selection
 */
function cielos_sanitize_hero_type( $value ) {
    return array_key_exists( $value, cielos_hero_types() ) ? $value : 'record';
}

/**
 * Kinds of shop for the "shop" hero. Keep in sync with TRADES in src/components/hero/shop/hours.ts
 */
function cielos_hero_shop_trades() {
    return array(
        'bread'  => __( 'Bakery', 'cielos' ),
        'cafe'   => __( 'Cafe', 'cielos' ),
        'flower' => __( 'Flower shop', 'cielos' ),
        'book'   => __( 'Bookshop', 'cielos' ),
        'other'  => __( 'Other', 'cielos' ),
    );
}

function cielos_sanitize_hero_shop_trade( $value ) {
    return array_key_exists( $value, cielos_hero_shop_trades() ) ? $value : 'other';
}

/**
 * Colors of the photo at night. Keep in sync with NightTone in src/components/hero/photo/settings.ts
 */
function cielos_hero_photo_nights() {
    return array(
        'auto' => __( 'Automatic (chosen for each hero)', 'cielos' ),
        'moon' => __( 'Moonlight', 'cielos' ),
        'glow' => __( 'Sunset glow', 'cielos' ),
        'keep' => __( 'As it is', 'cielos' ),
    );
}

function cielos_sanitize_hero_photo_night( $value ) {
    return array_key_exists( $value, cielos_hero_photo_nights() ) ? $value : 'auto';
}

/**
 * Sanitize the photo: the ID of an image in the media library, or 0
 */
function cielos_sanitize_hero_photo( $value ) {
    return wp_attachment_is_image( absint( $value ) ) ? absint( $value ) : 0;
}

/**
 * Parts of the photo to keep when it is cropped, as "x y" of CSS object-position
 */
function cielos_hero_photo_positions() {
    return array(
        'left top'      => __( 'Top left', 'cielos' ),
        'center top'    => __( 'Top', 'cielos' ),
        'right top'     => __( 'Top right', 'cielos' ),
        'left center'   => __( 'Left', 'cielos' ),
        'center center' => __( 'Center', 'cielos' ),
        'right center'  => __( 'Right', 'cielos' ),
        'left bottom'   => __( 'Bottom left', 'cielos' ),
        'center bottom' => __( 'Bottom', 'cielos' ),
        'right bottom'  => __( 'Bottom right', 'cielos' ),
    );
}

function cielos_sanitize_hero_photo_position( $value ) {
    return array_key_exists( $value, cielos_hero_photo_positions() ) ? $value : 'center center';
}

/**
 * Sanitize a time of day such as 09:30. Browsers may append seconds
 */
function cielos_sanitize_time( $value ) {
    return preg_match( '/^((?:[01]\d|2[0-3]):[0-5]\d)(?::[0-5]\d)?$/', $value, $found ) ? $found[1] : '';
}

/**
 * Sanitize weekdays, stored as a string of numbers from 0 (Sunday) to 6
 */
function cielos_sanitize_weekdays( $value ) {
    return implode( '', array_unique( str_split( preg_replace( '/[^0-6]/', '', $value ) ) ) );
}

/**
 * Relative luminance of a hex color (WCAG 2), optionally mixed with black
 *
 * @param string $hex   Color such as #0ea5e9 or #09f.
 * @param float  $share How much of the color to keep. 1 keeps it as is, 0 is black.
 */
function cielos_luminance( $hex, $share = 1.0 ) {
    $hex = ltrim( $hex, '#' );
    if ( 3 === strlen( $hex ) ) {
        $hex = preg_replace( '/(.)/', '$1$1', $hex );
    }
    $luminance = 0;
    foreach ( array( 0.2126, 0.7152, 0.0722 ) as $i => $weight ) {
        $value      = hexdec( substr( $hex, $i * 2, 2 ) ) / 255 * $share;
        $luminance += $weight * ( $value <= 0.03928 ? $value / 12.92 : pow( ( $value + 0.055 ) / 1.055, 2.4 ) );
    }
    return $luminance;
}

/**
 * How much of the color to keep so that white text on it reaches 4.9:1, in percent
 */
function cielos_solid_share( $hex ) {
    for ( $percent = 100; $percent > 0; $percent-- ) {
        if ( 1.05 / ( cielos_luminance( $hex, $percent / 100 ) + 0.05 ) >= 4.9 ) {
            break;
        }
    }
    return $percent;
}

/**
 * How much of the color to keep, mixed with white, so that it reaches 5.2:1 as text in dark mode, in percent
 */
function cielos_night_share( $hex ) {
    $hex = ltrim( $hex, '#' );
    if ( 3 === strlen( $hex ) ) {
        $hex = preg_replace( '/(.)/', '$1$1', $hex );
    }
    for ( $percent = 100; $percent > 0; $percent-- ) {
        if ( cielos_contrast( cielos_mix( "#$hex", '#ffffff', 1 - $percent / 100 ), '#1e2939' ) >= 5.2 ) {
            break;
        }
    }
    return $percent;
}

/**
 * The text color that is easier to read on the color: white or dark navy
 */
function cielos_text_on( $hex ) {
    $luminance = cielos_luminance( $hex ) + 0.05;
    return 1.05 / $luminance >= $luminance / ( cielos_luminance( '#0f172a' ) + 0.05 ) ? '#fff' : '#0f172a';
}

/**
 * The colors chosen in the customizer, and the button colors that go with them
 */
function cielos_customizer_css() {
    $primary = sanitize_hex_color( get_theme_mod( 'cielos_primary_color', '#0ea5e9' ) );
    $accent  = sanitize_hex_color( get_theme_mod( 'cielos_accent_color', '#f59e0b' ) );
    $css     = '';
    if ( $primary ) {
        $css .= "--c-primary:$primary;--c-primary-share:" . cielos_solid_share( $primary ) . '%;--c-primary-night-share:' . cielos_night_share( $primary ) . '%;';
    }
    if ( $accent ) {
        $css .= "--c-accent:$accent;--c-accent-fg:" . cielos_text_on( $accent ) . ';';
    }
    wp_add_inline_style( 'cielos-style', ':root{' . $css . '}' );
}
add_action( 'wp_enqueue_scripts', 'cielos_customizer_css', 30 );
