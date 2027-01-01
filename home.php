<?php
/**
 * The home template file
 *
 * This is the most generic template file in a WordPress theme
 * and one of the two required files for a theme (the other being style.css).
 * It is used to display a page when nothing more specific matches a query.
 * e.g., it puts together the home page when no home.php file exists.
 *
 * Learn more: {@link https://codex.wordpress.org/Template_Hierarchy}
 *
 * @package Cielos
 */

get_header(); ?>

<?php get_template_part('template-parts/featured-image'); ?>

<!-- Breadcrumb Navigation -->
<div class="breadcrumb-nav container mx-auto px-4 pt-8 pb-3">
  <?php if (function_exists('bcn_display')) : ?>
    <nav aria-label="<?php esc_attr_e('Breadcrumb', 'cielos'); ?>" class="breadcrumb-navxt text-sm bg-[var(--c-bg)] px-3 py-1.5 rounded inline-flex">
      <?php bcn_display(); ?>
    </nav>
  <?php endif; ?>
</div>

<div class="container mx-auto px-4 py-8">
  <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-5">
    <main id="main" class="lg:col-span-2" role="main" tabindex="-1">
      <?php if (!get_the_post_thumbnail_url(null, 'full')) : // 画像があるときの見出しは featured-image.php が出す ?>
      <h1 class="sr-only"><?php echo esc_html(is_front_page() ? get_bloginfo('name', 'display') : single_post_title('', false)); ?></h1>
      <?php endif; ?>
      <?php if (have_posts()) : ?>
      <?php get_template_part('template-parts/post-list'); ?>
      <?php else : ?>
      <?php get_template_part('template-parts/content', 'none', array( 'heading' => 'h2' )); ?>
      <?php endif; ?>
    </main>
    <?php get_sidebar(); ?>
  </div>
</div>
<?php
get_footer();?>
