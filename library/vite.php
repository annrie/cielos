<?php
/**
 * ビルドした CSS と JavaScript（dist/）の読み込み。開発中は Vite の開発サーバーから読む
 *
 * @package Cielos
 */

// 開発サーバーを探す処理は、配布する zip には入れない
if ( is_file( __DIR__ . '/vite-dev.php' ) ) {
    require_once __DIR__ . '/vite-dev.php';
}

/**
 * src/main.ts から作った JavaScript と CSS の URL。子テーマに dist/ があれば、そちらを使う
 *
 * @return array js => URL の並び（先頭が本体）、css => URL の並び
 */
function cielos_vite_files() {
    $files = array( 'js' => array(), 'css' => array() );
    $dist  = array(
        get_stylesheet_directory() => get_stylesheet_directory_uri(),
        get_template_directory()   => get_template_directory_uri(),
    );
    foreach ( $dist as $dir => $uri ) {
        if ( ! is_file( $dir . '/dist/manifest.json' ) ) {
            continue;
        }
        $manifest = wp_json_file_decode( $dir . '/dist/manifest.json', array( 'associative' => true ) );
        $keys     = array( 'src/main.ts' );
        // imports は、分けて書き出されたファイルの名前。その先の imports もたどる
        for ( $i = 0; $i < count( $keys ); $i++ ) {
            $entry = $manifest[ $keys[ $i ] ] ?? array();
            if ( ! empty( $entry['file'] ) ) {
                $files['js'][] = $uri . '/dist/' . $entry['file'];
            }
            foreach ( $entry['css'] ?? array() as $css ) {
                $files['css'][] = $uri . '/dist/' . $css;
            }
            $keys = array_values( array_unique( array_merge( $keys, $entry['imports'] ?? array() ) ) );
        }
        break;
    }
    $files['css'] = array_values( array_unique( $files['css'] ) );
    return $files;
}

/**
 * CSS と JavaScript を読み込み、部品（Vue）に渡す値を付ける
 */
function cielos_enqueue_assets() {
    // ビルドを通さないファイル。メニュー・昼夜の切り替え・ヘッダー
    wp_enqueue_script( 'cielos-nav-control', get_template_directory_uri() . '/nav-control.js', array(), (string) filemtime( get_template_directory() . '/nav-control.js' ), array( 'strategy' => 'defer', 'in_footer' => true ) );

    if ( function_exists( 'cielos_is_vite_dev' ) && cielos_is_vite_dev() ) {
        // CSS は開発サーバーが差し込む。cielos-style は、色などの短い CSS を付ける先として名前だけ登録する
        wp_register_style( 'cielos-style', false );
        wp_enqueue_style( 'cielos-style' );
        wp_enqueue_script( 'cielos-vite-client', 'http://127.0.0.1:5173/@vite/client', array(), null, false );
        wp_enqueue_script( 'cielos-main', 'http://127.0.0.1:5173/src/main.ts', array(), null, false );
    } else {
        // ファイル名に中身のハッシュが入っているので、版の番号は付けない
        $files = cielos_vite_files();
        if ( ! $files['js'] ) {
            return;
        }
        wp_enqueue_script( 'cielos-main', $files['js'][0], array(), null, true );
        foreach ( $files['css'] as $i => $css ) {
            wp_enqueue_style( 'cielos-style' . ( $i ? '-' . ( $i + 1 ) : '' ), $css, array(), null );
        }
    }

    wp_localize_script( 'cielos-main', 'cielosWords', cielos_site_words() );

    if ( is_singular() && ( comments_open() || get_comments_number() ) && get_comment_pages_count() > 1 ) {
        wp_localize_script( 'cielos-main', 'cielosCommentPagination', array(
            'currentPage' => max( 1, (int) get_query_var( 'cpage' ) ),
            'totalPages'  => get_comment_pages_count(),
            'links'       => paginate_comments_links( array( 'type' => 'array', 'echo' => false ) ),
        ) );
    }
}
add_action( 'wp_enqueue_scripts', 'cielos_enqueue_assets', 20 );

/**
 * Vite が作る JavaScript は ES モジュールなので、type="module" を付ける
 */
function cielos_module_script_tag( $tag, $handle ) {
    return in_array( $handle, array( 'cielos-main', 'cielos-vite-client' ), true )
        ? str_replace( '<script ', '<script type="module" ', $tag )
        : $tag;
}
add_filter( 'script_loader_tag', 'cielos_module_script_tag', 10, 2 );

/**
 * JavaScript と CSS を先に読み始める。wp-config.php で WP_ENVIRONMENT_TYPE を production にしたサイトだけ
 */
function cielos_preload_assets() {
    if ( ! defined( 'WP_ENVIRONMENT_TYPE' ) || 'production' !== WP_ENVIRONMENT_TYPE ) {
        return;
    }
    $files = cielos_vite_files();
    foreach ( $files['js'] as $js ) {
        echo '<link rel="modulepreload" href="' . esc_url( $js ) . '">' . "\n";
    }
    foreach ( $files['css'] as $css ) {
        echo '<link rel="preload" as="style" href="' . esc_url( $css ) . '">' . "\n";
    }
}
add_action( 'wp_head', 'cielos_preload_assets', 8 );
