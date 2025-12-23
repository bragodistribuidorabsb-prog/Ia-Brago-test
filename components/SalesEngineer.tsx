
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { InsightCard } from './InsightCard';
import { SalesEngineerTool, Product } from '../types';
import { getFieldIntelligence } from '../services/geminiService';
import { printInsight } from '../utils/printHelper';
import { LoadingSpinner } from './LoadingSpinner';
import { BRAGO_LOGO_URL } from '../constants';
import { ProductImage } from './ProductImage';
import { marked } from 'marked';

const ToolTab: React.FC<{
    label: string;
    icon: React.ReactElement;
    isActive: boolean;
    onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => {
    return (
        <button
            onClick={onClick}
            className={`w-full flex flex-col items-center justify-center p-3 text-xs sm:text-sm font-medium transition-all duration-200 rounded-lg focus:outline-none border ${
                isActive
                    ? 'bg-white dark:bg-gray-800 text-blue-600 border-gray-200 dark:border-gray-700 shadow-sm ring-1 ring-black/5 dark:ring-white/5'
                    : 'bg-transparent border-transparent text-gray-500 dark:text-gray-400 hover:bg-white/50 dark:hover:bg-gray-700/50 hover:text-gray-700'
            }`}
        >
            <div className={`mb-1.5 p-1.5 rounded-full ${isActive ? 'bg-blue-50 dark:bg-blue-900/30' : 'bg-transparent'}`}>
                {React.cloneElement(icon, { className: `h-5 w-5 ${isActive ? 'text-blue-600' : 'text-gray-400'}` })}
            </div>
            <span className="text-center leading-tight">{label}</span>
        </button>
    );
};

const VisualTool = ({ onGenerate, isLoading, onImageSelected }) => {
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [context, setContext] = useState('');

    const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            const file = event.target.files[0];
            setImageFile(file);
            const previewUrl = URL.createObjectURL(file);
            setImagePreview(previewUrl);
            if (onImageSelected) onImageSelected(previewUrl);
        }
    };

    const handleSubmit = () => {
        if(imageFile) {
            onGenerate({ image: imageFile, context });
        } else {
            alert('Por favor, carregue uma imagem.');
        }
    };
    
    return (
        <div className="space-y-4 animate-fade-in">
            <p className="text-sm text-gray-600 dark:text-gray-400">Analise a foto do cliente para identificar a persona, a dor latente e receber um script de abordagem.</p>
            
            {/* Mobile Friendly Upload Area */}
            <div className="w-full">
                <label className={`flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-xl cursor-pointer transition-colors ${imagePreview ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'}`}>
                    {imagePreview ? (
                        <img src={imagePreview} alt="Preview" className="h-full w-full object-contain rounded-lg p-2"/>
                    ) : (
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <svg className="w-10 h-10 mb-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                            <p className="mb-2 text-sm text-gray-500 dark:text-gray-400"><span className="font-semibold">Toque para enviar foto</span></p>
                        </div>
                    )}
                    <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleImageChange} 
                        className="hidden" 
                        onClick={(e) => (e.target as HTMLInputElement).value = ''}
                    />
                </label>
            </div>

            <div>
                <label htmlFor="vis-context" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Contexto (Opcional)</label>
                <textarea id="vis-context" rows={2} value={context} onChange={e => setContext(e.target.value)} placeholder="Ex: Padaria de bairro, dono focado em preço." className="input-form w-full" />
            </div>
            <button onClick={handleSubmit} disabled={isLoading || !imageFile} className="w-full btn-primary py-3 text-base">Analisar Cenário</button>
        </div>
    );
};

