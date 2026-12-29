<?php
/**
 * 部品（Vue）が画面に出す文
 *
 * wp i18n make-pot は .vue と .ts を読めないので、文はここに置き、訳した文だけを部品に渡す。
 * 部品では、同じ英語を t( '…' ) と書く。過不足があると scripts/check-words.mjs が止める。
 *
 * @package Cielos
 */

/**
 * ヒーローの部品が画面に出す文。cielos_hero_mount() が data-words で渡す
 *
 * @param string $hero_type cielos_sanitize_hero_type() にある種類
 * @return array 英語 => 訳。訳が英語のままのものは入れない
 */
function cielos_hero_words( $hero_type ) {
    $words = array(
        'record' => array(
            'Night side' => __( 'Night side', 'cielos' ),
            'Day side' => __( 'Day side', 'cielos' ),
            'Two people sitting side by side on the beach, seen from behind, watching the sun set over the sea' => __( 'Two people sitting side by side on the beach, seen from behind, watching the sun set over the sea', 'cielos' ),
            'Two people sitting side by side on the beach, seen from behind, looking out at the sea on a midsummer day' => __( 'Two people sitting side by side on the beach, seen from behind, looking out at the sea on a midsummer day', 'cielos' ),
            'Day on one side, night on the other' => __( 'Day on one side, night on the other', 'cielos' ),
            'Flip to the day side' => __( 'Flip to the day side', 'cielos' ),
            'Flip to the night side' => __( 'Flip to the night side', 'cielos' ),
        ),
        'sand' => array(
            'A summer beach seen from directly above. Two sets of footprints follow the edge of the water, and a straw hat and sandals lie on the sand' => __( 'A summer beach seen from directly above. Two sets of footprints follow the edge of the water, and a straw hat and sandals lie on the sand', 'cielos' ),
            'A beach at dusk seen from directly above. Two sets of footprints follow the edge of the water' => __( 'A beach at dusk seen from directly above. Two sets of footprints follow the edge of the water', 'cielos' ),
            'A beach at dusk seen from directly above. The long shadows of two people standing close together stretch from the edge of the water' => __( 'A beach at dusk seen from directly above. The long shadows of two people standing close together stretch from the edge of the water', 'cielos' ),
            'Bring in the daytime tide' => __( 'Bring in the daytime tide', 'cielos' ),
            'Bring in the evening tide' => __( 'Bring in the evening tide', 'cielos' ),
        ),
        'weather' => array(
            'A weather map in sunset colors. Isobars circle the site title and two people close together in front of the setting sun, and the daytime sky shows beyond a stationary front' => __( 'A weather map in sunset colors. Isobars circle the site title and two people close together in front of the setting sun, and the daytime sky shows beyond a stationary front', 'cielos' ),
            'A weather map in the colors of the summer sea. Isobars circle the site title, the sun, and two people close together, and the evening sky shows beyond a stationary front' => __( 'A weather map in the colors of the summer sea. Isobars circle the site title, the sun, and two people close together, and the evening sky shows beyond a stationary front', 'cielos' ),
            'Let the daylight in' => __( 'Let the daylight in', 'cielos' ),
            'Let the evening in' => __( 'Let the evening in', 'cielos' ),
        ),
        'building' => array(
            /* translators: %s: site name */
            'An office building by the sea at night. The lit windows spell "%s", and the sun is setting over the water beside it' => __( 'An office building by the sea at night. The lit windows spell "%s", and the sun is setting over the water beside it', 'cielos' ),
            /* translators: %s: site name */
            'An office building by the sea in the daytime. The lowered blinds spell "%s", and the glass reflects the summer sky' => __( 'An office building by the sea in the daytime. The lowered blinds spell "%s", and the glass reflects the summer sky', 'cielos' ),
            // ゴンドラの板に入る文。長いとはみ出す
            /* translators: Shown on a narrow board. Up to about 20 characters fit */
            'Clean for the day' => __( 'Clean for the day', 'cielos' ),
            /* translators: Shown on a narrow board. Up to about 20 characters fit */
            'Clean for the night' => __( 'Clean for the night', 'cielos' ),
        ),
        'airport' => array(
            'An airport lounge at sunset. A plane is parked on the runway outside, and two people stand close together by the window, watching the sun sink into the sea' => __( 'An airport lounge at sunset. A plane is parked on the runway outside, and two people stand close together by the window, watching the sun sink into the sea', 'cielos' ),
            'An airport lounge in the daytime. A plane is parked on the runway outside, and two people stand close together by the window, looking at the sea and the summer clouds' => __( 'An airport lounge in the daytime. A plane is parked on the runway outside, and two people stand close together by the window, looking at the sea and the summer clouds', 'cielos' ),
            'Take off into the day' => __( 'Take off into the day', 'cielos' ),
            'Take off into the night' => __( 'Take off into the night', 'cielos' ),
            /* translators: %s: row number on the departure board. Up to 5 characters fit */
            'No.%s' => __( 'No.%s', 'cielos' ),
        ),
        'shop' => array(
            'A shopping street after sunset. The shopkeeper waves from inside the lit shop, and two people close together on the sidewalk look in' => __( 'A shopping street after sunset. The shopkeeper waves from inside the lit shop, and two people close together on the sidewalk look in', 'cielos' ),
            'A shop front in a seaside town. The big window reflects the summer sky and the sea, and two people close together on the sidewalk look in' => __( 'A shop front in a seaside town. The big window reflects the summer sky and the sea, and two people close together on the sidewalk look in', 'cielos' ),
            'Turn off the lights' => __( 'Turn off the lights', 'cielos' ),
            'Turn on the lights' => __( 'Turn on the lights', 'cielos' ),
            // 扉の札。大きい文字の下に、時刻の文が小さく入る
            'Open' => _x( 'Open', 'sign on a shop door', 'cielos' ),
            'Closed' => _x( 'Closed', 'sign on a shop door', 'cielos' ),
            'Closed today' => _x( 'Closed today', 'sign on a shop door', 'cielos' ),
            'Welcome' => _x( 'Welcome', 'sign on a shop door', 'cielos' ),
            'See you soon' => _x( 'See you soon', 'sign on a shop door', 'cielos' ),
            '24 hours' => _x( '24 hours', 'sign on a shop door', 'cielos' ),
            /* translators: %s: closing time, such as 19:00 */
            'until %s' => _x( 'until %s', 'sign on a shop door', 'cielos' ),
            /* translators: %s: opening time today, such as 10:00 */
            'Opens at %s' => _x( 'Opens at %s', 'sign on a shop door', 'cielos' ),
            /* translators: %s: opening time, such as 10:00 */
            'Opens at %s tomorrow' => _x( 'Opens at %s tomorrow', 'sign on a shop door', 'cielos' ),
            /* translators: 1: abbreviated day of the week, such as Sun. 2: opening time, such as 10:00 */
            'Opens %1$s at %2$s' => _x( 'Opens %1$s at %2$s', 'sign on a shop door', 'cielos' ),
        ),
        'window' => array(
            'Two people seen from behind, looking at the sea. The woman is holding a straw hat' => __( 'Two people seen from behind, looking at the sea. The woman is holding a straw hat', 'cielos' ),
            'Make it morning' => __( 'Make it morning', 'cielos' ),
            'Make it night' => __( 'Make it night', 'cielos' ),
        ),
        'cloth' => array(
            'White flowers in a glass bottle by a window overlooking the sea' => __( 'White flowers in a glass bottle by a window overlooking the sea', 'cielos' ),
            /* translators: Shown on a small tag. Up to about 12 characters fit on one line */
            'Go to day' => __( 'Go to day', 'cielos' ),
            /* translators: Shown on a small tag. Up to about 12 characters fit on one line */
            'Go to night' => __( 'Go to night', 'cielos' ),
        ),
        'mist' => array(
            'Two people seen from behind, walking along the beach after the rain under a yellow umbrella' => __( 'Two people seen from behind, walking along the beach after the rain under a yellow umbrella', 'cielos' ),
            'Breathe on the glass for day' => __( 'Breathe on the glass for day', 'cielos' ),
            'Breathe on the glass for night' => __( 'Breathe on the glass for night', 'cielos' ),
        ),
    );
    return cielos_translated_words( $words[ $hero_type ] ?? array() );
}

/**
 * ヒーローのほかの部品（記事一覧・ページ送り・トップへ戻るボタン）が出す文。functions.php が cielosRest で渡す
 *
 * @return array 英語 => 訳。訳が英語のままのものは入れない
 */
function cielos_site_words() {
    return cielos_translated_words( array(
        'Read more' => __( 'Read more', 'cielos' ),
        'Back to top' => __( 'Back to top', 'cielos' ),
        'Pagination' => __( 'Pagination', 'cielos' ),
        'First page' => __( 'First page', 'cielos' ),
        'Previous page' => __( 'Previous page', 'cielos' ),
        'Next page' => __( 'Next page', 'cielos' ),
        'Last page' => __( 'Last page', 'cielos' ),
        'Comment Pagination' => __( 'Comment Pagination', 'cielos' ),
    ) );
}

/**
 * 英語のままの文を除く。部品は、渡されなかった文を英語で出す
 */
function cielos_translated_words( $words ) {
    return array_filter( $words, static fn( $text, $source ) => $text !== $source, ARRAY_FILTER_USE_BOTH );
}
