<?php
/**
 * The template for displaying the footer
 *
 * @package Cielos
 * @since   Cielos 1.0.0
 */

?>
<div id="top"></div>
<div id="content-top"></div>
</div>
<div id="cielos-back-to-top" class="fixed bottom-4 right-4 z-50"></div>
<?php
/**
 * Footer - load selected pattern
 */
$footer_pattern = get_theme_mod( 'cielos_footer_pattern', 'default' );
get_template_part( 'template-parts/footer', $footer_pattern );
?>
<div id="app"></div>
<?php wp_footer(); ?>
</body>

</html>
