<?php
/**
 * Footer Pattern: Rich
 *
 * Site info, 3 widget columns, copyright bar, and legal links.
 *
 * @package Cielos
 * @since   Cielos 1.0.0
 */

?>
<footer class="bg-[var(--footer-bg)] text-[var(--footer-fg)] mt-16">
    <div class="max-w-screen-xl mx-auto px-4 py-12">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-10">
            <!-- Site info -->
            <div class="lg:col-span-2">
                <a href="<?php echo esc_url(home_url('/')); ?>" class="inline-flex items-center gap-2 mb-4">
                    <span class="font-lobster text-2xl"><?php bloginfo('name'); ?></span>
                </a>
                <p class="text-sm opacity-80 leading-relaxed mb-4 max-w-sm">
                    <?php bloginfo('description'); ?>
                </p>
            </div>

            <!-- Widget columns -->
            <?php if (is_active_sidebar('footer-left')) : ?>
            <div class="footer-widget-area">
                <?php dynamic_sidebar('footer-left'); ?>
            </div>
            <?php endif; ?>
            <?php if (is_active_sidebar('footer-center')) : ?>
            <div class="footer-widget-area">
                <?php dynamic_sidebar('footer-center'); ?>
            </div>
            <?php endif; ?>
            <?php if (is_active_sidebar('footer-right')) : ?>
            <div class="footer-widget-area">
                <?php dynamic_sidebar('footer-right'); ?>
            </div>
            <?php endif; ?>
        </div>
    </div>

    <!-- Bottom bar -->
    <div class="border-t border-[var(--footer-fg)]/10">
        <div class="max-w-screen-xl mx-auto px-18 sm:pl-4 2xl:pr-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <small class="opacity-70">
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
            <?php if (has_nav_menu('privacy-nav')) : ?>
            <nav aria-label="<?php esc_attr_e('Footer links', 'cielos'); ?>">
                <?php
                wp_nav_menu(array(
                    'theme_location' => 'privacy-nav',
                    'container'      => false,
                    'menu_class'     => 'flex gap-4 list-none text-sm opacity-70',
                    'depth'          => 1,
                    'fallback_cb'    => '__return_empty_string',
                ));
                ?>
            </nav>
            <?php endif; ?>
        </div>
    </div>
</footer>
