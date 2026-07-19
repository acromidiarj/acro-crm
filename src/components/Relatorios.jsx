import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, CartesianGrid, Legend } from 'recharts';
import { ArrowUpRight, ArrowDownRight, TrendingUp, BarChart3, Users, FileText, ClipboardList } from 'lucide-react';

const STAGE_ORDER = [
    'lead_captado', 'contato_realizado', 'qualificado',
    'proposta_enviada', 'reuniao_demo', 'em_negociacao',
    'contrato_aceito', 'desenvolvimento', 'projeto_entregue'
];

const STAGE_LABELS = {
    lead_captado: 'Lead Captado',
    contato_realizado: 'Contato Realizado',
    qualificado: 'Qualificado',
    proposta_enviada: 'Proposta Enviada',
    reuniao_demo: 'Reunião/Apresentação',
    em_negociacao: 'Em Negociação',
    contrato_aceito: 'Contrato Aceito',
    desenvolvimento: 'Em Andamento',
    projeto_entregue: 'Concluído',
    perdido: 'Perdido'
};

const FUNNEL_COLORS = [
    '#6366f1', '#818cf8', '#a78bfa', '#c084fc',
    '#e879f9', '#f472b6', '#fb923c', '#34d399', '#22d3ee'
];

export const Relatorios = () => {
    const [activeTab, setActiveTab] = useState('crm');
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if(typeof window.AcroCRMData === 'undefined') { setLoading(false); return; }
        fetch(`${window.AcroCRMData.apiUrl}/reports`, {
            headers: { 'X-WP-Nonce': window.AcroCRMData.nonce }
        })
        .then(r => r.json())
        .then(res => { setData(res); setLoading(false); })
        .catch(() => setLoading(false));
    }, []);
    const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

    const SkeletonReportCard = () => (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="w-24 h-2 skeleton mb-3 opacity-50" />
            <div className="w-32 h-6 skeleton" />
        </div>
    );

    const SkeletonChart = () => (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 h-full">
            <div className="w-48 h-4 skeleton mb-10" />
            <div className="space-y-8">
                {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i}>
                        <div className="flex justify-between mb-2">
                            <div className="w-24 h-2 skeleton" />
                            <div className="w-16 h-2 skeleton" />
                        </div>
                        <div className="w-full h-2 skeleton opacity-30" />
                    </div>
                ))}
            </div>
        </div>
    );

    const byStatus = data?.by_status || [];
    const byChannel = data?.by_channel || [];
    const byProjectType = data?.by_project_type || [];
    const totalQty = byStatus.reduce((acc, curr) => acc + parseInt(curr.qty), 0);
    const totalVal = byStatus.reduce((acc, curr) => acc + parseFloat(curr.total_value), 0);

    const chartData = byChannel.map(ch => ({
        name: ch.channel || 'Direto',
        value: parseInt(ch.qty)
    }));

    const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

    const wonLeadsArray = byStatus.filter(st => st.status === 'projeto_entregue' || st.status === 'contrato_aceito');
    const wonQty = wonLeadsArray.reduce((acc, curr) => acc + parseInt(curr.qty), 0);
    const conversionRate = totalQty > 0 ? Math.round((wonQty / totalQty) * 100) : 0;

    // Build funnel data ordered by pipeline stages
    const statusMap = {};
    byStatus.forEach(st => { statusMap[st.status] = parseInt(st.qty); });
    
    const funnelData = STAGE_ORDER
        .map(stage => ({ stage, label: STAGE_LABELS[stage] || stage, qty: statusMap[stage] || 0 }))
        .filter(d => d.qty > 0 || STAGE_ORDER.indexOf(d.stage) < 4); // Always show first 4 stages

    // Calculate cumulative funnel for drop-off (leads at stage N = sum of N and all later stages)
    const cumulativeFunnel = STAGE_ORDER.map((stage, i) => {
        const cumQty = STAGE_ORDER.slice(i).reduce((acc, s) => acc + (statusMap[s] || 0), 0);
        return { stage, label: STAGE_LABELS[stage] || stage, qty: cumQty };
    }).filter(d => d.qty > 0);

    const maxFunnelQty = cumulativeFunnel.length > 0 ? cumulativeFunnel[0].qty : 1;

    // Service type ranking
    const typeData = byProjectType.map(pt => ({
        name: pt.project_type || 'Outros',
        qty: parseInt(pt.qty)
    }));
    const maxTypeQty = typeData.length > 0 ? Math.max(...typeData.map(d => d.qty)) : 1;

    return (
        <div className="w-full flex flex-col">
            <header className="w-full flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 mb-6">
                <div className="flex items-center gap-4 sm:gap-5">
                    <div className="w-12 h-12 md:w-16 md:h-16 bg-indigo-600 dark:bg-slate-900 rounded-[18px] md:rounded-[24px] flex items-center justify-center shadow-2xl ring-4 md:ring-8 ring-slate-50 dark:ring-slate-800 shrink-0">
                        <svg className="w-6 h-6 md:w-8 md:h-8 text-white dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                    </div>
                    <div>
                        <h1 className="text-[28px] md:text-[32px] font-extrabold text-slate-900 dark:text-white tracking-[-0.02em] leading-tight">Relatórios Gerenciais</h1>
                        <p className="text-indigo-500 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] mt-1">Análise de Negócios</p>
                    </div>
                </div>

                <div className="flex items-center bg-slate-100 dark:bg-slate-950 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm w-full md:w-auto">
                    <button
                        onClick={() => setActiveTab('crm')}
                        className={`flex-1 md:flex-none px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all ${activeTab === 'crm' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Comercial (CRM)
                    </button>
                    <button
                        onClick={() => setActiveTab('erp')}
                        className={`flex-1 md:flex-none px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all ${activeTab === 'erp' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Operações & Finanças (ERP)
                    </button>
                </div>
            </header>

            {activeTab === 'crm' ? (
                <div className="animate-fadeIn">
                    {/* KPI Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
                        {loading ? (
                            <>
                                <SkeletonReportCard /><SkeletonReportCard /><SkeletonReportCard /><SkeletonReportCard />
                            </>
                        ) : (
                            <>
                                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Pipeline Total</p>
                                    <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{formatCurrency(totalVal)}</p>
                                </div>
                                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Total de Leads</p>
                                    <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{totalQty}</p>
                                </div>
                                <div className="bg-indigo-600 p-6 rounded-2xl text-white hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                                    <p className="text-[10px] font-black text-indigo-200 uppercase tracking-widest mb-2">Conversão Geral</p>
                                    <p className="text-2xl font-extrabold">{conversionRate}%</p>
                                </div>
                                <div className="bg-emerald-600 p-6 rounded-2xl text-white hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                                    <p className="text-[10px] font-black text-emerald-200 uppercase tracking-widest mb-2">Ticket Médio</p>
                                    <p className="text-2xl font-extrabold">{formatCurrency(totalQty > 0 ? totalVal / totalQty : 0)}</p>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Funnel + Volume by Stage */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
                        {loading ? (
                            <>
                                <SkeletonChart /><SkeletonChart />
                            </>
                        ) : (
                            <>
                                {/* Conversion Funnel */}
                                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6">
                                    <div className="mb-4">
                                        <h3 className="text-lg font-black text-slate-900 dark:text-white">Funil de Conversão</h3>
                                        <p className="text-[10px] font-medium text-slate-400 uppercase tracking-widest mt-1">Taxa de Perda Entre Etapas</p>
                                    </div>
                                    <div className="space-y-3">
                                        {cumulativeFunnel.map((item, i) => {
                                            const widthPercent = maxFunnelQty > 0 ? (item.qty / maxFunnelQty) * 100 : 0;
                                            const prevQty = i > 0 ? cumulativeFunnel[i - 1].qty : null;
                                            const dropOff = prevQty ? Math.round(((prevQty - item.qty) / prevQty) * 100) : null;

                                            return (
                                                <div key={item.stage} className="relative">
                                                    <div className="flex items-center justify-between mb-1">
                                                        <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">{item.label}</span>
                                                        <div className="flex items-center gap-3">
                                                            {dropOff !== null && dropOff > 0 && (
                                                                <span className="text-[10px] font-black text-rose-500 bg-rose-50 dark:bg-rose-900/30 px-2 py-0.5 rounded-full">
                                                                    ↓ {dropOff}%
                                                                </span>
                                                            )}
                                                            <span className="text-[12px] font-extrabold text-slate-900 dark:text-white">{item.qty}</span>
                                                        </div>
                                                    </div>
                                                    <div className="w-full h-6.5 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden relative">
                                                        <div 
                                                            className="h-full rounded-lg transition-all duration-700 flex items-center justify-end pr-3"
                                                            style={{ 
                                                                width: `${Math.max(widthPercent, 8)}%`,
                                                                background: `linear-gradient(135deg, ${FUNNEL_COLORS[i % FUNNEL_COLORS.length]}, ${FUNNEL_COLORS[(i + 1) % FUNNEL_COLORS.length]})`
                                                            }}
                                                        >
                                                            <span className="text-[9px] font-black text-white/80">
                                                                {Math.round(widthPercent)}%
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        {cumulativeFunnel.length === 0 && (
                                            <div className="text-center py-10 text-slate-400 font-bold text-sm">Sem dados no funil</div>
                                        )}
                                    </div>
                                </div>

                                {/* Volume by Stage */}
                                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6">
                                    <h3 className="text-lg font-black text-slate-900 dark:text-white mb-4">Volume por Etapa</h3>
                                    <div className="space-y-6">
                                        {byStatus.map((st, i) => {
                                            const perc = totalQty > 0 ? (parseInt(st.qty) / totalQty) * 100 : 0;
                                            return (
                                                <div key={i}>
                                                    <div className="flex justify-between items-center mb-2">
                                                        <span className="text-[11px] font-black uppercase text-slate-500">{STAGE_LABELS[st.status] || st.status.replace(/_/g, ' ')}</span>
                                                        <span className="text-xs font-bold text-slate-900 dark:text-white">{formatCurrency(st.total_value)}</span>
                                                    </div>
                                                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                                        <div style={{ width: `${perc}%` }} className="h-full bg-indigo-600 rounded-full transition-all duration-700"></div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Service Type Ranking + Channel Origin */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
                        {loading ? (
                            <>
                                <SkeletonChart /><SkeletonChart />
                            </>
                        ) : (
                            <>
                                {/* Service Type Ranking */}
                                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6">
                                    <div className="mb-4">
                                        <h3 className="text-lg font-black text-slate-800 dark:text-white">Ranking por Tipo de Serviço</h3>
                                        <p className="text-[10px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1">Distribuição de Leads</p>
                                    </div>
                                    {typeData.length > 0 ? (
                                        <div className="space-y-5">
                                            {typeData.map((item, i) => {
                                                const widthPercent = (item.qty / maxTypeQty) * 100;
                                                return (
                                                    <div key={i}>
                                                        <div className="flex justify-between items-center mb-2">
                                                            <span className="text-[12px] font-bold text-slate-700 dark:text-slate-300">{item.name}</span>
                                                            <span className="text-[13px] font-extrabold text-slate-800 dark:text-white">{item.qty} leads</span>
                                                        </div>
                                                        <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                                            <div 
                                                                className="h-full rounded-full transition-all duration-700"
                                                                style={{ 
                                                                    width: `${widthPercent}%`,
                                                                    background: `linear-gradient(90deg, ${COLORS[i % COLORS.length]}, ${COLORS[(i + 1) % COLORS.length]})`
                                                                }}
                                                            ></div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <div className="text-center py-10 text-slate-500 font-bold text-sm">Sem dados de tipos de serviço</div>
                                    )}
                                </div>

                                {/* Channels */}
                                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 flex flex-col items-center">
                                    <h3 className="text-lg font-black text-slate-900 dark:text-white mb-4 w-full">Canais de Origem</h3>
                                    <div className="w-full h-[240px]">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie data={chartData} innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                                                    {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                                                </Pie>
                                                <Tooltip />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 w-full mt-4">
                                        {chartData.map((d, i) => (
                                            <div key={i} className="flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                                                <span className="text-[10px] font-black uppercase text-slate-400">{d.name}: {d.value}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            ) : (
                /* Aba ERP - Operações & Financeiro */
                <div className="space-y-8 animate-fadeIn">
                    {/* KPI Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
                        {loading ? (
                            <><SkeletonReportCard /><SkeletonReportCard /><SkeletonReportCard /><SkeletonReportCard /></>
                        ) : (
                            <>
                                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Total Recebido (6 meses)</p>
                                    <p className="text-2xl font-extrabold text-emerald-500">
                                        {formatCurrency(data?.financial_history?.reduce((acc, c) => acc + c.recebido, 0) || 0)}
                                    </p>
                                </div>
                                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Total Pago (6 meses)</p>
                                    <p className="text-2xl font-extrabold text-rose-500">
                                        {formatCurrency(data?.financial_history?.reduce((acc, c) => acc + c.pago, 0) || 0)}
                                    </p>
                                </div>
                                <div className="bg-indigo-600 p-6 rounded-2xl text-white hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                                    <p className="text-[10px] font-black text-indigo-200 uppercase tracking-widest mb-2">Resultado Operacional</p>
                                    <p className="text-2xl font-extrabold">
                                        {formatCurrency(
                                            (data?.financial_history?.reduce((acc, c) => acc + c.recebido, 0) || 0) -
                                            (data?.financial_history?.reduce((acc, c) => acc + c.pago, 0) || 0)
                                        )}
                                    </p>
                                </div>
                                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                                    <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Contratos Ativos</p>
                                    <p className="text-2xl font-extrabold text-indigo-650 dark:text-indigo-400">
                                        {data?.by_periodicity?.reduce((acc, c) => acc + parseInt(c.qty), 0) || 0}
                                    </p>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Gráfico Histórico Financeiro */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 flex flex-col justify-between">
                            <div className="mb-4">
                                <h3 className="text-lg font-black text-slate-900 dark:text-white">Histórico de Faturamento</h3>
                                <p className="text-[10px] font-medium text-slate-400 uppercase tracking-widest mt-1">Valores Realizados nos últimos 6 meses</p>
                            </div>
                            <div className="h-64 w-full">
                                {loading ? (
                                    <div className="w-full h-full skeleton opacity-20" />
                                ) : (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={data?.financial_history} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
                                            <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 800 }} />
                                            <Tooltip 
                                                contentStyle={{ borderRadius: '12px', border: 'none', backgroundColor: '#1e293b', color: '#fff', padding: '12px' }}
                                                labelStyle={{ color: '#94a3b8', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase' }}
                                            />
                                            <Legend />
                                            <Bar dataKey="recebido" name="Receitas" fill="#10b981" radius={[4, 4, 0, 0]} />
                                            <Bar dataKey="pago" name="Despesas" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                )}
                            </div>
                        </div>

                        {/* Contratos por periodicidade */}
                        <div className="lg:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 flex flex-col items-center justify-between">
                            <h3 className="text-lg font-black text-slate-900 dark:text-white mb-4 w-full">Contratos por Recorrência</h3>
                            <div className="w-full h-[180px]">
                                {loading ? (
                                    <div className="w-full h-full skeleton opacity-20" />
                                ) : (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie 
                                                data={data?.by_periodicity?.map(p => ({ name: p.periodicity.toUpperCase(), value: parseInt(p.qty) })) || []} 
                                                innerRadius={50} 
                                                outerRadius={80} 
                                                paddingAngle={5} 
                                                dataKey="value"
                                            >
                                                {data?.by_periodicity?.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                                            </Pie>
                                            <Tooltip />
                                        </PieChart>
                                    </ResponsiveContainer>
                                )}
                            </div>
                            <div className="w-full space-y-2 mt-4">
                                {data?.by_periodicity?.map((d, i) => (
                                    <div key={i} className="flex justify-between items-center text-xs">
                                        <div className="flex items-center gap-2">
                                            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                                            <span className="font-bold text-slate-500 uppercase">{d.periodicity}</span>
                                        </div>
                                        <span className="font-extrabold text-slate-800 dark:text-slate-200">{d.qty} ({formatCurrency(d.total_value)})</span>
                                    </div>
                                ))}
                                {(!data?.by_periodicity || data.by_periodicity.length === 0) && (
                                    <p className="text-center text-slate-400 text-xs py-4">Nenhum contrato ativo cadastrado.</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Ranking de Técnicos/Produtividade */}
                    <div className="grid grid-cols-1 gap-8">
                        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6">
                            <div className="mb-4">
                                <h3 className="text-lg font-black text-slate-800 dark:text-white">Produtividade Operacional (OS Concluídas)</h3>
                                <p className="text-[10px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1">Ranking de Técnicos por OS Finalizadas</p>
                            </div>
                            {loading ? (
                                <div className="space-y-4">
                                    <div className="w-full h-8 skeleton opacity-25" />
                                    <div className="w-full h-8 skeleton opacity-25" />
                                </div>
                            ) : data?.by_tech && data.by_tech.length > 0 ? (
                                <div className="space-y-5">
                                    {data.by_tech.map((tech, i) => {
                                        const maxQty = Math.max(...data.by_tech.map(t => t.qty)) || 1;
                                        const widthPercent = (tech.qty / maxQty) * 100;
                                        return (
                                            <div key={i}>
                                                <div className="flex justify-between items-center mb-2">
                                                    <span className="text-[13px] font-bold text-slate-700 dark:text-slate-300">{tech.tech_name}</span>
                                                    <span className="text-[13px] font-extrabold text-slate-800 dark:text-white">{tech.qty} OS Concluídas</span>
                                                </div>
                                                <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                                    <div 
                                                        className="h-full rounded-full transition-all duration-700"
                                                        style={{ 
                                                            width: `${widthPercent}%`,
                                                            background: `linear-gradient(90deg, ${COLORS[i % COLORS.length]}, ${COLORS[(i + 1) % COLORS.length]})`
                                                        }}
                                                    ></div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <p className="text-slate-400 text-sm text-center py-6">Nenhuma Ordem de Serviço concluída registrada por profissional.</p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
