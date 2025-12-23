
import React, { useState, useCallback, useMemo } from 'react';
import { CATALOG_FOCUSES, BRAGO_LOGO_URL } from '../constants';
import { getCatalogGenerator } from '../services/geminiService';
import { CatalogFocus, ProductLine, Product } from '../types';
import { ProductImage } from './ProductImage';
import { LoadingSpinner } from './LoadingSpinner';

// Helper components for the new design
const SectionHeader: React.FC<{ number: string; title: string; subtitle?: string }> = ({ number, title, subtitle }) => (
    <div className="mb-4 pb-2 border-b border-gray-100 dark:border-gray-700">
        <h3 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-bold">
                {number}
            </span>
            {title}
        </h3>
        {subtitle && <p className="text-xs text-gray-500 mt-1 ml-8">{subtitle}</p>}
    </div>
);

// Granular sub-categories mapping
const PRODUCT_SUBTYPES: Partial<Record<ProductLine, string[]>> = {
    [ProductLine.Limpeza]: [
        'Químicos Gerais',
        'Químicos Especialistas',
        'Papéis e Dispensers',
        'Sacos de Lixo',
        'Acessórios e Equipamentos'
    ],
    [ProductLine.Panificacao]: [
        'Misturas e Pré-Misturas',
        'Fermentos e Aditivos',
        'Recheios e Coberturas',
        'Congelados',
        'Utensílios de Padaria'
    ],
    [ProductLine.Embalagens]: [
        'Descartáveis',
        'Caixas e Sacolas Delivery',
        'Térmicos',
        'Filmes e Plásticos',
        'Utensílios de Mesa'
    ]
};

interface CatalogProduct {
    sku: string;
    nome: string;
    argumento: string;
}

interface CatalogCategory {
    nome_categoria: string;
    produtos: CatalogProduct[];
}

interface CatalogResponse {
    titulo_catalogo: string;
    foco: string;
    categorias: CatalogCategory[];
}

