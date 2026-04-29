<?php
/**
 * Classe responsável pelo licenciamento AcroCRM via AcroLicense API.
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class AcroCRM_License {

    private $api_url = 'https://acromidia.com/wp-json/acrolicense/v1';

    public function activate( $key ) {
        $domain = parse_url( home_url(), PHP_URL_HOST );

        $response = wp_remote_post( $this->api_url . '/activate', array(
            'timeout' => 15,
            'body'    => array(
                'license_key' => sanitize_text_field( $key ),
                'domain'      => $domain,
                'plugin'      => 'wp-acro-crm'
            ),
            'sslverify' => true,
        ));

        if ( is_wp_error( $response ) ) {
            return false;
        }

        $body = json_decode( wp_remote_retrieve_body( $response ), true );

        if ( isset( $body['success'] ) && $body['success'] === true ) {
            update_option( 'acro_license_key', sanitize_text_field( $key ) );
            update_option( 'acro_license_status', 'active' );
            if ( isset($body['license_type']) ) {
                update_option( 'acro_license_type', sanitize_text_field( $body['license_type'] ) );
            }
            return true;
        }

        return false;
    }

    public function deactivate() {
        $key    = get_option( 'acro_license_key', '' );
        $domain = parse_url( home_url(), PHP_URL_HOST );

        wp_remote_post( $this->api_url . '/deactivate', array(
            'timeout' => 15,
            'body'    => array(
                'license_key' => $key,
                'domain'      => $domain,
                'plugin'      => 'wp-acro-crm'
            ),
            'sslverify' => true,
        ));

        delete_option( 'acro_license_key' );
        update_option( 'acro_license_status', 'inactive' );
        delete_option( 'acro_license_type' );
    }

    public function is_active() {
        return get_option( 'acro_license_status', 'inactive' ) === 'active';
    }

    public function get_license_key() {
        return get_option( 'acro_license_key', '' );
    }

    public function get_license_data() {
        return array(
            'active' => $this->is_active(),
            'key'    => $this->get_license_key(),
            'type'   => get_option( 'acro_license_type', '' ),
            'status' => get_option( 'acro_license_status', 'inactive' ),
        );
    }
}
