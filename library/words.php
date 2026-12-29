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
        'definitive' => array(
            'Vue 3 ready' => __( 'Vue 3 ready', 'cielos' ),
            'Type-safe with the Composition API and TypeScript' => __( 'Type-safe with the Composition API and TypeScript', 'cielos' ),
            'Fast styling with atomic CSS' => __( 'Fast styling with atomic CSS', 'cielos' ),
            'Very fast' => __( 'Very fast', 'cielos' ),
            'Instant HMR with Vite' => __( 'Instant HMR with Vite', 'cielos' ),
            'WordPress × Vue.js' => __( 'WordPress × Vue.js', 'cielos' ),
            'View demo' => __( 'View demo', 'cielos' ),
        ),
        'gradient-mesh' => array(
            'Gradient Mesh Hero' => __( 'Gradient Mesh Hero', 'cielos' ),
            'WordPress × Vue.js' => __( 'WordPress × Vue.js', 'cielos' ),
            'Possibilities as wide as the sky, for your website.' => __( 'Possibilities as wide as the sky, for your website.', 'cielos' ),
            'View demo' => __( 'View demo', 'cielos' ),
        ),
        'split-diagonal' => array(
            'Split Diagonal Hero' => __( 'Split Diagonal Hero', 'cielos' ),
            'A modern' => _x( 'A modern', 'above the site name in the Split Diagonal hero', 'cielos' ),
            'theme' => _x( 'theme', 'below the site name in the Split Diagonal hero', 'cielos' ),
            'A WordPress theme powered by Vue.js.' => __( 'A WordPress theme powered by Vue.js.', 'cielos' ),
            'View demo' => __( 'View demo', 'cielos' ),
            'Ready' => __( 'Ready', 'cielos' ),
            'Design tokens' => __( 'Design tokens', 'cielos' ),
            'Fast' => __( 'Fast', 'cielos' ),
            'Safe' => __( 'Safe', 'cielos' ),
            'Typed code' => __( 'Typed code', 'cielos' ),
        ),
        'glassmorphism' => array(
            'Vue 3 ready' => __( 'Vue 3 ready', 'cielos' ),
            'Type-safe with the Composition API and TypeScript' => __( 'Type-safe with the Composition API and TypeScript', 'cielos' ),
            'UnoCSS Design Tokens' => __( 'UnoCSS Design Tokens', 'cielos' ),
            'Build a consistent UI quickly with ready-made tokens' => __( 'Build a consistent UI quickly with ready-made tokens', 'cielos' ),
            'Very fast' => __( 'Very fast', 'cielos' ),
            'Instant HMR with Vite' => __( 'Instant HMR with Vite', 'cielos' ),
            'Glassmorphism Hero' => __( 'Glassmorphism Hero', 'cielos' ),
            'A WordPress theme that brings together translucent design and modern front-end technology.' => __( 'A WordPress theme that brings together translucent design and modern front-end technology.', 'cielos' ),
            'View demo' => __( 'View demo', 'cielos' ),
        ),
        'typography' => array(
            'beautiful' => _x( 'beautiful', 'Build a … theme', 'cielos' ),
            'fast' => _x( 'fast', 'Build a … theme', 'cielos' ),
            'flexible' => _x( 'flexible', 'Build a … theme', 'cielos' ),
            'modern' => _x( 'modern', 'Build a … theme', 'cielos' ),
            /* translators: %s: one of "beautiful", "fast", "flexible", or "modern" */
            'Build a %s theme' => __( 'Build a %s theme', 'cielos' ),
            'Typography Hero' => __( 'Typography Hero', 'cielos' ),
            'WordPress theme' => __( 'WordPress theme', 'cielos' ),
            'A refined WordPress theme that makes the most of typography. The letters themselves become the design.' => __( 'A refined WordPress theme that makes the most of typography. The letters themselves become the design.', 'cielos' ),
            'View demo' => __( 'View demo', 'cielos' ),
        ),
        'parallax-layers' => array(
            'Parallax Layers Hero' => __( 'Parallax Layers Hero', 'cielos' ),
            'Scroll to explore a world with depth. Parallax draws you in.' => __( 'Scroll to explore a world with depth. Parallax draws you in.', 'cielos' ),
            'View demo' => __( 'View demo', 'cielos' ),
        ),
        'minimal-zen' => array(
            'Minimal Zen Hero' => __( 'Minimal Zen Hero', 'cielos' ),
            'A theme for the sky' => __( 'A theme for the sky', 'cielos' ),
            'Quiet design where white space speaks. Only what you need, beautifully placed.' => __( 'Quiet design where white space speaks. Only what you need, beautifully placed.', 'cielos' ),
            'View demo' => __( 'View demo', 'cielos' ),
        ),
        'interactive-cards' => array(
            /* translators: %s: site name */
            '%s theme' => __( '%s theme', 'cielos' ),
            'Responsive' => __( 'Responsive', 'cielos' ),
            'A design that looks good on every device' => __( 'A design that looks good on every device', 'cielos' ),
            'Accessibility' => __( 'Accessibility', 'cielos' ),
            'Supports reduced motion and dark mode' => __( 'Supports reduced motion and dark mode', 'cielos' ),
            'High performance' => __( 'High performance', 'cielos' ),
            'A lightweight design for comfortable page speed' => __( 'A lightweight design for comfortable page speed', 'cielos' ),
            'Security' => __( 'Security', 'cielos' ),
            'Open source, so anyone can check the code' => __( 'Open source, so anyone can check the code', 'cielos' ),
            'Interactive Cards Hero' => __( 'Interactive Cards Hero', 'cielos' ),
            'New version released' => __( 'New version released', 'cielos' ),
            'Explore the features on interactive cards. Hover over a card to take a closer look.' => __( 'Explore the features on interactive cards. Hover over a card to take a closer look.', 'cielos' ),
            'View demo' => __( 'View demo', 'cielos' ),
        ),
        'cinematic' => array(
            'Cinematic Hero' => __( 'Cinematic Hero', 'cielos' ),
            'WordPress Theme' => __( 'WordPress Theme', 'cielos' ),
            'The immersion of a movie, on the web. Cinematic visuals that captivate your visitors.' => __( 'The immersion of a movie, on the web. Cinematic visuals that captivate your visitors.', 'cielos' ),
            'View demo' => __( 'View demo', 'cielos' ),
        ),
        'geometric' => array(
            'Geometric Hero' => __( 'Geometric Hero', 'cielos' ),
            'Design system' => __( 'Design system', 'cielos' ),
            'Geometric' => _x( 'Geometric', 'above the site name in the Geometric hero', 'cielos' ),
            'Refined design woven from simple shapes. Geometric patterns give the space its rhythm.' => __( 'Refined design woven from simple shapes. Geometric patterns give the space its rhythm.', 'cielos' ),
            'View demo' => __( 'View demo', 'cielos' ),
        ),
        'scroll-reveal' => array(
            'The experience begins when you scroll. Content appears step by step to tell your story.' => __( 'The experience begins when you scroll. Content appears step by step to tell your story.', 'cielos' ),
            'View demo' => __( 'View demo', 'cielos' ),
            'Free, open source, GPL licensed' => __( 'Free, open source, GPL licensed', 'cielos' ),
        ),
        'aurora-wave' => array(
            'Aurora Wave Hero' => __( 'Aurora Wave Hero', 'cielos' ),
            'As beautiful as an aurora, flowing like a wave. The wonder of nature, captured on the web.' => __( 'As beautiful as an aurora, flowing like a wave. The wonder of nature, captured on the web.', 'cielos' ),
            'View demo' => __( 'View demo', 'cielos' ),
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
