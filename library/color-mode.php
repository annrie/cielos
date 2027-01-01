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
 * 夜の地（#1e2939）の上でも読めるまで、色に白を混ぜる。もともと読める色は、そのまま返す
 */
function cielos_night_text( $hex ) {
    $night = cielos_luminance( '#1e2939' ) + 0.05;
    for ( $white = 0; $white < 100; $white += 2 ) {
        $mixed = '#';
        foreach ( sscanf( $hex, '#%2x%2x%2x' ) as $value ) {
            $mixed .= sprintf( '%02x', (int) round( $value + ( 255 - $value ) * $white / 100 ) );
        }
        if ( ( cielos_luminance( $mixed ) + 0.05 ) / $night >= 4.5 ) {
            break;
        }
    }
    return $mixed;
}

/**
 * ブロックで選ばれた文字の色と背景の色（#rrggbb）。選ばれていないか、読み取れないときは空
 */
function cielos_chosen_colors( $class, $style ) {
    static $palette = null;
    if ( null === $palette ) {
        // 同じ名前の色は、あとの組（default → theme → custom）が勝つ
        $palette = array();
        foreach ( (array) wp_get_global_settings( array( 'color', 'palette' ) ) as $colors ) {
            $palette = array_merge( $palette, wp_list_pluck( (array) $colors, 'color', 'slug' ) );
        }
    }
    $chosen = array( 'text' => '', 'background' => '' );
    foreach ( preg_split( '/\s+/', $class ) as $name ) {
        if ( preg_match( '/^has-(.+?)(-background)?-color$/', $name, $m ) && isset( $palette[ $m[1] ] ) ) {
            $chosen[ empty( $m[2] ) ? 'text' : 'background' ] = $palette[ $m[1] ];
        }
    }
    if ( preg_match_all( '/(?:^|;)\s*(color|background(?:-color)?)\s*:\s*(#[0-9a-f]+)/i', $style, $rules, PREG_SET_ORDER ) ) {
        foreach ( $rules as $rule ) {
            $chosen[ 'color' === strtolower( $rule[1] ) ? 'text' : 'background' ] = $rule[2];
        }
    }
    foreach ( $chosen as $key => $color ) {
        $hex = preg_match( '/^#[0-9a-f]{3,4}$/i', $color ) ? preg_replace( '/([0-9a-f])/i', '$1$1', $color ) : $color;
        // 透明度の付いた色（#rrggbbaa）は、透明度を無視して判定する
        $chosen[ $key ] = preg_match( '/^#(?:[0-9a-f]{6}|[0-9a-f]{8})$/i', $hex ) ? substr( $hex, 0, 7 ) : '';
    }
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
        // 文字の色だけを選んだ行の中の印（mark）には、透明な背景が付いている
        $has_background = $chosen['background'] || preg_match( '/(?:^|\s)has-background(?:\s|$)/', $class )
            || preg_match( '/background(?:-color)?\s*:(?!\s*rgba\(0,\s*0,\s*0,\s*0\))/i', $style );

        if ( ! $has_background && $chosen['text'] ) {
            $night = cielos_night_text( $chosen['text'] );
            // テーマの文字の色と補助の色には、夜の色がある
            if ( preg_match( '/(?:^|\s)has-(foreground|muted)-color(?:\s|$)/', $class, $m ) ) {
                $night = 'foreground' === $m[1] ? 'var(--c-fg)' : 'var(--c-muted)';
            }
            if ( strtolower( $chosen['text'] ) !== $night ) {
                $tags->add_class( 'cielos-night-text' );
                $tags->set_attribute( 'style', ltrim( rtrim( $style, '; ' ) . ";--cielos-night-text:$night", ';' ) );
            }
        } elseif ( $has_background && 'MARK' !== $tags->get_tag() ) {
            if ( $chosen['text'] ) {
                // 明るい文字を選んだなら、地は暗い
                $mark = '#fff' === cielos_text_on( $chosen['text'] ) ? '' : 'cielos-on-dark';
            } elseif ( ! $chosen['background'] ) {
                $mark = '';
            } elseif ( 1.05 / ( cielos_luminance( $chosen['background'] ) + 0.05 ) >= 4.5 ) {
                // 白い文字が読める。届かない地では、黒に近い文字が必ず 4.5 に届く
                $mark = 'cielos-on-dark';
            } else {
                // 昼の文字の色（#334155）で足りるか
                $mark = ( cielos_luminance( $chosen['background'] ) + 0.05 ) / ( cielos_luminance( '#334155' ) + 0.05 ) < 4.5 ? 'cielos-on-mid' : '';
            }
            if ( $mark ) {
                $tags->add_class( $mark );
            }
        }
    }
    return $tags->get_updated_html();
}
// ブロックが HTML になり、ショートコードが済んだあと
add_filter( 'the_content', 'cielos_mark_block_colors', 20 );
add_filter( 'widget_block_content', 'cielos_mark_block_colors', 20 );
