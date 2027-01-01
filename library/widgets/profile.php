<?php
/**
 * Profile Widget
 * 著者プロフィールを表示
 *
 * @package Cielos
 * @since 1.0.0
 */

if (! defined('ABSPATH')) {
    exit;
}

class Cielos_Profile_Widget extends WP_Widget {

    /**
     * レイアウト
     */
    const LAYOUT_CARD     = 'card';      // カード型
    const LAYOUT_SIDEBAR  = 'sidebar';   // サイドバー用コンパクト
    const LAYOUT_BANNER   = 'banner';    // 横長バナー

    /**
     * Constructor
     */
    public function __construct() {
        parent::__construct(
            'cielos_profile',
            CIELOS_WIDGET_PREFIX . __('Profile', 'cielos'),
            array(
                'description' => __('Shows the profile of the author.', 'cielos'),
                'classname'   => 'cielos-profile-widget',
            ),
            array('width' => 400, 'height' => 400)
        );
    }

    /**
     * Widget output
     */
    public function widget($args, $instance) {
        $title        = apply_filters('widget_title', empty($instance['title']) ? '' : $instance['title']);
        $name         = empty($instance['name']) ? get_bloginfo('name') : $instance['name'];
        $description  = empty($instance['description']) ? '' : $instance['description'];
        $avatar_id    = empty($instance['avatar_id']) ? 0 : absint($instance['avatar_id']);
        $layout       = empty($instance['layout']) ? self::LAYOUT_CARD : $instance['layout'];
        $profile_url  = empty($instance['profile_url']) ? '' : $instance['profile_url'];

        echo $args['before_widget'];

        if ($title) {
            echo $args['before_title'] . esc_html($title) . $args['after_title'];
        }

        // レイアウト別クラス
        $container_class = 'cielos-profile cielos-profile--' . esc_attr($layout);

        switch ($layout) {
            case self::LAYOUT_BANNER:
                $this->render_banner($name, $description, $avatar_id, $profile_url);
                break;
            case self::LAYOUT_SIDEBAR:
                $this->render_sidebar($name, $description, $avatar_id, $profile_url);
                break;
            default:
                $this->render_card($name, $description, $avatar_id, $profile_url);
        }

        echo $args['after_widget'];
    }

    /**
     * カード型レイアウト
     */
    private function render_card($name, $description, $avatar_id, $profile_url) {
        ?>
        <div class="cielos-profile cielos-profile--card bg-[var(--c-panel)] rounded-xl border border-[var(--c-border)] overflow-hidden">
            <!-- ヘッダー背景 -->
            <div class="cielos-profile-header h-20 bg-gradient-to-r from-[var(--c-primary)] to-[var(--c-primary-dark)]"></div>

            <div class="cielos-profile-body px-6 pb-6 -mt-10">
                <!-- アバター -->
                <div class="cielos-profile-avatar w-20 h-20 mx-auto mb-4 rounded-full overflow-hidden border-4 border-[var(--c-panel)] shadow-lg">
                    <?php if ($avatar_id) : ?>
                        <?php echo wp_get_attachment_image($avatar_id, 'thumbnail', false, array(
                            'class' => 'w-full h-full object-cover',
                            'alt'   => esc_attr($name),
                        )); ?>
                    <?php else : ?>
                        <div class="w-full h-full bg-[var(--c-muted)] flex items-center justify-center text-[var(--c-fg-inv)] text-2xl font-bold">
                            <?php echo esc_html(mb_substr($name, 0, 1)); ?>
                        </div>
                    <?php endif; ?>
                </div>

                <!-- 名前 -->
                <h4 class="cielos-profile-name text-lg font-bold text-center text-[var(--c-fg)] mb-2">
                    <?php echo esc_html($name); ?>
                </h4>

                <!-- 説明 -->
                <?php if ($description) : ?>
                    <p class="cielos-profile-description text-sm text-center text-[var(--c-muted)] mb-4">
                        <?php echo wp_kses_post(nl2br($description)); ?>
                    </p>
                <?php endif; ?>

                <!-- プロフィールリンク -->
                <?php if ($profile_url) : ?>
                    <a href="<?php echo esc_url($profile_url); ?>" class="cielos-profile-link block w-full text-center mt-4 px-4 py-2 bg-[var(--c-primary-solid)] text-white rounded-lg hover:bg-[var(--c-primary-solid-hover)] transition-colors text-sm font-medium">
                        <?php esc_html_e('View profile', 'cielos'); ?>
                    </a>
                <?php endif; ?>
            </div>
        </div>
        <?php
    }

