<?php
/**
 * ヘッダーのロゴ。WordPress 標準の「ロゴ」と、ダークモード用のロゴ（任意）を出す。
 * ロゴを選んでいないサイトでは、サイト名を文字で出す
 *
 * @package Cielos
 */

/**
 * ロゴの対応を宣言する
 */
function cielos_custom_logo_setup() {
    add_theme_support( 'custom-logo', array(
        'width'       => 260,
        'height'      => 104,
        'flex-width'  => true,
        'flex-height' => true,
    ) );
}
add_action( 'after_setup_theme', 'cielos_custom_logo_setup' );

/**
 * ダークモード用のロゴの欄を、「サイト基本情報」のロゴの下に足す
 */
function cielos_customize_logo( $wp_customize ) {
    $wp_customize->add_setting( 'cielos_logo_dark', array(
        'default'           => 0,
        'sanitize_callback' => 'cielos_sanitize_hero_photo',
    ) );
    $wp_customize->add_control( new WP_Customize_Media_Control( $wp_customize, 'cielos_logo_dark', array(
        'label'       => __( 'Logo for dark mode', 'cielos' ),
        'description' => __( 'Optional. If empty, the logo above is used in dark mode too.', 'cielos' ),
        'section'     => 'title_tagline',
        'mime_type'   => 'image',
        'priority'    => 9,
    ) ) );
}
add_action( 'customize_register', 'cielos_customize_logo' );

/**
 * ロゴの画像1枚。画面には高さ 56〜62px で出るので、大きな画像を選んでも小さい版が読まれるよう sizes を付ける
 *
 * @param int    $id    メディアの ID
 * @param string $class img に付けるクラス
 */
function cielos_logo_image( $id, $class ) {
    $image = wp_get_attachment_image_src( $id, 'full' );
    // SVG などは大きさが分からず、0 や 1 が返る
    $width = $image && $image[2] > 1 ? (int) ceil( 64 * $image[1] / $image[2] ) : 200;
    return wp_get_attachment_image( $id, 'full', false, array(
        'class'   => $class,
        'alt'     => get_bloginfo( 'name', 'display' ),
        'sizes'   => $width . 'px',
        'loading' => 'eager',
    ) );
}

/**
 * ヘッダーのロゴかサイト名を出力する。リンクの中で使う
 */
function cielos_site_logo() {
    $light = (int) get_theme_mod( 'custom_logo' );
    $light = $light && wp_attachment_is_image( $light ) ? cielos_logo_image( $light, 'site-logo-light' ) : '';
    if ( ! $light ) {
        printf( '<span class="site-branding-name">%s</span>', esc_html( get_bloginfo( 'name', 'display' ) ) );
        return;
    }
    $dark = (int) get_theme_mod( 'cielos_logo_dark' );
    $dark = $dark && wp_attachment_is_image( $dark ) ? cielos_logo_image( $dark, 'site-logo-dark' ) : '';
    printf(
        '<span class="site-branding-icon%s">%s</span>',
        $dark ? ' has-dark-logo' : '',
        $light . $dark // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_get_attachment_image() がエスケープ済み
    );
}
