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
        'cielos_hero_button_lead'    => __( 'Free', 'cielos' ),
        'cielos_hero_button_label'   => __( 'Download', 'cielos' ),
        'cielos_hero_button_url'     => 'https://github.com/annrie/cielos',
        'cielos_hero_button_new_tab' => true,
    );
}

/**
 * 画面いっぱいの絵を見せる種類。透明ヘッダーと高さの決まり(src/components/hero/scene.css)を共有する
 */
function cielos_hero_scene_types() {
    return array_merge( array( 'record', 'sand', 'weather', 'building', 'airport', 'shop' ), cielos_hero_photo_types() );
}

/**
 * 写真が主役の種類。カスタマイザーの写真の設定を共有する
 */
function cielos_hero_photo_types() {
    return array( 'window', 'cloth', 'mist' );
}

/**
 * HTML として保存されている題や名前を、ただの文字にする。the_title などのフィルターは引用符を &#8220; のような
 * 実体参照にするので、文字に戻す(Vue が文字として出す)
 */
function cielos_hero_text( $html ) {
    return trim( html_entity_decode( wp_strip_all_tags( $html ), ENT_QUOTES, 'UTF-8' ) );
}

/**
 * 「building」の1階の窓と、投稿が無いときの「airport」の案内板に並べる項目。
 * メニューの先頭から、トップページを除いた4つ。
 * 下位の項目と、行き先の無い見出しだけの項目は入れない
 *
 * @param string $location メニューの位置。何も書かなければヘッダーのメニュー
 */
