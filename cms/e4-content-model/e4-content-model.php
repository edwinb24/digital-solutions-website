<?php
/**
 * Plugin Name: E4 Content Model
 * Description: E4 post types and ACF field groups, deployed from git.
 * Version: 2.0.0
 * Requires at least: 6.5
 * Requires PHP: 8.1
 * Requires Plugins: advanced-custom-fields, wp-graphql, wpgraphql-acf
 * Author: E4 Digital Solutions
 */

namespace E4ContentModel;

defined('ABSPATH') || exit;

// Adds the plugin folder to the folders that ACF loads its JSON files from
function addContentModelFolder(array $folders): array {
    $folders[] = __DIR__;

    return $folders;
}

add_filter('acf/settings/load_json', __NAMESPACE__ . '\addContentModelFolder');
