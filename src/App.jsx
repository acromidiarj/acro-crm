import React, { useState, useEffect } from 'react';
import { Kanban } from './components/Kanban';
import { Dashboard } from './components/Dashboard';
import { Clientes } from './components/Clientes';
import { Configuracoes } from './components/Configuracoes';
import { Relatorios } from './components/Relatorios';
import { AgendaPopup } from './components/AgendaPopup';
import { LeadModal } from './components/LeadModal';
import { Licenca } from './components/Licenca';
import { UserProfile } from './components/UserProfile';
import { ScheduleModal } from './components/ScheduleModal';
import { GlobalSearch } from './components/GlobalSearch';
import { EditLeadModal } from './components/EditLeadModal';

// ERP Imports
import { Agenda } from './components/Agenda';
import { KanbanOS } from './components/KanbanOS';
import { Contratos } from './components/Contratos';
import { Financeiro } from './components/Financeiro';
import { ContasPagar } from './components/ContasPagar';

const App = () => {
    const [currentPage, setCurrentPage] = useState('acrocrm-dashboard');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [globalScheduleLead, setGlobalScheduleLead] = useState(null);
    const [globalEditLead, setGlobalEditLead] = useState(null);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [themeMode, setThemeMode] = useState(window.AcroCRMData?.theme || 'dark');

    const isDarkMode = themeMode === 'dark';

    // Roteamento SPA nativo (Back/Forward e pushState)
    useEffect(() => {
        const handlePopState = () => {
            const urlParams = new URL(window.location.href).searchParams;
            const page = urlParams.get('page') || 'dashboard';
            setCurrentPage(page);
        };
        window.addEventListener('popstate', handlePopState);
        
        // Carregamento inicial do parâmetro da URL
        const urlParams = new URL(window.location.href).searchParams;
        const page = urlParams.get('page');
        if (page) {
            setCurrentPage(page);
        }

        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    const navigateTo = (pageName) => {
        setCurrentPage(pageName);
        const url = new URL(window.location.href);
        url.searchParams.set('page', pageName);
        window.history.pushState(null, '', url.pathname + url.search);
    };

    const toggleTheme = async () => {
        const targetTheme = themeMode === 'dark' ? 'light' : 'dark';
        setThemeMode(targetTheme);
        
        window.dispatchEvent(new CustomEvent('acrocrm-theme-change', { detail: { theme: targetTheme } }));

        try {
            const getSettingsRes = await fetch(`${window.AcroCRMData.apiUrl}/settings`, {
                headers: { 'X-WP-Nonce': window.AcroCRMData.nonce }
            });
            if (getSettingsRes.ok) {
                const currentSettings = await getSettingsRes.json();
                currentSettings.theme_mode = targetTheme;
                
                await fetch(`${window.AcroCRMData.apiUrl}/settings`, {
                    method: 'POST',
                    headers: { 'X-WP-Nonce': window.AcroCRMData.nonce, 'Content-Type': 'application/json' },
                    body: JSON.stringify(currentSettings)
                });
            }
        } catch (e) {
            console.error('Erro ao salvar tema:', e);
        }
    };

    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                e.stopImmediatePropagation();
                setIsSearchOpen(prev => !prev);
            }
        };
        window.addEventListener('keydown', handleKeyDown, true);
        return () => window.removeEventListener('keydown', handleKeyDown, true);
    }, []);

    const openModal = () => setIsModalOpen(true);
    const triggerRefresh = () => setRefreshTrigger(prev => prev + 1);

    // Sistema de Alertas Sonoros
    window.playNotificationSound = () => {
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
        audio.volume = 0.5;
        audio.play().catch(e => console.log('Audio play blocked:', e));
    };

    window.playSuccessSound = () => {
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2354/2354-preview.mp3');
        audio.volume = 0.4;
        audio.play().catch(e => console.log('Audio play blocked:', e));
    };

    useEffect(() => {
        const handleThemeChange = (e) => {
            const newTheme = e.detail?.theme || 'dark';
            setThemeMode(newTheme);
        };
        window.addEventListener('acrocrm-theme-change', handleThemeChange);

        const handleOpenLead = (e) => {
            if (e.detail?.lead) setGlobalScheduleLead(e.detail.lead);
        };
        const handleViewLead = (e) => {
            if (e.detail?.lead) setGlobalEditLead(e.detail.lead);
        };
        window.addEventListener('acrocrm-open-lead', handleOpenLead);
        window.addEventListener('acrocrm-view-lead', handleViewLead);

        const handleOpenSearch = () => setIsSearchOpen(true);
        window.addEventListener('acrocrm-open-search', handleOpenSearch);

        return () => {
            window.removeEventListener('acrocrm-theme-change', handleThemeChange);
            window.removeEventListener('acrocrm-open-lead', handleOpenLead);
            window.removeEventListener('acrocrm-view-lead', handleViewLead);
            window.removeEventListener('acrocrm-open-search', handleOpenSearch);
        };
    }, []);

    const isModuleAllowed = (id) => {
        const key = id.replace('acrocrm-', '').replace('acroerp-', '');
        return window.AcroCRMData?.allowedModules?.[key] !== false;
    };

    const renderContent = () => {
        switch(currentPage) {
            case 'vendas': return <Kanban openModal={openModal} refreshTrigger={refreshTrigger} triggerRefresh={triggerRefresh} />;
            case 'clientes': return <Clientes openModal={openModal} refreshTrigger={refreshTrigger} triggerRefresh={triggerRefresh} />;
            case 'relatorios': return <Relatorios />;
            case 'configuracoes': return <Configuracoes />;
            case 'licenca': return <Licenca />;
            case 'operacoes': return <KanbanOS />;
            case 'agenda': return <Agenda />;
            case 'contratos': return <Contratos />;
            case 'financeiro': return <Financeiro />;
            case 'contas-pagar': return <ContasPagar />;
            case 'dashboard':
            default:
                return <Dashboard refreshTrigger={refreshTrigger} />;
        }
    };

    const menuItems = [
        {
            id: 'dashboard',
            label: 'Dashboard',
            icon: (active) => (
                <svg className={`w-5 h-5 transition-transform ${active ? 'scale-110' : 'group-hover:scale-110'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4zM14 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2v-4z" />
                </svg>
            )
        },
        {
            id: 'vendas',
            label: 'Vendas (Pipeline)',
            icon: (active) => (
                <svg className={`w-5 h-5 transition-transform ${active ? 'scale-110' : 'group-hover:scale-110'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
                </svg>
            )
        },
        {
            id: 'clientes',
            label: 'Clientes',
            icon: (active) => (
                <svg className={`w-5 h-5 transition-transform ${active ? 'scale-110' : 'group-hover:scale-110'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
            )
        },
        {
            id: 'operacoes',
            label: 'Operações (OS)',
            icon: (active) => (
                <svg className={`w-5 h-5 transition-transform ${active ? 'scale-110' : 'group-hover:scale-110'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
            )
        },
        {
            id: 'agenda',
            label: 'Agenda de Serviços',
            icon: (active) => (
                <svg className={`w-5 h-5 transition-transform ${active ? 'scale-110' : 'group-hover:scale-110'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
            )
        },
        {
            id: 'contratos',
            label: 'Contratos (Assinaturas)',
            icon: (active) => (
                <svg className={`w-5 h-5 transition-transform ${active ? 'scale-110' : 'group-hover:scale-110'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            )
        },
        {
            id: 'financeiro',
            label: 'Contas a Receber',
            icon: (active) => (
                <svg className={`w-5 h-5 transition-transform ${active ? 'scale-110' : 'group-hover:scale-110'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            )
        },
        {
            id: 'contas-pagar',
            label: 'Contas a Pagar',
            icon: (active) => (
                <svg className={`w-5 h-5 transition-transform ${active ? 'scale-110' : 'group-hover:scale-110'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
            )
        },
        {
            id: 'relatorios',
            label: 'Relatórios',
            icon: (active) => (
                <svg className={`w-5 h-5 transition-transform ${active ? 'scale-110' : 'group-hover:scale-110'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
            )
        },
        {
            id: 'configuracoes',
            label: 'Configurações',
            icon: (active) => (
                <svg className={`w-5 h-5 transition-transform ${active ? 'scale-110' : 'group-hover:scale-110'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            )
        },
        {
            id: 'licenca',
            label: 'Licença',
            icon: (active) => (
                <svg className={`w-5 h-5 transition-transform ${active ? 'scale-110' : 'group-hover:scale-110'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
            )
        }
    ];

    const menuGroups = [
        {
            title: 'CRM / Comercial',
            items: ['dashboard', 'vendas', 'clientes']
        },
        {
            title: 'ERP / Operações',
            items: ['operacoes', 'agenda', 'contratos']
        },
        {
            title: 'Financeiro',
            items: ['financeiro', 'contas-pagar']
        },
        {
            title: 'Gerencial',
            items: ['relatorios', 'configuracoes', 'licenca']
        }
    ];

    return (
        <div className={`flex h-screen w-screen overflow-hidden font-sans antialiased transition-colors duration-300 ${isDarkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
            
            {/* BARRA LATERAL (DESKTOP) */}
            <aside className="hidden lg:flex flex-col w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shrink-0 select-none">
                {/* Logo Area */}
                <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    {window.AcroCRMData?.whitelabel_logo ? (
                        <img 
                            src={window.AcroCRMData.whitelabel_logo} 
                            alt="Logo" 
                            className="h-8 w-auto object-contain transition-all" 
                            style={themeMode === 'dark' ? { filter: 'brightness(0) invert(1)' } : {}}
                        />
                    ) : (
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-lg shadow-lg">A</div>
                            <span className="font-black text-lg tracking-tighter text-slate-900 dark:text-white">Acro<span className="text-indigo-500">CRM</span></span>
                        </div>
                    )}
                </div>
                
                {/* Menu de Navegação */}
                <nav className="flex-1 px-4 py-6 space-y-4 overflow-y-auto custom-scrollbar">
                    {menuGroups.map((group, gIdx) => {
                        const allowedItems = menuItems.filter(item => group.items.includes(item.id) && isModuleAllowed(item.id));
                        if (allowedItems.length === 0) return null;
                        
                        return (
                            <div key={gIdx} className="space-y-1">
                                <div className="px-3 py-1.5 text-[9px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-[0.2em]">
                                    {group.title}
                                </div>
                                {allowedItems.map(item => {
                                    const active = currentPage === item.id;
                                    return (
                                        <button
                                            key={item.id}
                                            onClick={() => navigateTo(item.id)}
                                            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all duration-200 group ${active ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-105 hover:bg-slate-100 dark:hover:bg-slate-800/50'}`}
                                        >
                                            {item.icon(active)}
                                            <span>{item.label}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        );
                    })}
                </nav>

                {/* Perfil do Usuário */}
                <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-3">
                    {/* Alteração do Modo Claro / Modo Escuro */}
                    <div className="flex items-center justify-between px-3 py-1.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                        <span className="text-[10px] font-black uppercase tracking-wider">Aparência</span>
                        <div className="flex bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-0.5 shadow-sm">
                            <button 
                                onClick={() => { if (themeMode === 'dark') toggleTheme(); }}
                                className={`p-1.5 rounded-lg transition-all ${themeMode === 'light' ? 'bg-amber-50 dark:bg-slate-850 text-amber-500 shadow-sm' : 'text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'}`}
                                title="Modo Claro"
                            >
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m12.728 12.728l.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
                                </svg>
                            </button>
                            <button 
                                onClick={() => { if (themeMode === 'light') toggleTheme(); }}
                                className={`p-1.5 rounded-lg transition-all ${themeMode === 'dark' ? 'bg-indigo-950 dark:bg-slate-850 text-indigo-400 shadow-sm' : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'}`}
                                title="Modo Escuro"
                            >
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                                </svg>
                            </button>
                        </div>
                    </div>
                    <UserProfile />
                </div>
            </aside>

            {/* CONTAINER PRINCIPAL */}
            <div className="flex-1 flex flex-col h-full overflow-hidden">
                
                {/* TOPBAR PARA MOBILE */}
                <header className="flex lg:hidden items-center justify-between px-4 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shrink-0">
                    <div className="flex items-center gap-3">
                        <button 
                            onClick={() => setIsMobileMenuOpen(true)}
                            className="p-2 -ml-2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 focus:outline-none"
                        >
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </button>
                        {window.AcroCRMData?.whitelabel_logo ? (
                            <img src={window.AcroCRMData.whitelabel_logo} alt="Logo" className="h-6 w-auto object-contain" />
                        ) : (
                            <span className="font-black text-base tracking-tighter text-slate-900 dark:text-white">Acro<span className="text-indigo-500">CRM</span></span>
                        )}
                    </div>
                    <UserProfile />
                </header>


                {/* PAINEL DE CONTEÚDO PRINCIPAL COM SCROLL */}
                <main className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar relative">
                    <div className="max-w-[1600px] mx-auto w-full">
                        {renderContent()}
                    </div>
                </main>
            </div>

            {/* MENU DRAWER MOBILE (SLIDE-OVER) */}
            {isMobileMenuOpen && (
                <div className="fixed inset-0 z-50 lg:hidden flex">
                    {/* Overlay */}
                    <div 
                        className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
                        onClick={() => setIsMobileMenuOpen(false)}
                    ></div>
                    {/* Conteúdo do Drawer */}
                    <div className="relative flex flex-col w-72 max-w-xs bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-300 h-full p-6 shadow-2xl transition-transform duration-300">
                        <div className="flex items-center justify-between pb-6 border-b border-slate-200 dark:border-slate-800">
                            {window.AcroCRMData?.whitelabel_logo ? (
                                <img 
                                    src={window.AcroCRMData.whitelabel_logo} 
                                    alt="Logo" 
                                    className="h-8 w-auto object-contain transition-all" 
                                    style={themeMode === 'dark' ? { filter: 'brightness(0) invert(1)' } : {}}
                                />
                            ) : (
                                <span className="font-black text-lg tracking-tighter text-slate-900 dark:text-white">Acro<span className="text-indigo-500">CRM</span></span>
                            )}
                            <button 
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 focus:outline-none"
                            >
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <nav className="flex-1 py-6 space-y-4 overflow-y-auto custom-scrollbar">
                            {menuGroups.map((group, gIdx) => {
                                const allowedItems = menuItems.filter(item => group.items.includes(item.id) && isModuleAllowed(item.id));
                                if (allowedItems.length === 0) return null;
                                
                                return (
                                    <div key={gIdx} className="space-y-1">
                                        <div className="px-3 py-1.5 text-[9px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-[0.2em]">
                                            {group.title}
                                        </div>
                                        {allowedItems.map(item => {
                                            const active = currentPage === item.id;
                                            return (
                                                <button
                                                    key={item.id}
                                                    onClick={() => {
                                                        navigateTo(item.id);
                                                        setIsMobileMenuOpen(false);
                                                    }}
                                                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all duration-200 group ${active ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/50'}`}
                                                >
                                                    {item.icon(active)}
                                                    <span>{item.label}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                );
                            })}
                        </nav>
                        <div className="border-t border-slate-200 dark:border-slate-800 pt-4 flex flex-col gap-3">
                            {/* Alteração do Modo Claro / Modo Escuro */}
                            <div className="flex items-center justify-between px-3 py-1.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                                <span className="text-[10px] font-black uppercase tracking-wider">Aparência</span>
                                <div className="flex bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-0.5 shadow-sm">
                                    <button 
                                        onClick={() => { if (themeMode === 'dark') toggleTheme(); }}
                                        className={`p-1.5 rounded-lg transition-all ${themeMode === 'light' ? 'bg-amber-50 dark:bg-slate-850 text-amber-500 shadow-sm' : 'text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'}`}
                                        title="Modo Claro"
                                    >
                                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m12.728 12.728l.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
                                        </svg>
                                    </button>
                                    <button 
                                        onClick={() => { if (themeMode === 'light') toggleTheme(); }}
                                        className={`p-1.5 rounded-lg transition-all ${themeMode === 'dark' ? 'bg-indigo-950 dark:bg-slate-850 text-indigo-400 shadow-sm' : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'}`}
                                        title="Modo Escuro"
                                    >
                                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                            <button
                                onClick={() => {
                                    setIsMobileMenuOpen(false);
                                    openModal();
                                }}
                                className="w-full flex items-center justify-center gap-1.5 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold shadow-md active:scale-95 transition-all"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                </svg>
                                <span>Novo Lead</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* POPUPS E MODAIS GLOBAIS */}
            <AgendaPopup />

            <LeadModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                onSuccess={triggerRefresh}
            />

            {globalScheduleLead && (
                <ScheduleModal 
                    isOpen={!!globalScheduleLead} 
                    onClose={() => setGlobalScheduleLead(null)} 
                    lead={globalScheduleLead} 
                />
            )}

            {globalEditLead && (
                <EditLeadModal 
                    lead={globalEditLead} 
                    onClose={() => setGlobalEditLead(null)} 
                    onSaved={() => {
                        setGlobalEditLead(null);
                        triggerRefresh();
                    }}
                />
            )}

            <GlobalSearch 
                isOpen={isSearchOpen} 
                onClose={() => setIsSearchOpen(false)} 
            />
        </div>
    );
};

export default App;
