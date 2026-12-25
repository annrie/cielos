<?php
/**
 * Template Name: Front
 * Template Post Type: page
 *
 * Cielos theme showcase front page with Vue.js Hero.
 * This template only displays the Hero section.
 *
 * @package Cielos
 * @since   Cielos 1.0.0
 */

get_header(); ?>

<?php
// Get hero type from customizer
$hero_type = get_theme_mod( 'cielos_hero_type', 'definitive' );

// 画面いっぱいの絵を見せる種類は、透明ヘッダーと高さの決まりを共有する(src/components/hero/scene.css)
$hero_class = in_array( $hero_type, array( 'record', 'sand', 'weather', 'building', 'airport', 'shop' ), true )
  ? ' section-hero--scene section-hero--' . $hero_type
  : '';
?>

<!-- ===== Hero Section ===== -->
<section class="section-hero<?php echo esc_attr($hero_class); ?>">
  <?php cielos_hero_mount( $hero_type ); ?>
</section>

<?php
get_footer();
