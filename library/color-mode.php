<?php
/**
 * ライトとダークのどちらで表示するかを、画面が描かれる前に決める
 *
 * @package Cielos
 */

/**
 * head の先頭で動かす。CSS の後や、読み込みの遅れる JavaScript では、別の色が一瞬見える。
 * 切り替えのボタンと、OS の設定が変わったときの処理は nav-control.js
 */
function cielos_color_mode_script() {
    $script = <<<'JS'
(() => {
  // localStorage throws when storage is blocked; fall back to the OS setting
  let theme = 'system';
  try { theme = localStorage.getItem('cielos:theme') || 'system'; } catch (e) {}
  const isDark = theme === 'system'
    ? window.matchMedia('(prefers-color-scheme: dark)').matches
    : theme === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
  // 'only' keeps Safari's Adaptive Dark Mode from repainting the page when the visitor has chosen light
  document.documentElement.style.colorScheme = isDark ? 'dark' : 'light only';
})();
JS;
    // data-noptimize は、本文中の JavaScript を後回しにする Autoptimize への印
    wp_print_inline_script_tag( $script, array( 'id' => 'cielos-color-mode-js', 'data-noptimize' => '1' ) );
}
add_action( 'wp_head', 'cielos_color_mode_script', 0 );

/**
 * 色（#rrggbb）に、別の色を $share の割合（0〜1）だけ混ぜる
 */
function cielos_mix( $hex, $with, $share ) {
    $mixed = '#';
    $with  = sscanf( $with, '#%2x%2x%2x' );
    foreach ( sscanf( $hex, '#%2x%2x%2x' ) as $i => $value ) {
        $mixed .= sprintf( '%02x', (int) round( $value + ( $with[ $i ] - $value ) * $share ) );
    }
    return $mixed;
}

/**
 * 2つの色（#rrggbb）の明暗の差。1〜21
 */
function cielos_contrast( $a, $b ) {
    $a = cielos_luminance( $a ) + 0.05;
    $b = cielos_luminance( $b ) + 0.05;
    return max( $a, $b ) / min( $a, $b );
}

/**
 * 暗い地の上でも読めるまで、文字の色に白を混ぜる。もともと読める色は、そのまま返す
 */
function cielos_night_text( $hex, $background ) {
    for ( $white = 0; $white < 1; $white += 0.02 ) {
        $mixed = cielos_mix( $hex, '#ffffff', $white );
        if ( cielos_contrast( $mixed, $background ) >= 4.5 ) {
            return $mixed;
        }
    }
    return '#ffffff';
}

/**
 * 背景の色に合わせて、中で使う色の種類を決める。明るい地なら空
 */
function cielos_background_mark( $background, $text ) {
    if ( $text ) {
        return cielos_luminance( $text ) > cielos_luminance( $background ) ? 'cielos-on-dark' : '';
    }
    // 白い文字が読める地。届かない地では、黒に近い文字が必ず 4.5 に届く
    if ( cielos_contrast( '#ffffff', $background ) >= 4.5 ) {
        return 'cielos-on-dark';
    }
    // 昼の文字の色（#334155）で足りるか
    return cielos_contrast( '#334155', $background ) < 4.5 ? 'cielos-on-mid' : '';
}

/**
 * CSS の値に出てくる色の平均（#rrggbbaa）。グラデーションは、この平均の明るさで考える。色が無ければ空
 */
function cielos_average_color( $css ) {
    $css = preg_replace( '/url\([^)]*\)/i', '', $css );
    preg_match_all( '/#([0-9a-f]+)|rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,\/]+([\d.]+)(%?))?\s*\)/i', $css, $found, PREG_SET_ORDER );
    $sum   = array( 0, 0, 0, 0 );
    $count = 0;
    foreach ( $found as $color ) {
        if ( '' !== $color[1] ) {
            $hex = strlen( $color[1] ) < 5 ? preg_replace( '/(.)/', '$1$1', $color[1] ) : $color[1];
            if ( ! in_array( strlen( $hex ), array( 6, 8 ), true ) ) {
                continue;
            }
            $values = sscanf( str_pad( $hex, 8, 'f' ), '%2x%2x%2x%2x' );
        } else {
            $alpha  = isset( $color[5] ) ? $color[5] * ( $color[6] ? 2.55 : 255 ) : 255;
            $values = array( $color[2], $color[3], $color[4], $alpha );
        }
        ++$count;
        foreach ( $values as $i => $value ) {
            $sum[ $i ] += min( 255, (float) $value );
        }
    }
    return $count ? vsprintf( '#%02x%02x%02x%02x', array_map( fn( $total ) => (int) round( $total / $count ), $sum ) ) : '';
}

/**
 * ブロックで選ばれた文字の色（#rrggbb）と背景の色（#rrggbbaa）。選ばれていないか、読み取れないときは空
 */
