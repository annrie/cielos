<?php
/**
 * The template for displaying archive pages
 *
 * Used to display archive-type pages if nothing more specific matches a query.
 * For example, puts together date-based pages if no date.php file exists.
 *
 * If you'd like to further customize these archive views, you may create a
 * new template file for each one. For example, tag.php (Tag archives),
 * category.php (Category archives), author.php (Author archives), etc.
 *
 * @link https://codex.wordpress.org/Template_Hierarchy
 *
 * @package Cielos
 * @since   Cielos 1.0.0
 */

get_header(); ?>

<div class="container mx-auto px-4 py-8">
  <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-5">
    <main id="main" class="lg:col-span-2" role="main" tabindex="-1">
      <?php if (have_posts()) : ?>
      <header class="page-header mb-8 pb-6">
        <?php
        if (is_category() && function_exists('z_taxonomy_image_url')) {
            $category = get_queried_object();
            $image_url = z_taxonomy_image_url($category->term_id);
            if ($image_url) {
                echo '<img src="' . esc_url($image_url) . '" alt="' . esc_attr($category->name) . '" class="w-full h-auto object-cover rounded-lg mb-6 shadow-md" loading="lazy" decoding="async">';
            }
        }
        ?>

        <div class="space-y-3">
          <div class="flex items-center gap-2 text-sm text-[var(--c-muted)]">
            <i class="i-carbon-folder text-[var(--c-primary)]"></i>
            <span class="font-medium">
              <?php
              if (is_category()) {
                esc_html_e( 'Category', 'cielos' );
              } elseif (is_tag()) {
                esc_html_e( 'Tag', 'cielos' );
              } elseif (is_day()) {
                esc_html_e( 'Daily Archives', 'cielos' );
              } elseif (is_month()) {
                esc_html_e( 'Monthly Archives', 'cielos' );
              } elseif (is_year()) {
                esc_html_e( 'Yearly Archives', 'cielos' );
              } elseif (is_tax()) {
                esc_html_e( 'Custom Taxonomy', 'cielos' );
              } elseif (is_search()) {
                esc_html_e( 'Search Results', 'cielos' );
              } elseif (is_author()) {
                esc_html_e( 'Author Archives', 'cielos' );
              } else {
                esc_html_e( 'Blog Archives', 'cielos' );
              }
              ?>
            </span>
          </div>

          <h1 class="page-title heading04-3 leading-[1.2] break-words" style="font-size: var(--latest-title-fs); color: var(--latest-fg); background-image: var(--latest-bg-stack); border-color: var(--latest-border); box-shadow: var(--latest-inset), var(--shadow-1); padding-top: 1.25rem; padding-bottom: 1.25rem;">
            <i class="i-carbon-folder text-lg mr-3 ml-3" aria-hidden="true" style="vertical-align: middle;"></i><?php
            if (is_category()) {
              single_cat_title();
            } elseif (is_tag()) {
              single_tag_title();
            } elseif (is_day()) {
              echo esc_html( get_the_date( _x( 'F j, Y', 'daily archives date format', 'cielos' ) ) );
            } elseif (is_month()) {
              echo esc_html( get_the_date( _x( 'F Y', 'monthly archives date format', 'cielos' ) ) );
            } elseif (is_year()) {
              echo esc_html( get_the_date( _x( 'Y', 'yearly archives date format', 'cielos' ) ) );
            } elseif (is_tax()) {
              single_term_title();
            } elseif (is_search()) {
              /* translators: %s: search query. */
              printf( esc_html__( '“%s”', 'cielos' ), get_search_query() );
            } elseif (is_author()) {
              echo esc_html(get_the_author_meta('display_name', get_query_var('author')));
            } else {
              esc_html_e( 'Blog', 'cielos' );
            }
            ?></h1>

          <?php if (is_category() || is_tag() || is_tax()) : ?>
            <?php $description = term_description(); ?>
            <?php if (!empty($description)) : ?>
              <div class="text-[var(--c-muted)] text-sm sm:text-base leading-relaxed mt-4">
                <?php echo wp_kses_post($description); ?>
              </div>
            <?php endif; ?>
          <?php endif; ?>
        </div>
      </header>

      <?php get_template_part('template-parts/post-list'); ?>

      <?php else : ?>
      <?php get_template_part('template-parts/content', 'none'); ?>
      <?php endif; ?>
    </main>

      <?php get_sidebar(); ?>
  </div>
</div>

<?php
get_footer();
