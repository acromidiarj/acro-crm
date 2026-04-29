<?php
/**
 * Frontend Display - Remove admin bar, no template overrides needed (no public pages).
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

add_filter('show_admin_bar', '__return_false');
