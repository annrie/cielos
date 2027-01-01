<?php
/**
 * Footer Pattern: Minimal
 *
 * Simple single-line footer with the copyright.
 * Clean and unobtrusive.
 *
 * @package Cielos
 * @since   Cielos 1.0.0
 */

?>
<footer class="bg-[var(--footer-bg)] text-[var(--footer-fg)] px-4 mt-16">
    <div class="max-w-screen-xl mx-auto py-6 text-center">
        <!-- Copyright -->
        <div class="text-sm opacity-80 px-14">
            <?php
            $copyright_text = get_theme_mod('cielos_copyright_text', '');
            if ($copyright_text) :
            ?>
                <small><?php echo wp_kses_post($copyright_text); ?></small>
            <?php else : ?>
                <small>&copy; <?php echo esc_html(wp_date('Y')); ?> <?php bloginfo('name'); ?></small>
            <?php endif; ?>
        </div>
    </div>
</footer>
