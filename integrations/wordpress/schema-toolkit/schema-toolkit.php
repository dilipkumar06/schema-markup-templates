<?php
/**
 * Plugin Name: Schema Toolkit JSON-LD
 * Description: Add your own JSON-LD to a single post or page. It never adds markup you did not enter.
 * Version: 1.0.0
 * License: MIT
 * Requires PHP: 7.4
 */

if (!defined('ABSPATH')) {
    exit;
}

const SCHEMA_TOOLKIT_META = '_schema_toolkit_jsonld';

/** Returns the decoded block, or null when it is not a usable JSON-LD document. */
function schema_toolkit_decode($text)
{
    if (strlen($text) > 100000) {
        return null;
    }
    $data = json_decode($text);
    if (!is_object($data) && !is_array($data)) {
        return null;
    }
    $context = is_object($data) && isset($data->{'@context'}) ? $data->{'@context'} : null;
    return is_string($context) && preg_match('#^https?://schema\.org/?$#', $context) ? $data : null;
}

add_action('add_meta_boxes', function () {
    foreach (get_post_types(['public' => true]) as $type) {
        add_meta_box('schema-toolkit', 'Structured data (JSON-LD)', 'schema_toolkit_box', $type);
    }
});

function schema_toolkit_box($post)
{
    wp_nonce_field('schema_toolkit_save', 'schema_toolkit_nonce');
    $value = get_post_meta($post->ID, SCHEMA_TOOLKIT_META, true);

    if (defined('WPSEO_VERSION') || defined('RANK_MATH_VERSION') || defined('AIOSEO_VERSION') || class_exists('WooCommerce')) {
        echo '<p><strong>An SEO or shop plugin is active and may already output structured data. Check the page source first so nothing is described twice.</strong></p>';
    }
    echo '<p><label for="schema-toolkit-json">Paste JSON-LD made with the generator, without the script tag.</label></p>';
    echo '<textarea id="schema-toolkit-json" name="schema_toolkit_json" rows="12" style="width:100%;font-family:monospace">' . esc_textarea($value) . '</textarea>';

    $data = $value ? schema_toolkit_decode($value) : null;
    if ($value && $data === null) {
        echo '<p>This is not valid JSON-LD with a schema.org context, so it is not printed.</p>';
    } elseif ($data) {
        echo '<p>Preview of the output:</p><pre style="overflow:auto">' . esc_html(wp_json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES)) . '</pre>';
        $export = 'data:application/ld+json;charset=utf-8,' . rawurlencode($value);
        echo '<p><a href="' . esc_attr($export) . '" download="schema.json">Export</a></p>';
    }
}

add_action('save_post', function ($post_id) {
    if (!isset($_POST['schema_toolkit_nonce']) || !wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['schema_toolkit_nonce'])), 'schema_toolkit_save')) {
        return;
    }
    if (wp_is_post_autosave($post_id) || wp_is_post_revision($post_id) || !current_user_can('edit_post', $post_id)) {
        return;
    }
    // Printing script data needs the same trust as unfiltered HTML.
    if (!current_user_can('unfiltered_html')) {
        return;
    }
    $value = isset($_POST['schema_toolkit_json']) ? trim((string) wp_unslash($_POST['schema_toolkit_json'])) : '';
    if ($value === '') {
        delete_post_meta($post_id, SCHEMA_TOOLKIT_META);
    } else {
        update_post_meta($post_id, SCHEMA_TOOLKIT_META, wp_slash($value));
    }
});

add_action('wp_head', function () {
    if (!is_singular() || post_password_required()) {
        return;
    }
    $value = get_post_meta(get_queried_object_id(), SCHEMA_TOOLKIT_META, true);
    $data = $value ? schema_toolkit_decode($value) : null;
    if ($data) {
        // JSON_HEX_TAG keeps any "<" from closing the script element.
        echo '<script type="application/ld+json">' . wp_json_encode($data, JSON_HEX_TAG | JSON_UNESCAPED_SLASHES) . "</script>\n";
    }
});
