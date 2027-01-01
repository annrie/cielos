<?php
/**
 * Entry meta information for posts
 *
 * @package Cielos
 * @since   Cielos 1.0.0
 */

if (! function_exists('cielos_entry_meta')) :
    function cielos_entry_meta()
    {
        echo '<time class="updated" datetime="' . esc_attr(get_the_time('c')) . '">' . '<i class="fas fa-calendar" aria-hidden="true"></i> ' . esc_html(get_the_date('Y.m.d (D)')) . '</time>';
        if (get_the_date() !== get_the_modified_date()) :
            echo ' <i class="fas fa-hand-point-right" aria-hidden="true" style="color:green;"></i> <time class="updated" datetime="' . esc_attr(get_the_modified_time('c')) . '">' . '<i class="fas fa-calendar-alt" aria-hidden="true"></i> ' . esc_html(get_the_modified_date('Y.m.d (D)')) . '</time>';
        endif;
        echo '<p class="byline author sr-only">' . esc_html__('Written by', 'cielos') . ' <span class="fn">' . esc_html(get_the_author()) . '</span></p>';
    }
endif;