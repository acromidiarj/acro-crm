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

const App = () => {
    const [currentPage, setCurrentPage] = useState('acrocrm-dashboard');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [globalScheduleLead, setGlobalScheduleLead] = useState(null);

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
        const urlParams = new URL(window.location.href).searchParams;
        const page = urlParams.get('page');
        if (page) {
            setCurrentPage(page);
        }
    }, [window.location.search]);

    const renderContent = () => {
        switch(currentPage) {
            case 'acrocrm-kanban':
                return <Kanban openModal={openModal} refreshTrigger={refreshTrigger} triggerRefresh={triggerRefresh} />;
            case 'acrocrm-clients':
                return <Clientes openModal={openModal} refreshTrigger={refreshTrigger} triggerRefresh={triggerRefresh} />;
            case 'acrocrm-reports':
                return <Relatorios />;
            case 'acrocrm-settings':
                return <Configuracoes />;
            case 'acrocrm-license':
                return <Licenca />;
            case 'acrocrm-dashboard':
            default:
                return <Dashboard refreshTrigger={refreshTrigger} />;
        }
    };

    const [themeMode, setThemeMode] = useState(window.AcroCRMData?.theme || 'dark');
    const isDarkMode = themeMode === 'dark';

    useEffect(() => {
        const handleThemeChange = (e) => {
            const newTheme = e.detail?.theme || 'dark';
            setThemeMode(newTheme);
        };
        window.addEventListener('acrocrm-theme-change', handleThemeChange);

        const handleOpenLead = (e) => {
            if (e.detail?.lead) setGlobalScheduleLead(e.detail.lead);
        };
        window.addEventListener('acrocrm-open-lead', handleOpenLead);

        return () => {
            window.removeEventListener('acrocrm-theme-change', handleThemeChange);
            window.removeEventListener('acrocrm-open-lead', handleOpenLead);
        };
    }, []);

    return (
        <div className={`min-h-[100dvh] w-full font-sans antialiased overflow-x-hidden transition-colors duration-300 ${isDarkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
            <div className="p-4 md:p-8 pb-32 max-w-[1600px] mx-auto w-full relative">
                <div className="flex justify-between items-center mb-6 md:mb-8 animate-in fade-in slide-in-from-top-4 duration-700">
                    <div className="flex items-center">
                        {window.AcroCRMData?.whitelabel_logo ? (
                            <img src={window.AcroCRMData.whitelabel_logo} alt="Logo" className="h-8 md:h-10 w-auto object-contain" />
                        ) : (
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 md:w-10 md:h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-lg shadow-lg">A</div>
                                <span className="font-black text-lg md:text-xl tracking-tighter text-slate-900 dark:text-white">Acro<span className="text-indigo-500">CRM</span></span>
                            </div>
                        )}
                    </div>
                    <UserProfile />
                </div>
                
                {renderContent()}
            </div>
            
            <AgendaPopup />

            <LeadModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                onSuccess={triggerRefresh}
            />

            {globalScheduleLead && (
                <ScheduleModal 
                    lead={globalScheduleLead} 
                    onClose={() => setGlobalScheduleLead(null)} 
                />
            )}
        </div>
    );
};

export default App;
