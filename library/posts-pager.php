<?php
/**
 * 記事一覧のページ送り（« ‹ 1 [2] 3 … › »）
 *
 * @package Cielos
 */

/**
 * ページ送りに並べるものを決める。
 * 先頭・末尾と、今のページの前後2つ（狭い画面では前後1つ）を出し、間が空く所は省略記号にする。
 * 画面の幅は PHP から分からないので、幅で出し分けるものに印を付け、CSS で隠す。
 *
 * @param int $total   総ページ数
 * @param int $current 今のページ
 * @return array[] 左から順に array( ページ番号。省略記号は 0, 'both'・'wide'・'narrow' のどれか )
 */
function cielos_posts_pager_items( $total, $current ) {
    $near  = range( max( 1, $current - 2 ), min( $total, $current + 2 ) );
    $pages = array_unique( array_merge( array( 1 ), $near, array( $total ) ) );

    $items       = array();
    $last_wide   = 0;
    $last_narrow = 0;
    foreach ( $pages as $page ) {
        $narrow     = 1 === $page || $total === $page || abs( $page - $current ) <= 1;
        $gap_wide   = $page - $last_wide > 1;
        $gap_narrow = $narrow && $page - $last_narrow > 1;
        if ( $gap_wide || $gap_narrow ) {
            $items[] = array( 0, $gap_wide && $gap_narrow ? 'both' : ( $gap_wide ? 'wide' : 'narrow' ) );
        }
        $items[]   = array( $page, $narrow ? 'both' : 'wide' );
        $last_wide = $page;
        if ( $narrow ) {
            $last_narrow = $page;
        }
    }
    return $items;
}

/**
 * 表示中の一覧（メインクエリ）のページ送りを出す。1ページしか無ければ何も出さない
 */
function cielos_posts_pager() {
    global $wp_query;
    $total = (int) $wp_query->max_num_pages;
    if ( $total < 2 ) {
        return;
    }
    $current = max( 1, (int) get_query_var( 'paged' ) );

    // 先頭・前・次・末尾の記号。行き先が無いときは、押せない文字として出す
    $arrow = static function ( $mark, $label, $page, $active, $rel = '' ) {
        if ( ! $active ) {
            printf( '<li class="contents"><span class="px-3 py-2 rounded-md border border-transparent text-[var(--c-muted)] select-none">%s</span></li>', esc_html( $mark ) );
            return;
        }
        printf(
            '<li class="contents"><a href="%1$s" aria-label="%2$s"%3$s class="px-3 py-2 rounded-md border border-[var(--c-border)] hover:bg-[var(--c-bg)] transition">%4$s</a></li>',
            esc_url( get_pagenum_link( $page, false ) ),
            esc_attr( $label ),
            $rel ? ' rel="' . esc_attr( $rel ) . '"' : '',
            esc_html( $mark )
        );
    };
    // このテーマの md は640px（uno.config.ts）
    $hide = array(
        'wide'   => 'max-md:hidden',
        'narrow' => 'md:hidden',
    );
    ?>
    <nav aria-label="<?php esc_attr_e( 'Pagination', 'cielos' ); ?>" class="w-full">
      <ul class="flex flex-wrap items-center justify-center gap-2 py-4">
        <?php
        $arrow( '«', __( 'First page', 'cielos' ), 1, $current > 1 );
        $arrow( '‹', __( 'Previous page', 'cielos' ), $current - 1, $current > 1, 'prev' );

        foreach ( cielos_posts_pager_items( $total, $current ) as list( $page, $width ) ) {
            echo isset( $hide[ $width ] ) ? '<li class="' . esc_attr( $hide[ $width ] ) . '">' : '<li>';
            if ( ! $page ) {
                echo '<span class="px-2 text-[var(--c-muted)] select-none">…</span>';
            } elseif ( $page === $current ) {
                printf( '<span aria-current="page" class="min-w-[2.25rem] text-center px-3 py-2 rounded-md bg-[var(--c-fg)] text-[var(--c-fg-inv)] border border-[var(--c-fg)]">%s</span>', esc_html( number_format_i18n( $page ) ) );
            } else {
                printf( '<a href="%s" class="min-w-[2.25rem] text-center px-3 py-2 rounded-md border border-[var(--c-border)] hover:bg-[var(--c-bg)] transition">%s</a>', esc_url( get_pagenum_link( $page, false ) ), esc_html( number_format_i18n( $page ) ) );
            }
            echo '</li>';
        }

        $arrow( '›', __( 'Next page', 'cielos' ), $current + 1, $current < $total, 'next' );
        $arrow( '»', __( 'Last page', 'cielos' ), $total, $current < $total );
        ?>
      </ul>
    </nav>
    <?php
}
