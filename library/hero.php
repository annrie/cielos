<?php
/**
 * ヒーローの置き場所と、ボタンの設定
 *
 * @package Cielos
 */

/**
 * ヒーローのボタンの既定値。カスタマイザーで変えていない項目に使う。
 * src/components/hero/heroButton.ts の DEFAULT_BUTTON と揃える
 */
function cielos_hero_button_defaults() {
    return array(
        'cielos_hero_button_lead'    => '0円',
        'cielos_hero_button_label'   => 'ダウンロード',
        'cielos_hero_button_url'     => 'https://github.com/annrie/cielos',
        'cielos_hero_button_new_tab' => true,
    );
}

/**
 * ヒーローの部品を載せる場所を出力する。トップと Hero Showcase で使う
 *
 * @param string $hero_type cielos_sanitize_hero_type() にある種類
 */
function cielos_hero_mount( $hero_type ) {
    $button = array();
    foreach ( cielos_hero_button_defaults() as $name => $default ) {
        $button[ $name ] = get_theme_mod( $name, $default );
    }
    $data = array(
        'hero-type' => $hero_type,
        'site-name' => get_bloginfo( 'name' ),
        'tagline'   => get_bloginfo( 'description' ),
        'theme-uri' => get_template_directory_uri(),
        // sanitize_text_field() は「<」を含む文言を実体参照にして保存するので、文字に戻す(Vue が文字として出す)。
        // esc_attr() は実体参照をそのまま残すので、& を \u0026 にして、ブラウザが引用符に戻すのを防ぐ
        'button'    => wp_json_encode( array(
            'lead'   => wp_specialchars_decode( $button['cielos_hero_button_lead'], ENT_QUOTES ),
            'label'  => wp_specialchars_decode( $button['cielos_hero_button_label'], ENT_QUOTES ),
            'url'    => esc_url_raw( $button['cielos_hero_button_url'] ),
            'newTab' => (bool) $button['cielos_hero_button_new_tab'],
        ), JSON_HEX_AMP ),
    );
    echo '<div class="hero-showcase-mount"';
    foreach ( $data as $name => $value ) {
        printf( ' data-%s="%s"', esc_attr( $name ), esc_attr( $value ) );
    }
    echo '></div>';
}