    /**
     * サイドバー用コンパクトレイアウト
     */
    private function render_sidebar($name, $description, $avatar_id, $profile_url) {
        ?>
        <div class="cielos-profile cielos-profile--sidebar">
            <div class="flex items-start gap-4">
                <!-- アバター -->
                <div class="cielos-profile-avatar w-16 h-16 flex-shrink-0 rounded-full overflow-hidden border-2 border-[var(--c-border)]">
                    <?php if ($avatar_id) : ?>
                        <?php echo wp_get_attachment_image($avatar_id, 'thumbnail', false, array(
                            'class' => 'w-full h-full object-cover',
                            'alt'   => esc_attr($name),
                        )); ?>
                    <?php else : ?>
                        <div class="w-full h-full bg-[var(--c-muted)] flex items-center justify-center text-[var(--c-fg-inv)] text-xl font-bold">
                            <?php echo esc_html(mb_substr($name, 0, 1)); ?>
                        </div>
                    <?php endif; ?>
                </div>

                <div class="flex-1 min-w-0">
                    <!-- 名前 -->
                    <h4 class="cielos-profile-name text-base font-bold text-[var(--c-fg)] mb-1">
                        <?php echo esc_html($name); ?>
                    </h4>

                    <!-- 説明 -->
                    <?php if ($description) : ?>
                        <p class="cielos-profile-description text-xs text-[var(--c-muted)] line-clamp-3">
                            <?php echo wp_kses_post($description); ?>
                        </p>
                    <?php endif; ?>
                </div>
            </div>
        </div>
        <?php
    }

    /**
     * バナー型レイアウト
     */
    private function render_banner($name, $description, $avatar_id, $profile_url) {
        ?>
        <div class="cielos-profile cielos-profile--banner bg-[var(--c-panel)] rounded-xl border border-[var(--c-border)] p-6">
            <div class="flex flex-col md:flex-row items-center gap-6">
                <!-- アバター -->
                <div class="cielos-profile-avatar w-24 h-24 flex-shrink-0 rounded-full overflow-hidden border-4 border-[var(--c-primary)]">
                    <?php if ($avatar_id) : ?>
                        <?php echo wp_get_attachment_image($avatar_id, 'thumbnail', false, array(
                            'class' => 'w-full h-full object-cover',
                            'alt'   => esc_attr($name),
                        )); ?>
                    <?php else : ?>
                        <div class="w-full h-full bg-[var(--c-muted)] flex items-center justify-center text-[var(--c-fg-inv)] text-3xl font-bold">
                            <?php echo esc_html(mb_substr($name, 0, 1)); ?>
                        </div>
                    <?php endif; ?>
                </div>

                <div class="flex-1 text-center md:text-left">
                    <!-- 名前 -->
                    <h4 class="cielos-profile-name text-xl font-bold text-[var(--c-fg)] mb-2">
                        <?php echo esc_html($name); ?>
                    </h4>

                    <!-- 説明 -->
                    <?php if ($description) : ?>
                        <p class="cielos-profile-description text-sm text-[var(--c-muted)] mb-4">
                            <?php echo wp_kses_post(nl2br($description)); ?>
                        </p>
                    <?php endif; ?>
                </div>

                <!-- プロフィールリンク -->
                <?php if ($profile_url) : ?>
                    <a href="<?php echo esc_url($profile_url); ?>" class="cielos-profile-link flex-shrink-0 px-6 py-3 bg-[var(--c-primary-solid)] text-white rounded-lg hover:bg-[var(--c-primary-solid-hover)] transition-colors font-medium">
                        <?php esc_html_e('View details', 'cielos'); ?>
                    </a>
                <?php endif; ?>
            </div>
        </div>
        <?php
    }

