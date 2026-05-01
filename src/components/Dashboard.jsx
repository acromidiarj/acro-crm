import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';

const STAGE_PROBABILITY = {
    lead_captado: 0.05,
    contato_realizado: 0.10,
    qualificado: 0.20,
    proposta_enviada: 0.40,
    reuniao_demo: 0.50,
    em_negociacao: 0.60,
    contrato_aceito: 0.80,
    desenvolvimento: 0.90,
    projeto_entregue: 1.0,
    perdido: 0
};

export const Dashboard = ({ refreshTrigger }) => {
    const [stats, setStats] = useState({
        totalLeads: 0,
        activeLeads: 0,
        negotiationLeads: 0,
        deliveredLeads: 0,
        totalValue: 0,
        forecastValue: 0,
        conversionRate: 0,
        ticketMedio: 0,
        chartData: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if(typeof window.AcroCRMData === 'undefined') { setLoading(false); return; }

        const endpoint = (window.AcroCRMData.apiUrl || '').replace(/\/$/, '') + '/leads';
        
        fetch(endpoint, {
            headers: { 'X-WP-Nonce': window.AcroCRMData.nonce }
        })
        .then(r => r.json())
        .then(data => {
            let allLeads = [];
            let active = 0;
            let negotiation = 0;
            let delivered = 0;
            let forecastTotal = 0;
            
            Object.entries(data).forEach(([funnelKey, funnel]) => {
                Object.entries(funnel).forEach(([statusKey, statusGroup]) => {
                    if (Array.isArray(statusGroup)) {
                        allLeads = [...allLeads, ...statusGroup];
                        statusGroup.forEach(lead => {
                            const prob = STAGE_PROBABILITY[statusKey] || 0;
                            forecastTotal += (lead.value || 0) * prob;
                        });
                    }
                });
            });

            active = (data.captacao ? Object.values(data.captacao).flat().length : 0);
            negotiation = (data.comercial ? Object.values(data.comercial).flat().length : 0);
            delivered = (data.fechamento && data.fechamento['projeto_entregue'] ? data.fechamento['projeto_entregue'].length : 0);
            
            const totalVal = allLeads.reduce((acc, curr) => acc + (curr.value || 0), 0);
            const wonLeads = delivered + (data.fechamento && data.fechamento['contrato_aceito'] ? data.fechamento['contrato_aceito'].length : 0);
            const convRate = allLeads.length > 0 ? Math.round((wonLeads / allLeads.length) * 100) : 0;
            const ticket = allLeads.length > 0 ? totalVal / allLeads.length : 0;

            const chartPoints = [];
            for (let i = 6; i >= 0; i--) {
                const d = new Date();
                d.setDate(d.getDate() - i);
                const y = d.getFullYear();
                const m = String(d.getMonth() + 1).padStart(2, '0');
                const dayValue = String(d.getDate()).padStart(2, '0');
                const dayStr = `${y}-${m}-${dayValue}`;
                const label  = d.toLocaleDateString('pt-BR', { weekday: 'short' }).toUpperCase().replace('.', '');
                chartPoints.push({ dayStr, label, count: 0 });
            }

            allLeads.forEach(lead => {
                if (!lead.created_at) return;
                const leadDate = lead.created_at.split(' ')[0];
                const point = chartPoints.find(p => p.dayStr === leadDate);
                if (point) point.count++;
            });

            setStats({
                totalLeads: allLeads.length,
                activeLeads: active,
                negotiationLeads: negotiation,
                deliveredLeads: delivered,
                totalValue: totalVal,
                forecastValue: forecastTotal,
                conversionRate: convRate,
                ticketMedio: ticket,
                chartData: chartPoints
            });
            setLoading(false);
        }).catch(() => setLoading(false));
    }, [refreshTrigger]);

    const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

    const MiniChart = ({ color }) => (
        <svg className="w-full h-10 mt-4" viewBox="0 0 100 20" preserveAspectRatio="none">
            <path d="M0 15 Q 25 5, 50 12 T 100 5" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </svg>
    );

    const SkeletonCard = () => (
        <div className="p-8 bg-white dark:bg-slate-900 rounded-[40px] border border-slate-200 dark:border-slate-800 transition-all duration-500">
            <div className="w-24 h-3 skeleton mb-4" />
            <div className="w-16 h-10 skeleton mb-6" />
            <div className="w-full h-10 skeleton opacity-30" />
        </div>
    );

    const forecastPercent = stats.totalValue > 0 ? Math.round((stats.forecastValue / stats.totalValue) * 100) : 0;

    return (
        <div className="w-full flex flex-col gap-10">
            <header className="w-full flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0">
                <div className="flex items-center gap-4 sm:gap-5">
                    <div className="w-12 h-12 md:w-16 md:h-16 bg-slate-900 rounded-[18px] md:rounded-[24px] flex items-center justify-center shadow-2xl  ring-4 md:ring-8 ring-slate-50 shrink-0">
                        <svg className="w-6 h-6 md:w-8 md:h-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v16m-6 0a2 2 0 002 2h2a2 2 0 002-2" /></svg>
                    </div>
                    <div>
                        <h1 className="text-[28px] md:text-[32px] font-extrabold text-slate-900 dark:text-white tracking-[-0.02em] leading-tight">Dashboard</h1>
                        <p className="text-indigo-500 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] mt-1">Visão Geral</p>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-[22px] px-6 py-3 flex items-center gap-4 shadow-sm w-full md:w-auto">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-inner shrink-0">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2-2v12a2 2 0 002 2z" /></svg>
                    </div>
                    <div>
                        <span className="block text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Data de Hoje</span>
                        <span className="block text-sm font-black text-slate-700 dark:text-slate-200">{new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
                    </div>
                </div>
            </header>
            
            {window.AcroCRMData?.license?.status === 'expired' && (
                <div className="w-full bg-rose-50 border border-rose-100 rounded-[35px] p-8 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-6">
                        <div className="w-14 h-14 rounded-2xl bg-rose-500 flex items-center justify-center text-white shadow-lg shadow-rose-200">
                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
                        </div>
                        <div>
                            <h4 className="text-rose-900 font-black text-[18px] tracking-tight">Sua licença expirou!</h4>
                            <p className="text-rose-600 text-sm font-bold">O sistema entrou em Modo de Leitura. Renove sua licença para continuar operando.</p>
                        </div>
                    </div>
                    <a href="#" className="bg-rose-600 hover:bg-rose-700 text-white px-8 py-4 rounded-[22px] text-[13px] font-black tracking-widest uppercase transition-all shadow-xl shadow-rose-200">RENOVAR AGORA</a>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {loading ? (
                    <>
                        <SkeletonCard /><SkeletonCard /><SkeletonCard /><SkeletonCard />
                    </>
                ) : (
                    [
                        { label: 'Leads Ativos', val: stats.totalLeads, color: '#6366f1', isCurrency: false },
                        { label: 'Em Negociação', val: stats.negotiationLeads, color: '#f59e0b', isCurrency: false },
                        { label: 'Taxa de Conversão', val: `${stats.conversionRate}%`, color: '#10b981', isCurrency: false },
                        { label: 'Ticket Médio', val: formatCurrency(stats.ticketMedio), color: '#8b5cf6', isCurrency: true }
                    ].map((item, i) => (
                        <div key={i} className="p-8 bg-white dark:bg-slate-900 rounded-[40px] border border-slate-200 dark:border-slate-800 group hover:shadow-2xl hover:-translate-y-1 transition-all duration-500">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4 block">{item.label}</span>
                            <div className={`${item.isCurrency ? 'text-[24px]' : 'text-[40px]'} font-extrabold text-slate-800 dark:text-white leading-none tracking-tight group-hover:scale-105 transition-transform origin-left duration-500`}>
                                {item.val}
                            </div>
                            <MiniChart color={item.color} />
                        </div>
                    ))
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-10">
                <div className="lg:col-span-1 bg-slate-900 rounded-[35px] md:rounded-[50px] p-8 md:p-12 text-white flex flex-col justify-between relative overflow-hidden shadow-2xl ">
                    <div className="z-10">
                        <span className="text-indigo-300 text-[11px] font-bold uppercase tracking-[0.2em] mb-2 block">Receita Projetada (Forecast)</span>
                        <h2 className="text-[32px] md:text-[38px] font-extrabold leading-tight tracking-tight text-white drop-shadow-sm">
                            {loading ? <div className="w-48 h-10 skeleton opacity-20" /> : formatCurrency(stats.forecastValue)}
                        </h2>
                        <p className="text-slate-400 text-[12px] font-medium mt-2">
                            Baseado na probabilidade de conversão de cada estágio do funil
                        </p>
                    </div>
                    <div className="mt-12 flex items-center justify-between z-10">
                        <div>
                            <span className="block text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">Pipeline Total</span>
                            <span className="text-white/70 font-bold text-sm">{formatCurrency(stats.totalValue)}</span>
                        </div>
                        <div className="text-right">
                            <span className="block text-emerald-400 font-extrabold text-sm">{forecastPercent}%</span>
                            <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Probabilidade Média</span>
                        </div>
                    </div>
                    <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-indigo-600/30 rounded-full blur-[100px]"></div>
                </div>

                <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[35px] md:rounded-[50px] p-8 md:p-12 shadow-sm flex flex-col">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h3 className="text-2xl font-bold text-slate-800 dark:text-white tracking-tight">Evolução Semanal</h3>
                            <p className="text-[10px] font-medium text-slate-400 uppercase tracking-widest mt-1">Novos Leads por Dia</p>
                        </div>
                    </div>
                    <div className="flex-1 min-h-[220px] w-full mt-2">
                        {loading ? (
                            <div className="w-full h-full skeleton opacity-20 rounded-[30px]" />
                        ) : stats.chartData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={stats.chartData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4}/>
                                            <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 800 }} dy={10} />
                                    <Tooltip 
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', padding: '12px' }}
                                        labelStyle={{ color: '#64748b', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase' }}
                                        itemStyle={{ color: '#4f46e5', fontWeight: 900 }}
                                    />
                                    <Area type="monotone" dataKey="count" name="Leads" stroke="#4f46e5" strokeWidth={4} fillOpacity={1} fill="url(#colorCount)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-400 font-bold text-sm">Sem métricas disponíveis</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
