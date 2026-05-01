import React, { useState } from 'react';

export const ProposalGenerator = ({ lead, onClose }) => {
  const [clientLogo, setClientLogo] = useState(lead?.logo_url || '');

  if (!lead) return null;

  const maskCurrency = (v) => {
    return (Number(v)).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (ev) => {
        const base64 = ev.target.result;
        setClientLogo(base64);
        
        // Salva silenciosamente
        try {
          await fetch(`${window.AcroCRMData.apiUrl}/leads/${lead.id}`, {
            method: 'PUT',
            headers: {
              'X-WP-Nonce': window.AcroCRMData.nonce,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ logo_url: base64 })
          });
          // Se houver um callback de update local, poderíamos chamar, mas a prop `lead` já carrega na próxima vez.
        } catch(err) {
          console.error("Erro ao salvar logo do cliente", err);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const companyLogo = window.AcroCRMData?.settings?.company_logo || '';

  return (
    <div className="fixed inset-0 z-[100000] bg-slate-900/80 backdrop-blur-sm flex justify-center overflow-y-auto print:bg-white print:p-0">
      
      {/* Controls - Hidden on print */}
      <div className="fixed top-6 right-8 flex gap-4 print:hidden z-50">
        <label className="bg-white text-slate-700 hover:bg-slate-100 px-6 py-3 rounded-full font-bold uppercase text-[12px] shadow-lg transition-all cursor-pointer flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
          Logo do Cliente
          <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
        </label>
        <button onClick={onClose} className="bg-white text-slate-700 hover:bg-slate-100 px-6 py-3 rounded-full font-bold uppercase text-[12px] shadow-lg transition-all">
          Fechar
        </button>
        <button onClick={handlePrint} className="bg-indigo-600 hover:bg-black text-white px-8 py-3 rounded-full font-bold uppercase text-[12px] shadow-xl transition-all flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/></svg>
          Salvar PDF
        </button>
      </div>

      {/* Document A4 format */}
      <div className="bg-white w-full max-w-[210mm] min-h-[297mm] my-10 p-[20mm] shadow-2xl print:my-0 print:shadow-none print:max-w-none text-slate-800 relative">
        
        {/* Header */}
        <div className="flex justify-between items-start border-b-2 border-slate-100 pb-8 mb-8">
          <div>
            {companyLogo ? (
              <img src={companyLogo} alt="Logo" className="h-12 object-contain mb-4" />
            ) : (
              <h1 className="text-2xl font-black text-indigo-600 tracking-widest uppercase mb-4">AcroCRM</h1>
            )}
            <p className="text-[10px] uppercase font-black tracking-widest text-slate-400">Proposta Comercial</p>
            <p className="text-[12px] font-medium text-slate-500 mt-1">Ref: #{lead.id} • {new Date().toLocaleDateString('pt-BR')}</p>
          </div>
          <div className="text-right flex flex-col items-end">
            {clientLogo && <img src={clientLogo} alt="Logo Cliente" className="h-10 object-contain mb-3" />}
            <h2 className="text-xl font-bold text-slate-900">{lead.name}</h2>
            <p className="text-slate-500 font-medium">{lead.company || 'Pessoa Física'}</p>
            <p className="text-slate-400 text-sm mt-1">{lead.email}</p>
            <p className="text-slate-400 text-sm">{lead.phone}</p>
          </div>
        </div>

        {/* Introduction */}
        <div className="mb-10">
          <h3 className="text-[11px] uppercase font-black tracking-widest text-indigo-600 mb-3">1. Objetivo</h3>
          <p className="text-slate-600 leading-relaxed text-[15px]">
            Apresentamos esta proposta comercial para a prestação de serviços especializados, 
            visando atender às necessidades de <strong>{lead.company || lead.name}</strong>. Nosso compromisso é entregar resultados 
            de alta qualidade, com excelência e dentro dos prazos acordados.
          </p>
        </div>

        {/* Scope */}
        <div className="mb-10">
          <h3 className="text-[11px] uppercase font-black tracking-widest text-indigo-600 mb-3">2. Escopo do Serviço</h3>
          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6">
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div>
                <p className="text-[10px] uppercase font-black text-slate-400 mb-1">Tipo de Serviço</p>
                <p className="font-bold text-slate-800">{lead.project_type || 'Serviço Personalizado'}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-black text-slate-400 mb-1">Detalhes / Observações</p>
                <p className="font-bold text-slate-800">{lead.tech_stack || 'A definir'}</p>
              </div>
            </div>
            <div>
              <p className="text-[10px] uppercase font-black text-slate-400 mb-2">Descrição do Serviço</p>
              <div className="text-slate-600 text-[14px] whitespace-pre-wrap leading-relaxed">
                {lead.project_desc || 'Escopo detalhado a ser definido em reunião inicial.'}
              </div>
            </div>
          </div>
        </div>

        {/* Investment */}
        <div className="mb-12">
          <h3 className="text-[11px] uppercase font-black tracking-widest text-indigo-600 mb-3">3. Investimento e Prazos</h3>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-slate-800 text-slate-900">
                <th className="py-3 font-black uppercase tracking-widest text-[11px]">Descrição do Serviço</th>
                <th className="py-3 font-black uppercase tracking-widest text-[11px] text-center">Horas Est.</th>
                <th className="py-3 font-black uppercase tracking-widest text-[11px] text-right">Valor Total</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-100">
                <td className="py-4 text-slate-700 font-medium">Prestação de Serviço ({lead.project_type || 'Personalizado'})</td>
                <td className="py-4 text-slate-500 text-center">{lead.estimated_hours || 0}h</td>
                <td className="py-4 text-slate-900 font-bold text-right text-lg">{maskCurrency(lead.value || 0)}</td>
              </tr>
            </tbody>
          </table>
          <p className="text-xs text-slate-400 mt-4 text-right">
            * Condições de pagamento a combinar. Validade desta proposta: 15 dias.
          </p>
        </div>

        {/* Signatures */}
        <div className="mt-20 pt-10 border-t border-slate-100 grid grid-cols-2 gap-10 break-inside-avoid">
          <div className="text-center">
            <div className="border-b border-slate-300 w-full mb-3"></div>
            <p className="font-bold text-slate-800 text-sm">Responsável Comercial</p>
            <p className="text-xs text-slate-500">Prestador de Serviço</p>
          </div>
          <div className="text-center">
            <div className="border-b border-slate-300 w-full mb-3"></div>
            <p className="font-bold text-slate-800 text-sm">{lead.name}</p>
            <p className="text-xs text-slate-500">{lead.company || 'Cliente'}</p>
          </div>
        </div>

      </div>
    </div>
  );
};
