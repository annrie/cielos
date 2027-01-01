<?php
/**
 * Footer Pattern: Centered
 *
 * Site name centered, horizontal nav links, tagline, copyright.
 * All content aligned to center for a balanced look.
 *
 * @package Cielos
 * @since   Cielos 1.0.0
 */

?>
<footer class="bg-[var(--footer-bg)] text-[var(--footer-fg)] text-center mt-16">
    <div class="max-w-screen-xl mx-auto px-4 py-10">
        <!-- Logo -->
        <a href="<?php echo esc_url(home_url('/')); ?>" class="inline-block mb-6">
            <span class="font-lobster text-3xl"><?php bloginfo('name'); ?></span>
        </a>

        <!-- Navigation -->
        <?php if (has_nav_menu('primary-menu')) : ?>
        <nav class="mb-6" aria-label="<?php esc_attr_e('Footer navigation', 'cielos'); ?>">
            <?php
            wp_nav_menu(array(
                'theme_location' => 'primary-menu',
                'container'      => false,
                'menu_class'     => 'flex flex-wrap items-center justify-center gap-x-6 gap-y-2 list-none text-sm',
                'depth'          => 1,
                'fallback_cb'    => '__return_empty_string',
            ));
            ?>
        </nav>
        <?php endif; ?>

        <!-- Tagline -->
        <p class="text-sm opacity-70 mb-6 max-w-md mx-auto leading-relaxed">
            <?php bloginfo('description'); ?>
        </p>

        <!-- Copyright -->
        <div class="border-t border-[var(--footer-fg)]/15 pt-6 px-14">
            <small class="opacity-90">
                <?php
                $copyright_text = get_theme_mod('cielos_copyright_text', '');
                if ($copyright_text) :
                    echo wp_kses_post($copyright_text);
                else :
                ?>
                    <?php
                    /* translators: 1: year, 2: site name. */
                    printf(esc_html__('&copy; %1$s %2$s. All rights reserved.', 'cielos'), esc_html(date('Y')), esc_html(get_bloginfo('name', 'display')));
                    ?>
                <?php endif; ?>
            </small>
        </div>
    </div>
</footer>
