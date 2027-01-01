<?php
/**
 * Template Name: Front
 * Template Post Type: page
 *
 * A front page that shows only the hero chosen in the Customizer.
 *
 * @package Cielos
 * @since   Cielos 1.0.0
 */

get_header();

$cielos_hero_type = cielos_hero_type();
?>

<!-- ===== Hero Section ===== -->
<main id="main" class="section-hero section-hero--scene section-hero--<?php echo esc_attr( $cielos_hero_type ); ?>" tabindex="-1">
  <?php cielos_hero_mount( $cielos_hero_type ); ?>
</main>

<?php
get_footer();
