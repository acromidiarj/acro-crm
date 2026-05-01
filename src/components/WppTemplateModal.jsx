import React, { useState } from 'react';

export const WppTemplateModal = ({ isOpen, onClose, contactName, contactPhone, templates }) => {
    if (!isOpen) return null;

    const cleanPhone = contactPhone?.replace(/\D/g, '');
    const finalPhone = cleanPhone ? (cleanPhone.length === 11 ? '55' + cleanPhone : cleanPhone) : '';

    const handleSend = (text) => {
        let finalMessage = text || '';
        if (contactName) {
            // Se o nome vier composto, pegar o primeiro nome
            const firstName = contactName.split(' ')[0];
            finalMessage = finalMessage.replace(/\{\{nome\}\}/gi, firstName);
        }
        
        const encodedMessage = encodeURIComponent(finalMessage);
        window.open(`https://wa.me/${finalPhone}${encodedMessage ? `?text=${encodedMessage}` : ''}`, '_blank');
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-slate-900/40 dark:bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white dark:bg-[#0f172a] w-full max-w-md rounded-[30px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-300 border border-slate-100 dark:border-slate-800">
                <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.414 0 .018 5.396.015 12.03c0 2.123.542 4.197 1.57 6.05L0 24l6.117-1.605a11.803 11.803 0 005.925 1.577h.005c6.632 0 12.032-5.396 12.035-12.031.003-3.218-1.251-6.243-3.528-8.52"/></svg>
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-800 dark:text-white leading-none">WhatsApp</h3>
                            <p className="text-[11px] text-slate-400 font-medium mt-1">Selecione uma mensagem rápida</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-rose-500 hover:text-white flex items-center justify-center transition-all">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                <div className="p-4 sm:p-6 overflow-y-auto custom-scrollbar flex-1 space-y-3 bg-slate-50 dark:bg-slate-900/50">
                    <button 
                        onClick={() => handleSend('')}
                        className="w-full text-left p-4 rounded-[20px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 hover:shadow-md transition-all group"
                    >
                        <p className="font-bold text-slate-800 dark:text-white text-[14px]">Mensagem em branco</p>
                        <p className="text-[12px] text-slate-400 mt-1 line-clamp-1">Abrir o WhatsApp Web sem texto pré-definido</p>
                    </button>

                    {templates && templates.map(tpl => (
                        <button 
                            key={tpl.id}
                            onClick={() => handleSend(tpl.message)}
                            className="w-full text-left p-4 rounded-[20px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 hover:shadow-md transition-all group"
                        >
                            <p className="font-bold text-emerald-600 dark:text-emerald-400 text-[14px]">{tpl.title || 'Template sem título'}</p>
                            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{tpl.message}</p>
                        </button>
                    ))}
                    
                    {(!templates || templates.length === 0) && (
                        <div className="text-center py-6">
                            <p className="text-[12px] text-slate-400 font-medium">Você ainda não tem templates cadastrados.<br/>Acesse Configurações para criar.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
