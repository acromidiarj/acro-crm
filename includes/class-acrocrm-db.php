<?php
/**
 * Classe responsável por gerenciar as tabelas customizadas do AcroCRM.
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class AcroCRM_DB {

    private static $db_version = '2.0.0';

    public static function install_tables() {
        global $wpdb;

        $charset_collate = $wpdb->get_charset_collate();

        $table_clients  = $wpdb->prefix . 'acro_clients';
        $table_leads    = $wpdb->prefix . 'acro_leads';
        $table_timeline = $wpdb->prefix . 'acro_timeline';

        require_once( ABSPATH . 'wp-admin/includes/upgrade.php' );

        // 1. Tabela Clientes - Ficha principal para TI
        $sql_clients = "CREATE TABLE {$table_clients} (
            id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
            name varchar(150) NOT NULL,
            email varchar(150) DEFAULT '' NOT NULL,
            cpf varchar(20) DEFAULT '' NOT NULL,
            phone varchar(30) DEFAULT '' NOT NULL,
            phone_secondary varchar(30) DEFAULT '' NOT NULL,
            company varchar(150) DEFAULT '' NOT NULL,
            role_title varchar(100) DEFAULT '' NOT NULL,
            segment varchar(100) DEFAULT '' NOT NULL,
            address varchar(255) DEFAULT '' NOT NULL,
            logo_url LONGTEXT,
            interests text,
            notes text,
            created_at datetime DEFAULT CURRENT_TIMESTAMP NOT NULL,
            updated_at datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
            PRIMARY KEY  (id)
        ) {$charset_collate};";

        // 2. Tabela Leads - Posição no Kanban e detalhes do Negócio para TI
        $sql_leads = "CREATE TABLE {$table_leads} (
            id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
            client_id bigint(20) unsigned NOT NULL,
            status varchar(50) DEFAULT 'lead_captado' NOT NULL,
            temperature varchar(20) DEFAULT 'frio' NOT NULL,
            value decimal(15,2) DEFAULT '0.00' NOT NULL,
            channel varchar(50) DEFAULT 'Direto' NOT NULL,
            project_type varchar(50) DEFAULT '' NOT NULL,
            tech_stack text,
            estimated_hours int(11) DEFAULT 0 NOT NULL,
            project_desc text,
            loss_reason text,
            owner_id bigint(20) unsigned DEFAULT 0 NOT NULL,
            is_active tinyint(1) DEFAULT 1 NOT NULL,
            comm_total_percent decimal(5,2) DEFAULT '6.00' NOT NULL,
            comm_shares text,
            created_at datetime DEFAULT CURRENT_TIMESTAMP NOT NULL,
            updated_at datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
            PRIMARY KEY  (id),
            KEY client_id (client_id),
            KEY status (status),
            KEY channel (channel),
            KEY owner_id (owner_id),
            KEY is_active (is_active)
        ) {$charset_collate};";

        // 3. Tabela Timeline - Histórico Inapagável
        $sql_timeline = "CREATE TABLE {$table_timeline} (
            id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
            client_id bigint(20) unsigned NOT NULL,
            type varchar(20) DEFAULT 'log' NOT NULL,
            content text NOT NULL,
            author_id bigint(20) unsigned NOT NULL,
            created_at datetime DEFAULT CURRENT_TIMESTAMP NOT NULL,
            PRIMARY KEY  (id),
            KEY client_id (client_id)
        ) {$charset_collate};";

        // 4. Tabela Reminders - Lembretes da Agenda
        $table_reminders = $wpdb->prefix . 'acro_reminders';
        $sql_reminders = "CREATE TABLE {$table_reminders} (
            id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
            client_id bigint(20) unsigned NOT NULL,
            remind_at datetime NOT NULL,
            text_desc text NOT NULL,
            status varchar(20) DEFAULT 'pending' NOT NULL,
            created_at datetime DEFAULT CURRENT_TIMESTAMP NOT NULL,
            PRIMARY KEY  (id),
            KEY client_id (client_id),
            KEY status (status)
        ) {$charset_collate};";

        dbDelta( $sql_clients );
        dbDelta( $sql_leads );
        dbDelta( $sql_timeline );
        dbDelta( $sql_reminders );

        // Fallback Manual p/ Colunas Adicionais
        $column_company = $wpdb->get_results( $wpdb->prepare( "SHOW COLUMNS FROM {$table_clients} LIKE %s", 'company' ) );
        if ( empty( $column_company ) ) {
            $wpdb->query( "ALTER TABLE {$table_clients} ADD company varchar(150) DEFAULT '' NOT NULL AFTER phone_secondary" );
        }

        $column_segment = $wpdb->get_results( $wpdb->prepare( "SHOW COLUMNS FROM {$table_clients} LIKE %s", 'segment' ) );
        if ( empty( $column_segment ) ) {
            $wpdb->query( "ALTER TABLE {$table_clients} ADD segment varchar(100) DEFAULT '' NOT NULL AFTER role_title" );
        }

        $column_role_title = $wpdb->get_results( $wpdb->prepare( "SHOW COLUMNS FROM {$table_clients} LIKE %s", 'role_title' ) );
        if ( empty( $column_role_title ) ) {
            $wpdb->query( "ALTER TABLE {$table_clients} ADD role_title varchar(100) DEFAULT '' NOT NULL AFTER company" );
        }

        $column_project_type = $wpdb->get_results( $wpdb->prepare( "SHOW COLUMNS FROM {$table_leads} LIKE %s", 'project_type' ) );
        if ( empty( $column_project_type ) ) {
            $wpdb->query( "ALTER TABLE {$table_leads} ADD project_type varchar(50) DEFAULT '' NOT NULL AFTER channel" );
        }

        $column_tech_stack = $wpdb->get_results( $wpdb->prepare( "SHOW COLUMNS FROM {$table_leads} LIKE %s", 'tech_stack' ) );
        if ( empty( $column_tech_stack ) ) {
            $wpdb->query( "ALTER TABLE {$table_leads} ADD tech_stack text AFTER project_type" );
        }

        $column_hours = $wpdb->get_results( $wpdb->prepare( "SHOW COLUMNS FROM {$table_leads} LIKE %s", 'estimated_hours' ) );
        if ( empty( $column_hours ) ) {
            $wpdb->query( "ALTER TABLE {$table_leads} ADD estimated_hours int(11) DEFAULT 0 NOT NULL AFTER tech_stack" );
        }

        $column1 = $wpdb->get_results( $wpdb->prepare( "SHOW COLUMNS FROM {$table_leads} LIKE %s", 'comm_total_percent' ) );
        if ( empty( $column1 ) ) {
            $wpdb->query( "ALTER TABLE {$table_leads} ADD comm_total_percent decimal(5,2) DEFAULT '6.00' NOT NULL AFTER loss_reason" );
        }
        $column2 = $wpdb->get_results( $wpdb->prepare( "SHOW COLUMNS FROM {$table_leads} LIKE %s", 'comm_shares' ) );
        if ( empty( $column2 ) ) {
            $wpdb->query( "ALTER TABLE {$table_leads} ADD comm_shares text AFTER comm_total_percent" );
        }

        $column_owner = $wpdb->get_results( $wpdb->prepare( "SHOW COLUMNS FROM {$table_leads} LIKE %s", 'owner_id' ) );
        if ( empty( $column_owner ) ) {
            $wpdb->query( "ALTER TABLE {$table_leads} ADD owner_id bigint(20) unsigned DEFAULT 0 NOT NULL AFTER loss_reason" );
            $wpdb->query( "CREATE INDEX owner_id ON {$table_leads} (owner_id)" );
        }

        update_option( 'acrocrm_db_version', self::$db_version );
    }

    public static function drop_tables() {
        global $wpdb;
        $table_clients  = $wpdb->prefix . 'acro_clients';
        $table_leads    = $wpdb->prefix . 'acro_leads';
        $table_timeline = $wpdb->prefix . 'acro_timeline';
        $table_reminders = $wpdb->prefix . 'acro_reminders';

        $wpdb->query("DROP TABLE IF EXISTS {$table_reminders}");
        $wpdb->query("DROP TABLE IF EXISTS {$table_timeline}");
        $wpdb->query("DROP TABLE IF EXISTS {$table_leads}");
        $wpdb->query("DROP TABLE IF EXISTS {$table_clients}");
    }
}
