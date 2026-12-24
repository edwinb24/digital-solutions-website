<?php

define('ABSPATH', __DIR__ . '/');

$registeredHooks = [];

// Records a hook and its callback instead of registering it with WordPress
function recordHook(string $hookName, mixed $callback): void {
    global $registeredHooks;

    $registeredHooks[] = ['name' => $hookName, 'callback' => $callback];
}

// Stands in for the WordPress function that hooks an action
function add_action(string $hookName, mixed $callback): void {
    recordHook($hookName, $callback);
}

// Stands in for the WordPress function that hooks a filter
function add_filter(string $hookName, mixed $callback): void {
    recordHook($hookName, $callback);
}

// Stands in for the WordPress function that hooks the plugin's activation
function register_activation_hook(string $file, mixed $callback): void {
    recordHook('activation of ' . basename($file), $callback);
}

// Stands in for the WordPress function that hooks the plugin's deactivation
function register_deactivation_hook(string $file, mixed $callback): void {
    recordHook('deactivation of ' . basename($file), $callback);
}

$pluginDirectory = $argv[1] ?? __DIR__ . '/e4-content-model';

foreach (glob($pluginDirectory . '/*.php') as $pluginFile) {
    require_once $pluginFile;
}

if (!$registeredHooks) {
    echo "::error::No plugin hooks were found in $pluginDirectory.\n";
    exit(1);
}

$brokenHooks = array_filter(
    $registeredHooks,
    fn($hook) => !is_callable($hook['callback']),
);

foreach ($brokenHooks as $hook) {
    $callbackName = is_string($hook['callback'])
        ? $hook['callback']
        : json_encode($hook['callback']);
    echo "::error::The hook '{$hook['name']}' calls $callbackName, " .
        "which does not exist.\n";
}

if ($brokenHooks) exit(1);

echo count($registeredHooks) . " plugin hooks point at real functions.\n";