function cielos_chosen_colors( $class, $style ) {
    static $presets = null;
    if ( null === $presets ) {
        // 同じ名前の色は、あとの組（default → theme → custom）が勝つ
        $presets = array();
        foreach ( array( 'palette' => 'color', 'gradients' => 'gradient' ) as $setting => $field ) {
            $presets[ $field ] = array();
            foreach ( (array) wp_get_global_settings( array( 'color', $setting ) ) as $group ) {
                $presets[ $field ] = array_merge( $presets[ $field ], wp_list_pluck( (array) $group, $field, 'slug' ) );
            }
        }
    }
    $chosen = array( 'text' => '', 'background' => '' );
    foreach ( preg_split( '/\s+/', $class ) as $name ) {
        if ( preg_match( '/^has-(.+)-gradient-background$/', $name, $m ) ) {
            $chosen['background'] = $presets['gradient'][ $m[1] ] ?? '';
        } elseif ( preg_match( '/^has-(.+?)(-background)?-color$/', $name, $m ) && isset( $presets['color'][ $m[1] ] ) ) {
            $chosen[ empty( $m[2] ) ? 'text' : 'background' ] = $presets['color'][ $m[1] ];
        }
    }
    if ( preg_match_all( '/(?:^|;)\s*(color|background(?:-color|-image)?)\s*:([^;]+)/i', $style, $rules, PREG_SET_ORDER ) ) {
        foreach ( $rules as $rule ) {
            $chosen[ 'color' === strtolower( $rule[1] ) ? 'text' : 'background' ] = $rule[2];
        }
    }
    $chosen         = array_map( 'cielos_average_color', $chosen );
    $chosen['text'] = substr( $chosen['text'], 0, 7 );
    return $chosen;
}

/**
 * 本文の、色を選んだブロックに印を付ける。選んだ色の明るさは CSS では分からないので、ここで調べる。
 * 印の使い方は preflight/content.ts の「夜の表示」を参照。WordPress 6.1 以前では何もしない
 */
function cielos_mark_block_colors( $html ) {
    if ( ! class_exists( 'WP_HTML_Tag_Processor' ) || ! preg_match( '/has-(?:text-color|inline-color|background)\b/', $html ) ) {
        return $html;
    }
    $tags = new WP_HTML_Tag_Processor( $html );
    while ( $tags->next_tag() ) {
        $class = (string) $tags->get_attribute( 'class' );
        $style = (string) $tags->get_attribute( 'style' );
        if ( ! preg_match( '/(?:^|\s)has-(?:text-color|inline-color|background)(?:\s|$)/', $class ) ) {
            continue;
        }
        $chosen = cielos_chosen_colors( $class, $style );
        $has_background = $chosen['background'] || preg_match( '/(?:^|\s)has-background(?:\s|$)/', $class ) || str_contains( $style, 'background' );

        // 半透明の背景は、昼の地（白）と夜の地に重ねた色で考える。
        // 文字の色だけを選んだ行の中の印（mark）には、透明な背景が付いている
        $text  = $chosen['text'];
        $base  = substr( $chosen['background'], 0, 7 );
        $alpha = hexdec( substr( $chosen['background'], 7 ) ) / 255;
        $day   = $base ? cielos_mix( $base, '#ffffff', 1 - $alpha ) : '';
        $night = $base ? cielos_mix( $base, '#1e2939', 1 - $alpha ) : '';

        // 背景を選んでいないか、ほとんど透けているブロックでは、文字の下が夜の地になる
        $is_bare    = ! $has_background || ( $night && $alpha < 0.5 && cielos_contrast( '#ffffff', $night ) >= 4.5 );
        $night_text = $text && $is_bare ? cielos_night_text( $text, $night ? $night : '#1e2939' ) : $text;

        $mark = '';
        if ( $night ) {
            $mark = cielos_background_mark( $night, $night_text );
            if ( 'cielos-on-dark' === $mark && 'cielos-on-dark' !== cielos_background_mark( $day, $text ) ) {
                // 昼は明るく、夜だけ暗くなる（ほとんど透けた背景）
                $mark = 'cielos-on-night';
            }
        } elseif ( $has_background && $text && '#fff' !== cielos_text_on( $text ) ) {
            // 写真など、背景の色が分からないとき。明るい文字を選んだなら、地は暗い
            $mark = 'cielos-on-dark';
        }

        if ( $night_text !== $text ) {
            // テーマの文字の色と補助の色には、夜の色がある
            if ( preg_match( '/(?:^|\s)has-(foreground|muted)-color(?:\s|$)/', $class, $m ) ) {
                $night_text = 'foreground' === $m[1] ? 'var(--c-fg)' : 'var(--c-muted)';
            }
            $tags->add_class( 'cielos-night-text' );
            $tags->set_attribute( 'style', ltrim( rtrim( $style, '; ' ) . ";--cielos-night-text:$night_text", ';' ) );
        }
        if ( $mark && 'MARK' !== $tags->get_tag() ) {
            $tags->add_class( $mark );
        }
        // ボタンの文字は、選ばなければ白。白では読めない地なら、濃い文字にする。
        // 透けた色のボタンは暗い写真の上にも置かれるので、真っ黒に重ねても白では読めないときだけにする
        if ( $base && ! $text && preg_match( '/(?:^|\s)wp-(?:element-button|block-button__link)(?:\s|$)/', $class ) && cielos_contrast( '#ffffff', cielos_mix( $base, '#000000', 1 - $alpha ) ) < 4.5 ) {
            $tags->add_class( 'cielos-dark-label' );
        }
    }
    return $tags->get_updated_html();
}
// ブロックが HTML になり、ショートコードが済んだあと
add_filter( 'the_content', 'cielos_mark_block_colors', 20 );
add_filter( 'widget_block_content', 'cielos_mark_block_colors', 20 );