const CalculatorTool = ({ onGenerate, isLoading }) => {
    const [competitorPrice, setCompetitorPrice] = useState('');
    const [competitorDilution, setCompetitorDilution] = useState('1:10');
    const [bragoPrice, setBragoPrice] = useState('');
    const [bragoDilution, setBragoDilution] = useState('1:200');

    const handleSubmit = () => onGenerate({ competitorPrice, competitorDilution, bragoPrice, bragoDilution });

    return (
        <div className="space-y-4 animate-fade-in">
             <p className="text-sm text-gray-600 dark:text-gray-400">Prove matematicamente a economia da solução Brago.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <fieldset className="border p-4 rounded-xl border-red-200 bg-red-50/50 dark:bg-red-900/10 dark:border-red-800">
                    <legend className="text-sm font-bold px-2 text-red-600 bg-white dark:bg-gray-800 rounded shadow-sm border border-red-100">Concorrente</legend>
                    <div className="mt-2 space-y-3">
                        <input type="number" value={competitorPrice} onChange={e => setCompetitorPrice(e.target.value)} placeholder="Preço (R$)" className="input-form w-full"/>
                        <input type="text" value={competitorDilution} onChange={e => setCompetitorDilution(e.target.value)} placeholder="Diluição (ex: 1:10)" className="input-form w-full"/>
                    </div>
                </fieldset>
                <fieldset className="border p-4 rounded-xl border-green-200 bg-green-50/50 dark:bg-green-900/10 dark:border-green-800">
                    <legend className="text-sm font-bold px-2 text-green-600 bg-white dark:bg-gray-800 rounded shadow-sm border border-green-100">Solução Brago</legend>
                    <div className="mt-2 space-y-3">
                        <input type="number" value={bragoPrice} onChange={e => setBragoPrice(e.target.value)} placeholder="Preço (R$)" className="input-form w-full"/>
                        <input type="text" value={bragoDilution} onChange={e => setBragoDilution(e.target.value)} placeholder="Diluição (ex: 1:200)" className="input-form w-full"/>
                    </div>
                </fieldset>
            </div>
            <button onClick={handleSubmit} disabled={isLoading || !bragoPrice || !competitorPrice} className="w-full btn-primary py-3 text-base">Calcular Economia</button>
        </div>
    );
};

const ConsultantTool = ({ onGenerate, isLoading }) => {
    const [question, setQuestion] = useState('');
    const handleSubmit = () => onGenerate({ question });
    return (
        <div className="space-y-4 animate-fade-in">
            <p className="text-sm text-gray-600 dark:text-gray-400">Faça uma pergunta técnica sobre aplicação ou legislação.</p>
            <textarea rows={4} value={question} onChange={e => setQuestion(e.target.value)} placeholder="Ex: Posso usar Optigerm em superfície de madeira?" className="input-form w-full"/>
            <button onClick={handleSubmit} disabled={isLoading || !question} className="w-full btn-primary py-3 text-base">Consultar Especialista</button>
        </div>
    );
};

