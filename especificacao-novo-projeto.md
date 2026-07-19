# Blueprint de Desenvolvimento: Novo Plugin WordPress (Padrão AcroCRM)

Este documento descreve a pilha de tecnologia, a arquitetura do banco de dados, o roteamento standalone (`/painel`), as diretrizes de design system (UI/UX), fontes e a estrutura de pastas necessária para criar um novo plugin do zero mantendo a mesma identidade visual e comportamento premium do AcroCRM.

---

## 1. Pilha de Tecnologia (Tech Stack)

### **Backend (WordPress & PHP)**
- **Versão mínima do PHP:** `7.4` ou superior.
- **WP REST API:** Utilização da classe do WordPress `WP_REST_Controller` para criar endpoints de API em `/wp-json/novo-plugin/v1/...` (em vez de arquivos admin-ajax tradicionais), permitindo respostas rápidas em JSON e segurança integrada com Nonces.
- **Mapeamento de Rotas Standalone:** Injeção de regras de escrita do WP (`add_rewrite_rule`) para interceptar caminhos limpos como `/painel` e carregar o contêiner React de forma standalone, fazendo `exit;` ao fim do fluxo para ignorar o cabeçalho e rodapé do tema do site.
- **Segurança:** Validação usando `current_user_can('acrocrm_access')` ou capacidades customizadas do novo plugin e tokens Nonce (`X-WP-Nonce`) para todas as requisições API.

### **Frontend (Vite, React & CSS)**
- **Core:** React 18+ com compilador Vite.
- **Estilização:** Tailwind CSS (configurado no modo `class` para suporte dinâmico a Dark Mode).
- **Ícones:** Biblioteca Lucide React (`lucide-react`) para ícones consistentes, finos e modernos.
- **Gráficos e Indicadores:** Recharts (`recharts`) para gráficos vetoriais interativos e responsivos.
- **Tipografia:** Google Font **Plus Jakarta Sans** (variando de peso `300` a `800`), importada via CSS `@import url(...)` no arquivo principal de estilo do React.

---

## 2. Padrão de Roteamento Standalone (`/painel` sem Chrome WP)

Para carregar o sistema em uma tela cheia limpa (bypassando o tema ativo e o admin do WordPress), utiliza-se o seguinte fluxo no PHP:

### **Passo A: Registrar a regra de rewrite**
No construtor do Admin do plugin:
```php
public function register_rewrite_rules() {
    add_rewrite_rule( '^painel/?$', 'index.php?acrocrm_app=1', 'top' );
}
```

### **Passo B: Capturar a rota e renderizar o container limpo**
No hook `template_redirect`:
```php
public function handle_app_route() {
    if ( get_query_var( 'acrocrm_app' ) !== '1' ) {
        return;
    }

    if ( ! is_user_logged_in() ) {
        wp_redirect( wp_login_url( home_url( '/painel' ) ) );
        exit;
    }

    // Saída HTML standalone
    ?>
    <!DOCTYPE html>
    <html <?php language_attributes(); ?>>
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Meu Novo Painel</title>
        <?php 
        // Enfileira os scripts e estilos compilados pelo Vite
        wp_enqueue_script( 'meu-plugin-react' );
        wp_enqueue_style( 'meu-plugin-tailwind' );
        wp_print_head_scripts();
        ?>
    </head>
    <body class="bg-slate-50 dark:bg-slate-950 font-sans antialiased text-slate-800 dark:text-slate-200">
        <div id="acrocrm-react-root"></div>
        <?php wp_print_footer_scripts(); ?>
    </body>
    </html>
    <?php
    exit; // Importante para impedir que o WordPress renderize o tema convencional
}
```

---

## 3. Arquitetura de Banco de Dados

Seguindo o padrão do WordPress, os dados são armazenados no mesmo banco de dados MySQL/MariaDB do WordPress, utilizando tabelas customizadas com o prefixo da instalação (`$wpdb->prefix`).

### **Criação de Tabelas Customizadas**
Na ativação do plugin, é executada a ferramenta `dbDelta` para instalar as tabelas:
```php
global $wpdb;
$charset_collate = $wpdb->get_charset_collate();
$table_name = $wpdb->prefix . 'minha_tabela_nova';

$sql = "CREATE TABLE $table_name (
    id bigint(20) NOT NULL AUTO_INCREMENT,
    client_id bigint(20) NOT NULL,
    valor decimal(10,2) NOT NULL DEFAULT '0.00',
    status varchar(50) NOT NULL DEFAULT 'pendente',
    created_at datetime DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY  (id)
) $charset_collate;";

require_once ABSPATH . 'wp-admin/includes/upgrade.php';
dbDelta( $sql );
```

---

## 4. Guia de Estilo, Cores e UI/UX (AcroCRM-Style)

Para que o novo plugin tenha exatamente o mesmo aspecto e identidade visual de alto padrão, utilize os seguintes tokens de design baseados nas classes do Tailwind CSS:

### **Paleta de Cores**
- **Fundo Claro:** `bg-slate-50` ou `bg-white` para cartões.
- **Fundo Escuro:** `bg-slate-950` para a página e `bg-slate-900` para cartões.
- **Tom Primário (Ação/Destaque):** Indigo (`#6366f1` / `bg-indigo-600` no claro, `bg-indigo-500` ou `indigo-400` no escuro).
- **Indicadores Positivos (Receita/Sucesso):** Emerald (`#10b981` / `bg-emerald-600` ou `text-emerald-500`).
- **Indicadores Negativos (Despesas/Aviso):** Rose (`#f43f5e` / `bg-rose-600` ou `text-rose-500`).
- **Bordas:** `border-slate-200` no modo claro; `border-slate-800` no modo escuro.

### **Elementos de UI & Micro-Animações**
- **Cantos Arredondados:** 
  - Cartões menores e inputs: `rounded-2xl` (`rounded-[16px]`).
  - Painéis de gráficos e tabelas: `rounded-3xl` (`rounded-[24px]`).
  - Botões de ações primárias: `rounded-full` ou `rounded-xl`.
- **Efeitos de Hover (Ao aproximar o mouse):**
  - Aplique sempre: `hover:-translate-y-1 hover:shadow-lg transition-all duration-300` para dar o efeito dinâmico tridimensional nos cartões e botões.
- **Transição de Tela:** Uso da animação Tailwind customizada `@keyframes fadeIn` para que a mudança de abas/telas ocorra de maneira suave.

---

## 5. Estrutura de Diretórios Recomendada

Para organizar o projeto de forma modular para o Vite e WordPress:

```
novo-plugin/
│
├── novo-plugin.php            # Arquivo principal do plugin WordPress
├── package.json               # Configurações do npm e scripts do Vite
├── tailwind.config.js         # Configurações do compilador do TailwindCSS
├── vite.config.js             # Configurações do bundler Vite (gerando IIFE)
│
├── assets/
│   └── build/                 # Saída dos arquivos finais compilados (JS, CSS)
│
├── includes/                  # Código PHP Estruturado
│   ├── class-plugin-db.php    # Criação de tabelas
│   ├── class-plugin-admin.php # Menus e controle de rota Standalone
│   └── class-plugin-api.php   # Endpoints REST API
│
└── src/                       # Código React & Componentes
    ├── index.jsx              # Arquivo de entrada do React
    ├── index.css              # Importação do Tailwind e fontes
    ├── App.jsx                # Componente container / roteamento do App
    └── components/            # Componentes reutilizáveis (Abas, Dashboards, Modais)
```
