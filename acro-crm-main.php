<?php
/**
 * Plugin Name: AcroCRM
 * Plugin URI: https://acromidia.com.br
 * Description: CRM Kanban Profissional para empresas de TI e Desenvolvimento de Software. Dashboard gerencial, gestão de leads, notificações push e relatórios via React. Integrado com AcroLicense.
 * Version: 1.0.0
 * Author: Acromidia / Alailson Nascimento
 * Author URI: https://acromidia.com.br
 * Text Domain: wp-acro-crm
 */

if (!defined('ABSPATH')) {
    exit;
}

define('ACROCRM_VERSION', '1.0.0');
define('ACROCRM_PLUGIN_DIR', plugin_dir_path(__FILE__));
define('ACROCRM_PLUGIN_URL', plugin_dir_url(__FILE__));

/**
 * Carrega dependências
 */
require_once ACROCRM_PLUGIN_DIR . 'includes/class-acrocrm-db.php';
require_once ACROCRM_PLUGIN_DIR . 'includes/class-acrocrm-admin.php';
require_once ACROCRM_PLUGIN_DIR . 'includes/class-acrocrm-api.php';
require_once ACROCRM_PLUGIN_DIR . 'includes/class-acrocrm-widget.php';
require_once ACROCRM_PLUGIN_DIR . 'includes/class-acrocrm-license.php';
require_once ACROCRM_PLUGIN_DIR . 'includes/frontend-display.php';
require_once ACROCRM_PLUGIN_DIR . 'includes/class-acrocrm-updater.php';
require_once ACROCRM_PLUGIN_DIR . 'includes/class-acrocrm-login.php';

new AcroCRM_Updater(ACROCRM_VERSION, new AcroCRM_License());

/**
 * Ativação do Plugin (Tabelas e Papéis)
 */
register_activation_hook(__FILE__, 'acrocrm_activate');

function acrocrm_activate()
{
    AcroCRM_DB::install_tables();
    acrocrm_add_roles();
    flush_rewrite_rules();
}

function acrocrm_add_roles()
{
    // Papel: Desenvolvedor
    $dev_role = get_role('acro_dev');
    if (!$dev_role) {
        add_role(
            'acro_dev',
            __('Desenvolvedor (AcroCRM)'),
            array(
                'read' => true,
                'upload_files' => true,
                'acrocrm_access' => true,
                'edit_posts' => true,
                'publish_posts' => true,
                'edit_published_posts' => true,
                'delete_posts' => true,
                'delete_published_posts' => true,
            )
        );
    } else {
        $dev_role->add_cap('acrocrm_access');
    }

    // Papel: Gerente
    $manager_role = get_role('acro_manager');
    if (!$manager_role) {
        add_role(
            'acro_manager',
            __('Gerente (AcroCRM)'),
            array(
                'read' => true,
                'upload_files' => true,
                'acrocrm_access' => true,
                'edit_posts' => true,
                'publish_posts' => true,
                'edit_published_posts' => true,
                'delete_posts' => true,
                'delete_published_posts' => true,
                'edit_others_posts' => true,
                'delete_others_posts' => true,
            )
        );
    } else {
        $manager_role->add_cap('acrocrm_access');
    }

    // Garante que o administrador também tenha a capability
    $admin = get_role('administrator');
    if ($admin) {
        $admin->add_cap('acrocrm_access');
    }
    
    // Atualizar roles existentes se necessário
    if ($dev_role) { 
        $dev_role->add_cap('upload_files'); 
        $dev_role->add_cap('edit_posts');
        $dev_role->add_cap('publish_posts');
        $dev_role->add_cap('edit_published_posts');
        $dev_role->add_cap('delete_posts');
        $dev_role->add_cap('delete_published_posts');
    }
    if ($manager_role) { 
        $manager_role->add_cap('upload_files'); 
        $manager_role->add_cap('edit_posts');
        $manager_role->add_cap('publish_posts');
        $manager_role->add_cap('edit_published_posts');
        $manager_role->add_cap('delete_posts');
        $manager_role->add_cap('delete_published_posts');
        $manager_role->add_cap('edit_others_posts');
        $manager_role->add_cap('delete_others_posts');
    }
}

/**
 * Inicializa o Plugin
 */
function acrocrm_init()
{
    AcroCRM_DB::install_tables();
    acrocrm_add_roles();
    new AcroCRM_Admin();
    new AcroCRM_API();
    new AcroCRM_Widget();
}
add_action('plugins_loaded', 'acrocrm_init');

/**
 * Captura AJAX Pública para o CRM (Geração de Leads via Widget)
 */
