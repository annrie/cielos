<?php
/**
 * The template for displaying search form
 *
 * @package Cielos
 * @since   Cielos 1.0.0
 */

// 本文とサイドバーの両方に出ることがあるので、id は毎回変える
$cielos_search_id = wp_unique_id( 'search-field-' );
?>

<form role="search" method="get" action="<?php echo esc_url(home_url('/')); ?>"
  class="widget-search">
  <label class="sr-only" for="<?php echo esc_attr( $cielos_search_id ); ?>">
    <?php esc_html_e('Search', 'cielos'); ?>
  </label>
  <input type="text" class="widget-search-input"
    value="" name="s" id="<?php echo esc_attr( $cielos_search_id ); ?>" aria-label="<?php esc_attr_e('Search', 'cielos'); ?>" placeholder="<?php esc_attr_e('Search', 'cielos'); ?>">
  <button type="submit" class="widget-search-button">
    <?php esc_html_e('Search', 'cielos'); ?>
  </button>
</form>
