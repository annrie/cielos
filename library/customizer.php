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
            'minimal'  => __( 'Minimal (Copyright + social)', 'cielos' ),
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

    // ========== Analytics Section ==========
    $wp_customize->add_section( 'cielos_analytics_section', array(
        'title'       => __( 'Analytics', 'cielos' ),
        'description' => __( 'Add tracking codes', 'cielos' ),
        'panel'       => 'cielos_theme_options',
        'priority'    => 40,
    ) );

    // Google Analytics ID
    $wp_customize->add_setting( 'cielos_google_analytics_id', array(
        'default'           => '',
        'sanitize_callback' => 'sanitize_text_field',
    ) );
    $wp_customize->add_control( 'cielos_google_analytics_id', array(
        'label'       => __( 'Google Analytics ID', 'cielos' ),
        'description' => __( 'Enter your GA4 Measurement ID (G-XXXXXXXXXX)', 'cielos' ),
        'section'     => 'cielos_analytics_section',
        'type'        => 'text',
    ) );

    // Google Tag Manager ID
    $wp_customize->add_setting( 'cielos_gtm_id', array(
        'default'           => '',
        'sanitize_callback' => 'sanitize_text_field',
    ) );
    $wp_customize->add_control( 'cielos_gtm_id', array(
        'label'       => __( 'Google Tag Manager ID', 'cielos' ),
        'description' => __( 'Enter your GTM ID (GTM-XXXXXXX)', 'cielos' ),
        'section'     => 'cielos_analytics_section',
        'type'        => 'text',
    ) );

    // ========== Hero Section ==========
    $wp_customize->add_section( 'cielos_hero_section', array(
        'title'    => __( 'Hero', 'cielos' ),
        'panel'    => 'cielos_theme_options',
        'priority' => 35,
    ) );

    $wp_customize->add_setting( 'cielos_hero_type', array(
        'default'           => 'definitive',
        'sanitize_callback' => 'cielos_sanitize_hero_type',
    ) );
    $wp_customize->add_control( 'cielos_hero_type', array(
        'label'       => __( 'Hero Component', 'cielos' ),
        'description' => __( 'Select which hero component to display on the front page.', 'cielos' ),
        'section'     => 'cielos_hero_section',
        'type'        => 'select',
        'choices'     => array(
            'definitive'        => __( 'Definitive (Week-based Effect)', 'cielos' ),
            'gradient-mesh'     => __( 'Gradient Mesh', 'cielos' ),
            'split-diagonal'    => __( 'Split Diagonal', 'cielos' ),
            'glassmorphism'     => __( 'Glassmorphism', 'cielos' ),
            'typography'        => __( 'Typography Bold', 'cielos' ),
            'parallax-layers'   => __( 'Parallax Layers', 'cielos' ),
            'minimal-zen'       => __( 'Minimal Zen', 'cielos' ),
            'interactive-cards' => __( 'Interactive Cards', 'cielos' ),
            'cinematic'         => __( 'Cinematic Video/Image', 'cielos' ),
            'geometric'         => __( 'Geometric Shapes', 'cielos' ),
            'scroll-reveal'     => __( 'Scroll Reveal', 'cielos' ),
            'aurora-wave'       => __( 'Aurora Wave', 'cielos' ),
            'record'            => __( 'Record (Day & Night Sides)', 'cielos' ),
            'sand'              => __( 'Sand (Written on the Beach)', 'cielos' ),
            'weather'           => __( 'Weather (Summer Weather Map)', 'cielos' ),
            'building'          => __( 'Building (Office Windows)', 'cielos' ),
            'airport'           => __( 'Airport (Departure Board)', 'cielos' ),
            'shop'              => __( 'Shop (Open / Closed Sign)', 'cielos' ),
            'window'            => __( 'Window Light (Your Photo on the Wall)', 'cielos' ),
            'cloth'             => __( 'Cloth in the Wind (Your Photo on Linen)', 'cielos' ),
            'mist'              => __( 'Misted Glass (Your Photo Through a Window)', 'cielos' ),
        ),
    ) );

    // Hero button
    $hero_button = cielos_hero_button_defaults();
    $wp_customize->add_setting( 'cielos_hero_button_lead', array(
        'default'           => $hero_button['cielos_hero_button_lead'],
        'sanitize_callback' => 'sanitize_text_field',
    ) );
    $wp_customize->add_control( 'cielos_hero_button_lead', array(
        'label'       => __( 'Button: large text', 'cielos' ),
        'description' => __( 'Used by Record and the heroes below it in the list. Up to about 4 characters looks best. Leave empty to hide it.', 'cielos' ),
        'section'     => 'cielos_hero_section',
        'type'        => 'text',
    ) );

    $wp_customize->add_setting( 'cielos_hero_button_label', array(
        'default'           => $hero_button['cielos_hero_button_label'],
        'sanitize_callback' => 'sanitize_text_field',
    ) );
    $wp_customize->add_control( 'cielos_hero_button_label', array(
        'label'       => __( 'Button: text', 'cielos' ),
        'description' => __( 'Used by every hero. Up to about 10 characters looks best.', 'cielos' ),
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
    $valid = array(
        'definitive', 'gradient-mesh', 'split-diagonal', 'glassmorphism',
        'typography', 'parallax-layers', 'minimal-zen', 'interactive-cards',
        'cinematic', 'geometric', 'scroll-reveal', 'aurora-wave', 'record', 'sand',
        'weather', 'building', 'airport', 'shop', 'window', 'cloth', 'mist'
    );
    return in_array( $value, $valid, true ) ? $value : 'definitive';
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
 * Output custom CSS from customizer settings
 */
function cielos_customizer_css() {
    $primary = get_theme_mod( 'cielos_primary_color', '#0ea5e9' );
    $accent  = get_theme_mod( 'cielos_accent_color', '#f59e0b' );
    ?>
    <style id="cielos-customizer-css">
        :root {
            --c-primary: <?php echo esc_attr( $primary ); ?>;
            --c-accent: <?php echo esc_attr( $accent ); ?>;
        }
    </style>
    <?php
}
add_action( 'wp_head', 'cielos_customizer_css', 100 );

/**
 * Output Google Analytics tracking code
 */
function cielos_analytics_tracking() {
    $ga_id  = get_theme_mod( 'cielos_google_analytics_id', '' );
    $gtm_id = get_theme_mod( 'cielos_gtm_id', '' );

    if ( ! empty( $ga_id ) ) : ?>
        <!-- Google Analytics -->
        <script async src="https://www.googletagmanager.com/gtag/js?id=<?php echo esc_attr( $ga_id ); ?>"></script>
        <script>
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '<?php echo esc_js( $ga_id ); ?>');
        </script>
    <?php endif;

    if ( ! empty( $gtm_id ) ) : ?>
        <!-- Google Tag Manager -->
        <script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
        new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
        j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
        'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
        })(window,document,'script','dataLayer','<?php echo esc_js( $gtm_id ); ?>');</script>
    <?php endif;
}
add_action( 'wp_head', 'cielos_analytics_tracking', 1 );

/**
 * Output GTM noscript tag
 */
function cielos_gtm_noscript() {
    $gtm_id = get_theme_mod( 'cielos_gtm_id', '' );
    if ( ! empty( $gtm_id ) ) : ?>
        <!-- Google Tag Manager (noscript) -->
        <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=<?php echo esc_attr( $gtm_id ); ?>"
        height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
    <?php endif;
}
add_action( 'wp_body_open', 'cielos_gtm_noscript', 1 );
