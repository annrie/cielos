<?php
/**
 * カスタマイザーの、曜日をいくつでも選べる欄
 *
 * 値は、選んだ曜日の番号を並べた文字列。0 が日曜で、水曜と日曜なら「03」。
 * WP_Customize_Control はカスタマイザーを開いているときにしか無いので、customize_register の中で読み込む
 *
 * @package Cielos
 */

class Cielos_Weekday_Control extends WP_Customize_Control {

    public $type = 'cielos_weekday';

    /**
     * 欄はあとから画面に入れられるので、document で受ける
     */
    public function enqueue() {
        wp_add_inline_script(
            'customize-controls',
            <<<'JS'
document.addEventListener( 'change', function ( event ) {
	var field = event.target.type === 'checkbox' && event.target.closest( '.cielos-weekday-control' );
	if ( ! field ) {
		return;
	}
	var input = field.querySelector( 'input[type="hidden"]' );
	input.value = Array.from( field.querySelectorAll( 'input:checked' ), function ( box ) { return box.value; } ).join( '' );
	input.dispatchEvent( new Event( 'change', { bubbles: true } ) );
} );
JS
        );
    }

    protected function render_content() {
        global $wp_locale;
        $start  = (int) get_option( 'start_of_week' );
        $chosen = (string) $this->value();
        ?>
        <fieldset class="cielos-weekday-control">
            <legend class="customize-control-title"><?php echo esc_html( $this->label ); ?></legend>
            <?php for ( $i = 0; $i < 7; $i++ ) : ?>
                <?php $day = (string) ( ( $start + $i ) % 7 ); ?>
                <label style="display: block; padding: 2px 0;">
                    <input type="checkbox" value="<?php echo esc_attr( $day ); ?>" <?php checked( false !== strpos( $chosen, $day ) ); ?>>
                    <?php echo esc_html( $wp_locale->get_weekday( $day ) ); ?>
                </label>
            <?php endfor; ?>
            <input type="hidden" value="<?php echo esc_attr( $chosen ); ?>" <?php $this->link(); ?>>
        </fieldset>
        <?php
    }
}
