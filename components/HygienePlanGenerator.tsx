
import React, { useState } from 'react';
import { Product } from '../types';
import { getHygienePlan } from '../services/geminiService';
import { InsightCard } from './InsightCard';
import { LoadingSpinner } from './LoadingSpinner';
import { BRAGO_LOGO_URL } from '../constants';
import { marked } from 'marked';

interface HygienePlanGeneratorProps {
    products: Product[];
}

export const HygienePlanGenerator: React.FC<HygienePlanGeneratorProps> = ({ products }) => {
    const [segment, setSegment] = useState('');
    const [useSpecificMix, setUseSpecificMix] = useState(false);
    const [specificMix, setSpecificMix] = useState('');
    const [generatedPlan, setGeneratedPlan] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleGenerate = async () => {
        if (!segment.trim()) {
            alert('Por favor, digite o segmento ou tipo de cliente (Ex: Padaria, Açougue).');
            return;
        }

        if (useSpecificMix && !specificMix.trim()) {
            alert('Por favor, insira a lista de produtos do cliente ou desmarque a opção de Mix Específico.');
            return;
        }

        if (!products || products.length === 0) {
            alert('A base de dados de produtos está vazia. Por favor, carregue o CSV em "Gerenciar Dados".');
            return;
        }

        setIsLoading(true);
        setGeneratedPlan(null);
        
        const result = await getHygienePlan(segment, products, useSpecificMix ? specificMix : undefined);
        
        setGeneratedPlan(result);
        setIsLoading(false);
    };

    const handlePrintLandscape = () => {
        if (!generatedPlan) return;

        const printWindow = window.open('', '_blank', 'width=1200,height=800');
        if (!printWindow) {
            alert('Por favor, permita pop-ups para gerar o PDF.');
            return;
        }

        // Parse Markdown to HTML
        const htmlContent = marked(generatedPlan);
        const currentDate = new Date().toLocaleDateString('pt-BR');

        const docContent = `
            <!DOCTYPE html>
            <html lang="pt-BR">
            <head>
                <meta charset="UTF-8">
                <title>POP - Plano de Higiene Profissional</title>
                <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&display=swap" rel="stylesheet">
                <style>
                    @page { 
                        size: A4 landscape; 
                        margin: 10mm; 
                    }
                    body { 
                        font-family: 'Roboto', sans-serif; 
                        -webkit-print-color-adjust: exact; 
                        print-color-adjust: exact;
                        background: white;
                        color: #333;
                        font-size: 11px;
                        width: 100%;
                    }
                    
                    /* --- HEADER TÉCNICO ESTILO ISO --- */
                    .iso-header {
                        display: flex;
                        border: 2px solid #000;
                        margin-bottom: 20px;
                    }
                    .iso-logo {
                        width: 20%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        border-right: 1px solid #000;
                        padding: 10px;
                    }
                    .iso-logo img {
                        max-height: 50px;
                        max-width: 100%;
                    }
                    .iso-title {
                        width: 60%;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: center;
                        border-right: 1px solid #000;
                        text-align: center;
                    }
                    .iso-title h1 {
                        margin: 0;
                        font-size: 18px;
                        text-transform: uppercase;
                        font-weight: 800;
                    }
                    .iso-title p {
                        margin: 5px 0 0 0;
                        font-size: 12px;
                        color: #666;
                    }
                    .iso-meta {
                        width: 20%;
                        display: flex;
                        flex-direction: column;
                    }
                    .meta-row {
                        flex: 1;
                        display: flex;
                        align-items: center;
                        padding: 0 10px;
                        border-bottom: 1px solid #000;
                        font-size: 10px;
                    }
                    .meta-row:last-child { border-bottom: none; }
                    .meta-label { font-weight: bold; margin-right: 5px; }

                    /* --- CONTENT --- */
                    .content-wrapper {
                        width: 100%;
                    }

                    /* --- TABLES --- */
                    table {
                        width: 100%;
                        border-collapse: collapse;
                        margin-bottom: 20px;
                        page-break-inside: auto;
                        box-shadow: 0 1px 3px rgba(0,0,0,0.1);
                        table-layout: fixed; /* Fix column widths */
                    }
                    th, td {
                        border: 1px solid #cbd5e1;
                        padding: 8px 12px;
                        vertical-align: middle;
                        text-align: left;
                        word-wrap: break-word;
                    }
                    thead { display: table-header-group; }
                    tr { page-break-inside: avoid; }

                    th {
                        background-color: #1e3a8a; /* Azul Brago */
                        color: white;
                        font-weight: bold;
                        text-transform: uppercase;
                        font-size: 10px;
                        text-align: center;
                    }

                    /* --- COLUMN WIDTHS (Landscape Optimization) --- */
                    /* 1. Produto */
                    th:nth-child(1), td:nth-child(1) { width: 15%; }
                    /* 2. Diluição */
                    th:nth-child(2), td:nth-child(2) { width: 10%; }
                    /* 3. Equipamentos */
                    th:nth-child(3), td:nth-child(3) { width: 15%; }
                    /* 4. EPI (Icons only) */
                    th:nth-child(4), td:nth-child(4) { 
                        width: 8%; 
                        text-align: center; 
                        font-size: 20px; /* Bigger icons */
                    }
                    /* 5. Procedimento (Max space for details) */
                    th:nth-child(5), td:nth-child(5) { width: 45%; }
                    /* 6. Freq */
                    th:nth-child(6), td:nth-child(6) { width: 7%; }


                    /* Column Specifics (Heuristic based on POP structure) */
                    td img { 
                        display: block; 
                        margin: 0 auto 5px auto;
                        max-height: 50px; 
                        width: auto; 
                    }
                    
                    /* Zebra Striping */
                    tr:nth-child(even) { background-color: #f8fafc; }

                    /* --- SECTIONS (H3) as AREA HEADERS --- */
                    h3 {
                        background-color: #2563EB;
                        color: white;
                        padding: 8px 15px;
                        margin-top: 25px;
                        margin-bottom: 0; /* Remove bottom margin to attach to table */
                        font-size: 14px;
                        text-transform: uppercase;
                        border-radius: 4px 4px 0 0;
                        border-bottom: 2px solid #1e3a8a;
                        page-break-after: avoid; /* Keep with table */
                    }
                    
                    /* Remove margin between Header and Table */
                    h3 + table {
                        margin-top: 0;
                        border-top: none;
                    }

                    /* --- FOOTER --- */
                    .footer-info {
                        margin-top: 20px;
                        font-size: 9px;
                        text-align: center;
                        color: #64748b;
                        border-top: 1px solid #e2e8f0;
                        padding-top: 5px;
                    }

                    /* Markdown Adjustments */
                    h1, h2 { color: #1e3a8a; margin-top: 20px; }
                    ul { margin: 5px 0; padding-left: 20px; }
                </style>
            </head>
            <body>
                <div class="iso-header">
                    <div class="iso-logo">
                        <img src="${BRAGO_LOGO_URL}" alt="Brago">
                    </div>
                    <div class="iso-title">
                        <h1>Procedimento Operacional Padrão</h1>
                        <p>Plano de Higiene e Limpeza Profissional</p>
                    </div>
                    <div class="iso-meta">
                        <div class="meta-row"><span class="meta-label">Cliente:</span> ${segment}</div>
                        <div class="meta-row"><span class="meta-label">Data:</span> ${currentDate}</div>
                        <div class="meta-row"><span class="meta-label">Revisão:</span> 01</div>
                    </div>
                </div>

                <div class="content-wrapper">
                    ${htmlContent}
                </div>

                <div class="footer-info">
                    Documento gerado eletronicamente pelo Assistente IA Brago. A conformidade com a execução é responsabilidade do operador.
                </div>

                <script>
                    window.onload = function() {
                        setTimeout(function() { window.print(); }, 1000);
                    };
                </script>
            </body>
            </html>
        `;

        printWindow.document.write(docContent);
        printWindow.document.close();
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Gerador de Plano de Higiene (POP)</h2>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Controls */}
                <div className="lg:col-span-4 space-y-6">
                    {/* Instructions Card */}
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800">
                        <h4 className="font-bold text-blue-800 dark:text-blue-300 text-sm mb-2">O que este módulo faz?</h4>
                        <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1 list-disc pl-4">
                            <li>Analisa riscos sanitários do segmento.</li>
                            <li>Seleciona produtos químicos da base Brago.</li>
                            <li>Define diluições e modos de uso corretos.</li>
                            <li>Formata como documento oficial (Paisagem).</li>
                        </ul>
                    </div>

                    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="mb-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 bg-blue-100 dark:bg-blue-900/50 rounded-lg">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-800 dark:text-white">Auditor Técnico Digital</h3>
                                    <p className="text-xs text-gray-500">Gera documentos oficiais baseados na ANVISA.</p>
                                </div>
                            </div>

                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Qual o Segmento do Cliente?
                            </label>
                            <input
                                type="text"
                                value={segment}
                                onChange={(e) => setSegment(e.target.value)}
                                placeholder="Ex: Padaria Artesanal, Clínica Odontológica, Escola..."
                                className="block w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-gray-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                            />
                            
                            {/* Checkbox for Specific Mix */}
                            <div className="mt-4">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input 
                                        type="checkbox" 
                                        checked={useSpecificMix} 
                                        onChange={(e) => setUseSpecificMix(e.target.checked)}
                                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                    />
                                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Usar mix de produtos que o cliente já compra?
                                    </span>
                                </label>
                            </div>

                            {/* Conditional Textarea for Mix */}
                            {useSpecificMix && (
                                <div className="mt-3 animate-fade-in">
                                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">
                                        Cole os produtos aqui (SKUs ou Nomes):
                                    </label>
                                    <textarea
                                        rows={4}
                                        value={specificMix}
                                        onChange={(e) => setSpecificMix(e.target.value)}
                                        placeholder="Ex: 17255 Balde Doblo, 12579 Kitch Care, Papel Toalha..."
                                        className="block w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-gray-200 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                    />
                                    <p className="text-[10px] text-orange-500 mt-1">
                                        ⚠️ A IA priorizará estes produtos, mas poderá sugerir outros caso falte algum item crítico para a ANVISA.
                                    </p>
                                </div>
                            )}

                            {!useSpecificMix && (
                                <p className="text-xs text-gray-500 mt-2">
                                    💡 A IA usará a base completa da Brago para sugerir o protocolo ideal.
                                </p>
                            )}
                        </div>

                        <button
                            onClick={handleGenerate}
                            disabled={isLoading || !segment}
                            className={`w-full py-3 rounded-lg font-bold text-white shadow-md transition-all
                                ${isLoading || !segment 
                                    ? 'bg-gray-400 cursor-not-allowed' 
                                    : 'bg-blue-600 hover:bg-blue-700 active:scale-95'}`}
                        >
                            {isLoading ? 'Gerando Documento...' : 'Gerar Plano (POP)'}
                        </button>
                    </div>
                </div>

                {/* Preview / Result */}
                <div className="lg:col-span-8 flex flex-col gap-4 overflow-hidden">
                    {generatedPlan && !isLoading && (
                        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 p-4 rounded-lg flex flex-col sm:flex-row justify-between items-center gap-4">
                            <div>
                                <h4 className="font-bold text-yellow-800 dark:text-yellow-200 text-sm">Pronto para Impressão</h4>
                                <p className="text-xs text-yellow-700 dark:text-yellow-300">O documento será gerado em formato <strong>Horizontal (A4 Paisagem)</strong> com layout técnico.</p>
                            </div>
                            <button 
                                onClick={handlePrintLandscape}
                                className="inline-flex items-center px-6 py-3 border border-transparent text-sm font-bold rounded-lg shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
                            >
                                 <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                </svg>
                                Imprimir PDF (Paisagem)
                            </button>
                        </div>
                    )}

                    {isLoading ? (
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg h-full min-h-[400px]">
                            <LoadingSpinner customMessage="Bia está consultando as normas da ANVISA e redigindo o POP..." />
                        </div>
                    ) : (
                        <div className="h-full min-h-[500px]">
                            <InsightCard
                                title="Visualização Prévia (Documento Final será Horizontal)"
                                content={generatedPlan}
                                isLoading={false}
                                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>}
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
