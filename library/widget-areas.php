<?php
/**
 * Widget Areas Registration
 * Cocoon-style comprehensive widget areas for Cielos theme
 *
 * @package Cielos
 * @since 1.0.0
 */

if (! defined('ABSPATH')) {
    exit;
}

// ウィジェット名プレフィックス
define('CIELOS_WIDGET_PREFIX', '[C] ');

/**
 * 共通のウィジェットラッパー設定を取得
 */
function cielos_get_widget_defaults($type = 'default') {
    $defaults = array(
        'before_widget' => '<div id="%1$s" class="widget cielos-widget %2$s mb-6 p-4 bg-[var(--c-panel)] rounded-lg border border-[var(--c-border)]">',
        'after_widget'  => '</div>',
        'before_title'  => '<h3 class="widget-title text-lg font-bold mb-4 pb-2 border-b-2 border-[var(--c-primary)] text-[var(--c-fg)]">',
        'after_title'   => '</h3>',
    );

    // コンテンツエリア用（パネル背景なし）
    if ($type === 'content') {
        $defaults['before_widget'] = '<div id="%1$s" class="widget cielos-widget cielos-widget-content %2$s mb-6">';
    }

    // フッター用
    if ($type === 'footer') {
        $defaults['before_widget'] = '<div id="%1$s" class="widget cielos-widget cielos-widget-footer %2$s mb-4">';
        $defaults['before_title']  = '<h3 class="widget-title text-base font-bold mb-3 text-[var(--c-fg-inv)]">';
    }

    return $defaults;
}

if (! function_exists('cielos_register_widget_areas')) :
/**
 * Register all widget areas
 */