add_action('wp_ajax_acrocrm_capture', 'acrocrm_ajax_capture');
add_action('wp_ajax_nopriv_acrocrm_capture', 'acrocrm_ajax_capture');

function acrocrm_ajax_capture() {
    global $wpdb;
    
    check_ajax_referer('acrocrm_nonce', 'security');

    // Honeypot Check (Anti-Spam)
    if ( ! empty($_REQUEST['acro_hp_field']) ) {
        wp_send_json_error('Bot detected');
    }
    
    $name    = isset($_REQUEST['name']) ? sanitize_text_field($_REQUEST['name']) : 'Visitante';
    $phone   = isset($_REQUEST['phone']) ? sanitize_text_field($_REQUEST['phone']) : 'Pendente';
    $msg     = isset($_REQUEST['message']) ? sanitize_text_field($_REQUEST['message']) : 'Interesse via site';
    $timestamp = current_time('mysql');

    // Criar Cliente
    $wpdb->insert(
        $wpdb->prefix . 'acro_clients',
        array(
            'name' => $name,
            'phone' => $phone,
            'created_at' => $timestamp
        ),
        array('%s','%s','%s')
    );
    $client_id = $wpdb->insert_id;

    // Criar Lead no Kanban (Status inicial: lead_captado)
    $wpdb->insert(
        $wpdb->prefix . 'acro_leads',
        array(
            'client_id' => $client_id,
            'status' => 'lead_captado',
            'temperature' => 'morno',
            'value' => 0,
            'channel' => 'Website',
            'project_desc' => $msg,
            'created_at' => $timestamp
        ),
        array('%d','%s','%s','%f','%s','%s','%s')
    );

    // Notificar por E-mail
    AcroCRM_API::send_lead_notification(array(
        'name' => $name,
        'phone' => $phone,
        'channel' => 'Website',
        'project_desc' => $msg
    ));

    wp_send_json_success(array('lead_id' => $wpdb->insert_id));
}

/**
 * Captura AJAX do Pixel (Clique no Widget WhatsApp)
 */
add_action('wp_ajax_acrocrm_pixel', 'acrocrm_ajax_pixel');
add_action('wp_ajax_nopriv_acrocrm_pixel', 'acrocrm_ajax_pixel');

function acrocrm_ajax_pixel() {
    global $wpdb;
    
    check_ajax_referer('acrocrm_nonce', 'security');
    
    $msg = isset($_REQUEST['message']) ? sanitize_text_field($_REQUEST['message']) : 'Clique no botão WhatsApp flutuante';
    $timestamp = current_time('mysql');
    
    $wpdb->insert(
        $wpdb->prefix . 'acro_clients',
        array(
            'name' => 'Lead (WhatsApp Widget)',
            'phone' => 'Pendente',
            'created_at' => $timestamp
        ),
        array('%s','%s','%s')
    );
    $client_id = $wpdb->insert_id;

    $wpdb->insert(
        $wpdb->prefix . 'acro_leads',
        array(
            'client_id' => $client_id,
            'status' => 'lead_captado',
            'temperature' => 'morno',
            'value' => 0,
            'channel' => 'WhatsApp Widget',
            'project_desc' => $msg,
            'created_at' => $timestamp
        ),
        array('%d','%s','%s','%f','%s','%s','%s')
    );

    // Notificar por E-mail
    AcroCRM_API::send_lead_notification(array(
        'name' => 'Lead (WhatsApp Widget)',
        'phone' => 'Pendente',
        'channel' => 'WhatsApp Widget',
        'project_desc' => $msg
    ));

    // Retorna GIF invisível 1x1 para o pixel tracking
    header('Content-Type: image/gif');
    echo base64_decode('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7');
    wp_die();
}

/**
 * Enfileiramento de Assets Frontend
 */
function acrocrm_frontend_assets() {
    // Injeta o Nonce para AJAX em um objeto global
    wp_register_script('acrocrm-nonce-fix', false);
    wp_enqueue_script('acrocrm-nonce-fix');
    wp_localize_script('acrocrm-nonce-fix', 'acro_vars', array(
        'ajax_url' => admin_url('admin-ajax.php'),
        'nonce'    => wp_create_nonce('acrocrm_nonce')
    ));

    if (is_admin()) {
        // Media Uploader para telas admin
        if (function_exists('get_current_screen')) {
            $screen = get_current_screen();
            if ($screen && strpos($screen->id, 'acrocrm') !== false) {
                wp_enqueue_media();
            }
        }
    }
}
add_action('wp_enqueue_scripts', 'acrocrm_frontend_assets');
add_action('admin_enqueue_scripts', 'acrocrm_frontend_assets');