export const CatalogGenerator: React.FC<{ products: Product[] }> = ({ products }) => {
    const [segment, setSegment] = useState('');
    const [focus, setFocus] = useState<CatalogFocus | ''>('');
    const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
    const [count, setCount] = useState(12);

    const [catalogData, setCatalogData] = useState<CatalogResponse | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleTypeToggle = (type: string) => {
        setSelectedTypes(prev =>
            prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
        );
    };

    const handleGenerate = useCallback(async () => {
        if (!segment || !focus || selectedTypes.length === 0) {
            alert('Por favor, preencha o segmento, escolha o foco e selecione pelo menos um tipo de produto.');
            return;
        }
        
        if (!products || products.length === 0) {
            alert('A base de produtos está vazia. Por favor, carregue os dados na aba "Gerenciar Dados".');
            return;
        }

        setIsLoading(true);
        setCatalogData(null);
        setError(null);

        try {
            const responseText = await getCatalogGenerator(segment, focus, selectedTypes, count, products);
            try {
                const parsedData: CatalogResponse = JSON.parse(responseText);
                if (parsedData && parsedData.categorias && Array.isArray(parsedData.categorias)) {
                    setCatalogData(parsedData);
                } else {
                    throw new Error("Estrutura do JSON inválida");
                }
            } catch (jsonErr) {
                console.error("JSON Parse Error:", jsonErr, responseText);
                setError("A IA gerou uma resposta inválida. Por favor, tente novamente (reduza a quantidade de produtos se necessário).");
            }
        } catch (err) {
            console.error("Service Error:", err);
            setError("Ocorreu um erro na comunicação com a IA. Verifique sua conexão.");
        } finally {
            setIsLoading(false);
        }
    }, [segment, focus, selectedTypes, count, products]);

    const handlePrint = () => {
        const printContent = document.getElementById('catalog-print-area');
        if (!printContent) return;
        const printWindow = window.open('', '_blank', 'width=1000,height=900');
        if (!printWindow) {
            alert('Por favor, permita pop-ups para gerar o PDF.');
            return;
        }
        const htmlContent = `
            <!DOCTYPE html>
            <html lang="pt-BR">
            <head>
                <meta charset="UTF-8">
                <title>Catálogo Brago - ${catalogData?.titulo_catalogo || 'PDF'}</title>
                <script src="https://cdn.tailwindcss.com"></script>
                <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">
                <style>
                    body { background-color: #334155; font-family: 'Inter', sans-serif; display: flex; justify-content: center; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                    .print-container { width: 210mm; }
                    .page { background: white; width: 210mm; height: 297mm; position: relative; overflow: hidden; page-break-after: always; }
                    .avoid-break { page-break-inside: avoid; break-inside: avoid; }
                    @media print { body { background-color: white; display: block; } .page { margin: 0; box-shadow: none; width: 100%; height: 100vh; break-after: page; } @page { size: A4; margin: 0; } }
                </style>
            </head>
            <body>
                <div class="print-container">${printContent.innerHTML}</div>
                <script>window.onload = function() { setTimeout(function() { window.print(); }, 1000); };</script>
            </body>
            </html>
        `;
        printWindow.document.write(htmlContent);
        printWindow.document.close();
    };

    const pages = useMemo(() => {
        if (!catalogData) return [];
        const pagesArray: React.ReactNode[] = [];
        
        // --- 1. COVER PAGE ---
        pagesArray.push(
            <div key="cover" className="page flex flex-col relative bg-[#1e3a8a] text-white overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[#1e3a8a] to-[#0f172a]"></div>
                <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-blue-500/10 rounded-full blur-[100px] -mr-60 -mt-60"></div>
                <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-400/5 rounded-full blur-[80px] -ml-40 -mb-40"></div>
                <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(white 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>

                <div className="relative z-10 flex flex-col h-full p-16 justify-between">
                    <div className="flex justify-between items-start">
                        <img src={BRAGO_LOGO_URL} alt="Brago" className="h-14 object-contain brightness-0 invert opacity-90" />
                        <div className="text-right">
                            <p className="text-blue-300 text-[10px] font-bold tracking-[0.2em] uppercase mb-1">Gerado em</p>
                            <p className="text-white font-mono text-sm opacity-80">{new Date().toLocaleDateString('pt-BR')}</p>
                        </div>
                    </div>
                    <div className="my-auto">
                        <div className="inline-block px-4 py-1.5 border border-blue-400/50 rounded-full bg-blue-500/10 backdrop-blur-sm mb-8">
                            <p className="text-blue-200 text-xs font-bold tracking-[0.2em] uppercase">Proposta Comercial & Técnica</p>
                        </div>
                        <h1 className="text-[64px] font-black leading-[1.05] tracking-tight text-white mb-8 drop-shadow-2xl max-w-4xl">
                            {catalogData.titulo_catalogo}
                        </h1>
                        <div className="flex items-center gap-4">
                            <div className="h-1.5 w-24 bg-blue-400 rounded-full"></div>
                            <div className="h-1.5 w-4 bg-blue-600 rounded-full"></div>
                            <div className="h-1.5 w-1.5 bg-blue-800 rounded-full"></div>
                        </div>
                    </div>
                    <div className="grid grid-cols-12 gap-8 items-end">
                        <div className="col-span-7 bg-white/10 backdrop-blur-md border border-white/10 p-8 rounded-2xl shadow-2xl">
                            <p className="text-blue-200 text-[10px] uppercase font-bold tracking-widest mb-3 border-b border-white/10 pb-2 inline-block">Preparado Exclusivamente Para</p>
                            <div className="space-y-1">
                                <p className="text-4xl font-extrabold text-white tracking-tight">{segment}</p>
                            </div>
                        </div>
                        <div className="col-span-5 pl-8 border-l border-white/10 py-2">
                            <div className="mb-8">
                                <p className="text-blue-300 text-[10px] uppercase font-bold tracking-widest mb-2">Foco Estratégico</p>
                                <p className="text-xl font-bold text-white">{catalogData.foco}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );

        // --- 2. PRODUCT PAGES (HEIGHT BASED PAGINATION) ---
        // A4 Height = 297mm.
        // Page Header = 22mm (Reduced from 35mm)
        // Page Footer = 15mm (Reduced from 20mm)
        // Margins/Padding = ~10mm
        // Usable Content Height = 297 - 22 - 15 - 10 = 250mm
        // 3 Rows of 70mm = 210mm. 210 + 20mm Header = 230mm. Fits in 250mm.
        
        const MAX_HEIGHT = 250; 
        const HEADER_HEIGHT = 20; // Reduced Header Height logic
        const ROW_HEIGHT = 70; 

        interface PageContent {
            items: Array<{ type: 'header', text: string } | { type: 'row', products: CatalogProduct[] }>;
        }

        const contentPages: PageContent[] = [];
        let currentPage: PageContent = { items: [] };
        let currentHeight = 0;

        catalogData.categorias.forEach(cat => {
            if (cat.produtos.length === 0) return;

            // Orphan check: If adding a header, we need space for header + at least 1 row
            const spaceNeededForStart = HEADER_HEIGHT + ROW_HEIGHT;
            
            if ((currentHeight + spaceNeededForStart) > MAX_HEIGHT && currentHeight > 0) {
                // Not enough space to start this category, move to next page
                contentPages.push(currentPage);
                currentPage = { items: [] };
                currentHeight = 0;
            }

            // Add Header
            currentPage.items.push({ type: 'header', text: cat.nome_categoria });
            currentHeight += HEADER_HEIGHT;

            // Process Products in Pairs (Rows of 2)
            for (let i = 0; i < cat.produtos.length; i += 2) {
                const rowProducts = cat.produtos.slice(i, i + 2);
                
                // Check if this row fits
                if ((currentHeight + ROW_HEIGHT) > MAX_HEIGHT) {
                    contentPages.push(currentPage);
                    currentPage = { items: [] };
                    currentHeight = 0;
                    
                    // Optional: Repeat header on new page?
                    // currentPage.items.push({ type: 'header', text: `${cat.nome_categoria} (Cont.)` });
                    // currentHeight += HEADER_HEIGHT;
                }

                currentPage.items.push({ type: 'row', products: rowProducts });
                currentHeight += ROW_HEIGHT;
            }
        });

        // Push final page
        if (currentPage.items.length > 0) {
            contentPages.push(currentPage);
        }

        // Render Pages
        contentPages.forEach((pageContent, pageIdx) => {
            pagesArray.push(
                <div key={`page-${pageIdx}`} className="page flex flex-col bg-white">
                    {/* Page Header - Compact */}
                    <div className="px-12 pt-6 pb-2 border-b border-slate-100 mx-8 flex justify-between items-end h-[22mm] box-border">
                         <div className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Catálogo de Soluções</div>
                         <div className="opacity-60"><img src={BRAGO_LOGO_URL} alt="Brago" className="h-4" /></div>
                    </div>
                    
                    {/* Page Content Stream */}
                    <div className="flex-grow px-12 py-4 overflow-hidden flex flex-col gap-0">
                        {pageContent.items.map((item, idx) => {
                            if (item.type === 'header') {
                                return (
                                    <div key={`h-${idx}`} className="w-full border-b-2 border-blue-600 mb-2 pb-1 flex items-end avoid-break" style={{ height: '18mm' }}>
                                        <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight leading-none">
                                            {item.text}
                                        </h2>
                                    </div>
                                );
                            } else {
                                return (
                                    <div key={`r-${idx}`} className="flex gap-6 mb-3 avoid-break" style={{ height: '68mm' }}>
                                        {item.products.map(prod => (
                                            <div key={prod.sku} className="flex-1 flex flex-row gap-4 border border-slate-200 rounded-lg p-3 bg-white shadow-sm overflow-hidden h-full">
                                                {/* Image Container - Width 35% */}
                                                <div className="w-[35%] flex-shrink-0 flex flex-col items-center justify-center p-2 bg-white rounded border border-slate-50">
                                                    <div className="flex-grow flex items-center justify-center w-full overflow-hidden">
                                                        <ProductImage sku={prod.sku} alt={prod.nome} className="max-h-full max-w-full object-contain" />
                                                    </div>
                                                    <div className="mt-2 w-full text-center">
                                                        <span className="text-[9px] font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded tracking-tighter block">
                                                            SKU: {prod.sku}
                                                        </span>
                                                    </div>
                                                </div>
                                                {/* Text Container - Width 65% */}
                                                <div className="w-[65%] flex flex-col justify-start py-1 overflow-hidden">
                                                    {/* Full Title (Small Font) */}
                                                    <h3 className="text-sm font-black text-slate-900 leading-tight mb-1.5">{prod.nome}</h3>
                                                    {/* Argumento Box */}
                                                    <div className="bg-slate-50 p-2 rounded border-l-4 border-blue-500 flex-grow relative overflow-hidden">
                                                        <p className="text-xs text-slate-700 leading-relaxed font-medium absolute inset-2 overflow-hidden text-left">
                                                            {prod.argumento}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        {/* Filler for empty slot in row if odd number of products */}
                                        {item.products.length === 1 && <div className="flex-1"></div>}
                                    </div>
                                );
                            }
                        })}
                    </div>

                    {/* Page Footer - Compact */}
                    <div className="mt-auto px-12 pb-4 h-[15mm] box-border">
                        <div className="border-t border-slate-100 pt-2 flex justify-between items-center text-[8px] text-slate-400 font-bold tracking-wide uppercase">
                            <span>Brago Distribuidora • Excelência Operacional</span>
                            <span>Página {pageIdx + 1}</span>
                        </div>
                    </div>
                </div>
            );
        });

        return pagesArray;
    }, [catalogData, segment]);

    const isButtonDisabled = !segment || !focus || selectedTypes.length === 0 || isLoading;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center no-print">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Gerador de Catálogos (PDF Profissional)</h2>
            </div>
            
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                {/* CONFIGURATION COLUMN */}
                <div className="xl:col-span-4 space-y-6 h-fit no-print">
                    
                    {/* Explanatory Card - Moved to Top */}
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800">
                        <h4 className="font-bold text-blue-800 dark:text-blue-300 text-sm mb-2">O que este módulo faz?</h4>
                        <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1 list-disc pl-4">
                            <li>Cria um catálogo PDF profissional em segundos.</li>
                            <li>Seleciona os produtos mais aderentes ao perfil.</li>
                            <li>Personaliza os argumentos de venda para o cliente.</li>
                            <li>Organiza por categorias lógicas e visuais.</li>
                        </ul>
                    </div>

                    {/* 1. Client Profile */}
                    <div className="bg-white dark:bg-gray-800 p-5 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <SectionHeader number="1" title="Perfil do Cliente" subtitle="Para quem é este material?" />
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-500 mb-1">Nome do Segmento</label>
                                <input type="text" value={segment} onChange={e => setSegment(e.target.value)} placeholder="Ex: Padaria, Clínica, Escola..." className="input-modern" />
                            </div>
                        </div>
                    </div>

                    {/* 2. Strategy */}
                    <div className="bg-white dark:bg-gray-800 p-5 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <SectionHeader number="2" title="Estratégia" subtitle="Como vamos convencer este cliente?" />
                        
                        <div className="mb-2">
                            <label className="block text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">Foco do Catálogo</label>
                            <div className="grid grid-cols-2 gap-2">
                                {(CATALOG_FOCUSES || []).map(f => (
                                    <button 
                                        key={f} 
                                        onClick={() => setFocus(f)} 
                                        className={`card-selector ${focus === f ? 'active' : ''}`}
                                    >
                                        {f}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* 3. Product Mix (Redesigned) */}
                    <div className="bg-white dark:bg-gray-800 p-5 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <SectionHeader number="3" title="Mix de Produtos" subtitle="Selecione as categorias relevantes" />
                        
                        <div className="space-y-6">
                            {Object.entries(PRODUCT_SUBTYPES).map(([line, subTypes]) => (
                                <div key={line} className="animate-fade-in">
                                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 pb-1 border-b border-gray-100 dark:border-gray-700">
                                        {line}
                                    </h4>
                                    <div className="flex flex-wrap gap-2">
                                        {subTypes.map(type => (
                                            <button
                                                key={type}
                                                onClick={() => handleTypeToggle(type)}
                                                className={`
                                                    px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 border
                                                    ${selectedTypes.includes(type) 
                                                        ? 'bg-blue-600 border-blue-600 text-white shadow-md transform scale-105' 
                                                        : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-blue-400 hover:bg-white'}
                                                `}
                                            >
                                                {type}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-8 pt-4 border-t border-gray-100 dark:border-gray-700">
                            <div className="flex justify-between items-center mb-2">
                                <label htmlFor="product-count" className="text-xs font-semibold text-gray-500">Volume de Itens</label>
                                <span className="text-sm font-bold text-blue-600">{count} Produtos</span>
                            </div>
                            <input 
                                type="range" 
                                id="product-count" 
                                min="6" max="120" step="6" 
                                value={count} 
                                onChange={e => setCount(Number(e.target.value))} 
                                className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                            />
                            <p className="text-[10px] text-gray-400 mt-1 text-right">Múltiplos de 6 (1 página cheia)</p>
                        </div>
                    </div>
                    
                    <button
                        onClick={handleGenerate}
                        disabled={isButtonDisabled}
                        className="w-full py-4 rounded-xl text-white font-bold text-lg shadow-lg shadow-blue-500/30 transition-all transform hover:-translate-y-1 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600"
                    >
                        {isLoading ? (
                            <span className="flex items-center justify-center gap-2">
                                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                Processando...
                            </span>
                        ) : 'Gerar Catálogo PDF'}
                    </button>
                </div>
                
                {/* PREVIEW COLUMN */}
                <div className="xl:col-span-8">
                    {isLoading && (
                        <div className="flex flex-col justify-center items-center h-full min-h-[500px] no-print">
                            <LoadingSpinner customMessage={`Construindo catálogo para ${segment}...`} />
                        </div>
                    )}

                    {error && (
                         <div className="p-8 bg-red-50 dark:bg-red-900/20 border border-red-200 rounded-xl no-print text-center">
                            <div className="text-red-500 text-3xl mb-3">⚠️</div>
                            <h3 className="text-lg font-bold text-red-700 dark:text-red-400 mb-2">Ops, algo deu errado</h3>
                            <p className="text-red-600 dark:text-red-300">{error}</p>
                         </div>
                    )}

                    {catalogData && !isLoading && pages.length > 0 && (
                        <div className="space-y-6 animate-fade-in">
                            <div className="flex flex-col sm:flex-row justify-between items-center no-print bg-gradient-to-r from-gray-800 to-gray-900 text-white p-4 rounded-xl shadow-lg">
                                <div className="flex items-center gap-3">
                                    <div className="bg-green-500 p-2 rounded-lg"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg></div>
                                    <div>
                                        <p className="text-sm font-bold">Catálogo Pronto!</p>
                                        <p className="text-xs text-gray-300">{pages.length} Páginas geradas com sucesso.</p>
                                    </div>
                                </div>
                                <button onClick={handlePrint} className="mt-3 sm:mt-0 px-6 py-2 bg-white text-gray-900 font-bold rounded-lg hover:bg-gray-100 transition-colors shadow-md flex items-center gap-2">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                                    Salvar PDF
                                </button>
                            </div>

                            <div className="bg-gray-200 dark:bg-gray-900/50 p-6 rounded-xl overflow-hidden flex flex-col items-center shadow-inner">
                                <div id="catalog-print-area" className="flex flex-col gap-8 origin-top scale-wrapper">
                                    <style>{`
                                        .page { width: 210mm; height: 297mm; background: white; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05); flex-shrink: 0; }
                                        .scale-wrapper { transform: scale(0.9); }
                                        @media (max-width: 1280px) { .scale-wrapper { transform: scale(0.7); } }
                                        @media (max-width: 1024px) { .scale-wrapper { transform: scale(0.55); } }
                                        @media (max-width: 768px) { .scale-wrapper { transform: scale(0.40); } }
                                        @media (max-width: 480px) { .scale-wrapper { transform: scale(0.35); } }
                                    `}</style>
                                    {pages}
                                </div>
                            </div>
                        </div>
                    )}

                    {!catalogData && !isLoading && !error && (
                        <div className="flex flex-col justify-center items-center h-full min-h-[600px] border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl no-print bg-gray-50 dark:bg-gray-800/30">
                            <div className="bg-white dark:bg-gray-800 p-6 rounded-full shadow-sm mb-4">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-blue-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-300">Área de Visualização</h3>
                            <p className="text-gray-400 dark:text-gray-500 text-sm mt-1 max-w-sm text-center">Preencha o formulário ao lado para gerar seu catálogo. A prévia aparecerá aqui.</p>
                        </div>
                    )}
                </div>
            </div>

             <style>{`
                .input-modern {
                    display: block; width: 100%; padding: 0.75rem; font-size: 0.875rem;
                    border: 1px solid #e5e7eb; border-radius: 0.5rem;
                    background-color: #f9fafb; transition: all 0.2s;
                }
                .dark .input-modern { border-color: #374151; background-color: rgba(31, 41, 55, 0.5); color: white; }
                .input-modern:focus { border-color: #2563eb; background-color: white; box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1); outline: none; }
                .dark .input-modern:focus { background-color: #1f2937; }

                .card-selector {
                    padding: 0.75rem; border-radius: 0.5rem; font-size: 0.75rem; font-weight: 600;
                    text-align: center; border: 1px solid #e5e7eb; background-color: white;
                    color: #4b5563; transition: all 0.2s;
                }
                .dark .card-selector { background-color: #1f2937; border-color: #374151; color: #d1d5db; }
                .card-selector:hover { border-color: #93c5fd; color: #2563eb; }
                .card-selector.active {
                    background-color: #eff6ff; border-color: #2563eb; color: #2563eb;
                    box-shadow: 0 1px 2px rgba(37, 99, 235, 0.2);
                }
                .dark .card-selector.active { background-color: rgba(37, 99, 235, 0.2); color: white; }
            `}</style>
        </div>
    );
};
