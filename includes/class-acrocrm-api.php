<?php
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class AcroCRM_API {
    private $namespace = 'acrocrm/v1';

    public function __construct() {
        add_action( 'rest_api_init', array( $this, 'register_routes' ) );
    }

    public function register_routes() {
        // GET /wp-json/acrocrm/v1/leads
        register_rest_route( $this->namespace, '/leads', array(
            'methods'             => WP_REST_Server::READABLE,
            'callback'            => array( $this, 'get_leads' ),
            'permission_callback' => array( $this, 'check_permission' ),
        ));

        // PUT /wp-json/acrocrm/v1/leads/{id}/status
        register_rest_route( $this->namespace, '/leads/(?P<id>\d+)/status', array(
            'methods'             => WP_REST_Server::EDITABLE,
            'callback'            => array( $this, 'update_lead_status' ),
            'permission_callback' => array( $this, 'check_write_permission' ),
            'args'                => array(
                'status' => array(
                    'required' => true,
                    'type'     => 'string'
                )
            )
        ));
        register_rest_route( $this->namespace, '/leads/(?P<id>\d+)/convert-erp', array(
            'methods'             => WP_REST_Server::CREATABLE,
            'callback'            => array( $this, 'convert_lead_to_erp' ),
            'permission_callback' => array( $this, 'check_write_permission' ),
        ));

        register_rest_route( $this->namespace, '/leads', array(
            'methods'             => WP_REST_Server::CREATABLE,
            'callback'            => array( $this, 'create_lead' ),
            'permission_callback' => array( $this, 'check_write_permission' ),
        ));

        // DELETE /wp-json/acrocrm/v1/leads/{id}
        register_rest_route( $this->namespace, '/leads/(?P<id>\d+)', array(
            'methods'             => WP_REST_Server::DELETABLE,
            'callback'            => array( $this, 'delete_lead' ),
            'permission_callback' => array( $this, 'check_write_permission' ),
        ));

        // GET /wp-json/acrocrm/v1/leads/{id}
        register_rest_route( $this->namespace, '/leads/(?P<id>\d+)', array(
            'methods'             => WP_REST_Server::READABLE,
            'callback'            => array( $this, 'get_lead' ),
            'permission_callback' => array( $this, 'check_permission' ),
        ));

        // PUT /wp-json/acrocrm/v1/leads/{id}
        register_rest_route( $this->namespace, '/leads/(?P<id>\d+)', array(
            'methods'             => WP_REST_Server::EDITABLE,
            'callback'            => array( $this, 'update_lead' ),
            'permission_callback' => array( $this, 'check_write_permission' ),
        ));

        // GET /wp-json/acrocrm/v1/clients
        register_rest_route( $this->namespace, '/clients', array(
            'methods'             => WP_REST_Server::READABLE,
            'callback'            => array( $this, 'get_clients' ),
            'permission_callback' => array( $this, 'check_permission' ),
        ));

        // POST /wp-json/acrocrm/v1/clients
        register_rest_route( $this->namespace, '/clients', array(
            'methods'             => WP_REST_Server::CREATABLE,
            'callback'            => array( $this, 'create_client' ),
            'permission_callback' => array( $this, 'check_write_permission' ),
        ));
        
        // PUT /wp-json/acrocrm/v1/clients/{id}
        register_rest_route( $this->namespace, '/clients/(?P<id>\d+)', array(
            'methods'             => WP_REST_Server::EDITABLE,
            'callback'            => array( $this, 'update_client' ),
            'permission_callback' => array( $this, 'check_write_permission' ),
        ));

        // GET /wp-json/acrocrm/v1/clients/{id}/timeline
        register_rest_route( $this->namespace, '/clients/(?P<id>\d+)/timeline', array(
            'methods'             => WP_REST_Server::READABLE,
            'callback'            => array( $this, 'get_client_timeline' ),
            'args'                => array( 'id' => array('validate_callback' => function($param){return is_numeric($param);}) ),
            'permission_callback' => array( $this, 'check_permission' ),
        ));

        // POST /wp-json/acrocrm/v1/clients/{id}/timeline
        register_rest_route( $this->namespace, '/clients/(?P<id>\d+)/timeline', array(
            'methods'             => WP_REST_Server::CREATABLE,
            'callback'            => array( $this, 'add_client_timeline' ),
            'args'                => array( 'id' => array('validate_callback' => function($param){return is_numeric($param);}) ),
            'permission_callback' => array( $this, 'check_write_permission' ),
        ));

        // GET /wp-json/acrocrm/v1/reminders
        register_rest_route( $this->namespace, '/reminders', array(
            'methods'             => WP_REST_Server::READABLE,
            'callback'            => array( $this, 'get_reminders' ),
            'permission_callback' => array( $this, 'check_permission' ),
        ));

        // POST /wp-json/acrocrm/v1/clients/{id}/reminders
        register_rest_route( $this->namespace, '/clients/(?P<id>\d+)/reminders', array(
            'methods'             => WP_REST_Server::CREATABLE,
            'callback'            => array( $this, 'create_reminder' ),
            'args'                => array( 'id' => array('validate_callback' => function($param){return is_numeric($param);}) ),
            'permission_callback' => array( $this, 'check_write_permission' ),
        ));

        // GET /wp-json/acrocrm/v1/clients/{id}/reminders
        register_rest_route( $this->namespace, '/clients/(?P<id>\d+)/reminders', array(
            'methods'             => WP_REST_Server::READABLE,
            'callback'            => array( $this, 'get_client_reminders' ),
            'args'                => array( 'id' => array('validate_callback' => function($param){return is_numeric($param);}) ),
            'permission_callback' => array( $this, 'check_permission' ),
        ));

        // PUT /wp-json/acrocrm/v1/reminders/{id}
        register_rest_route( $this->namespace, '/reminders/(?P<id>\d+)', array(
            'methods'             => WP_REST_Server::EDITABLE,
            'callback'            => array( $this, 'update_reminder' ),
            'args'                => array( 'id' => array('validate_callback' => function($param){return is_numeric($param);}) ),
            'permission_callback' => array( $this, 'check_write_permission' ),
        ));

        // PUT /wp-json/acrocrm/v1/reminders/{id}/status
        register_rest_route( $this->namespace, '/reminders/(?P<id>\d+)/status', array(
            'methods'             => WP_REST_Server::EDITABLE,
            'callback'            => array( $this, 'update_reminder_status' ),
            'args'                => array( 'id' => array('validate_callback' => function($param){return is_numeric($param);}) ),
            'permission_callback' => array( $this, 'check_write_permission' ),
        ));

        // PUT /wp-json/acrocrm/v1/users/(?P<id>\d+)/password
        register_rest_route( $this->namespace, '/users/(?P<id>\d+)/password', array(
            'methods'             => WP_REST_Server::EDITABLE,
            'callback'            => array( $this, 'update_user_password' ),
            'args'                => array( 'id' => array('validate_callback' => function($param){return is_numeric($param);}) ),
            'permission_callback' => array( $this, 'check_write_permission' ),
        ));

        // GET /wp-json/acrocrm/v1/settings
        register_rest_route( $this->namespace, '/settings', array(
            'methods'             => WP_REST_Server::READABLE,
            'callback'            => array( $this, 'get_settings' ),
            'permission_callback' => array( $this, 'check_permission' ),
        ));

        // POST /wp-json/acrocrm/v1/settings
        register_rest_route( $this->namespace, '/settings', array(
            'methods'             => WP_REST_Server::CREATABLE,
            'callback'            => array( $this, 'save_settings' ),
            'permission_callback' => array( $this, 'check_write_permission' ),
        ));

        // POST /wp-json/acrocrm/v1/license
        register_rest_route( $this->namespace, '/license', array(
            'methods'             => WP_REST_Server::CREATABLE,
            'callback'            => array( $this, 'save_license' ),
            'permission_callback' => array( $this, 'check_admin_permission' ),
        ));

        // DELETE /wp-json/acrocrm/v1/license
        register_rest_route( $this->namespace, '/license', array(
            'methods'             => WP_REST_Server::DELETABLE,
            'callback'            => array( $this, 'revoke_license' ),
            'permission_callback' => array( $this, 'check_admin_permission' ),
        ));

        // GET /wp-json/acrocrm/v1/reports
        register_rest_route( $this->namespace, '/reports', array(
            'methods'             => WP_REST_Server::READABLE,
            'callback'            => array( $this, 'get_reports' ),
            'permission_callback' => array( $this, 'check_permission' ),
        ));

        // GET /wp-json/acrocrm/v1/clients/export
        register_rest_route( $this->namespace, '/clients/export', array(
            'methods'             => WP_REST_Server::READABLE,
            'callback'            => array( $this, 'export_clients' ),
            'permission_callback' => array( $this, 'check_manager_permission' ),
        ));

        // GET /wp-json/acrocrm/v1/users
        register_rest_route( $this->namespace, '/users', array(
            'methods'             => WP_REST_Server::READABLE,
            'callback'            => array( $this, 'get_acro_users' ),
            'permission_callback' => array( $this, 'check_permission' ),
        ));

        // POST /wp-json/acrocrm/v1/users
        register_rest_route( $this->namespace, '/users', array(
            'methods'             => WP_REST_Server::CREATABLE,
            'callback'            => array( $this, 'create_acro_user' ),
            'permission_callback' => array( $this, 'check_write_permission' ),
        ));

        // DELETE /wp-json/acrocrm/v1/users/{id}
        register_rest_route( $this->namespace, '/users/(?P<id>\d+)', array(
            'methods'             => WP_REST_Server::DELETABLE,
            'callback'            => array( $this, 'delete_acro_user' ),
            'permission_callback' => array( $this, 'check_write_permission' ),
        ));

        // PUT /wp-json/acrocrm/v1/users/{id}
        register_rest_route( $this->namespace, '/users/(?P<id>\d+)', array(
            'methods'             => WP_REST_Server::EDITABLE,
            'callback'            => array( $this, 'update_acro_user' ),
            'permission_callback' => array( $this, 'check_write_permission' ),
        ));

        register_rest_route( $this->namespace, '/public/capture', array(
            'methods'             => WP_REST_Server::CREATABLE,
            'callback'            => array( $this, 'public_capture' ),
            'permission_callback' => '__return_true',
        ));

        register_rest_route( $this->namespace, '/settings/logo', array(
            'methods'             => WP_REST_Server::CREATABLE,
            'callback'            => array( $this, 'upload_logo' ),
            'permission_callback' => array( $this, 'check_write_permission' ),
        ));

        // ERP - Dashboard
        register_rest_route($this->namespace, '/erp-dashboard', array(
            'methods' => 'GET',
            'callback' => array($this, 'get_erp_dashboard_data'),
            'permission_callback' => array($this, 'check_permission')
        ));

        // ERP - Profissionais
        register_rest_route($this->namespace, '/pros', array(
            'methods' => 'GET',
            'callback' => array($this, 'get_pros'),
            'permission_callback' => array($this, 'check_permission')
        ));
        register_rest_route($this->namespace, '/pros', array(
            'methods' => 'POST',
            'callback' => array($this, 'create_pro'),
            'permission_callback' => array($this, 'check_write_permission')
        ));

        // ERP - Serviços
        register_rest_route($this->namespace, '/services', array(
            'methods' => 'GET',
            'callback' => array($this, 'get_services'),
            'permission_callback' => array($this, 'check_permission')
        ));
        register_rest_route($this->namespace, '/services', array(
            'methods' => 'POST',
            'callback' => array($this, 'create_service'),
            'permission_callback' => array($this, 'check_write_permission')
        ));

        // ERP - Ordens de Serviço (OS)
        register_rest_route($this->namespace, '/os', array(
            'methods' => 'GET',
            'callback' => array($this, 'get_os_list'),
            'permission_callback' => array($this, 'check_permission')
        ));
        register_rest_route($this->namespace, '/os', array(
            'methods' => 'POST',
            'callback' => array($this, 'create_os'),
            'permission_callback' => array($this, 'check_write_permission')
        ));
        register_rest_route($this->namespace, '/os/(?P<id>\d+)/status', array(
            'methods' => 'POST',
            'callback' => array($this, 'update_os_status'),
            'permission_callback' => array($this, 'check_write_permission')
        ));
        register_rest_route($this->namespace, '/os/(?P<id>\d+)/tasks', array(
            'methods' => 'GET',
            'callback' => array($this, 'get_os_tasks'),
            'permission_callback' => array($this, 'check_permission')
        ));
        register_rest_route($this->namespace, '/os/(?P<id>\d+)/tasks', array(
            'methods' => 'POST',
            'callback' => array($this, 'update_os_tasks'),
            'permission_callback' => array($this, 'check_write_permission')
        ));

        // ERP - Contratos / Recorrência
        register_rest_route($this->namespace, '/contracts', array(
            'methods' => 'GET',
            'callback' => array($this, 'get_contracts'),
            'permission_callback' => array($this, 'check_permission')
        ));
        register_rest_route($this->namespace, '/contracts', array(
            'methods' => 'POST',
            'callback' => array($this, 'create_contract'),
            'permission_callback' => array($this, 'check_write_permission')
        ));
        register_rest_route($this->namespace, '/contracts/(?P<id>\d+)', array(
            'methods' => 'PUT',
            'callback' => array($this, 'update_contract'),
            'permission_callback' => array($this, 'check_write_permission')
        ));
        register_rest_route($this->namespace, '/contracts/(?P<id>\d+)', array(
            'methods' => 'DELETE',
            'callback' => array($this, 'delete_contract'),
            'permission_callback' => array($this, 'check_write_permission')
        ));
        register_rest_route($this->namespace, '/contracts/cron', array(
            'methods' => 'POST',
            'callback' => array($this, 'run_contracts_billing_cron'),
            'permission_callback' => array($this, 'check_write_permission')
        ));

        // ERP - Financeiro
        register_rest_route($this->namespace, '/finance', array(
            'methods' => 'GET',
            'callback' => array($this, 'get_finance_transactions'),
            'permission_callback' => array($this, 'check_permission')
        ));
        register_rest_route($this->namespace, '/finance', array(
            'methods' => 'POST',
            'callback' => array($this, 'create_finance_transaction'),
            'permission_callback' => array($this, 'check_write_permission')
        ));
        register_rest_route($this->namespace, '/finance/batch-action', array(
            'methods' => 'POST',
            'callback' => array($this, 'execute_finance_batch_action'),
            'permission_callback' => array($this, 'check_write_permission')
        ));
        
        // Contas a Pagar (Bills Payable)
        register_rest_route($this->namespace, '/bills', array(
            'methods' => 'GET',
            'callback' => array($this, 'get_bills_payable'),
            'permission_callback' => array($this, 'check_permission')
        ));
        register_rest_route($this->namespace, '/bills', array(
            'methods' => 'POST',
            'callback' => array($this, 'create_bill_payable'),
            'permission_callback' => array($this, 'check_write_permission')
        ));
        register_rest_route($this->namespace, '/bills/(?P<id>\d+)', array(
            'methods' => 'DELETE',
            'callback' => array($this, 'delete_bill_payable'),
            'permission_callback' => array($this, 'check_write_permission')
        ));
        register_rest_route($this->namespace, '/bills/(?P<id>\d+)', array(
            'methods' => 'PUT',
            'callback' => array($this, 'update_bill_payable'),
            'permission_callback' => array($this, 'check_write_permission')
        ));
        register_rest_route($this->namespace, '/bills/(?P<id>\d+)/pay', array(
            'methods' => 'PUT',
            'callback' => array($this, 'pay_bill_payable'),
            'permission_callback' => array($this, 'check_write_permission')
        ));
        register_rest_route($this->namespace, '/bills/(?P<id>\d+)/revert', array(
            'methods' => 'PUT',
            'callback' => array($this, 'revert_bill_payable'),
            'permission_callback' => array($this, 'check_write_permission')
        ));
    }

    public function check_permission() {
        return current_user_can( 'acrocrm_access' ) || current_user_can( 'manage_options' );
    }

    public function check_write_permission() {
        if ( ! current_user_can( 'acrocrm_access' ) && ! current_user_can( 'manage_options' ) ) {
            return false;
        }
        $license_manager = new AcroCRM_License();
        if ( ! $license_manager->is_active() ) {
            return new WP_Error( 'license_inactive', 'Sua licença está inativa. O sistema está em modo leitura.', array( 'status' => 403 ) );
        }
        return true;
    }

    public function check_admin_permission() {
        return current_user_can( 'manage_options' );
    }

    public function check_manager_permission() {
        if ( current_user_can( 'manage_options' ) ) return true;
        $user = wp_get_current_user();
        if ( in_array( 'acro_manager', (array) $user->roles ) ) return true;
        return false;
    }

    public function get_settings( WP_REST_Request $request ) {
        $default_permissions = array(
            'administrator' => array(
                'label' => 'Administrador',
                'access' => array(
                    'kanban' => true, 'clients' => true, 'reports' => true, 'settings' => true, 'license' => true
                )
            ),
            'acro_manager' => array(
                'label' => 'Gerente',
                'access' => array(
                    'kanban' => true, 'clients' => true, 'reports' => true, 'settings' => true, 'license' => false
                )
            ),
            'acro_dev' => array(
                'label' => 'Desenvolvedor',
                'access' => array(
                    'kanban' => true, 'clients' => true, 'reports' => false, 'settings' => false, 'license' => false
                )
            )
        );

        $saved_permissions = get_option( 'acro_user_permissions', array() );
        $permissions = array_replace_recursive( $default_permissions, $saved_permissions );

        $settings = array(
            'wpp_active' => get_option( 'acro_wpp_active', '0' ) === '1',
            'wpp_phone'  => get_option( 'acro_wpp_phone', '' ),
            'wpp_cta'    => get_option( 'acro_wpp_cta', 'Fale com um Desenvolvedor' ),
            'wpp_msg'    => get_option( 'acro_wpp_msg', 'Olá, vi o site e gostaria de um orçamento para meu projeto:' ),
            'whitelabel_logo' => get_option( 'acro_whitelabel_logo', '' ),
            'theme_mode'      => get_option( 'acro_theme_mode', 'dark' ),
            'wpp_templates'   => get_option( 'acro_wpp_templates', array() ),
            'project_types'   => get_option( 'acro_project_types', array('SaaS / Web App', 'Mobile App', 'E-commerce', 'API / Backend', 'Landing Page', 'Consultoria') ),
            'permissions' => $permissions
        );
        return rest_ensure_response( $settings );
    }

    public function save_settings( WP_REST_Request $request ) {
        if ( $request->has_param( 'wpp_active' ) ) {
            update_option( 'acro_wpp_active', $request->get_param( 'wpp_active' ) ? '1' : '0' );
            update_option( 'acro_wpp_phone', sanitize_text_field( $request->get_param( 'wpp_phone' ) ) );
            update_option( 'acro_wpp_cta', sanitize_text_field( $request->get_param( 'wpp_cta' ) ) );
            update_option( 'acro_wpp_msg', sanitize_textarea_field( $request->get_param( 'wpp_msg' ) ) );
        }

        if ( $request->has_param( 'wpp_templates' ) ) {
            $templates = $request->get_param( 'wpp_templates' );
            if ( is_array( $templates ) ) {
                update_option( 'acro_wpp_templates', $templates );
            }
        }

        if ( $request->has_param( 'whitelabel_logo' ) ) {
            update_option( 'acro_whitelabel_logo', esc_url_raw( $request->get_param( 'whitelabel_logo' ) ) );
        }
        if ( $request->has_param( 'theme_mode' ) ) {
            update_option( 'acro_theme_mode', sanitize_text_field( $request->get_param( 'theme_mode' ) ) );
        }
        if ( $request->has_param( 'project_types' ) ) {
            $types = $request->get_param( 'project_types' );
            if ( is_array( $types ) ) {
                update_option( 'acro_project_types', array_map( 'sanitize_text_field', $types ) );
            }
        }

        if ( $request->has_param( 'permissions' ) ) {
            $permissions = $request->get_param( 'permissions' );
            $clean_perms = array();
            foreach ($permissions as $role => $data) {
                if (isset($data['access']) && is_array($data['access'])) {
                    $clean_perms[$role] = array(
                        'label' => sanitize_text_field($data['label']),
                        'access' => array_map('boolval', $data['access'])
                    );
                }
            }
            update_option( 'acro_user_permissions', $clean_perms );
        }

        return rest_ensure_response( array( 'success' => true ) );
    }

    public function create_client( WP_REST_Request $request ) {
        global $wpdb;
        $name = sanitize_text_field( $request->get_param( 'name' ) );
        $email = sanitize_email( $request->get_param( 'email' ) );
        $phone = sanitize_text_field( $request->get_param( 'phone' ) );
        $company = sanitize_text_field( $request->get_param( 'company' ) );
        $role_title = sanitize_text_field( $request->get_param( 'role_title' ) );
        $segment = sanitize_text_field( $request->get_param( 'segment' ) );

        $wpdb->insert($wpdb->prefix . 'acro_clients', array(
            'name' => $name, 'email' => $email, 'phone' => $phone, 'company' => $company, 
            'role_title' => $role_title, 'segment' => $segment, 'created_at' => current_time('mysql')
        ));
        $client_id = $wpdb->insert_id;

        $wpdb->insert($wpdb->prefix . 'acro_leads', array(
            'client_id' => $client_id,
            'status' => 'lead_captado',
            'temperature' => sanitize_text_field($request->get_param('temperature')) ?: 'morno',
            'value' => floatval($request->get_param('value')),
            'project_type' => sanitize_text_field($request->get_param('project_type')),
            'tech_stack' => sanitize_text_field($request->get_param('tech_stack')),
            'estimated_hours' => intval($request->get_param('estimated_hours')),
            'project_desc' => sanitize_textarea_field($request->get_param('project_desc')),
            'is_active' => $request->has_param('is_active') ? intval($request->get_param('is_active')) : 1,
            'owner_id' => $this->get_round_robin_owner(),
            'created_at' => current_time('mysql')
        ));

        return rest_ensure_response( array( 'success' => true, 'id' => $client_id ) );
    }

    public function update_client( WP_REST_Request $request ) {
        global $wpdb;
        $id = $request->get_param( 'id' );
        
        $client_data = array();
        if($request->has_param('name')) $client_data['name'] = sanitize_text_field($request->get_param('name'));
        if($request->has_param('email')) $client_data['email'] = sanitize_email($request->get_param('email'));
        if($request->has_param('phone')) $client_data['phone'] = sanitize_text_field($request->get_param('phone'));
        if($request->has_param('company')) $client_data['company'] = sanitize_text_field($request->get_param('company'));
        if($request->has_param('role_title')) $client_data['role_title'] = sanitize_text_field($request->get_param('role_title'));
        if($request->has_param('segment')) $client_data['segment'] = sanitize_text_field($request->get_param('segment'));
        
        if(!empty($client_data)) {
            $wpdb->update($wpdb->prefix . 'acro_clients', $client_data, array('id' => $id));
        }

        // Update lead associated with this client
        $lead = $wpdb->get_row($wpdb->prepare("SELECT id FROM {$wpdb->prefix}acro_leads WHERE client_id = %d LIMIT 1", $id));
        if($lead) {
            $lead_data = array('updated_at' => current_time('mysql'));
            if($request->has_param('value')) $lead_data['value'] = floatval($request->get_param('value'));
            if($request->has_param('temperature')) $lead_data['temperature'] = sanitize_text_field($request->get_param('temperature'));
            if($request->has_param('project_type')) $lead_data['project_type'] = sanitize_text_field($request->get_param('project_type'));
            if($request->has_param('tech_stack')) $lead_data['tech_stack'] = sanitize_text_field($request->get_param('tech_stack'));
            if($request->has_param('estimated_hours')) $lead_data['estimated_hours'] = intval($request->get_param('estimated_hours'));
            if($request->has_param('project_desc')) $lead_data['project_desc'] = sanitize_textarea_field($request->get_param('project_desc'));
            if($request->has_param('is_active')) $lead_data['is_active'] = intval($request->get_param('is_active'));
            
            $wpdb->update($wpdb->prefix . 'acro_leads', $lead_data, array('id' => $lead->id));
        }

        return rest_ensure_response( array( 'success' => true ) );
    }

    public function save_license( WP_REST_Request $request ) {
        $license_manager = new AcroCRM_License();
        $key = sanitize_text_field( $request->get_param( 'license_key' ) );
        $activated = $license_manager->activate( $key );
        return rest_ensure_response( array( 'success' => $activated, 'status' => $activated ? 'active' : 'expired' ) );
    }

    public function revoke_license( WP_REST_Request $request ) {
        $license_manager = new AcroCRM_License();
        $license_manager->deactivate();
        return rest_ensure_response( array( 'success' => true ) );
    }

    public function get_reports( WP_REST_Request $request ) {
        global $wpdb;
        $table_leads = $wpdb->prefix . 'acro_leads';
        $table_clients = $wpdb->prefix . 'acro_clients';
        
        $stats = $wpdb->get_results("
            SELECT status, COUNT(*) as qty, SUM(value) as total_value
            FROM $table_leads
            GROUP BY status
        ");

        $channel_stats = $wpdb->get_results("
            SELECT channel, COUNT(*) as qty, SUM(value) as total_value
            FROM $table_leads
            GROUP BY channel
            ORDER BY qty DESC
        ");

        $activity_stats_raw = $wpdb->get_results("
            SELECT is_active, COUNT(*) as qty
            FROM $table_leads
            GROUP BY is_active
        ", OBJECT_K);
        
        $activity_stats = array(
            'active'   => isset($activity_stats_raw[1]) ? (int)$activity_stats_raw[1]->qty : 0,
            'inactive' => isset($activity_stats_raw[0]) ? (int)$activity_stats_raw[0]->qty : 0,
        );

        $history = $wpdb->get_results("
            SELECT DATE_FORMAT(created_at, '%M') as month, COUNT(*) as qty
            FROM $table_leads
            GROUP BY 1
            ORDER BY MIN(created_at) DESC
            LIMIT 6
        ");

        $temperature_stats = $wpdb->get_results("
            SELECT temperature, COUNT(*) as qty, SUM(value) as total_value
            FROM $table_leads
            GROUP BY temperature
            ORDER BY qty DESC
        ");

        $segment_stats = $wpdb->get_results("
            SELECT segment, COUNT(*) as qty
            FROM $table_clients
            WHERE segment != ''
            GROUP BY segment
            ORDER BY qty DESC
            LIMIT 5
        ");

        $project_type_stats = $wpdb->get_results("
            SELECT project_type, COUNT(*) as qty
            FROM $table_leads
            WHERE project_type != ''
            GROUP BY project_type
            ORDER BY qty DESC
            LIMIT 5
        ");

        $table_receivable = $wpdb->prefix . 'acro_accounts_receivable';
        $table_payable = $wpdb->prefix . 'acro_accounts_payable';
        
        $financial_history = array();
        for ($i = 5; $i >= 0; $i--) {
            $month_start = date('Y-m-01', strtotime("-$i months"));
            $month_end = date('Y-m-t', strtotime("-$i months"));
            
            $month_labels = array(
                '01' => 'Jan', '02' => 'Fev', '03' => 'Mar', '04' => 'Abr', '05' => 'Mai', '06' => 'Jun',
                '07' => 'Jul', '08' => 'Ago', '09' => 'Set', '10' => 'Out', '11' => 'Nov', '12' => 'Dez'
            );
            $m_num = date('m', strtotime($month_start));
            $y_num = date('y', strtotime($month_start));
            $month_label = (isset($month_labels[$m_num]) ? $month_labels[$m_num] : $m_num) . '/' . $y_num;
            
            $recebido = $wpdb->get_var($wpdb->prepare("
                SELECT SUM(value) 
                FROM {$table_receivable} 
                WHERE status = 'pago' AND payment_date BETWEEN %s AND %s
            ", $month_start . ' 00:00:00', $month_end . ' 23:59:59')) ?: 0;
            
            $pago = $wpdb->get_var($wpdb->prepare("
                SELECT SUM(value) 
                FROM {$table_payable} 
                WHERE status = 'pago' AND payment_date BETWEEN %s AND %s
            ", $month_start . ' 00:00:00', $month_end . ' 23:59:59')) ?: 0;
            
            $financial_history[] = array(
                'label' => $month_label,
                'recebido' => floatval($recebido),
                'pago' => floatval($pago)
            );
        }

        $table_contracts = $wpdb->prefix . 'acro_contracts';
        $periodicity_stats = $wpdb->get_results("
            SELECT periodicity, COUNT(*) as qty, SUM(value) as total_value
            FROM {$table_contracts}
            WHERE status = 'ativo'
            GROUP BY periodicity
        ");

        $table_os = $wpdb->prefix . 'acro_os';
        $tech_stats = $wpdb->get_results("
            SELECT p.post_title as tech_name, COUNT(o.id) as qty
            FROM {$table_os} o
            INNER JOIN {$wpdb->posts} p ON o.pro_id = p.ID
            WHERE o.status = 'concluida' AND p.post_type = 'acro_pro'
            GROUP BY o.pro_id
            ORDER BY qty DESC
            LIMIT 5
        ");

        return rest_ensure_response( array(
            'by_status'       => $stats,
            'by_channel'      => $channel_stats,
            'by_temperature'  => $temperature_stats,
            'by_segment'      => $segment_stats,
            'by_project_type' => $project_type_stats,
            'history'         => array_reverse($history),
            'activity'        => $activity_stats,
            'financial_history' => $financial_history,
            'by_periodicity' => $periodicity_stats,
            'by_tech' => $tech_stats,
            'generated_at'    => date('d/m/Y H:i'),
            'total_value'     => array_sum(array_column($stats, 'total_value'))
        ));
    }

    public function get_reminders( WP_REST_Request $request ) {
        global $wpdb;
        $query = "
            SELECT r.*, c.name, c.phone 
            FROM {$wpdb->prefix}acro_reminders r
            INNER JOIN {$wpdb->prefix}acro_clients c ON r.client_id = c.id
            WHERE r.status = 'pending'
            ORDER BY r.remind_at ASC
        ";
        $results = $wpdb->get_results( $query, ARRAY_A );
        return rest_ensure_response( $results ?: array() );
    }

    public function get_client_reminders( WP_REST_Request $request ) {
        global $wpdb;
        $client_id = $request->get_param( 'id' );
        $results = $wpdb->get_results( $wpdb->prepare("
            SELECT id, client_id, text_desc, remind_at, status, created_at
            FROM {$wpdb->prefix}acro_reminders
            WHERE client_id = %d AND status = 'pending'
            ORDER BY remind_at ASC
        ", $client_id), ARRAY_A );
        return rest_ensure_response( $results ?: array() );
    }

    public function update_reminder( WP_REST_Request $request ) {
        global $wpdb;
        $id       = $request->get_param( 'id' );
        $text_desc = sanitize_text_field( $request->get_param( 'text_desc' ) );
        $remind_at = sanitize_text_field( $request->get_param( 'remind_at' ) );
        $data = array();
        if ( $text_desc ) $data['text_desc'] = $text_desc;
        if ( $remind_at ) $data['remind_at'] = date('Y-m-d H:i:s', strtotime($remind_at));
        if ( empty($data) ) return new WP_Error( 'no_data', 'Nenhum dado para atualizar.', array('status' => 400) );
        $wpdb->update( $wpdb->prefix . 'acro_reminders', $data, array( 'id' => $id ) );
        return rest_ensure_response( array( 'success' => true ) );
    }

    public function create_reminder( WP_REST_Request $request ) {
        global $wpdb;
        $client_id = $request->get_param( 'id' );
        $text_desc = sanitize_text_field( $request->get_param( 'text_desc' ) );
        $remind_at = $request->get_param( 'remind_at' ); 
        if( empty($client_id) || empty($text_desc) || empty($remind_at) ) {
            return new WP_Error( 'invalid_data', 'Dados incompletos.', array('status' => 400) );
        }
        $formatted_date = date('Y-m-d H:i:s', strtotime($remind_at));
        $wpdb->insert(
            $wpdb->prefix . 'acro_reminders',
            array(
                'client_id' => intval($client_id),
                'remind_at' => $formatted_date,
                'text_desc' => $text_desc,
                'status'    => 'pending'
            )
        );
        return rest_ensure_response( array( 'success' => true, 'id' => $wpdb->insert_id ) );
    }

    public function update_reminder_status( WP_REST_Request $request ) {
        global $wpdb;
        $id = $request->get_param( 'id' );
        $status = sanitize_text_field( $request->get_param( 'status' ) );
        $new_time = sanitize_text_field( $request->get_param( 'new_time' ) );
        $data = array( 'status' => $status );
        if( $status === 'snoozed' && $new_time ) {
            $data['status'] = 'pending';
            $data['remind_at'] = $new_time;
        }
        $wpdb->update( $wpdb->prefix . 'acro_reminders', $data, array( 'id' => $id ) );
        return rest_ensure_response( array( 'success' => true ) );
    }

    public function get_client_timeline( WP_REST_Request $request ) {
        global $wpdb;
        $client_id = $request->get_param( 'id' );
        $results = $wpdb->get_results( $wpdb->prepare("
            SELECT id, client_id, type as interaction_type, content as description, author_id, created_at 
            FROM {$wpdb->prefix}acro_timeline
            WHERE client_id = %d
            ORDER BY created_at DESC
        ", $client_id), ARRAY_A );
        return rest_ensure_response( $results );
    }

    public function add_client_timeline( WP_REST_Request $request ) {
        global $wpdb;
        $client_id = $request->get_param( 'id' );
        $type = sanitize_text_field( $request->get_param( 'type' ) ) ?: 'nota';
        $description = wp_kses_post( $request->get_param( 'description' ) ); 
        if( empty($description) ) return new WP_Error( 'empty_desc', 'A observação não pode ser vazia.', array('status' => 400) );
        $wpdb->insert(
            $wpdb->prefix . 'acro_timeline',
            array(
                'client_id' => $client_id,
                'type' => $type,
                'content' => $description,
                'author_id' => get_current_user_id()
            )
        );
        $wpdb->update( $wpdb->prefix . 'acro_leads', array( 'updated_at' => current_time('mysql') ), array( 'client_id' => $client_id ) );
        return rest_ensure_response( array( 'success' => true ) );
    }

    public function get_clients( WP_REST_Request $request ) {
        global $wpdb;
        $table_clients = $wpdb->prefix . 'acro_clients';
        $table_leads   = $wpdb->prefix . 'acro_leads';

        $page = (int) $request->get_param('page') ?: 1;
        $per_page = (int) $request->get_param('per_page') ?: 10;
        $search = $request->get_param('search') ?: '';
        $status_filter = $request->get_param('status_filter') ?: 'all';
        $offset = ($page - 1) * $per_page;

        $where = "WHERE 1=1";
        if ( !empty($search) ) {
            $search_val = $wpdb->esc_like($search);
            $where .= $wpdb->prepare( " AND (c.name LIKE %s OR c.email LIKE %s OR c.company LIKE %s)", "%$search_val%", "%$search_val%", "%$search_val%" );
        }
        if ( $status_filter === 'active' ) {
            $where .= " AND l.is_active = 1";
        } elseif ( $status_filter === 'inactive' ) {
            $where .= " AND l.is_active = 0";
        }

        if ( ! current_user_can( 'manage_options' ) ) {
            $user = wp_get_current_user();
            if ( in_array( 'acro_dev', (array) $user->roles ) ) {
                $where .= $wpdb->prepare(" AND l.owner_id = %d", $user->ID);
            }
        }

        $total_items = $wpdb->get_var("SELECT COUNT(DISTINCT c.id) FROM $table_clients c LEFT JOIN $table_leads l ON c.id = l.client_id $where");
        $results = $wpdb->get_results($wpdb->prepare("
            SELECT c.*, l.id as lead_id, l.status as current_status, l.value as lead_value, l.is_active, 
                   l.project_type, l.tech_stack, l.estimated_hours, l.project_desc, l.temperature,
                   l.owner_id, u.display_name as owner_name
            FROM $table_clients c
            LEFT JOIN $table_leads l ON c.id = l.client_id
            LEFT JOIN {$wpdb->users} u ON l.owner_id = u.ID
            $where
            GROUP BY c.id
            ORDER BY c.created_at DESC
            LIMIT %d OFFSET %d
        ", $per_page, $offset), ARRAY_A);

        return rest_ensure_response( array(
            'clients' => $results,
            'total' => (int)$total_items,
            'total_pages' => ceil($total_items / $per_page)
        ));
    }

    public function get_leads( WP_REST_Request $request ) {
        global $wpdb;
        $table_leads = $wpdb->prefix . 'acro_leads';
        $table_clients = $wpdb->prefix . 'acro_clients';
        $table_users = $wpdb->users;

        $where = "WHERE 1=1";
        if ( ! current_user_can( 'manage_options' ) ) {
            $user = wp_get_current_user();
            if ( in_array( 'acro_dev', (array) $user->roles ) ) {
                $where .= $wpdb->prepare(" AND l.owner_id = %d", $user->ID);
            }
        }

        $results = $wpdb->get_results("
            SELECT l.*, c.name, c.phone, c.email, c.company, c.logo_url, u.display_name as owner_name
            FROM $table_leads l
            LEFT JOIN $table_clients c ON l.client_id = c.id
            LEFT JOIN $table_users u ON l.owner_id = u.ID
            $where
            ORDER BY l.updated_at DESC
        ", ARRAY_A);

        $kanban_data = array(
            'captacao' => array(
                'lead_captado' => array(),
                'contato_realizado' => array(),
                'qualificado' => array()
            ),
            'comercial' => array(
                'proposta_enviada' => array(),
                'reuniao_demo' => array(),
                'em_negociacao' => array()
            ),
            'fechamento' => array(
                'contrato_aceito' => array(),
                'desenvolvimento' => array(),
                'projeto_entregue' => array()
            ),
            'perdidos' => array(
                'perdido' => array()
            )
        );

        foreach($results as $row) {
            $status = $row['status'];
            $formattedLead = array(
                'id' => (string)$row['id'],
                'client_id' => (string)$row['client_id'],
                'name' => $row['name'] ?: 'Sem Nome',
                'company' => $row['company'],
                'phone' => $row['phone'],
                'email' => $row['email'],
                'value' => (float)$row['value'],
                'temperature' => $row['temperature'],
                'project_type' => $row['project_type'],
                'tech_stack' => $row['tech_stack'],
                'estimated_hours' => $row['estimated_hours'],
                'project_desc' => $row['project_desc'],
                'logo_url' => $row['logo_url'],
                'status_slug' => $status,
                'owner_id' => (int)$row['owner_id'],
                'owner_name' => $row['owner_name'] ?: 'Sem Atribuição',
                'is_active' => (int)$row['is_active'],
                'created_at' => $row['created_at'],
                'updated_at' => $row['updated_at']
            );

            $found = false;
            foreach(['captacao','comercial','fechamento','perdidos'] as $funil) {
                if(isset($kanban_data[$funil][$status])) {
                    $kanban_data[$funil][$status][] = $formattedLead;
                    $found = true;
                    break;
                }
            }
            if(!$found) $kanban_data['captacao']['lead_captado'][] = $formattedLead;
        }

        return rest_ensure_response( $kanban_data );
    }

    public function update_lead_status( WP_REST_Request $request ) {
        global $wpdb;
        $id = $request->get_param( 'id' );
        $new_status = sanitize_text_field( $request->get_param( 'status' ) );
        $wpdb->update( $wpdb->prefix . 'acro_leads', array( 'status' => $new_status, 'updated_at' => current_time('mysql') ), array( 'id' => $id ) );
        
        $lead = $wpdb->get_row($wpdb->prepare("SELECT client_id FROM {$wpdb->prefix}acro_leads WHERE id = %d", $id));
        if($lead) {
            $wpdb->insert($wpdb->prefix . 'acro_timeline', array(
                'client_id' => $lead->client_id,
                'type' => 'log',
                'content' => "🎯 Mudança de Estágio: " . strtoupper(str_replace('_', ' ', $new_status)),
                'author_id' => get_current_user_id()
            ));

            if ($new_status === 'proposta_enviada') {
                $client = $wpdb->get_row($wpdb->prepare("SELECT name, email FROM {$wpdb->prefix}acro_clients WHERE id = %d", $lead->client_id));
                if ($client && !empty($client->email)) {
                    $settings = get_option('acrocrm_settings', array());
                    $company_name = isset($settings['company_name']) && $settings['company_name'] ? $settings['company_name'] : get_bloginfo('name');
                    $logo = isset($settings['company_logo']) ? $settings['company_logo'] : '';

                    $subject = "Sua Proposta está em elaboração - $company_name";
                    $message = "
                    <div style='font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 8px;'>
                        " . ($logo ? "<img src='$logo' style='max-height: 50px; margin-bottom: 20px;' />" : "<h2>$company_name</h2>") . "
                        <p>Olá <strong>{$client->name}</strong>,</p>
                        <p>Este é um aviso automático para informar que nossa equipe já está trabalhando na elaboração da sua Proposta Comercial detalhada.</p>
                        <p>Estamos analisando as suas necessidades para apresentar as melhores soluções e estimativas precisas.</p>
                        <p>Em breve, entraremos em contato para apresentar a proposta.</p>
                        <p style='margin-top: 30px; font-size: 12px; color: #888;'>Atenciosamente,<br>Equipe $company_name</p>
                    </div>
                    ";
                    $headers = array('Content-Type: text/html; charset=UTF-8');
                    wp_mail($client->email, $subject, $message, $headers);

                    $wpdb->insert($wpdb->prefix . 'acro_timeline', array(
                        'client_id' => $lead->client_id,
                        'type' => 'email',
                        'content' => "✉️ Automação: E-mail de Proposta enviado para {$client->email}",
                        'author_id' => get_current_user_id()
                    ));
                }
            }
        }
        return rest_ensure_response( array( 'success' => true ) );
    }

    public function create_lead( WP_REST_Request $request ) {
        global $wpdb;
        $name = sanitize_text_field( $request->get_param( 'name' ) );
        $email = sanitize_email( $request->get_param( 'email' ) );
        $phone = sanitize_text_field( $request->get_param( 'phone' ) );
        $company = sanitize_text_field( $request->get_param( 'company' ) );
        $role_title = sanitize_text_field( $request->get_param( 'role_title' ) );
        $segment = sanitize_text_field( $request->get_param( 'segment' ) );
        
        $wpdb->insert($wpdb->prefix . 'acro_clients', array(
            'name' => $name, 'email' => $email, 'phone' => $phone, 'company' => $company, 'role_title' => $role_title, 'segment' => $segment, 'created_at' => current_time('mysql')
        ));
        $client_id = $wpdb->insert_id;

        $wpdb->insert($wpdb->prefix . 'acro_leads', array(
            'client_id' => $client_id,
            'status' => sanitize_text_field($request->get_param('status')) ?: 'lead_captado',
            'temperature' => sanitize_text_field($request->get_param('temperature')) ?: 'morno',
            'value' => floatval($request->get_param('value')),
            'channel' => sanitize_text_field($request->get_param('channel')) ?: 'Direto',
            'project_type' => sanitize_text_field($request->get_param('project_type')),
            'tech_stack' => sanitize_text_field($request->get_param('tech_stack')),
            'estimated_hours' => intval($request->get_param('estimated_hours')),
            'project_desc' => sanitize_textarea_field($request->get_param('project_desc')),
            'owner_id' => $this->get_round_robin_owner(),
            'created_at' => current_time('mysql')
        ));

        self::send_lead_notification(array('name' => $name, 'phone' => $phone, 'email' => $email, 'company' => $company));
        return rest_ensure_response( array( 'success' => true, 'lead_id' => $wpdb->insert_id ) );
    }

    public function update_lead( WP_REST_Request $request ) {
        global $wpdb;
        $id = $request->get_param( 'id' );
        $lead = $wpdb->get_row($wpdb->prepare("SELECT client_id FROM {$wpdb->prefix}acro_leads WHERE id = %d", $id));
        if(!$lead) return new WP_Error('not_found', 'Lead não encontrado', array('status' => 404));

        $client_data = array();
        if($request->has_param('name')) $client_data['name'] = sanitize_text_field($request->get_param('name'));
        if($request->has_param('email')) $client_data['email'] = sanitize_email($request->get_param('email'));
        if($request->has_param('phone')) $client_data['phone'] = sanitize_text_field($request->get_param('phone'));
        if($request->has_param('company')) $client_data['company'] = sanitize_text_field($request->get_param('company'));
        if($request->has_param('logo_url')) $client_data['logo_url'] = $request->get_param('logo_url'); // Can be base64
        if(!empty($client_data)) $wpdb->update($wpdb->prefix . 'acro_clients', $client_data, array('id' => $lead->client_id));

        $lead_data = array('updated_at' => current_time('mysql'));
        if($request->has_param('value')) $lead_data['value'] = floatval($request->get_param('value'));
        if($request->has_param('temperature')) $lead_data['temperature'] = sanitize_text_field($request->get_param('temperature'));
        if($request->has_param('project_type')) $lead_data['project_type'] = sanitize_text_field($request->get_param('project_type'));
        if($request->has_param('tech_stack')) $lead_data['tech_stack'] = sanitize_text_field($request->get_param('tech_stack'));
        if($request->has_param('estimated_hours')) $lead_data['estimated_hours'] = intval($request->get_param('estimated_hours'));
        if($request->has_param('project_desc')) $lead_data['project_desc'] = sanitize_textarea_field($request->get_param('project_desc'));
        if($request->has_param('is_active')) $lead_data['is_active'] = intval($request->get_param('is_active'));
        if($request->has_param('owner_id')) $lead_data['owner_id'] = intval($request->get_param('owner_id'));
        
        $wpdb->update($wpdb->prefix . 'acro_leads', $lead_data, array('id' => $id));
        return rest_ensure_response( array( 'success' => true ) );
    }

    public function delete_lead( WP_REST_Request $request ) {
        global $wpdb;
        $wpdb->delete($wpdb->prefix . 'acro_leads', array('id' => $request->get_param('id')));
        return rest_ensure_response( array( 'success' => true ) );
    }

    public function get_lead( WP_REST_Request $request ) {
        global $wpdb;
        $row = $wpdb->get_row($wpdb->prepare("
            SELECT l.*, c.name, c.email, c.phone, c.company, c.role_title, c.segment, c.notes as client_notes, c.logo_url
            FROM {$wpdb->prefix}acro_leads l
            INNER JOIN {$wpdb->prefix}acro_clients c ON l.client_id = c.id
            WHERE l.id = %d
        ", $request->get_param('id')), ARRAY_A);
        return $row ? rest_ensure_response($row) : new WP_Error('not_found', 'Lead não encontrado', array('status' => 404));
    }

    public function get_acro_users() {
        $users = get_users(array('role__in' => array('administrator', 'acro_manager', 'acro_dev')));
        $res = array();
        foreach($users as $u) {
            $res[] = array('id' => $u->ID, 'name' => $u->display_name, 'email' => $u->user_email, 'role' => reset($u->roles), 'avatar' => get_avatar_url($u->ID));
        }
        return rest_ensure_response($res);
    }

    public function create_acro_user( WP_REST_Request $request ) {
        $id = wp_insert_user(array(
            'user_login' => $request->get_param('email'), 'user_email' => $request->get_param('email'), 'user_pass' => $request->get_param('password'), 'display_name' => $request->get_param('name'), 'role' => $request->get_param('role')
        ));
        return is_wp_error($id) ? $id : rest_ensure_response(array('success' => true, 'id' => $id));
    }

    public function update_acro_user( WP_REST_Request $request ) {
        $id = $request->get_param('id');
        $user_data = array('ID' => $id);
        
        if($request->has_param('name')) $user_data['display_name'] = sanitize_text_field($request->get_param('name'));
        if($request->get_param('password')) $user_data['user_pass'] = $request->get_param('password');
        
        $updated = wp_update_user($user_data);
        if(is_wp_error($updated)) return $updated;
        
        if($request->has_param('role')) {
            $u = get_userdata($id);
            if($u) $u->set_role($request->get_param('role'));
        }
        
        return rest_ensure_response(array('success' => true));
    }

    public function delete_acro_user( WP_REST_Request $request ) {
        require_once ABSPATH . 'wp-admin/includes/user.php';
        wp_delete_user($request->get_param('id'));
        return rest_ensure_response(array('success' => true));
    }

    public function update_user_password( WP_REST_Request $request ) {
        wp_set_password($request->get_param('password'), $request->get_param('id'));
        return rest_ensure_response(array('success' => true));
    }

    public function export_clients() {
        global $wpdb;
        $results = $wpdb->get_results("SELECT c.*, l.status, l.value FROM {$wpdb->prefix}acro_clients c LEFT JOIN {$wpdb->prefix}acro_leads l ON c.id = l.client_id", ARRAY_A);
        header('Content-Type: text/csv');
        header('Content-Disposition: attachment; filename=acrocrm-clients.csv');
        $out = fopen('php://output', 'w');
        fputcsv($out, array('Nome', 'Email', 'Telefone', 'Empresa', 'Cargo', 'Segmento', 'Status', 'Valor'));
        foreach($results as $r) fputcsv($out, array($r['name'], $r['email'], $r['phone'], $r['company'], $r['role_title'], $r['segment'], $r['status'], $r['value']));
        fclose($out);
        exit;
    }

    public function public_capture( WP_REST_Request $request ) {
        global $wpdb;
        
        // Honeypot Check (Anti-Spam)
        if ( ! empty($request->get_param('acro_hp_field')) ) {
            return new WP_Error('spam_detected', 'Bot detected', array('status' => 403));
        }

        $name = sanitize_text_field($request->get_param('name') ?: 'Interessado Site');
        $wpdb->insert($wpdb->prefix . 'acro_clients', array('name' => $name, 'phone' => sanitize_text_field($request->get_param('phone')), 'created_at' => current_time('mysql')));
        $cid = $wpdb->insert_id;
        $wpdb->insert($wpdb->prefix . 'acro_leads', array('client_id' => $cid, 'status' => 'lead_captado', 'project_desc' => sanitize_text_field($request->get_param('message')), 'channel' => 'Website', 'created_at' => current_time('mysql')));
        return rest_ensure_response(array('success' => true));
    }

    public function upload_logo( WP_REST_Request $request ) {
        if ( ! function_exists( 'wp_handle_upload' ) ) {
            require_once( ABSPATH . 'wp-admin/includes/file.php' );
        }

        $files = $request->get_file_params();
        if ( empty( $files['logo'] ) ) {
            return new WP_Error( 'no_file', 'Nenhum arquivo enviado.', array( 'status' => 400 ) );
        }

        $upload = wp_handle_upload( $files['logo'], array( 'test_form' => false ) );

        if ( ! empty( $upload['error'] ) ) {
            return new WP_Error( 'upload_error', $upload['error'], array( 'status' => 500 ) );
        }

        update_option( 'acro_whitelabel_logo', $upload['url'] );

        return rest_ensure_response( array(
            'success' => true,
            'url'     => $upload['url']
        ));
    }

    public static function send_lead_notification( $data ) {
        $to = get_option( 'admin_email' );
        $subject = '🚀 Novo Lead: ' . $data['name'];
        $msg = "Novo lead captado:\n\nNome: {$data['name']}\nEmail: {$data['email']}\nEmpresa: {$data['company']}\nTelefone: {$data['phone']}\n\nVer no Painel: " . home_url('/crm');
        wp_mail( $to, $subject, $msg );
    }

    private function get_round_robin_owner() {
        global $wpdb;
        
        // Se o usuário logado for um consultor, o lead é dele
        if ( ! current_user_can( 'manage_options' ) ) {
            $user = wp_get_current_user();
            if ( in_array( 'acro_dev', (array) $user->roles ) ) {
                return $user->ID;
            }
        }

        // Buscar usuários elegíveis (Consultores e Gerentes)
        $users = get_users(array(
            'role__in' => array('acro_dev', 'acro_manager'),
            'fields'   => array('ID'),
            'orderby'  => 'ID',
            'order'    => 'ASC'
        ));

        if ( empty($users) ) return 0;

        // Pegar o ID do último lead atribuído
        $last_owner_id = $wpdb->get_var("SELECT owner_id FROM {$wpdb->prefix}acro_leads ORDER BY id DESC LIMIT 1");

        if ( !$last_owner_id ) return $users[0]->ID;

        // Encontrar a posição do último owner na lista
        $found_index = -1;
        foreach ( $users as $index => $u ) {
            if ( $u->ID == $last_owner_id ) {
                $found_index = $index;
                break;
            }
        }

        // O próximo é o index + 1 (circular)
        $next_index = ($found_index + 1) % count($users);
        return $users[$next_index]->ID;
    }

    /**
     * ERP API Methods
     */
    public function get_erp_dashboard_data() {
        global $wpdb;
        $table_os = $wpdb->prefix . 'acro_os';
        $table_receivable = $wpdb->prefix . 'acro_accounts_receivable';
        $table_payable = $wpdb->prefix . 'acro_accounts_payable';

        $os_abertas = $wpdb->get_var("SELECT COUNT(*) FROM {$table_os} WHERE status = 'aberta'") ?: 0;
        $os_execucao = $wpdb->get_var("SELECT COUNT(*) FROM {$table_os} WHERE status = 'execucao'") ?: 0;
        $os_concluidas = $wpdb->get_var("SELECT COUNT(*) FROM {$table_os} WHERE status = 'concluida'") ?: 0;

        $total_receber = $wpdb->get_var("SELECT SUM(value) FROM {$table_receivable} WHERE status = 'pendente'") ?: 0;
        $total_recebido_mes = $wpdb->get_var("SELECT SUM(value) FROM {$table_receivable} WHERE status = 'pago' AND MONTH(payment_date) = MONTH(CURRENT_DATE()) AND YEAR(payment_date) = YEAR(CURRENT_DATE())") ?: 0;
        
        $total_pagar = $wpdb->get_var("SELECT SUM(value) FROM {$table_payable} WHERE status = 'pendente'") ?: 0;
        $total_pago_mes = $wpdb->get_var("SELECT SUM(value) FROM {$table_payable} WHERE status = 'pago' AND MONTH(payment_date) = MONTH(CURRENT_DATE()) AND YEAR(payment_date) = YEAR(CURRENT_DATE())") ?: 0;

        $cash_flow_chart = array();
        for ($i = 6; $i >= 0; $i--) {
            $day = date('Y-m-d', strtotime("-$i days"));
            $weekdays = array('Sun'=>'DOM','Mon'=>'SEG','Tue'=>'TER','Wed'=>'QUA','Thu'=>'QUI','Fri'=>'SEX','Sat'=>'SAB');
            $eng_day = date('D', strtotime($day));
            $label = isset($weekdays[$eng_day]) ? $weekdays[$eng_day] : $eng_day;
            
            $day_receivable = $wpdb->get_var($wpdb->prepare("SELECT SUM(value) FROM {$table_receivable} WHERE DATE(due_date) = %s", $day)) ?: 0;
            $day_payable = $wpdb->get_var($wpdb->prepare("SELECT SUM(value) FROM {$table_payable} WHERE DATE(due_date) = %s", $day)) ?: 0;
            
            $cash_flow_chart[] = array(
                'dayStr' => $day,
                'label' => $label,
                'receitas' => floatval($day_receivable),
                'despesas' => floatval($day_payable)
            );
        }

        $table_audit = $wpdb->prefix . 'acro_audit_logs';
        $logs = $wpdb->get_results("SELECT l.*, u.display_name FROM {$table_audit} l LEFT JOIN {$wpdb->users} u ON l.user_id = u.ID ORDER BY l.created_at DESC LIMIT 5");

        return rest_ensure_response(array(
            'os' => array(
                'aberta' => intval($os_abertas),
                'execucao' => intval($os_execucao),
                'concluida' => intval($os_concluidas)
            ),
            'financial' => array(
                'receivable_pending' => floatval($total_receber),
                'receivable_paid_month' => floatval($total_recebido_mes),
                'payable_pending' => floatval($total_pagar),
                'payable_paid_month' => floatval($total_pago_mes),
            ),
            'cash_flow_chart' => $cash_flow_chart,
            'audit' => $logs
        ));
    }

    public function get_pros() {
        $posts = get_posts(array('post_type' => 'acro_pro', 'numberposts' => -1, 'orderby' => 'title', 'order' => 'ASC'));
        $data = array();
        foreach ($posts as $post) {
            $data[] = array(
                'id' => $post->ID,
                'name' => $post->post_title,
                'specialty' => get_post_meta($post->ID, 'pro_specialty', true),
                'commission_rate' => floatval(get_post_meta($post->ID, 'pro_commission_rate', true) ?: 0),
                'phone' => get_post_meta($post->ID, 'pro_phone', true),
            );
        }
        return rest_ensure_response($data);
    }

    public function create_pro($request) {
        $name = sanitize_text_field($request->get_param('name'));
        if (empty($name)) {
            return new WP_Error('missing_field', 'Nome é obrigatório.', array('status' => 400));
        }
        $post_id = wp_insert_post(array(
            'post_title' => $name,
            'post_type' => 'acro_pro',
            'post_status' => 'publish'
        ));
        if (is_wp_error($post_id)) return $post_id;

        update_post_meta($post_id, 'pro_specialty', sanitize_text_field($request->get_param('specialty')));
        update_post_meta($post_id, 'pro_commission_rate', floatval($request->get_param('commission_rate')));
        update_post_meta($post_id, 'pro_phone', sanitize_text_field($request->get_param('phone')));

        AcroCRM_DB::log_action(get_current_user_id(), 'Criar Profissional', "Especialista ID: {$post_id}");
        return rest_ensure_response(array('id' => $post_id, 'name' => $name));
    }

    public function get_services() {
        $posts = get_posts(array('post_type' => 'acro_service', 'numberposts' => -1, 'orderby' => 'title', 'order' => 'ASC'));
        $data = array();
        foreach ($posts as $post) {
            $data[] = array(
                'id' => $post->ID,
                'name' => $post->post_title,
                'price' => floatval(get_post_meta($post->ID, 'service_price', true) ?: 0),
                'duration' => intval(get_post_meta($post->ID, 'service_duration', true) ?: 60),
            );
        }
        return rest_ensure_response($data);
    }

    public function create_service($request) {
        $name = sanitize_text_field($request->get_param('name'));
        if (empty($name)) {
            return new WP_Error('missing_field', 'Nome é obrigatório.', array('status' => 400));
        }
        $post_id = wp_insert_post(array(
            'post_title' => $name,
            'post_type' => 'acro_service',
            'post_status' => 'publish'
        ));
        if (is_wp_error($post_id)) return $post_id;

        update_post_meta($post_id, 'service_price', floatval($request->get_param('price')));
        update_post_meta($post_id, 'service_duration', intval($request->get_param('duration')));

        AcroCRM_DB::log_action(get_current_user_id(), 'Criar Serviço', "Serviço ID: {$post_id}");
        return rest_ensure_response(array('id' => $post_id, 'name' => $name));
    }

    public function get_os_list() {
        global $wpdb;
        $table_os = $wpdb->prefix . 'acro_os';
        $results = $wpdb->get_results("SELECT * FROM {$table_os} ORDER BY created_at DESC");
        
        $data = array();
        foreach ($results as $row) {
            $data[] = array(
                'id' => intval($row->id),
                'client_id' => intval($row->client_id),
                // Buscar nome do cliente da tabela customizada acro_clients do CRM!
                'client_name' => $wpdb->get_var($wpdb->prepare("SELECT name FROM {$wpdb->prefix}acro_clients WHERE id = %d", $row->client_id)) ?: 'Cliente Removido',
                'pro_id' => intval($row->pro_id),
                'pro_name' => get_the_title($row->pro_id) ?: 'Não Atribuído',
                'status' => $row->status,
                'value' => floatval($row->value),
                'description' => $row->description,
                'created_at' => $row->created_at,
                'due_date' => $row->due_date,
                'completed_at' => $row->completed_at,
            );
        }
        return rest_ensure_response($data);
    }

    public function create_os($request) {
        global $wpdb;
        $client_id = intval($request->get_param('client_id'));
        $value = floatval($request->get_param('value'));

        if (empty($client_id)) {
            return new WP_Error('missing_field', 'Cliente é obrigatório.', array('status' => 400));
        }

        $wpdb->insert(
            $wpdb->prefix . 'acro_os',
            array(
                'client_id' => $client_id,
                'pro_id' => intval($request->get_param('pro_id') ?: 0),
                'status' => 'aberta',
                'value' => $value,
                'description' => sanitize_text_field($request->get_param('description')),
                'due_date' => sanitize_text_field($request->get_param('due_date')),
                'created_at' => current_time('mysql')
            ),
            array('%d', '%d', '%s', '%f', '%s', '%s', '%s')
        );

        $os_id = $wpdb->insert_id;

        $tasks = $request->get_param('tasks');
        if (is_array($tasks)) {
            foreach ($tasks as $task_desc) {
                $wpdb->insert(
                    $wpdb->prefix . 'acro_os_tasks',
                    array('os_id' => $os_id, 'description' => sanitize_text_field($task_desc), 'is_completed' => 0),
                    array('%d', '%s', '%d')
                );
            }
        }

        AcroCRM_DB::log_action(get_current_user_id(), 'Criar OS', "OS ID: {$os_id}, Valor: R$ {$value}");
        return rest_ensure_response(array('success' => true, 'id' => $os_id));
    }

    public function update_os_status($request) {
        global $wpdb;
        $os_id = intval($request->get_param('id'));
        $new_status = sanitize_text_field($request->get_param('status'));

        $table_os = $wpdb->prefix . 'acro_os';
        $os = $wpdb->get_row($wpdb->prepare("SELECT * FROM {$table_os} WHERE id = %d", $os_id));

        if (!$os) {
            return new WP_Error('not_found', 'Ordem de Serviço não encontrada.', array('status' => 404));
        }

        $update_data = array('status' => $new_status);
        if ($new_status === 'concluida') {
            $update_data['completed_at'] = current_time('mysql');

            // 1. Contas a Receber
            $wpdb->insert(
                $wpdb->prefix . 'acro_accounts_receivable',
                array(
                    'client_id' => $os->client_id,
                    'origin_type' => 'os',
                    'origin_id' => $os_id,
                    'description' => "Faturamento da OS #{$os_id}",
                    'value' => $os->value,
                    'due_date' => date('Y-m-d H:i:s', strtotime('+3 days')),
                    'status' => 'pendente'
                ),
                array('%d', '%s', '%d', '%s', '%f', '%s', '%s')
            );

            // 2. Comissão do profissional
            if ($os->pro_id > 0) {
                $commission_rate = floatval(get_post_meta($os->pro_id, 'pro_commission_rate', true) ?: 0);
                if ($commission_rate > 0) {
                    $commission_val = ($os->value * $commission_rate) / 100;
                    $wpdb->insert(
                        $wpdb->prefix . 'acro_accounts_payable',
                        array(
                            'pro_id' => $os->pro_id,
                            'category' => 'comissao',
                            'description' => "Comissão da OS #{$os_id} (Taxa: {$commission_rate}%)",
                            'value' => $commission_val,
                            'due_date' => date('Y-m-d H:i:s', strtotime('+10 days')),
                            'status' => 'pendente'
                        ),
                        array('%d', '%s', '%s', '%f', '%s', '%s')
                    );
                }
            }
        }

        $wpdb->update($table_os, $update_data, array('id' => $os_id));
        AcroCRM_DB::log_action(get_current_user_id(), 'Alterar Status OS', "OS ID: {$os_id} alterada para {$new_status}");
        return rest_ensure_response(array('success' => true));
    }

    public function get_os_tasks($request) {
        global $wpdb;
        $os_id = intval($request->get_param('id'));
        $tasks = $wpdb->get_results($wpdb->prepare("SELECT * FROM {$wpdb->prefix}acro_os_tasks WHERE os_id = %d", $os_id));
        return rest_ensure_response($tasks);
    }

    public function update_os_tasks($request) {
        global $wpdb;
        $os_id = intval($request->get_param('id'));
        $tasks = $request->get_param('tasks');

        if (is_array($tasks)) {
            $existing_ids = array();
            foreach ($tasks as $task) {
                if (!empty($task['id']) && is_numeric($task['id'])) {
                    $existing_ids[] = intval($task['id']);
                }
            }
            
            if (!empty($existing_ids)) {
                $ids_str = implode(',', $existing_ids);
                $wpdb->query("DELETE FROM {$wpdb->prefix}acro_os_tasks WHERE os_id = $os_id AND id NOT IN ($ids_str)");
            } else {
                $wpdb->query($wpdb->prepare("DELETE FROM {$wpdb->prefix}acro_os_tasks WHERE os_id = %d", $os_id));
            }

            foreach ($tasks as $task) {
                if (!empty($task['id']) && is_numeric($task['id'])) {
                    $wpdb->update(
                        $wpdb->prefix . 'acro_os_tasks',
                        array(
                            'is_completed' => intval($task['is_completed'] ?? 0),
                            'description' => sanitize_text_field($task['description'] ?? '')
                        ),
                        array('id' => intval($task['id']), 'os_id' => $os_id)
                    );
                } else {
                    $wpdb->insert(
                        $wpdb->prefix . 'acro_os_tasks',
                        array(
                            'os_id' => $os_id, 
                            'description' => sanitize_text_field($task['description'] ?? ''), 
                            'is_completed' => intval($task['is_completed'] ?? 0)
                        ),
                        array('%d', '%s', '%d')
                    );
                }
            }
        } else {
            $wpdb->query($wpdb->prepare("DELETE FROM {$wpdb->prefix}acro_os_tasks WHERE os_id = %d", $os_id));
        }
        return rest_ensure_response(array('success' => true));
    }

    public function get_contracts() {
        global $wpdb;
        $results = $wpdb->get_results("SELECT * FROM {$wpdb->prefix}acro_contracts ORDER BY start_date DESC");
        $data = array();
        foreach ($results as $row) {
            $data[] = array(
                'id' => intval($row->id),
                'client_id' => intval($row->client_id),
                'client_name' => $wpdb->get_var($wpdb->prepare("SELECT name FROM {$wpdb->prefix}acro_clients WHERE id = %d", $row->client_id)) ?: 'Cliente',
                'service_id' => intval($row->service_id),
                'service_name' => get_the_title($row->service_id),
                'value' => floatval($row->value),
                'periodicity' => $row->periodicity,
                'status' => $row->status,
                'start_date' => $row->start_date,
                'next_billing_date' => $row->next_billing_date,
            );
        }
        return rest_ensure_response($data);
    }

    public function create_contract($request) {
        global $wpdb;
        $client_id = intval($request->get_param('client_id'));
        $service_id = intval($request->get_param('service_id'));
        $value = floatval($request->get_param('value'));
        $periodicity = sanitize_text_field($request->get_param('periodicity'));

        if (empty($client_id) || empty($service_id)) {
            return new WP_Error('missing_fields', 'Selecione o cliente e o serviço.', array('status' => 400));
        }

        $next_date = date('Y-m-d H:i:s', strtotime('+1 month'));
        if ($periodicity === 'semanal') {
            $next_date = date('Y-m-d H:i:s', strtotime('+7 days'));
        } elseif ($periodicity === 'trimestral') {
            $next_date = date('Y-m-d H:i:s', strtotime('+3 months'));
        }

        $wpdb->insert(
            $wpdb->prefix . 'acro_contracts',
            array(
                'client_id' => $client_id,
                'service_id' => $service_id,
                'value' => $value,
                'periodicity' => $periodicity,
                'status' => 'ativo',
                'start_date' => current_time('mysql'),
                'next_billing_date' => $next_date
            ),
            array('%d', '%d', '%f', '%s', '%s', '%s', '%s')
        );

        $contract_id = $wpdb->insert_id;
        AcroCRM_DB::log_action(get_current_user_id(), 'Criar Contrato', "Contrato ID: {$contract_id}, Período: {$periodicity}");
        return rest_ensure_response(array('success' => true, 'id' => $contract_id));
    }

    public function update_contract($request) {
        global $wpdb;
        $id = intval($request->get_param('id'));
        $client_id = intval($request->get_param('client_id'));
        $service_id = intval($request->get_param('service_id'));
        $value = floatval($request->get_param('value'));
        $periodicity = sanitize_text_field($request->get_param('periodicity'));
        $status = sanitize_text_field($request->get_param('status'));

        if (!$id) {
            return new WP_Error('missing_id', 'ID do contrato ausente.', array('status' => 400));
        }

        $wpdb->update(
            $wpdb->prefix . 'acro_contracts',
            array(
                'client_id' => $client_id,
                'service_id' => $service_id,
                'value' => $value,
                'periodicity' => $periodicity,
                'status' => $status ? $status : 'ativo'
            ),
            array('id' => $id),
            array('%d', '%d', '%f', '%s', '%s'),
            array('%d')
        );

        AcroCRM_DB::log_action(get_current_user_id(), 'Editar Contrato', "Contrato ID: {$id} atualizado");
        return rest_ensure_response(array('success' => true));
    }

    public function delete_contract($request) {
        global $wpdb;
        $id = intval($request->get_param('id'));

        if (!$id) {
            return new WP_Error('missing_id', 'ID do contrato ausente.', array('status' => 400));
        }

        $wpdb->delete(
            $wpdb->prefix . 'acro_contracts',
            array('id' => $id),
            array('%d')
        );

        AcroCRM_DB::log_action(get_current_user_id(), 'Excluir Contrato', "Contrato ID: {$id} excluído");
        return rest_ensure_response(array('success' => true));
    }

    public function run_contracts_billing_cron() {
        global $wpdb;
        $table_contracts = $wpdb->prefix . 'acro_contracts';
        $today = current_time('mysql');

        $contracts = $wpdb->get_results($wpdb->prepare("SELECT * FROM {$table_contracts} WHERE status = 'ativo' AND next_billing_date <= %s", $today));

        $count = 0;
        foreach ($contracts as $contract) {
            $wpdb->insert(
                $wpdb->prefix . 'acro_accounts_receivable',
                array(
                    'client_id' => $contract->client_id,
                    'origin_type' => 'contrato',
                    'origin_id' => $contract->id,
                    'description' => "Recorrência - Contrato #{$contract->id}",
                    'value' => $contract->value,
                    'due_date' => date('Y-m-d H:i:s', strtotime('+5 days')),
                    'status' => 'pendente'
                ),
                array('%d', '%s', '%d', '%s', '%f', '%s', '%s')
            );

            $current_next = strtotime($contract->next_billing_date);
            if ($contract->periodicity === 'semanal') {
                $new_next = date('Y-m-d H:i:s', strtotime('+7 days', $current_next));
            } elseif ($contract->periodicity === 'trimestral') {
                $new_next = date('Y-m-d H:i:s', strtotime('+3 months', $current_next));
            } else {
                $new_next = date('Y-m-d H:i:s', strtotime('+1 month', $current_next));
            }

            $wpdb->update($table_contracts, array('next_billing_date' => $new_next), array('id' => $contract->id));
            $count++;
        }

        AcroCRM_DB::log_action(get_current_user_id(), 'Cron Contratos', "Faturados {$count} contratos");
        return rest_ensure_response(array('success' => true, 'billed_count' => $count));
    }

    public function get_finance_transactions() {
        global $wpdb;
        $table_receivable = $wpdb->prefix . 'acro_accounts_receivable';
        $table_payable = $wpdb->prefix . 'acro_accounts_payable';

        $receivables = $wpdb->get_results("SELECT * FROM {$table_receivable} ORDER BY due_date ASC");
        $payables = $wpdb->get_results("SELECT * FROM {$table_payable} ORDER BY due_date ASC");

        $data = array();
        foreach ($receivables as $r) {
            $data[] = array(
                'id' => intval($r->id),
                'type' => 'receita',
                'entity_name' => $wpdb->get_var($wpdb->prepare("SELECT name FROM {$wpdb->prefix}acro_clients WHERE id = %d", $r->client_id)) ?: 'Cliente',
                'origin_type' => $r->origin_type,
                'description' => $r->description,
                'value' => floatval($r->value),
                'due_date' => $r->due_date,
                'payment_date' => $r->payment_date,
                'status' => $r->status,
            );
        }
        foreach ($payables as $p) {
            $data[] = array(
                'id' => intval($p->id),
                'type' => 'despesa',
                'entity_name' => get_the_title($p->pro_id) ?: 'Profissional / Outros',
                'origin_type' => $p->category,
                'description' => $p->description,
                'value' => floatval($p->value),
                'due_date' => $p->due_date,
                'payment_date' => $p->payment_date,
                'status' => $p->status,
            );
        }
        return rest_ensure_response($data);
    }

    public function create_finance_transaction($request) {
        global $wpdb;
        $type = sanitize_text_field($request->get_param('type'));
        $value = floatval($request->get_param('value'));
        $description = sanitize_text_field($request->get_param('description'));
        $due_date = sanitize_text_field($request->get_param('due_date'));

        if (empty($value) || empty($due_date)) {
            return new WP_Error('missing_fields', 'Valor e vencimento obrigatórios.', array('status' => 400));
        }

        if ($type === 'receita') {
            $wpdb->insert(
                $wpdb->prefix . 'acro_accounts_receivable',
                array(
                    'client_id' => intval($request->get_param('entity_id') ?: 0),
                    'origin_type' => 'manual',
                    'description' => $description,
                    'value' => $value,
                    'due_date' => $due_date,
                    'status' => 'pendente'
                ),
                array('%d', '%s', '%s', '%f', '%s', '%s')
            );
        } else {
            $wpdb->insert(
                $wpdb->prefix . 'acro_accounts_payable',
                array(
                    'pro_id' => intval($request->get_param('entity_id') ?: 0),
                    'category' => 'manual',
                    'description' => $description,
                    'value' => $value,
                    'due_date' => $due_date,
                    'status' => 'pendente'
                ),
                array('%d', '%s', '%s', '%f', '%s', '%s')
            );
        }

        AcroCRM_DB::log_action(get_current_user_id(), 'Criar Transação', "Tipo: {$type}, Valor: R$ {$value}");
        return rest_ensure_response(array('success' => true));
    }

    public function execute_finance_batch_action($request) {
        global $wpdb;
        $ids = $request->get_param('ids');
        $action = sanitize_text_field($request->get_param('batch_action'));
        $type = sanitize_text_field($request->get_param('type'));

        if (!is_array($ids) || empty($ids)) {
            return new WP_Error('missing_ids', 'Nenhum lançamento selecionado.', array('status' => 400));
        }

        $table = ($type === 'receita') ? $wpdb->prefix . 'acro_accounts_receivable' : $wpdb->prefix . 'acro_accounts_payable';
        $status = ($action === 'baixar') ? 'pago' : 'cancelado';
        $payment_date = ($action === 'baixar') ? current_time('mysql') : null;

        foreach ($ids as $id) {
            $wpdb->update(
                $table,
                array('status' => $status, 'payment_date' => $payment_date),
                array('id' => intval($id))
            );
        }

        AcroCRM_DB::log_action(get_current_user_id(), 'Ação em Lote Financeiro', "Ação: {$action}, Tipo: {$type}, IDs: " . implode(',', $ids));
        return rest_ensure_response(array('success' => true));
    }

    private function generate_monthly_recurrences($end_date) {
        global $wpdb;
        $table_payable = $wpdb->prefix . 'acro_accounts_payable';
        
        $templates = $wpdb->get_results("SELECT * FROM {$table_payable} WHERE occurrence = 'mensal' AND (parent_id = 0 OR parent_id IS NULL)");
        $end_time = strtotime($end_date);
        
        foreach ($templates as $tpl) {
            $tpl_time = strtotime($tpl->due_date);
            $current_time = $tpl_time;
            
            while (true) {
                $current_time = strtotime("+1 month", $current_time);
                if ($current_time > $end_time) {
                    break;
                }
                
                $year_month = date('Y-m', $current_time);
                
                $exists = $wpdb->get_var($wpdb->prepare(
                    "SELECT COUNT(*) FROM {$table_payable} WHERE (id = %d OR parent_id = %d) AND DATE_FORMAT(due_date, '%%Y-%%m') = %s",
                    $tpl->id, $tpl->id, $year_month
                ));
                
                if (!$exists) {
                    $target_due_date = date('Y-m-d H:i:s', $current_time);
                    $wpdb->insert($table_payable, array(
                        'pro_id' => $tpl->pro_id,
                        'category' => $tpl->category,
                        'description' => $tpl->description,
                        'document_number' => $tpl->document_number,
                        'value' => $tpl->value,
                        'balance' => $tpl->value,
                        'due_date' => $target_due_date,
                        'status' => 'pendente',
                        'is_fixed' => $tpl->is_fixed,
                        'occurrence' => 'mensal',
                        'parent_id' => $tpl->id
                    ));
                }
            }
        }
    }

    public function get_bills_payable( WP_REST_Request $request ) {
        global $wpdb;
        $table_payable = $wpdb->prefix . 'acro_accounts_payable';
        
        $status = $request->get_param('status') ?: 'all';
        $start_date = $request->get_param('start_date');
        $end_date = $request->get_param('end_date');
        
        if ($end_date) {
            $this->generate_monthly_recurrences($end_date);
        }
        
        $where = "WHERE 1=1";
        if ($status !== 'all') {
            $where .= $wpdb->prepare(" AND status = %s", $status);
        }
        if ($start_date) {
            $where .= $wpdb->prepare(" AND due_date >= %s", $start_date . ' 00:00:00');
        }
        if ($end_date) {
            $where .= $wpdb->prepare(" AND due_date <= %s", $end_date . ' 23:59:59');
        }

        $bills = $wpdb->get_results("SELECT * FROM $table_payable $where ORDER BY due_date ASC");
        return rest_ensure_response($bills);
    }

    public function create_bill_payable( WP_REST_Request $request ) {
        global $wpdb;
        $table_payable = $wpdb->prefix . 'acro_accounts_payable';
        $params = $request->get_json_params() ?: $request->get_body_params();
        
        $description = sanitize_text_field($params['description']);
        $value = floatval($params['value']);
        $due_date = sanitize_text_field($params['due_date']);
        $category = sanitize_text_field($params['category'] ?: 'geral');
        $is_fixed = intval($params['is_fixed'] ?? 0);
        $occurrence = sanitize_text_field($params['occurrence'] ?: 'unica');
        $total_installments = intval($params['total_installments'] ?: 1);
        
        $inserted = [];

        if ($occurrence === 'parcelada' && $total_installments > 1) {
            $installment_value = round($value / $total_installments, 2);
            $total_calc = $installment_value * $total_installments;
            $diff = $value - $total_calc;
            
            $base_time = strtotime($due_date);

            for ($i = 1; $i <= $total_installments; $i++) {
                $current_due = date('Y-m-d H:i:s', strtotime("+" . ($i - 1) . " months", $base_time));
                $current_val = $installment_value;
                if ($i === 1) $current_val += $diff;

                $wpdb->insert($table_payable, array(
                    'description' => $description . " (Parcela $i/$total_installments)",
                    'value' => $current_val,
                    'balance' => $current_val,
                    'due_date' => $current_due,
                    'status' => 'pendente',
                    'category' => $category,
                    'is_fixed' => $is_fixed,
                    'occurrence' => $occurrence,
                    'total_installments' => $total_installments,
                    'current_installment' => $i
                ));
                $inserted[] = $wpdb->insert_id;
            }
        } else {
            $wpdb->insert($table_payable, array(
                'description' => $description,
                'value' => $value,
                'balance' => $value,
                'due_date' => date('Y-m-d H:i:s', strtotime($due_date)),
                'status' => 'pendente',
                'category' => $category,
                'is_fixed' => $is_fixed,
                'occurrence' => $occurrence,
                'total_installments' => 1,
                'current_installment' => 1
            ));
            $inserted[] = $wpdb->insert_id;
        }
        
        return rest_ensure_response(array('success' => true, 'ids' => $inserted));
    }

    public function pay_bill_payable( WP_REST_Request $request ) {
        global $wpdb;
        $id = intval($request->get_param('id'));
        $table_payable = $wpdb->prefix . 'acro_accounts_payable';
        
        $wpdb->update($table_payable, array(
            'status' => 'pago',
            'balance' => 0,
            'payment_date' => current_time('mysql')
        ), array('id' => $id));
        
        return rest_ensure_response(array('success' => true));
    }

    public function delete_bill_payable( WP_REST_Request $request ) {
        global $wpdb;
        $id = intval($request->get_param('id'));
        $table_payable = $wpdb->prefix . 'acro_accounts_payable';
        $wpdb->delete($table_payable, array('id' => $id));
        return rest_ensure_response(array('success' => true));
    }

    public function update_bill_payable( WP_REST_Request $request ) {
        global $wpdb;
        $id = intval($request->get_param('id'));
        $table_payable = $wpdb->prefix . 'acro_accounts_payable';
        $params = $request->get_json_params() ?: $request->get_body_params();
        
        $description = sanitize_text_field($params['description']);
        $value = floatval($params['value']);
        $due_date = sanitize_text_field($params['due_date']);
        $category = sanitize_text_field($params['category'] ?: 'geral');
        $is_fixed = intval($params['is_fixed'] ?? 0);
        $occurrence = sanitize_text_field($params['occurrence'] ?: 'unica');
        
        $wpdb->update($table_payable, array(
            'description' => $description,
            'value' => $value,
            'balance' => $value,
            'due_date' => date('Y-m-d H:i:s', strtotime($due_date)),
            'category' => $category,
            'is_fixed' => $is_fixed,
            'occurrence' => $occurrence
        ), array('id' => $id));
        
        return rest_ensure_response(array('success' => true));
    }

    public function revert_bill_payable( WP_REST_Request $request ) {
        global $wpdb;
        $id = intval($request->get_param('id'));
        $table_payable = $wpdb->prefix . 'acro_accounts_payable';
        
        $value = $wpdb->get_var($wpdb->prepare("SELECT value FROM {$table_payable} WHERE id = %d", $id));
        
        $wpdb->update($table_payable, array(
            'status' => 'pendente',
            'balance' => $value,
            'payment_date' => null
        ), array('id' => $id));
        
        return rest_ensure_response(array('success' => true));
    }

    public function convert_lead_to_erp( WP_REST_Request $request ) {
        global $wpdb;
        $lead_id = intval($request->get_param('id'));
        
        $lead = $wpdb->get_row($wpdb->prepare("SELECT * FROM {$wpdb->prefix}acro_leads WHERE id = %d", $lead_id));
        if (!$lead) {
            return new WP_Error('not_found', 'Lead não encontrado.', array('status' => 404));
        }
        
        $client_id = intval($lead->client_id);
        $value = floatval($lead->value);
        $desc = "Conversão de Lead #{$lead_id}: " . $lead->project_desc;
        
        $params = $request->get_json_params() ?: $request->get_body_params();
        
        if (!empty($params['create_contract'])) {
            $periodicity = sanitize_text_field($params['contract_periodicity'] ?: 'mensal');
            $next_date = date('Y-m-d H:i:s', strtotime('+1 month'));
            if ($periodicity === 'semanal') {
                $next_date = date('Y-m-d H:i:s', strtotime('+7 days'));
            } elseif ($periodicity === 'trimestral') {
                $next_date = date('Y-m-d H:i:s', strtotime('+3 months'));
            }
            
            $wpdb->insert(
                $wpdb->prefix . 'acro_contracts',
                array(
                    'client_id' => $client_id,
                    'service_id' => 1,
                    'value' => $value,
                    'periodicity' => $periodicity,
                    'status' => 'ativo',
                    'start_date' => current_time('mysql'),
                    'next_billing_date' => $next_date
                ),
                array('%d', '%d', '%f', '%s', '%s', '%s', '%s')
            );
            $contract_id = $wpdb->insert_id;
            AcroCRM_DB::log_action(get_current_user_id(), 'Conversão Lead -> Contrato', "Contrato ID: {$contract_id}");
        }
        
        if (!empty($params['create_os'])) {
            $due_date = sanitize_text_field($params['os_due_date'] ?: date('Y-m-d', strtotime('+7 days')));
            $wpdb->insert(
                $wpdb->prefix . 'acro_os',
                array(
                    'client_id' => $client_id,
                    'pro_id' => 0,
                    'status' => 'aberta',
                    'value' => $value,
                    'description' => $desc,
                    'due_date' => date('Y-m-d 00:00:00', strtotime($due_date)),
                    'created_at' => current_time('mysql')
                ),
                array('%d', '%d', '%s', '%f', '%s', '%s', '%s')
            );
            $os_id = $wpdb->insert_id;
            AcroCRM_DB::log_action(get_current_user_id(), 'Conversão Lead -> OS', "OS ID: {$os_id}");
        }
        
        if (!empty($params['create_receivable'])) {
            $due_date = sanitize_text_field($params['receivable_due_date'] ?: date('Y-m-d'));
            $wpdb->insert(
                $wpdb->prefix . 'acro_accounts_receivable',
                array(
                    'client_id' => $client_id,
                    'origin_type' => 'manual',
                    'description' => $desc,
                    'value' => $value,
                    'due_date' => date('Y-m-d 00:00:00', strtotime($due_date)),
                    'status' => 'pendente'
                ),
                array('%d', '%s', '%s', '%f', '%s', '%s')
            );
            AcroCRM_DB::log_action(get_current_user_id(), 'Conversão Lead -> Conta Receber', "Cliente ID: {$client_id}, Valor: {$value}");
        }
        
        $wpdb->update(
            $wpdb->prefix . 'acro_leads', 
            array('status' => 'contrato_aceito', 'updated_at' => current_time('mysql')), 
            array('id' => $lead_id)
        );
        
        $wpdb->insert($wpdb->prefix . 'acro_timeline', array(
            'client_id' => $client_id,
            'type' => 'log',
            'content' => "🚀 Lead convertido com sucesso para o ERP!",
            'author_id' => get_current_user_id()
        ));
        
        return rest_ensure_response(array('success' => true));
    }
}