const HealthcareTool = ({ onGenerate, isLoading }) => {
    const [clinicName, setClinicName] = useState('');
    const [productName, setProductName] = useState('');
    const [applicationFocus, setApplicationFocus] = useState<string[]>([]);
    const [requirements, setRequirements] = useState<string[]>([]);

    const focusOptions = [
        "Superfícies Críticas (UTI/CC)",
        "Higiene de Mãos",
        "Limpeza Geral e Pisos",
        "Áreas Comuns / Recepção",
        "Expurgo / CME"
    ];

    const requirementOptions = [
        "Laudo Virucida",
        "Ação em Matéria Orgânica",
        "Não Corrosivo",
        "RDC/ANVISA",
        "Hipoalergênico"
    ];

    const toggleApplicationFocus = (focus: string) => {
        setApplicationFocus(prev => 
            prev.includes(focus) ? prev.filter(f => f !== focus) : [...prev, focus]
        );
    };

    const toggleRequirement = (req: string) => {
        setRequirements(prev => 
            prev.includes(req) ? prev.filter(r => r !== req) : [...prev, req]
        );
    };

    const handleSubmit = () => onGenerate({ clinicName, productName, applicationFocus, requirements });

    return (
        <div className="space-y-5 animate-fade-in">
            <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                <h4 className="font-semibold text-green-800 dark:text-green-300 mb-1 flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    Laudo Técnico CCIH
                </h4>
                <p className="text-xs text-green-700 dark:text-green-400 leading-relaxed">
                    Gera um <strong>Protocolo de Segurança Integrado</strong> separado por áreas da clínica (UTI, Internação, Recepção).
                </p>
            </div>
            
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Instituição</label>
                    <input type="text" value={clinicName} onChange={e => setClinicName(e.target.value)} placeholder="Ex: Hospital Santa Vida" className="input-form w-full"/>
                </div>

                <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Foco Principal</label>
                    <input type="text" value={productName} onChange={e => setProductName(e.target.value)} placeholder="Ex: Optigerm, Limpeza Terminal..." className="input-form w-full"/>
                </div>
            </div>

            <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-3">Áreas da Clínica (Para Segmentar)</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {focusOptions.map(option => (
                        <label key={option} className={`relative flex items-center p-3 rounded-lg border cursor-pointer transition-all active:scale-[0.98] ${applicationFocus.includes(option) ? 'bg-green-50 border-green-500 shadow-sm dark:bg-green-900/30' : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700'}`}>
                            <input 
                                type="checkbox" 
                                checked={applicationFocus.includes(option)}
                                onChange={() => toggleApplicationFocus(option)}
                                className="h-5 w-5 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                            />
                            <span className="ml-3 text-sm font-medium text-gray-700 dark:text-gray-200">{option}</span>
                        </label>
                    ))}
                </div>
            </div>

            <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-3">Requisitos Críticos</label>
                <div className="flex flex-wrap gap-2">
                    {requirementOptions.map(req => (
                        <button
                            key={req}
                            onClick={() => toggleRequirement(req)}
                            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                                requirements.includes(req) 
                                ? 'bg-green-600 text-white border-green-600 shadow' 
                                : 'bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600'
                            }`}
                        >
                            {requirements.includes(req) ? '✓ ' : '+ '}{req}
                        </button>
                    ))}
                </div>
            </div>

            <button onClick={handleSubmit} disabled={isLoading || !clinicName || !productName} className="w-full btn-primary bg-green-600 hover:bg-green-700 focus:ring-green-500 shadow-lg shadow-green-500/30 py-3.5 text-lg">
                {isLoading ? 'Redigindo Laudo...' : 'Gerar Protocolo Integrado'}
            </button>
        </div>
    );
};

// --- RICH RENDERER FOR VISUAL TOOL (POP STYLE) ---
const VisualResultRender: React.FC<{ result: string, evidenceImage: string | null }> = ({ result, evidenceImage }) => {
    let data: any = null;
    try {
        data = JSON.parse(result);
    } catch (e) {
        // Fallback for markdown
        return <InsightCard title="Resultado Visual" content={result} isLoading={false} icon={<span>👁️</span>} />;
    }

    if (!data) return null;

    return (
        <div className="bg-white text-slate-800 rounded-none shadow-2xl overflow-hidden border border-slate-300 font-sans print:shadow-none print:border-none w-full max-w-[210mm] mx-auto print:max-w-full print:w-full">
            {/* 1. Header Técnico (Estilo ISO/POP) */}
            <div className="flex border-b-2 border-slate-800">
                <div className="w-1/4 p-4 border-r border-slate-300 flex items-center justify-center bg-slate-50">
                    <img src={BRAGO_LOGO_URL} alt="Brago" className="max-h-12 object-contain mix-blend-multiply" />
                </div>
                <div className="w-1/2 p-2 border-r border-slate-300 flex flex-col justify-center text-center">
                    <h1 className="text-lg font-black uppercase tracking-tight text-slate-900 leading-tight">Relatório de Inteligência de Campo</h1>
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-widest mt-1">Auditoria Visual & Recomendação Técnica</p>
                </div>
                <div className="w-1/4 p-2 flex flex-col justify-center text-[10px] space-y-1 bg-slate-50">
                    <div className="flex justify-between"><span className="font-bold">DATA:</span> <span>{new Date().toLocaleDateString('pt-BR')}</span></div>
                    <div className="flex justify-between"><span className="font-bold">RESP:</span> <span>IA Sales Engineer</span></div>
                    <div className="flex justify-between"><span className="font-bold">REF:</span> <span>VISUAL-STRAT-01</span></div>
                </div>
            </div>

            {/* 2. Corpo do Relatório */}
            <div className="p-8 space-y-8">
                
                {/* 2.1 Diagnóstico do Cenário */}
                <section className="flex flex-col md:flex-row gap-6">
                    {/* Evidência */}
                    <div className="w-full md:w-1/3">
                        <div className="border border-slate-200 bg-slate-50 p-1 rounded-sm shadow-sm transform -rotate-1">
                            <div className="aspect-square bg-slate-200 overflow-hidden relative">
                                {evidenceImage ? (
                                    <img src={evidenceImage} alt="Evidência" className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">Sem Imagem</div>
                                )}
                                <div className="absolute bottom-0 left-0 bg-red-600 text-white text-[9px] font-bold px-2 py-0.5 uppercase">
                                    Evidência Coletada
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Análise Texto */}
                    <div className="w-full md:w-2/3 space-y-4">
                        <div>
                            <h3 className="text-sm font-bold text-blue-700 uppercase border-b border-blue-200 pb-1 mb-2 flex items-center gap-2">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
                                Diagnóstico Técnico
                            </h3>
                            <p className="text-sm text-slate-600 leading-relaxed text-justify bg-slate-50 p-3 rounded border-l-2 border-blue-500">
                                {data.diagnostico_tecnico}
                            </p>
                        </div>

                        {data.script_abordagem && (
                            <div>
                                <h3 className="text-xs font-bold text-green-700 uppercase mb-1 flex items-center gap-2">
                                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
                                    Script de Abordagem Sugerido
                                </h3>
                                <div className="bg-green-50 border border-green-100 p-3 rounded text-xs italic text-green-800">
                                    "{data.script_abordagem}"
                                </div>
                            </div>
                        )}
                    </div>
                </section>

                {/* 2.2 Tabela de Soluções (Estilo POP) */}
                <section>
                    <h3 className="text-sm font-bold text-slate-800 uppercase border-b-2 border-slate-800 pb-2 mb-4">
                        Protocolo de Solução Recomendado
                    </h3>
                    
                    <div className="overflow-hidden border border-slate-200 rounded-sm">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-100 text-slate-700 font-bold uppercase text-[10px] tracking-wider">
                                <tr>
                                    <th className="p-3 w-20 text-center border-r border-slate-200">Ref. Visual</th>
                                    <th className="p-3 w-1/3 border-r border-slate-200">Produto / Especificação</th>
                                    <th className="p-3">Justificativa Técnica & Benefício</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {data.solucoes_recomendadas?.map((prod: any, idx: number) => (
                                    <tr key={idx} className="bg-white hover:bg-slate-50 transition-colors">
                                        <td className="p-3 border-r border-slate-200 align-middle">
                                            <div className="w-16 h-16 bg-white border border-slate-100 rounded flex items-center justify-center p-1 mx-auto">
                                                {prod.sku ? (
                                                    <ProductImage sku={prod.sku} className="max-w-full max-h-full object-contain" />
                                                ) : (
                                                    <span className="text-[9px] text-slate-300">N/A</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="p-3 border-r border-slate-200 align-top">
                                            <div className="font-bold text-slate-800 text-xs">{prod.nome}</div>
                                            <div className="mt-1 inline-block bg-slate-100 text-slate-500 text-[10px] px-1.5 py-0.5 rounded font-mono">
                                                SKU: {prod.sku}
                                            </div>
                                        </td>
                                        <td className="p-3 align-top">
                                            <div className="flex items-start gap-2">
                                                <svg className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                                <p className="text-xs text-slate-600 leading-snug">
                                                    {prod.argumento_tecnico}
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                {/* Footer */}
                <div className="border-t border-slate-200 pt-4 flex items-center justify-between text-[10px] text-slate-400">
                    <span>Brago Distribuidora • Departamento de Engenharia de Vendas</span>
                    <span>Documento gerado por IA • Sujeito a validação humana</span>
                </div>
            </div>
        </div>
    );
};

// --- RICH RENDERER FOR HEALTHCARE (CCIH STYLE) ---
const HealthcareResultRender: React.FC<{ result: string }> = ({ result }) => {
    let data: any = null;
    let isJson = false;
    
    try {
        data = JSON.parse(result);
        isJson = true;
    } catch (e) {
        // Not JSON, fallback handled outside or assumed generic
    }

    if (!isJson) {
        return <InsightCard title="Laudo CCIH" content={result} isLoading={false} icon={<span>🏥</span>} />;
    }

    return (
        <div className="bg-white text-slate-800 shadow-2xl overflow-hidden border border-slate-300 font-sans print:shadow-none print:border-none w-full max-w-[210mm] mx-auto print:max-w-full print:w-full flex flex-col min-h-[500px]">
            {/* Header CCIH */}
            <div className="flex border-b-4 border-teal-600">
                <div className="w-2/3 p-6 bg-teal-50">
                    <h1 className="text-2xl font-black uppercase text-teal-900 tracking-tight leading-none mb-1">
                        {data.titulo_laudo}
                    </h1>
                    <p className="text-xs font-bold text-teal-600 uppercase tracking-widest">
                        Departamento de Controle de Infecção & Higiene
                    </p>
                </div>
                <div className="w-1/3 bg-white p-4 flex items-center justify-end">
                    <img src={BRAGO_LOGO_URL} alt="Brago" className="h-10 object-contain" />
                </div>
            </div>

            <div className="p-8 space-y-8 flex-grow">
                {/* 1. Análise de Foco */}
                <section className="bg-slate-50 border-l-4 border-teal-500 p-4 rounded-r-lg">
                    <h2 className="text-sm font-bold text-teal-800 uppercase mb-2 flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
                        Objeto da Análise: {data.analise_foco.objeto}
                    </h2>
                    <p className="text-sm text-slate-700 mb-2">
                        <strong>Princípio Ativo:</strong> {data.analise_foco.principio_ativo}
                    </p>
                    <p className="text-sm text-slate-600 italic">
                        "{data.analise_foco.parecer_eficacia}"
                    </p>
                </section>

                {/* 2. Protocolos por Setor */}
                <div className="space-y-6">
                    {data.protocolos_setor.map((setor: any, idx: number) => (
                        <div key={idx} className="avoid-break">
                            <h3 className="text-lg font-bold text-slate-800 border-b border-slate-200 pb-2 mb-4 flex items-center">
                                <span className="w-6 h-6 bg-teal-600 text-white rounded-full flex items-center justify-center text-xs mr-3">{idx + 1}</span>
                                {setor.nome_setor}
                            </h3>
                            
                            <div className="grid grid-cols-1 gap-4">
                                {setor.produtos.map((prod: any, pIdx: number) => (
                                    <div key={pIdx} className="flex bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                                        {/* Product Image Area */}
                                        <div className="w-24 bg-slate-50 border-r border-slate-100 flex items-center justify-center p-2 flex-shrink-0">
                                            {prod.sku ? (
                                                <ProductImage sku={prod.sku} className="max-w-full max-h-20 object-contain mix-blend-multiply" />
                                            ) : (
                                                <div className="text-xs text-slate-300">Sem Foto</div>
                                            )}
                                        </div>
                                        
                                        {/* Content Area */}
                                        <div className="p-3 flex-grow">
                                            <div className="flex justify-between items-start mb-1">
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-teal-600 bg-teal-50 px-2 py-0.5 rounded">
                                                    {prod.categoria}
                                                </span>
                                                <span className="text-[10px] font-mono text-slate-400">SKU: {prod.sku}</span>
                                            </div>
                                            <h4 className="text-sm font-bold text-slate-900 mb-1">{prod.nome}</h4>
                                            <p className="text-xs text-slate-600 leading-snug">
                                                {prod.justificativa}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                {/* 3. Conformidade e Conclusão */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8 pt-6 border-t border-slate-200 avoid-break">
                    <div>
                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Conformidade Regulatória</h4>
                        <ul className="space-y-2">
                            {data.conformidade_regulatoria?.map((item: string, idx: number) => (
                                <li key={idx} className="flex items-start text-xs text-slate-600">
                                    <svg className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="bg-teal-900 text-white p-4 rounded-lg shadow-lg">
                        <h4 className="text-xs font-bold text-teal-200 uppercase tracking-widest mb-2">Conclusão do Especialista</h4>
                        <p className="text-xs leading-relaxed text-teal-50">
                            {data.conclusao}
                        </p>
                        <div className="mt-4 text-[10px] text-teal-300 font-mono">
                            Assinado Digitalmente: Brago AI System<br/>
                            CRQ Virtual 0001-AI
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-slate-100 px-8 py-3 text-[9px] text-slate-400 flex justify-between uppercase font-bold tracking-wide">
                <span>Brago Distribuidora • Divisão Hospitalar</span>
                <span>Documento Técnico de Homologação</span>
            </div>
        </div>
    );
};

// --- NEW: CONSULTANT RICH RENDERER ---
const ConsultantResultRender: React.FC<{ result: string }> = ({ result }) => {
    let data: any = null;
    let isJson = false;
    
    try {
        data = JSON.parse(result);
        isJson = true;
    } catch (e) {
        // Not JSON, assume Markdown string
    }

    if (!isJson) {
        return <InsightCard title="Parecer Técnico" content={result} isLoading={false} icon={<span>💬</span>} />;
    }

    return (
        <div className="bg-white text-slate-800 rounded-none shadow-2xl overflow-hidden border border-slate-300 font-sans print:shadow-none print:border-none w-full max-w-[210mm] mx-auto print:max-w-full print:w-full flex flex-col min-h-[500px]">
            {/* Header Técnico */}
            <div className="bg-blue-900 text-white p-6 flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold uppercase tracking-wide">Parecer Técnico</h1>
                    <p className="text-blue-200 text-sm mt-1">Departamento de Engenharia de Vendas</p>
                </div>
                <img src={BRAGO_LOGO_URL} alt="Brago" className="h-10 brightness-0 invert" />
            </div>

            <div className="p-8 flex-grow flex flex-col">
                <div className="mb-6 border-b border-slate-200 pb-4">
                    <h2 className="text-xl font-bold text-slate-800 mb-2">{data.titulo_parecer}</h2>
                    {data.nivel_risco && (
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                            data.nivel_risco === 'Alto' ? 'bg-red-100 text-red-700' : 
                            data.nivel_risco === 'Médio' ? 'bg-yellow-100 text-yellow-700' : 
                            'bg-green-100 text-green-700'
                        }`}>
                            Nível de Risco: {data.nivel_risco}
                        </span>
                    )}
                </div>

                {/* Corpo da Resposta */}
                <div className="prose prose-sm text-slate-600 max-w-none mb-8 leading-relaxed text-justify">
                    <div dangerouslySetInnerHTML={{ __html: marked(data.resposta_tecnica || '') }} />
                </div>

                {/* Produtos Referenciados */}
                {data.produtos_citados && data.produtos_citados.length > 0 && (
                    <div className="mt-auto pt-6 border-t border-slate-200">
                        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                            Produtos Referenciados
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {data.produtos_citados.map((prod: any, idx: number) => (
                                <div key={idx} className="flex bg-slate-50 border border-slate-200 rounded-lg p-3 gap-3 items-center">
                                    <div className="w-16 h-16 bg-white rounded border border-slate-100 flex-shrink-0 flex items-center justify-center p-1">
                                        <ProductImage sku={prod.sku} className="max-w-full max-h-full object-contain mix-blend-multiply" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-slate-800 line-clamp-2">{prod.nome}</p>
                                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">SKU: {prod.sku}</p>
                                        {prod.uso_recomendado && (
                                            <p className="text-[10px] text-blue-600 mt-1 italic leading-tight">"{prod.uso_recomendado}"</p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <div className="bg-slate-100 px-8 py-4 text-[10px] text-slate-400 flex justify-between uppercase font-bold tracking-wide">
                <span>Brago Distribuidora</span>
                <span>Documento Técnico de Suporte</span>
            </div>
        </div>
    );
}


export const SalesEngineer: React.FC<{ products: Product[] }> = ({ products }) => {
    const [activeTool, setActiveTool] = useState<SalesEngineerTool>(SalesEngineerTool.Visual);
    const [result, setResult] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    // State to hold the uploaded evidence image for the report
    const [currentVisualEvidence, setCurrentVisualEvidence] = useState<string | null>(null);
    const visualReportRef = useRef<HTMLDivElement>(null);
    const consultantReportRef = useRef<HTMLDivElement>(null); // Ref for printing consultant
    const healthcareReportRef = useRef<HTMLDivElement>(null); // New Ref for printing healthcare

    const handleGenerate = useCallback(async (payload: any) => {
        setIsLoading(true);
        setResult(null);
        // Clear evidence if not visual tool
        if (activeTool !== SalesEngineerTool.Visual) {
            setCurrentVisualEvidence(null);
        }
        const analysis = await getFieldIntelligence(activeTool, payload, products);
        setResult(analysis);
        setIsLoading(false);
    }, [activeTool, products]);

    const handlePrint = () => {
        let printContent = null;
        if (activeTool === SalesEngineerTool.Visual && visualReportRef.current) {
            printContent = visualReportRef.current.innerHTML;
        } else if (activeTool === SalesEngineerTool.Consultant && consultantReportRef.current) {
            printContent = consultantReportRef.current.innerHTML;
        } else if (activeTool === SalesEngineerTool.Healthcare && healthcareReportRef.current) {
            printContent = healthcareReportRef.current.innerHTML;
        }

        if (printContent) {
            // Custom Print
            const printWindow = window.open('', '_blank', 'width=1000,height=900');
            if (!printWindow) return;

            printWindow.document.write(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Relatório Técnico Brago</title>
                    <script src="https://cdn.tailwindcss.com"></script>
                    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">
                    <style>
                        @page { size: A4; margin: 0; }
                        body { 
                            font-family: 'Inter', sans-serif; 
                            -webkit-print-color-adjust: exact !important; 
                            print-color-adjust: exact !important;
                            background: white;
                            margin: 0;
                            display: flex;
                            justify-content: center;
                        }
                        .print-container { width: 210mm; min-height: 297mm; }
                        img { max-width: 100%; }
                    </style>
                </head>
                <body onload="setTimeout(() => window.print(), 1000)">
                    <div class="print-container">${printContent}</div>
                </body>
                </html>
            `);
            printWindow.document.close();
        } else if (result) {
            // Default generic print
            printInsight(`Inteligência de Campo: ${activeTool}`, result);
        }
    };

    const renderTool = () => {
        switch (activeTool) {
            case SalesEngineerTool.Visual: 
                return <VisualTool 
                    onGenerate={handleGenerate} 
                    isLoading={isLoading} 
                    onImageSelected={(url) => setCurrentVisualEvidence(url)} 
                />;
            case SalesEngineerTool.Calculator: return <CalculatorTool onGenerate={handleGenerate} isLoading={isLoading} />;
            case SalesEngineerTool.Consultant: return <ConsultantTool onGenerate={handleGenerate} isLoading={isLoading} />;
            case SalesEngineerTool.Healthcare: return <HealthcareTool onGenerate={handleGenerate} isLoading={isLoading} />;
            default: return null;
        }
    };

    const toolIcons = {
        [SalesEngineerTool.Visual]: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>,
        [SalesEngineerTool.Calculator]: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>,
        [SalesEngineerTool.Consultant]: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
        [SalesEngineerTool.Healthcare]: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>,
    };

    // Specific Order for Mobile Grid Layout
    const toolsOrder = [
        SalesEngineerTool.Visual,
        SalesEngineerTool.Calculator,
        SalesEngineerTool.Consultant,
        SalesEngineerTool.Healthcare
    ];

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Inteligência de Campo</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-xl shadow-lg space-y-4">
                    
                    {/* Tool Selection Grid/Flex */}
                    {/* On Mobile: Grid 2 cols. On Desktop: Flex Row */}
                    <div className="grid grid-cols-2 sm:flex sm:flex-row gap-2 bg-gray-100 dark:bg-gray-900/50 rounded-xl p-2">
                        {toolsOrder.map(tool => (
                            <ToolTab
                                key={tool}
                                label={tool === SalesEngineerTool.Healthcare ? 'CCIH/Saúde' : tool.replace(' (Engenheiro de Vendas)', '')}
                                icon={toolIcons[tool]}
                                isActive={activeTool === tool}
                                onClick={() => { setActiveTool(tool); setResult(null); }}
                            />
                        ))}
                    </div>
                    
                    <div className="p-1 min-h-[300px]">{renderTool()}</div>
                </div>
                
                <div className="lg:col-span-1 flex flex-col gap-4">
                    {result && !isLoading && (
                        <button 
                            onClick={handlePrint}
                            className="w-full inline-flex items-center justify-center px-4 py-3 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 shadow-sm transition-colors"
                        >
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                            </svg>
                            Imprimir PDF
                        </button>
                    )}

                    {isLoading ? (
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg h-full min-h-[400px]">
                            <LoadingSpinner customMessage={activeTool === SalesEngineerTool.Healthcare ? "Bia está segmentando o protocolo por setores da clínica..." : "Bia está processando sua solicitação..."} />
                        </div>
                    ) : (
                        activeTool === SalesEngineerTool.Visual && result ? (
                            <div ref={visualReportRef}>
                                <VisualResultRender result={result} evidenceImage={currentVisualEvidence} />
                            </div>
                        ) : activeTool === SalesEngineerTool.Consultant && result ? (
                            <div ref={consultantReportRef}>
                                <ConsultantResultRender result={result} />
                            </div>
                        ) : activeTool === SalesEngineerTool.Healthcare && result ? (
                            <div ref={healthcareReportRef}>
                                <HealthcareResultRender result={result} />
                            </div>
                        ) : (
                             <InsightCard
                                title={`Resultado: ${activeTool}`}
                                content={result}
                                isLoading={false}
                                icon={toolIcons[activeTool]}
                            />
                        )
                    )}
                </div>
            </div>
            <style>{`
                .btn-primary {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    padding: 0.75rem 1.5rem;
                    border: 1px solid transparent;
                    font-size: 0.875rem;
                    font-weight: 500;
                    border-radius: 0.5rem;
                    box-shadow: 0 2px 4px 0 rgba(0, 0, 0, 0.1);
                    color: white;
                    background-color: #2563EB; /* bg-blue-600 */
                    transition: all 0.2s;
                }
                .btn-primary:active {
                    transform: scale(0.98);
                }
                .btn-primary:hover {
                    background-color: #1D4ED8; /* hover:bg-blue-700 */
                }
                .btn-primary:focus {
                    outline: 2px solid transparent;
                    outline-offset: 2px;
                    box-shadow: 0 0 0 2px white, 0 0 0 4px #2563EB, 0 1px 2px 0 rgba(0,0,0,0);
                }
                .btn-primary:disabled {
                    background-color: #9CA3AF; /* disabled:bg-gray-400 */
                    cursor: not-allowed;
                }
                .dark .btn-primary:disabled {
                    background-color: #4B5563; /* dark:disabled:bg-gray-600 */
                }
                .input-form {
                    display: block;
                    box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
                    font-size: 0.875rem;
                    border-color: #D1D5DB; /* border-gray-300 */
                    border-radius: 0.5rem;
                    background-color: #F9FAFB; /* bg-gray-50 */
                    padding: 0.75rem;
                }
                .dark .input-form {
                    border-color: #4B5563; /* dark:border-gray-600 */
                    background-color: rgba(55, 65, 81, 0.5); /* dark:bg-gray-700/50 */
                    color: white;
                }
                .input-form:focus {
                   --tw-ring-color: #2563EB; /* focus:ring-blue-500 */
                   border-color: #2563EB; /* focus:border-blue-500 */
                   outline: none;
                   box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.2);
                }
                /* Hide scrollbar for Chrome, Safari and Opera */
                .no-scrollbar::-webkit-scrollbar {
                    display: none;
                }
                /* Hide scrollbar for IE, Edge and Firefox */
                .no-scrollbar {
                    -ms-overflow-style: none;  /* IE and Edge */
                    scrollbar-width: none;  /* Firefox */
                }
            `}</style>
        </div>
    );
};
