<?php
/**
 * ほかに合うテンプレートが無いページ。記事の一覧を出す
 *
 * @package Cielos
 */

get_header(); ?>

<div class="container mx-auto px-4 py-8">
  <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-5">
    <main id="main" class="lg:col-span-2" role="main" tabindex="-1">
      <h1 class="sr-only"><?php echo esc_html( wp_get_document_title() ); ?></h1>
      <?php if ( have_posts() ) : ?>
      <?php get_template_part( 'template-parts/post-list' ); ?>
      <?php else : ?>
      <?php get_template_part( 'template-parts/content', 'none', array( 'heading' => 'h2' ) ); ?>
      <?php endif; ?>
    </main>
    <?php get_sidebar(); ?>
  </div>
</div>

<?php
get_footer();