function cielos_register_widget_areas()
{
    $default = cielos_get_widget_defaults();
    $content = cielos_get_widget_defaults('content');
    $footer  = cielos_get_widget_defaults('footer');

    // =========================================================================
    // サイドバー
    // =========================================================================

    register_sidebar(array_merge($default, array(
        'id'          => 'sidebar',
        'name'        => CIELOS_WIDGET_PREFIX . __('Sidebar', 'cielos'),
        'description' => __('The main sidebar. Appears on every page.', 'cielos'),
    )));

    register_sidebar(array_merge($default, array(
        'id'          => 'sidebar-scroll',
        'name'        => CIELOS_WIDGET_PREFIX . __('Sidebar (sticky)', 'cielos'),
        'description' => __('A sidebar area that stays in view while scrolling.', 'cielos'),
        'before_widget' => '<div id="%1$s" class="widget cielos-widget cielos-widget-sticky %2$s mb-6 p-4 bg-[var(--c-panel)] rounded-lg border border-[var(--c-border)] sticky top-4">',
    )));

    // =========================================================================
    // 投稿（Single Post）エリア
    // =========================================================================

    register_sidebar(array_merge($content, array(
        'id'          => 'single-title-top',
        'name'        => CIELOS_WIDGET_PREFIX . __('Above post title', 'cielos'),
        'description' => __('Appears above the post title, for example for ads or a call to action.', 'cielos'),
    )));

    register_sidebar(array_merge($content, array(
        'id'          => 'single-title-bottom',
        'name'        => CIELOS_WIDGET_PREFIX . __('Below post title', 'cielos'),
        'description' => __('Appears below the post title.', 'cielos'),
    )));

    register_sidebar(array_merge($content, array(
        'id'          => 'single-content-top',
        'name'        => CIELOS_WIDGET_PREFIX . __('Above post content', 'cielos'),
        'description' => __('Appears above the post content.', 'cielos'),
    )));

    register_sidebar(array_merge($content, array(
        'id'          => 'single-content-middle',
        'name'        => CIELOS_WIDGET_PREFIX . __('Inside post content', 'cielos'),
        'description' => __('Appears just before the first heading.', 'cielos'),
    )));

    register_sidebar(array_merge($content, array(
        'id'          => 'single-content-bottom',
        'name'        => CIELOS_WIDGET_PREFIX . __('Below post content', 'cielos'),
        'description' => __('Appears below the post content.', 'cielos'),
    )));

    register_sidebar(array_merge($content, array(
        'id'          => 'single-sns-top',
        'name'        => CIELOS_WIDGET_PREFIX . __('Above post share buttons', 'cielos'),
        'description' => __('Appears above the share buttons.', 'cielos'),
    )));

    register_sidebar(array_merge($content, array(
        'id'          => 'single-sns-bottom',
        'name'        => CIELOS_WIDGET_PREFIX . __('Below post share buttons', 'cielos'),
        'description' => __('Appears below the share buttons.', 'cielos'),
    )));

    register_sidebar(array_merge($content, array(
        'id'          => 'single-related-top',
        'name'        => CIELOS_WIDGET_PREFIX . __('Above related posts', 'cielos'),
        'description' => __('Appears above the related posts section.', 'cielos'),
    )));

    register_sidebar(array_merge($content, array(
        'id'          => 'single-related-bottom',
        'name'        => CIELOS_WIDGET_PREFIX . __('Below related posts', 'cielos'),
        'description' => __('Appears below the related posts section.', 'cielos'),
    )));

    register_sidebar(array_merge($content, array(
        'id'          => 'single-comment-top',
        'name'        => CIELOS_WIDGET_PREFIX . __('Above post comments', 'cielos'),
        'description' => __('Appears above the comments section.', 'cielos'),
    )));

    register_sidebar(array_merge($content, array(
        'id'          => 'single-comment-bottom',
        'name'        => CIELOS_WIDGET_PREFIX . __('Below post comments', 'cielos'),
        'description' => __('Appears below the comments section.', 'cielos'),
    )));

    // =========================================================================
    // 固定ページエリア
    // =========================================================================

    register_sidebar(array_merge($content, array(
        'id'          => 'page-title-top',
        'name'        => CIELOS_WIDGET_PREFIX . __('Above page title', 'cielos'),
        'description' => __('Appears above the page title.', 'cielos'),
    )));

    register_sidebar(array_merge($content, array(
        'id'          => 'page-title-bottom',
        'name'        => CIELOS_WIDGET_PREFIX . __('Below page title', 'cielos'),
        'description' => __('Appears below the page title.', 'cielos'),
    )));

    register_sidebar(array_merge($content, array(
        'id'          => 'page-content-top',
        'name'        => CIELOS_WIDGET_PREFIX . __('Above page content', 'cielos'),
        'description' => __('Appears above the page content.', 'cielos'),
    )));

    register_sidebar(array_merge($content, array(
        'id'          => 'page-content-bottom',
        'name'        => CIELOS_WIDGET_PREFIX . __('Below page content', 'cielos'),
        'description' => __('Appears below the page content.', 'cielos'),
    )));

    // =========================================================================
    // インデックスページエリア（アーカイブ、トップ、検索結果）
    // =========================================================================

    register_sidebar(array_merge($content, array(
        'id'          => 'index-top',
        'name'        => CIELOS_WIDGET_PREFIX . __('Top of post list', 'cielos'),
        'description' => __('Appears at the top of the post list.', 'cielos'),
    )));

    register_sidebar(array_merge($content, array(
        'id'          => 'index-middle',
        'name'        => CIELOS_WIDGET_PREFIX . __('Middle of post list', 'cielos'),
        'description' => __('Appears partway through the post list, for example after the fifth post.', 'cielos'),
    )));

    register_sidebar(array_merge($content, array(
        'id'          => 'index-bottom',
        'name'        => CIELOS_WIDGET_PREFIX . __('Bottom of post list', 'cielos'),
        'description' => __('Appears at the bottom of the post list, before the pagination.', 'cielos'),
    )));

    // =========================================================================
    // フッターエリア
    // =========================================================================

    register_sidebar(array_merge($footer, array(
        'id'          => 'footer-left',
        'name'        => CIELOS_WIDGET_PREFIX . __('Footer (left)', 'cielos'),
        'description' => __('Appears in the left column of the footer.', 'cielos'),
    )));

    register_sidebar(array_merge($footer, array(
        'id'          => 'footer-center',
        'name'        => CIELOS_WIDGET_PREFIX . __('Footer (center)', 'cielos'),
        'description' => __('Appears in the center column of the footer.', 'cielos'),
    )));

    register_sidebar(array_merge($footer, array(
        'id'          => 'footer-right',
        'name'        => CIELOS_WIDGET_PREFIX . __('Footer (right)', 'cielos'),
        'description' => __('Appears in the right column of the footer.', 'cielos'),
    )));

    register_sidebar(array_merge($footer, array(
        'id'          => 'footer-mobile',
        'name'        => CIELOS_WIDGET_PREFIX . __('Footer (mobile)', 'cielos'),
        'description' => __('A footer area that appears only on mobile.', 'cielos'),
    )));

    // =========================================================================
    // 特殊エリア
    // =========================================================================

    register_sidebar(array_merge($default, array(
        'id'          => '404-page',
        'name'        => CIELOS_WIDGET_PREFIX . __('404 page', 'cielos'),
        'description' => __('Appears on the 404 error page.', 'cielos'),
    )));

    register_sidebar(array_merge($content, array(
        'id'          => 'cta-box',
        'name'        => CIELOS_WIDGET_PREFIX . __('Call to action box', 'cielos'),
        'description' => __('A call to action area at the end of posts.', 'cielos'),
        'before_widget' => '<div id="%1$s" class="widget cielos-widget cielos-cta-box %2$s p-6 my-8 bg-gradient-to-r from-[var(--c-primary-light)] to-[var(--c-accent-light)] rounded-xl border border-[var(--c-primary)]">',
    )));

    // =========================================================================
    // 後方互換性（旧テーマからの移行用）
    // =========================================================================

    register_sidebar(array_merge($default, array(
        'id'          => 'sidebar-1',
        'name'        => __('Sidebar widgets (Legacy)', 'cielos'),
        'description' => __('The old sidebar. Please move your widgets to "Sidebar".', 'cielos'),
    )));

    register_sidebar(array_merge($default, array(
        'id'          => 'sidebar-2',
        'name'        => __('Secondary Sidebar (Legacy)', 'cielos'),
        'description' => __('The old secondary sidebar.', 'cielos'),
    )));

    register_sidebar(array_merge($footer, array(
        'id'          => 'footer-1',
        'name'        => __('Footer widgets1 (Legacy)', 'cielos'),
        'description' => __('The old footer 1. Please move your widgets to "Footer (left)".', 'cielos'),
    )));

    register_sidebar(array_merge($footer, array(
        'id'          => 'footer-2',
        'name'        => __('Footer widgets2 (Legacy)', 'cielos'),
        'description' => __('The old footer 2. Please move your widgets to "Footer (center)".', 'cielos'),
    )));

    register_sidebar(array_merge($footer, array(
        'id'          => 'footer-3',
        'name'        => __('Footer widgets3 (Legacy)', 'cielos'),
        'description' => __('The old footer 3. Please move your widgets to "Footer (right)".', 'cielos'),
    )));
}

add_action('widgets_init', 'cielos_register_widget_areas');
endif;

/**
 * ウィジェットエリアを出力するヘルパー関数
 *
 * @param string $id ウィジェットエリアID
 * @param string $wrapper_class 追加のラッパークラス
 * @return void
 */
function cielos_widget_area($id, $wrapper_class = '') {
    if (is_active_sidebar($id)) {
        $class = 'cielos-widget-area cielos-widget-area-' . esc_attr($id);
        if ($wrapper_class) {
            $class .= ' ' . esc_attr($wrapper_class);
        }
        echo '<div class="' . $class . '">';
        dynamic_sidebar($id);
        echo '</div>';
    }
}

/**
 * ウィジェットエリアが有効かどうかをチェック
 *
 * @param string $id ウィジェットエリアID
 * @return bool
 */
function cielos_has_widget_area($id) {
    return is_active_sidebar($id);
}