    /**
     * Widget form
     */
    public function form($instance) {
        $defaults = array(
            'title'         => '',
            'name'          => '',
            'description'   => '',
            'avatar_id'     => 0,
            'layout'        => self::LAYOUT_CARD,
            'profile_url'   => '',
        );
        $instance = wp_parse_args((array) $instance, $defaults);

        $layouts = array(
            self::LAYOUT_CARD    => __('Card', 'cielos'),
            self::LAYOUT_SIDEBAR => __('Compact', 'cielos'),
            self::LAYOUT_BANNER  => __('Banner', 'cielos'),
        );
        ?>

        <p>
            <label for="<?php echo esc_attr($this->get_field_id('title')); ?>"><?php esc_html_e('Widget title:', 'cielos'); ?></label>
            <input class="widefat" id="<?php echo esc_attr($this->get_field_id('title')); ?>" name="<?php echo esc_attr($this->get_field_name('title')); ?>" type="text" value="<?php echo esc_attr($instance['title']); ?>" placeholder="<?php esc_attr_e('Leave empty to hide the title', 'cielos'); ?>" />
        </p>

        <p>
            <label for="<?php echo esc_attr($this->get_field_id('name')); ?>"><?php esc_html_e('Name:', 'cielos'); ?></label>
            <input class="widefat" id="<?php echo esc_attr($this->get_field_id('name')); ?>" name="<?php echo esc_attr($this->get_field_name('name')); ?>" type="text" value="<?php echo esc_attr($instance['name']); ?>" />
        </p>

        <p>
            <label for="<?php echo esc_attr($this->get_field_id('description')); ?>"><?php esc_html_e('Description:', 'cielos'); ?></label>
            <textarea class="widefat" id="<?php echo esc_attr($this->get_field_id('description')); ?>" name="<?php echo esc_attr($this->get_field_name('description')); ?>" rows="4"><?php echo esc_textarea($instance['description']); ?></textarea>
        </p>

        <p>
            <label for="<?php echo esc_attr($this->get_field_id('avatar_id')); ?>"><?php esc_html_e('Avatar image ID:', 'cielos'); ?></label>
            <input class="widefat" id="<?php echo esc_attr($this->get_field_id('avatar_id')); ?>" name="<?php echo esc_attr($this->get_field_name('avatar_id')); ?>" type="number" value="<?php echo esc_attr($instance['avatar_id']); ?>" placeholder="<?php esc_attr_e('ID in the media library', 'cielos'); ?>" />
        </p>

        <p>
            <label for="<?php echo esc_attr($this->get_field_id('layout')); ?>"><?php esc_html_e('Layout:', 'cielos'); ?></label>
            <select class="widefat" id="<?php echo esc_attr($this->get_field_id('layout')); ?>" name="<?php echo esc_attr($this->get_field_name('layout')); ?>">
                <?php foreach ($layouts as $value => $label) : ?>
                    <option value="<?php echo esc_attr($value); ?>" <?php selected($instance['layout'], $value); ?>><?php echo esc_html($label); ?></option>
                <?php endforeach; ?>
            </select>
        </p>

        <p>
            <label for="<?php echo esc_attr($this->get_field_id('profile_url')); ?>"><?php esc_html_e('Profile page URL:', 'cielos'); ?></label>
            <input class="widefat" id="<?php echo esc_attr($this->get_field_id('profile_url')); ?>" name="<?php echo esc_attr($this->get_field_name('profile_url')); ?>" type="url" value="<?php echo esc_url($instance['profile_url']); ?>" placeholder="https://" />
        </p>

        <?php
    }

    /**
     * Widget update
     */
    public function update($new_instance, $old_instance) {
        $instance = $old_instance;

        $instance['title']         = sanitize_text_field($new_instance['title']);
        $instance['name']          = sanitize_text_field($new_instance['name']);
        $instance['description']   = wp_kses_post($new_instance['description']);
        $instance['avatar_id']     = absint($new_instance['avatar_id']);
        $instance['layout']        = sanitize_text_field($new_instance['layout']);
        $instance['profile_url']   = esc_url_raw($new_instance['profile_url']);

        return $instance;
    }
}

// ウィジェット登録
add_action('widgets_init', function() {
    register_widget('Cielos_Profile_Widget');
});
