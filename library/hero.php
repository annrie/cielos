<?php
/**
 * ヒーローの置き場所と、ボタン・メニューの設定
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
 * 「building」の1階の窓に並べる項目。ヘッダーのメニュー(primary-menu)の先頭から、トップページを除いた4つ。
 * 下位の項目と、行き先の無い見出しだけの項目は入れない
 */
function cielos_hero_menu_items() {
    $locations = get_nav_menu_locations();
    $items     = empty( $locations['primary-menu'] ) ? array() : wp_get_nav_menu_items( $locations['primary-menu'] );
    // トップページは、カスタムリンクで「/」のように書いてあることもある
    $home = array( home_url( '/' ), wp_make_link_relative( home_url( '/' ) ) );
    $menu = array();
    foreach ( $items ? $items : array() as $item ) {
        // the_title は引用符などを &#8220; のような実体参照にするので、文字に戻す(Vue が文字として出す)
        $label = apply_filters( 'the_title', $item->title, $item->ID );
        $label = trim( html_entity_decode( wp_strip_all_tags( $label ), ENT_QUOTES, 'UTF-8' ) );
        $url   = esc_url_raw( $item->url );
        if ( $item->menu_item_parent || '' === $label || in_array( $url, array( '', '#' ), true ) || in_array( trailingslashit( $url ), $home, true ) ) {
            continue;
        }
        $menu[] = array(
            'label'  => $label,
            'url'    => $url,
            'newTab' => '_blank' === $item->target,
        );
    }
    return array_slice( $menu, 0, 4 );
}

/**
 * ヒーローの部品を載せる場所を出力する。トップと Hero Showcase で使う
 *
 * @param string      $hero_type cielos_sanitize_hero_type() にある種類
 * @param string|null $site_name 見本のページで、サイト名の代わりに見せる名前
 */
function cielos_hero_mount( $hero_type, $site_name = null ) {
    $button = array();
    foreach ( cielos_hero_button_defaults() as $name => $default ) {
        $button[ $name ] = get_theme_mod( $name, $default );
    }
    $data = array(
        'hero-type' => $hero_type,
        'site-name' => $site_name ?? get_bloginfo( 'name' ),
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
    if ( 'building' === $hero_type ) {
        $data['menu'] = wp_json_encode( cielos_hero_menu_items(), JSON_HEX_AMP );
    }
    echo '<div class="hero-showcase-mount"';
    foreach ( $data as $name => $value ) {
        printf( ' data-%s="%s"', esc_attr( $name ), esc_attr( $value ) );
    }
    echo '></div>';
}