function cielos_hero_menu_items( $location = 'primary-menu' ) {
    $locations = get_nav_menu_locations();
    $items     = empty( $locations[ $location ] ) ? array() : wp_get_nav_menu_items( $locations[ $location ] );
    // トップページは、カスタムリンクで「/」のように書いてあることもある
    $home = array( home_url( '/' ), wp_make_link_relative( home_url( '/' ) ) );
    $menu = array();
    foreach ( $items ? $items : array() as $item ) {
        $label = cielos_hero_text( apply_filters( 'the_title', $item->title, $item->ID ) );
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
 * 「record」の曲目。専用の位置にメニューが割り当ててあればそれを、無ければヘッダーのメニューを使う。
 * 中身の無いメニューを割り当てると、曲目を出さない
 */
function cielos_hero_tracks() {
    return cielos_hero_menu_items( has_nav_menu( 'hero-record' ) ? 'hero-record' : 'primary-menu' );
}

/**
 * 前からある12種類の「デモを見る」の行き先。Hero Showcase のテンプレートを使う公開中のページが無ければ、空
 */
function cielos_hero_demo_url() {
    $pages = get_posts( array(
        'post_type'    => 'page',
        'numberposts'  => 1,
        'has_password' => false,
        'orderby'      => 'ID',
        'order'        => 'ASC',
        'meta_key'     => '_wp_page_template',
        'meta_value'   => 'page-templates/page-hero-showcase.php',
    ) );
    return $pages ? get_permalink( $pages[0] ) : '';
}

/**
 * 「definitive」のカードの行き先。cielos のサイトにある解説記事で、無いサイトではカードをリンクにしない
 *
 * @return array スラッグ => URL
 */
function cielos_hero_guides() {
    $guides = array();
    $posts  = get_posts( array(
        'numberposts'   => 3,
        'has_password'  => false,
        'post_name__in' => array( 'wordpress-block-editor-vue', 'wordpress-theme-unocss', 'wordpress-theme-vite' ),
    ) );
    foreach ( $posts as $post ) {
        $guides[ $post->post_name ] = esc_url_raw( get_permalink( $post ) );
    }
    return $guides;
}

/**
 * 「airport」の案内板に並べるお知らせ。最新の投稿から3件。題の無い投稿と、パスワード付きの投稿は入れない
 */
function cielos_hero_news_items() {
    // 取り出したあとで除くと、題の無い投稿が続いたときに足りなくなる
    $with_title = function ( $where ) {
        global $wpdb;
        return $where . " AND TRIM({$wpdb->posts}.post_title) <> ''";
    };
    add_filter( 'posts_where', $with_title );
    $posts = get_posts( array(
        'numberposts'      => 6,
        'has_password'     => false,
        'suppress_filters' => false,
    ) );
    remove_filter( 'posts_where', $with_title );
    $news  = array();
    foreach ( $posts as $post ) {
        $title = cielos_hero_text( get_the_title( $post ) );
        if ( '' === $title ) {
            continue;
        }
        // 板に出すのは月日。11か月より前の投稿は、今年のものと見分けがつかないので年を出す
        $is_recent = get_post_timestamp( $post ) > time() - 335 * DAY_IN_SECONDS;
        $news[]    = array(
            'title' => $title,
            'url'   => esc_url_raw( get_permalink( $post ) ),
            'date'  => get_the_date( 'Y-m-d', $post ),
            'day'   => get_the_date( $is_recent ? 'm/d' : 'Y', $post ),
            'kind'  => cielos_hero_news_kind( $post ),
        );
    }
    return array_slice( $news, 0, 3 );
}

/**
 * お知らせの分類。投稿の先頭のカテゴリーの名前を使う。WordPress が初めから付ける「未分類」は出さない
 */
function cielos_hero_news_kind( $post ) {
    foreach ( get_the_category( $post->ID ) as $category ) {
        $is_default = (int) get_option( 'default_category' ) === $category->term_id;
        if ( ! $is_default || ! in_array( $category->name, array( 'Uncategorized', '未分類', __( 'Uncategorized' ) ), true ) ) {
            return cielos_hero_text( $category->name );
        }
    }
    return '';
}

/**
 * 「shop」の店の種類と営業時間。いま開いているかは、ページがキャッシュされていても合うように、ブラウザの側で決める
 */
function cielos_hero_shop_settings() {
    global $wp_locale;
    $closed = (string) get_theme_mod( 'cielos_hero_shop_closed', '' );
    return array(
        'trade'  => get_theme_mod( 'cielos_hero_shop_trade', 'other' ),
        'open'   => get_theme_mod( 'cielos_hero_shop_open', '' ),
        'close'  => get_theme_mod( 'cielos_hero_shop_close', '' ),
        'closed' => array_map( 'intval', preg_split( '//', $closed, -1, PREG_SPLIT_NO_EMPTY ) ),
        'zone'   => wp_timezone_string(),
        'days'   => array_map( array( $wp_locale, 'get_weekday_abbrev' ), $wp_locale->weekday ),
    );
}

/**
 * 写真が主役の種類で使う写真と、夜の色。写真を選んでいなければ src を入れず、部品が同梱の写真を使う
 */
function cielos_hero_photo_settings() {
    $photo = array( 'night' => get_theme_mod( 'cielos_hero_photo_night', 'auto' ) );
    $id    = (int) get_theme_mod( 'cielos_hero_photo', 0 );
    // カメラの写真は大きすぎるので、WordPress が作る 2048px 以下の版を使う。無ければ元の写真が返る
    $image = $id ? wp_get_attachment_image_src( $id, '2048x2048' ) : false;
    if ( $image ) {
        $photo['src']      = esc_url_raw( $image[0] );
        $photo['alt']      = cielos_hero_text( (string) get_post_meta( $id, '_wp_attachment_image_alt', true ) );
        $photo['position'] = get_theme_mod( 'cielos_hero_photo_position', 'center center' );
    }
    return $photo;
}

/**
 * ヒーローの部品を載せる場所を出力する。トップと Hero Showcase で使う
 *
 * @param string $hero_type cielos_sanitize_hero_type() にある種類
 * @param array  $sample    見本のページで、このサイトの内容の代わりに見せるもの。site_name / tagline /
 *                          news(cielos_hero_news_items() と同じ形)/ shop(cielos_hero_shop_settings() と同じ形)/
 *                          photo(cielos_hero_photo_settings() と同じ形。空なら同梱の写真)
 */
function cielos_hero_mount( $hero_type, $sample = array() ) {
    $button = array();
    foreach ( cielos_hero_button_defaults() as $name => $default ) {
        $button[ $name ] = get_theme_mod( $name, $default );
    }
    $data = array(
        'hero-type' => $hero_type,
        'site-name' => $sample['site_name'] ?? get_bloginfo( 'name' ),
        'tagline'   => $sample['tagline'] ?? get_bloginfo( 'description' ),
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
    if ( 'airport' === $hero_type ) {
        $news         = $sample['news'] ?? cielos_hero_news_items();
        $data['news'] = wp_json_encode( $news, JSON_HEX_AMP );
    }
    if ( 'building' === $hero_type || ( 'airport' === $hero_type && ! $news ) ) {
        $data['menu'] = wp_json_encode( cielos_hero_menu_items(), JSON_HEX_AMP );
    }
    if ( 'record' === $hero_type ) {
        $data['menu'] = wp_json_encode( cielos_hero_tracks(), JSON_HEX_AMP );
    }
    if ( ! in_array( $hero_type, cielos_hero_scene_types(), true ) ) {
        $data['demo'] = esc_url_raw( cielos_hero_demo_url() );
    }
    if ( 'definitive' === $hero_type ) {
        $data['guides'] = wp_json_encode( (object) cielos_hero_guides(), JSON_HEX_AMP );
    }
    if ( 'shop' === $hero_type ) {
        $data['shop'] = wp_json_encode( array_merge( cielos_hero_shop_settings(), $sample['shop'] ?? array() ), JSON_HEX_AMP );
    }
    if ( in_array( $hero_type, cielos_hero_photo_types(), true ) ) {
        $data['photo'] = wp_json_encode( (object) ( $sample['photo'] ?? cielos_hero_photo_settings() ), JSON_HEX_AMP );
    }
    $words = cielos_hero_words( $hero_type );
    if ( $words ) {
        $data['words'] = wp_json_encode( $words, JSON_HEX_AMP );
    }
    echo '<div class="hero-showcase-mount"';
    foreach ( $data as $name => $value ) {
        printf( ' data-%s="%s"', esc_attr( $name ), esc_attr( $value ) );
    }
    echo '></div>';
}
