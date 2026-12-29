<?php
/**
 * Customize the output of menus for Foundation top bar
 *
 * Based on FoundationPress by Ole Fredrik Lie (https://github.com/olefredrik/FoundationPress), MIT License.
 *
 * @package Cielos
 * @since   Cielos 1.0.0
 */

/**
 * Big thanks to Brett Mason (https://github.com/brettsmason) for the awesome walker
 */

if ( ! class_exists('Cielos_Top_Bar_Walker') ) :
    class Cielos_Top_Bar_Walker extends Walker_Nav_Menu {

        public function start_lvl( &$output, $depth = 0, $args = array() ) {
            $indent  = str_repeat("\t", $depth);
            $output .= "\n$indent<ul class=\"dropdown menu vertical\" data-toggle>\n";
        }
    }
endif;
