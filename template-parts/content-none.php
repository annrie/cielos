<?php
/**
 * The template part for displaying a message that posts cannot be found
 *
 * Learn more: {@link https://codex.wordpress.org/Template_Hierarchy}
 *
 * @package Cielos
 * @since   Cielos 1.0.0
 */

// ページにほかの h1 があるときは、呼び出し側が array( 'heading' => 'h2' ) を渡す
$cielos_heading = 'h2' === ( $args['heading'] ?? '' ) ? 'h2' : 'h1';
?>

<article class="bg-[var(--c-panel)] p-6 rounded-lg shadow-sm border border-[var(--c-border)] mb-8 text-center" aria-labelledby="page-title">
  <header class="page-header mt-[-1rem] mb-40">
    <<?php echo tag_escape( $cielos_heading ); ?> id="page-title" class="page-title text-3xl font-bold text-[var(--c-fg)]">
      <?php esc_html_e('Nothing Found', 'cielos'); ?>
    </<?php echo tag_escape( $cielos_heading ); ?>>
  </header>

  <div class="page-content text-[var(--c-muted)]">
    <?php if (is_home() && current_user_can('publish_posts')) : ?>

    <p class="mb-4">
      <?php
            printf(
            /* translators: 1: new post url, 2: CSS classes */
                wp_kses_post(__('Ready to publish your first post? <a href="%1$s" class="%2$s">Get started here</a>.', 'cielos')),
    esc_url(admin_url('post-new.php')),
    'text-[var(--c-primary-text)] hover:underline'
);
            ?>
    </p>

    <?php elseif (is_search()) : ?>

    <p class="mb-4"><?php esc_html_e('Sorry, but nothing matched your search terms. Please try again with some different keywords.', 'cielos'); ?></p>
    <div class="max-w-md mx-auto">
        <?php get_search_form(); ?>
    </div>

    <?php else : ?>

    <p class="mb-4"><?php esc_html_e('It seems we can&rsquo;t find what you&rsquo;re looking for. Perhaps searching can help.', 'cielos'); ?></p>
    <div class="max-w-md mx-auto">
        <?php get_search_form(); ?>
    </div>

    <?php endif; ?>
  </div>
</article>