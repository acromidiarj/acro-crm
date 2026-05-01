<?php
if (!defined('ABSPATH')) { exit; }

class AcroCRM_Updater {
    private $plugin_slug;
    private $version;
    private $license_obj;
    private $api_url = 'https://acromidia.com/wp-json/acrolicense/v1';

    public function __construct($version, $license_obj) {
        $this->plugin_slug = plugin_basename(ACROCRM_PLUGIN_DIR . 'acro-crm-main.php');
        $this->version = $version;
        $this->license_obj = $license_obj;
        add_filter('pre_set_site_transient_update_plugins', array($this, 'check_update'));
        add_filter('plugins_api', array($this, 'check_info'), 10, 3);
    }

    public function check_update($transient) {
        if (empty($transient->checked)) return $transient;
        if (!$this->license_obj->is_active()) return $transient;
        $remote_version = $this->get_remote_data();
        if ($remote_version && version_compare($this->version, $remote_version->new_version, '<')) {
            $transient->response[$this->plugin_slug] = $remote_version;
        }
        return $transient;
    }

    public function check_info($false, $action, $arg) {
        if ($action !== 'plugin_information') return $false;
        if (isset($arg->slug) && $arg->slug === dirname($this->plugin_slug)) {
            $info = $this->get_remote_data();
            if ($info) return $info;
        }
        return $false;
    }

    private function get_remote_data() {
        $key = $this->license_obj->get_license_key();
        $domain = parse_url(home_url(), PHP_URL_HOST);
        $url = add_query_arg(array(
            'license_key' => $key, 'domain' => $domain,
            'plugin' => 'wp-acro-crm', 'version' => $this->version
        ), $this->api_url . '/update/check');

        error_log("AcroCRM Updater: Verificando em $url");

        $request = wp_remote_get($url, array('timeout' => 20, 'sslverify' => false));
        
        if (is_wp_error($request)) {
            error_log("AcroCRM Updater Error: " . $request->get_error_message());
            return false;
        }

        $code = wp_remote_retrieve_response_code($request);
        $body = wp_remote_retrieve_body($request);
        
        error_log("AcroCRM Updater Response (Code $code): " . $body);

        $data = json_decode($body);
        if ($data && isset($data->new_version)) {
            $obj = new stdClass();
            $obj->slug = dirname($this->plugin_slug);
            $obj->plugin = $this->plugin_slug;
            $obj->new_version = $data->new_version;
            $obj->url = isset($data->url) ? $data->url : 'https://acromidia.com.br';
            $obj->package = isset($data->package) ? $data->package : '';
            return $obj;
        }
        return false;
    }
}
