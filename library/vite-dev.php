<?php
/**
 * 開発用。Vite の開発サーバー（pnpm dev）を探す。配布する zip には入れない（scripts/archive.sh）
 *
 * @package Cielos
 */

/**
 * 開発サーバーが動いているか。WP_ENVIRONMENT_TYPE が local か development のサイトだけで探す
 */
function cielos_is_vite_dev() {
    if ( ! in_array( wp_get_environment_type(), array( 'local', 'development' ), true ) ) {
        return false;
    }
    $server = @fsockopen( '127.0.0.1', 5173, $errno, $errstr, 0.15 );
    if ( ! $server ) {
        return false;
    }
    fclose( $server );
    return true;
}
