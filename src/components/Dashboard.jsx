import React, { useState, useEffect } from 'react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid, ResponsiveContainer } from 'recharts';
import { Kanban, TrendingUp, Calendar, ClipboardCheck, ArrowUpRight, ArrowDownRight, UserCheck, Wallet } from 'lucide-react';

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
    const [activeTab, setActiveTab] = useState('crm'); // 'crm' ou 'erp'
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
    const [erpStats, setErpStats] = useState({
        os: { aberta: 0, execucao: 0, concluida: 0 },
        financial: { receivable_pending: 0, receivable_paid_month: 0, payable_pending: 0, payable_paid_month: 0 },
        audit: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if(typeof window.AcroCRMData === 'undefined') { setLoading(false); return; }

        const fetchCRM = async () => {
            const endpoint = (window.AcroCRMData.apiUrl || '').replace(/\/$/, '') + '/leads';
            try {
                const r = await fetch(endpoint, { headers: { 'X-WP-Nonce': window.AcroCRMData.nonce } });
                if (r.ok) {
                    const data = await r.json();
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
                }
            } catch (e) {
                console.error(e);
            }
        };

        const fetchERP = async () => {
            const endpoint = (window.AcroCRMData.apiUrl || '').replace(/\/$/, '') + '/erp-dashboard';
            try {
                const r = await fetch(endpoint, { headers: { 'X-WP-Nonce': window.AcroCRMData.nonce } });
                if (r.ok) {
                    const data = await r.json();
                    setErpStats(data);
                }
            } catch (e) {
                console.error(e);
            }
        };

        const loadAll = async () => {
            setLoading(true);
            await Promise.all([fetchCRM(), fetchERP()]);
            setLoading(false);
        };
        loadAll();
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
        <div className="w-full flex flex-col gap-8">
            <header className="w-full flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0">
                <div className="flex items-center gap-4 sm:gap-5">
                    <div className="w-12 h-12 md:w-16 md:h-16 bg-indigo-600 dark:bg-slate-900 rounded-[18px] md:rounded-[24px] flex items-center justify-center shadow-2xl ring-4 md:ring-8 ring-slate-50 shrink-0">
                        <TrendingUp className="w-6 h-6 md:w-8 md:h-8 text-white dark:text-indigo-400" />
                    </div>
                    <div>
                        <h1 className="text-[28px] md:text-[32px] font-extrabold text-slate-900 dark:text-white tracking-[-0.02em] leading-tight">Painel Executivo</h1>
                        <p className="text-indigo-500 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] mt-1">Unified CRM & ERP Suite</p>
                    </div>
                </div>

                <div className="flex items-center bg-slate-100 dark:bg-slate-950 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm w-full md:w-auto">
                    <button
                        onClick={() => setActiveTab('crm')}
                        className={`flex-1 md:flex-none px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all ${activeTab === 'crm' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Vendas (Pipeline)
                    </button>
                    <button
                        onClick={() => setActiveTab('erp')}
                        className={`flex-1 md:flex-none px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all ${activeTab === 'erp' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Operações (OS e Finanças)
                    </button>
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

            {activeTab === 'crm' ? (
                /* Aba CRM - Vendas e Funil */
                <div className="space-y-8 animate-fadeIn">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {loading ? (
                            <><SkeletonCard /><SkeletonCard /><SkeletonCard /><SkeletonCard /></>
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
                        <div className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-[35px] md:rounded-[50px] p-8 md:p-12 text-slate-800 dark:text-white flex flex-col justify-between relative overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800">
                            <div className="z-10">
                                <span className="text-indigo-600 dark:text-indigo-300 text-[11px] font-bold uppercase tracking-[0.2em] mb-2 block">Receita Projetada (Forecast)</span>
                                <h2 className="text-[32px] md:text-[38px] font-extrabold leading-tight tracking-tight text-slate-800 dark:text-white drop-shadow-sm dark:drop-shadow-none">
                                    {loading ? <div className="w-48 h-10 skeleton opacity-20" /> : formatCurrency(stats.forecastValue)}
                                </h2>
                                <p className="text-slate-500 dark:text-slate-400 text-[12px] font-medium mt-2">
                                    Baseado na probabilidade de conversão de cada estágio do funil
                                </p>
                            </div>
                            <div className="mt-12 flex items-center justify-between z-10">
                                <div>
                                    <span className="block text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">Pipeline Total</span>
                                    <span className="text-slate-700 dark:text-white/70 font-bold text-sm">{formatCurrency(stats.totalValue)}</span>
                                </div>
                                <div className="text-right">
                                    <span className="block text-emerald-500 dark:text-emerald-400 font-extrabold text-sm">{forecastPercent}%</span>
                                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest">Probabilidade Média</span>
                                </div>
                            </div>
                            <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-indigo-100 dark:bg-indigo-600/30 rounded-full blur-[100px]"></div>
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
            ) : (
                /* Aba ERP - Serviços e Finanças */
                <div className="space-y-8 animate-fadeIn">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        <div className="p-8 bg-white dark:bg-slate-900 rounded-[35px] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4 group hover:shadow-2xl hover:-translate-y-1 transition-all duration-500">
                            <div className="p-4 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-2xl">
                                <Kanban className="w-6 h-6" />
                            </div>
                            <div>
                                <span className="text-[10px] font-black uppercase text-slate-400">Atendimentos Ativos</span>
                                <h3 className="text-2xl font-black mt-1 text-slate-800 dark:text-slate-100 group-hover:scale-105 transition-transform origin-left duration-500 inline-block">
                                    {erpStats.os.aberta + erpStats.os.execucao} OS
                                </h3>
                                <p className="text-xs text-slate-400 mt-1">{erpStats.os.concluida} concluídas</p>
                            </div>
                        </div>

                        <div className="p-8 bg-white dark:bg-slate-900 rounded-[35px] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4 group hover:shadow-2xl hover:-translate-y-1 transition-all duration-500">
                            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-2xl">
                                <ArrowUpRight className="w-6 h-6" />
                            </div>
                            <div>
                                <span className="text-[10px] font-black uppercase text-slate-400">Contas a Receber</span>
                                <h3 className="text-2xl font-black mt-1 text-slate-800 dark:text-slate-100 group-hover:scale-105 transition-transform origin-left duration-500 inline-block">
                                    {formatCurrency(erpStats.financial.receivable_pending)}
                                </h3>
                                <p className="text-xs text-slate-400 mt-1">{formatCurrency(erpStats.financial.receivable_paid_month)} recebido este mês</p>
                            </div>
                        </div>

                        <div className="p-8 bg-white dark:bg-slate-900 rounded-[35px] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4 group hover:shadow-2xl hover:-translate-y-1 transition-all duration-500">
                            <div className="p-4 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded-2xl">
                                <ArrowDownRight className="w-6 h-6" />
                            </div>
                            <div>
                                <span className="text-[10px] font-black uppercase text-slate-400">Contas a Pagar</span>
                                <h3 className="text-2xl font-black mt-1 text-slate-800 dark:text-slate-100 group-hover:scale-105 transition-transform origin-left duration-500 inline-block">
                                    {formatCurrency(erpStats.financial.payable_pending)}
                                </h3>
                                <p className="text-xs text-slate-400 mt-1">{formatCurrency(erpStats.financial.payable_paid_month)} pago este mês</p>
                            </div>
                        </div>
                    </div>

                    {/* CARTÕES DE RESUMO FINANCEIRO CONSOLIDADO */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fadeIn">
                        <div className="p-8 bg-white dark:bg-slate-900 rounded-[35px] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4 group hover:shadow-lg transition-all duration-300">
                            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-2xl">
                                <Wallet className="w-6 h-6" />
                            </div>
                            <div>
                                <span className="text-[10px] font-black uppercase text-slate-400">Resultado Líquido (Mês Atual)</span>
                                <h3 className={`text-2xl font-black mt-1 ${erpStats.financial.receivable_paid_month - erpStats.financial.payable_paid_month >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                                    {formatCurrency(erpStats.financial.receivable_paid_month - erpStats.financial.payable_paid_month)}
                                </h3>
                                <p className="text-xs text-slate-400 mt-1">Diferença entre receitas e despesas quitadas.</p>
                            </div>
                        </div>
                        <div className="p-8 bg-white dark:bg-slate-900 rounded-[35px] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4 group hover:shadow-lg transition-all duration-300">
                            <div className="p-4 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-2xl">
                                <TrendingUp className="w-6 h-6" />
                            </div>
                            <div>
                                <span className="text-[10px] font-black uppercase text-slate-400">Saldo Operacional Previsto</span>
                                <h3 className={`text-2xl font-black mt-1 ${((erpStats.financial.receivable_paid_month + erpStats.financial.receivable_pending) - (erpStats.financial.payable_paid_month + erpStats.financial.payable_pending)) >= 0 ? 'text-indigo-500' : 'text-rose-500'}`}>
                                    {formatCurrency((erpStats.financial.receivable_paid_month + erpStats.financial.receivable_pending) - (erpStats.financial.payable_paid_month + erpStats.financial.payable_pending))}
                                </h3>
                                <p className="text-xs text-slate-400 mt-1">Previsão financeira de caixa (Entradas - Saídas).</p>
                            </div>
                        </div>
                    </div>

                    {/* GRÁFICO DE FLUXO DE CAIXA */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[35px] p-8 shadow-sm animate-fadeIn">
                        <div className="mb-6">
                            <h3 className="text-lg font-black text-slate-800 dark:text-white">Fluxo de Caixa Previsto (7 dias)</h3>
                            <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-1">Receitas vs Despesas por Vencimento</p>
                        </div>
                        <div className="h-64 w-full">
                            {erpStats.cash_flow_chart && erpStats.cash_flow_chart.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={erpStats.cash_flow_chart} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
                                        <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 800 }} />
                                        <Tooltip 
                                            contentStyle={{ borderRadius: '12px', border: 'none', backgroundColor: '#1e293b', color: '#fff', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', padding: '12px' }}
                                            labelStyle={{ color: '#94a3b8', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase' }}
                                        />
                                        <Legend />
                                        <Bar dataKey="receitas" name="A Receber" fill="#10b981" radius={[4, 4, 0, 0]} />
                                        <Bar dataKey="despesas" name="A Pagar" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-400 font-bold text-sm">Sem dados de fluxo de caixa.</div>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[35px] p-8 shadow-sm flex flex-col justify-between hover:shadow-2xl hover:-translate-y-1 transition-all duration-500">
                            <div>
                                <h3 className="text-lg font-black text-slate-800 dark:text-white mb-4">Resumo Operacional</h3>
                                <div className="space-y-4">
                                    {[
                                        { label: 'OS Abertas / Aguardando', value: erpStats.os.aberta, pct: 30, color: 'bg-amber-500' },
                                        { label: 'OS Em Execução / Visita', value: erpStats.os.execucao, pct: 45, color: 'bg-indigo-600' },
                                        { label: 'OS Concluídas', value: erpStats.os.concluida, pct: 100, color: 'bg-emerald-500' }
                                    ].map((item, index) => (
                                        <div key={index} className="space-y-1.5">
                                            <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-slate-400">
                                                <span>{item.label}</span>
                                                <span className="font-extrabold">{item.value}</span>
                                            </div>
                                            <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                                                <div className={`${item.color} h-full`} style={{ width: `${item.value > 0 ? (item.value / (erpStats.os.aberta + erpStats.os.execucao + erpStats.os.concluida || 1)) * 100 : 0}%` }}></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 text-xs font-semibold text-slate-500 flex items-center gap-2">
                                <UserCheck className="w-4 h-4 text-slate-400" />
                                <span>Métricas atualizadas automaticamente de acordo com as transações.</span>
                            </div>
                        </div>

                        <div className="lg:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[35px] p-8 shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-500">
                            <h3 className="text-lg font-black text-slate-800 dark:text-white mb-4">Auditoria Interna</h3>
                            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                                {erpStats.audit.map(log => (
                                    <div key={log.id} className="p-3 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800/80 text-xs flex flex-col gap-1">
                                        <div className="flex justify-between font-bold">
                                            <span className="text-indigo-600 dark:text-indigo-400">{log.action}</span>
                                            <span className="text-[10px] text-slate-400">{new Date(log.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                                        </div>
                                        <p className="text-slate-500 dark:text-slate-400 line-clamp-1">{log.details}</p>
                                        <span className="text-[9px] text-slate-400 font-bold self-end">Por: {log.display_name || 'Operador'}</span>
                                    </div>
                                ))}
                                {erpStats.audit.length === 0 && (
                                    <p className="text-xs text-slate-400 text-center py-6">Nenhuma ação registrada no log.</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
