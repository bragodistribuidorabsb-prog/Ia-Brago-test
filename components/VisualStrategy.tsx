
import React, { useState, useMemo, useRef } from 'react';
import { Segment, Product } from '../types';
import { getVisualStrategySuggestion } from '../services/geminiService';
import { BRAGO_LOGO_URL } from '../constants';
import { LoadingSpinner } from './LoadingSpinner';
import { ProductImage } from './ProductImage';

interface VisualStrategyProps {
    products: Product[];
}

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

export const VisualStrategy: React.FC<VisualStrategyProps> = ({ products }) => {
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [contextText, setContextText] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<Segment | null>(null);
    const [catalogData, setCatalogData] = useState<CatalogResponse | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [loadingStep, setLoadingStep] = useState('');
    const [error, setError] = useState<string | null>(null);
    
    // Zoom State
    const [zoomLevel, setZoomLevel] = useState(0.55);
    const printAreaRef = useRef<HTMLDivElement>(null);

    const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            const file = event.target.files[0];
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
            // Reset previous results
            setCatalogData(null);
            setError(null);
        }
    };

    const handleGenerate = async () => {
        if (!imageFile || !selectedCategory) {
            alert('Por favor, carregue uma imagem e selecione uma categoria.');
            return;
        }
        setIsLoading(true);
        setLoadingStep('Analisando imagem pixel por pixel...');
        setCatalogData(null);
        setError(null);

        try {
            // Simulate steps for better UX
            setTimeout(() => setLoadingStep('Identificando oportunidades de venda...'), 2500);
            setTimeout(() => setLoadingStep('Selecionando produtos no estoque...'), 5000);
            setTimeout(() => setLoadingStep('Diagramando catálogo...'), 8000);

            const jsonResponse = await getVisualStrategySuggestion(imageFile, contextText, selectedCategory, products);
            try {
                const parsedData: CatalogResponse = JSON.parse(jsonResponse);
                if (parsedData && parsedData.categorias && Array.isArray(parsedData.categorias)) {
                    setCatalogData(parsedData);
                } else {
                    throw new Error("Estrutura do JSON inválida");
                }
            } catch (jsonErr) {
                console.error("JSON Parse Error:", jsonErr, jsonResponse);
                setError("A IA analisou a imagem, mas houve uma falha na formatação final. Por favor, tente novamente.");
            }
        } catch (error) {
            console.error(error);
            setError('Ocorreu um erro de comunicação com a IA. Verifique sua conexão.');
        } finally {
            setIsLoading(false);
            setLoadingStep('');
        }
    };

    const handleZoomIn = () => setZoomLevel(prev => Math.min(1.5, prev + 0.1));
    const handleZoomOut = () => setZoomLevel(prev => Math.max(0.3, prev - 0.1));
    const handleResetZoom = () => setZoomLevel(0.55);

    const handlePrint = () => {
        const printContent = document.getElementById('visual-catalog-print-area');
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
                <title>Relatório Visual - Brago</title>
                <script src="https://cdn.tailwindcss.com"></script>
                <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">
                <style>
                    /* RESET & PAGE SETUP */
                    @page { size: A4; margin: 0; }
                    body { 
                        background-color: #334155; 
                        font-family: 'Inter', sans-serif; 
                        margin: 0;
                        padding: 0;
                        display: flex; 
                        justify-content: center; 
                        -webkit-print-color-adjust: exact !important; 
                        print-color-adjust: exact !important; 
                    }
                    .print-container { width: 210mm; }
                    
                    /* PAGE STRUCTURE */
                    .page { 
                        background: white; 
                        width: 210mm; 
                        height: 297mm; 
                        position: relative; 
                        overflow: hidden; 
                        page-break-after: always; 
                        box-sizing: border-box;
                    }
                    
                    .avoid-break { page-break-inside: avoid; break-inside: avoid; }
                    img { max-width: 100%; height: auto; }

                    /* PRINT OVERRIDES */
                    @media print { 
                        body { background-color: white; display: block; } 
                        .page { margin: 0; box-shadow: none; width: 100%; height: 100vh; break-after: page; } 
                        .no-print { display: none !important; }
                    }
                </style>
            </head>
            <body>
                <div class="print-container">${printContent.innerHTML}</div>
                <script>
                    // Ensure images are loaded before print
                    window.onload = function() { 
                        setTimeout(function() { 
                            window.print(); 
                        }, 1500); 
                    };
                </script>
            </body>
            </html>
        `;
        printWindow.document.write(htmlContent);
        printWindow.document.close();
    };

    const pages = useMemo(() => {
        if (!catalogData) return [];
        const pagesArray: React.ReactNode[] = [];
        
        // --- 1. CAPA PROFISSIONAL (FULL BLEED) ---
        pagesArray.push(
            <div key="cover" className="page flex flex-col relative bg-[#0f172a] text-white overflow-hidden shadow-2xl">
                {/* Background Art */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#1e293b] via-[#0f172a] to-black z-0"></div>
                <div className="absolute top-[-20%] right-[-20%] w-[800px] h-[800px] bg-blue-600/20 rounded-full blur-[120px] z-0"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[100px] z-0"></div>
                
                {/* Grid Pattern Overlay */}
                <div className="absolute inset-0 z-0 opacity-10" style={{ backgroundImage: 'linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>

                <div className="relative z-10 flex flex-col h-full p-[20mm] justify-between">
                    {/* Header Capa */}
                    <div className="flex justify-between items-start">
                        <img src={BRAGO_LOGO_URL} alt="Brago" className="h-16 object-contain brightness-0 invert" />
                        <div className="text-right border-r-4 border-blue-500 pr-4">
                            <p className="text-blue-400 text-xs font-bold tracking-[0.3em] uppercase mb-1">AUDITORIA TÉCNICA</p>
                            <p className="text-white/60 font-mono text-xs">REF: {Math.floor(Math.random() * 10000)}</p>
                        </div>
                    </div>

                    {/* Main Title Area */}
                    <div className="my-auto">
                        <div className="inline-block px-4 py-1.5 border border-blue-500/50 bg-blue-500/10 rounded-full backdrop-blur-md mb-6">
                            <span className="text-blue-300 text-[10px] font-bold tracking-widest uppercase">Estratégia Visual & Soluções</span>
                        </div>
                        <h1 className="text-5xl font-black leading-tight tracking-tight text-white mb-6 drop-shadow-lg max-w-2xl">
                            {catalogData.titulo_catalogo}
                        </h1>
                        <p className="text-lg text-slate-300 font-light border-l-4 border-green-500 pl-6 py-2 bg-white/5 rounded-r-lg max-w-xl">
                            {catalogData.foco}
                        </p>
                    </div>

                    {/* Evidence Photo (Polaroid Style) */}
                    <div className="absolute top-[35%] right-[-5%] w-[350px] rotate-6 shadow-2xl transition-transform duration-700 hover:rotate-0 z-20">
                        {imagePreview && (
                            <div className="bg-white p-3 pb-12 shadow-black/50 shadow-2xl rounded-sm">
                                <div className="aspect-square overflow-hidden bg-gray-200">
                                    <img src={imagePreview} alt="Evidência" className="w-full h-full object-cover grayscale-[20%] contrast-125" />
                                </div>
                                <div className="absolute bottom-4 left-0 right-0 text-center">
                                    <p className="text-slate-500 text-xs font-handwriting font-bold tracking-widest uppercase">Evidência Local</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer Capa */}
                    <div className="grid grid-cols-2 gap-8 border-t border-white/10 pt-8">
                        <div>
                            <p className="text-slate-400 text-[10px] uppercase font-bold tracking-widest mb-1">Cliente / Segmento</p>
                            <p className="text-xl font-bold text-white">{selectedCategory}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-slate-400 text-[10px] uppercase font-bold tracking-widest mb-1">Gerado Em</p>
                            <p className="text-xl font-bold text-white">{new Date().toLocaleDateString('pt-BR')}</p>
                        </div>
                    </div>
                </div>
            </div>
        );

        // --- 2. PÁGINAS DE CONTEÚDO ---
        // A4 Height = 297mm.
        // Margins: 20mm top/bottom.
        // Header Height: ~25mm
        // Footer Height: ~15mm
        // Usable Content: ~237mm
        // Each Product Row Height: ~75mm
        
        const MAX_HEIGHT = 230; 
        const HEADER_HEIGHT = 20; 
        const ROW_HEIGHT = 70; // Altura do card do produto

        interface PageContent {
            items: Array<{ type: 'header', text: string } | { type: 'row', products: CatalogProduct[] }>;
        }

        const contentPages: PageContent[] = [];
        let currentPage: PageContent = { items: [] };
        let currentHeight = 0;

        catalogData.categorias.forEach(cat => {
            if (cat.produtos.length === 0) return;

            const spaceNeededForStart = HEADER_HEIGHT + ROW_HEIGHT;
            
            if ((currentHeight + spaceNeededForStart) > MAX_HEIGHT && currentHeight > 0) {
                contentPages.push(currentPage);
                currentPage = { items: [] };
                currentHeight = 0;
            }

            currentPage.items.push({ type: 'header', text: cat.nome_categoria });
            currentHeight += HEADER_HEIGHT;

            for (let i = 0; i < cat.produtos.length; i += 2) {
                const rowProducts = cat.produtos.slice(i, i + 2);
                
                if ((currentHeight + ROW_HEIGHT) > MAX_HEIGHT) {
                    contentPages.push(currentPage);
                    currentPage = { items: [] };
                    currentHeight = 0;
                }

                currentPage.items.push({ type: 'row', products: rowProducts });
                currentHeight += ROW_HEIGHT;
            }
        });

        if (currentPage.items.length > 0) {
            contentPages.push(currentPage);
        }

        // Render Product Pages
        contentPages.forEach((pageContent, pageIdx) => {
            pagesArray.push(
                <div key={`page-${pageIdx}`} className="page flex flex-col bg-white shadow-2xl">
                    {/* Header da Página */}
                    <div className="px-12 pt-10 pb-4 border-b-2 border-slate-100 flex justify-between items-end h-[30mm] box-border mx-8">
                         <div>
                             <h2 className="text-slate-800 font-bold text-lg uppercase tracking-tight leading-none">Diagnóstico & Soluções</h2>
                             <p className="text-[10px] text-slate-400 font-medium mt-1">ANÁLISE TÉCNICA DETALHADA</p>
                         </div>
                         <div className="opacity-100"><img src={BRAGO_LOGO_URL} alt="Brago" className="h-6" /></div>
                    </div>
                    
                    {/* Content Body */}
                    <div className="flex-grow px-12 py-6 overflow-hidden flex flex-col gap-2">
                        {pageContent.items.map((item, idx) => {
                            if (item.type === 'header') {
                                return (
                                    <div key={`h-${idx}`} className="w-full flex items-center gap-4 pt-4 pb-2 avoid-break" style={{ height: '20mm' }}>
                                        <div className="h-8 w-1 bg-blue-600 rounded-full"></div>
                                        <h3 className="text-xl font-bold text-slate-800 uppercase tracking-tight">
                                            {item.text}
                                        </h3>
                                        <div className="h-px bg-slate-200 flex-grow ml-4"></div>
                                    </div>
                                );
                            } else {
                                return (
                                    <div key={`r-${idx}`} className="flex gap-6 mb-2 avoid-break" style={{ height: '70mm' }}>
                                        {item.products.map(prod => (
                                            <div key={prod.sku} className="flex-1 flex flex-row bg-white border border-slate-200 rounded-xl overflow-hidden relative shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
                                                {/* Image Area */}
                                                <div className="w-[35%] bg-slate-50 flex items-center justify-center p-3 border-r border-slate-100">
                                                    <div className="w-full h-full flex items-center justify-center bg-white rounded-lg border border-slate-100 p-2">
                                                        <ProductImage sku={prod.sku} alt={prod.nome} className="max-h-full max-w-full object-contain mix-blend-multiply" />
                                                    </div>
                                                </div>
                                                
                                                {/* Text Area */}
                                                <div className="w-[65%] p-4 flex flex-col justify-center">
                                                    <div className="mb-2">
                                                        <span className="inline-block px-2 py-0.5 bg-blue-100 text-blue-700 text-[9px] font-bold rounded uppercase tracking-wide mb-1">
                                                            Recomendado
                                                        </span>
                                                        <h4 className="text-sm font-black text-slate-800 leading-tight line-clamp-2">{prod.nome}</h4>
                                                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">SKU: {prod.sku}</p>
                                                    </div>
                                                    
                                                    {/* Argument Box */}
                                                    <div className="bg-slate-50 border-l-4 border-green-500 p-2 rounded-r-md mt-auto">
                                                        <p className="text-[9px] font-bold text-green-700 uppercase mb-0.5 flex items-center gap-1">
                                                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                                            Por que usar?
                                                        </p>
                                                        <p className="text-[10px] text-slate-600 leading-snug font-medium">
                                                            {prod.argumento}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        {item.products.length === 1 && <div className="flex-1 border border-dashed border-slate-200 rounded-xl bg-slate-50/50 flex items-center justify-center text-slate-300 text-xs">Espaço Reservado</div>}
                                    </div>
                                );
                            }
                        })}
                    </div>

                    {/* Footer da Página */}
                    <div className="mt-auto px-12 pb-8 h-[20mm] box-border">
                        <div className="border-t border-slate-200 pt-3 flex justify-between items-center text-[9px] text-slate-400 font-semibold tracking-wider uppercase">
                            <span>Brago Distribuidora • Inteligência de Mercado</span>
                            <span>Página {pageIdx + 1}</span>
                        </div>
                    </div>
                </div>
            );
        });

        return pagesArray;
    }, [catalogData, selectedCategory, imagePreview]);

    const isButtonDisabled = !imageFile || !selectedCategory || isLoading;

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Estratégia Visual (Auditoria com IA)</h2>
            </div>
            
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 h-[calc(100vh-180px)]">
                {/* CONTROL PANEL */}
                <div className="xl:col-span-4 flex flex-col gap-6 h-full overflow-y-auto pr-2 no-scrollbar">
                    
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800">
                        <h4 className="font-bold text-blue-800 dark:text-blue-300 text-sm mb-2">Auditoria Automática</h4>
                        <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1 list-disc pl-4">
                            <li>Envie uma foto do ambiente (cozinha, estoque, banheiro).</li>
                            <li>A IA identifica problemas e oportunidades.</li>
                            <li>Gera um <strong>Catálogo de Soluções</strong> personalizado.</li>
                        </ul>
                    </div>

                    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg space-y-4 flex-grow">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">1. Imagem do Cenário</label>
                            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-md relative overflow-hidden bg-gray-50 dark:bg-gray-700/50">
                                {imagePreview ? (
                                    <div className="relative w-full h-48 group">
                                        <img src={imagePreview} alt="Preview" className="w-full h-full object-contain rounded-lg shadow-sm" />
                                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded-lg">
                                            <p className="text-white text-sm font-medium bg-black/50 px-3 py-1 rounded-full">Trocar Imagem</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-1 text-center">
                                        <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                                          <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 4v.01M28 8L20 16m-6-6h.01M28 8h-6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">Upload de Foto</p>
                                    </div>
                                )}
                                <input 
                                    type="file" 
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                    accept="image/*" 
                                    onChange={handleImageChange} 
                                    onClick={(e) => (e.target as HTMLInputElement).value = ''}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">2. Categoria dos Produtos</label>
                            <div className="grid grid-cols-1 gap-2">
                                {Object.values(Segment).map(seg => (
                                    <button 
                                        key={seg}
                                        onClick={() => setSelectedCategory(seg)}
                                        className={`w-full p-2 text-sm font-medium rounded-md transition-colors text-left pl-4 border ${selectedCategory === seg ? 'bg-blue-600 text-white border-blue-600 shadow-md' : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600'}`}
                                    >
                                        {selectedCategory === seg ? '● ' : '○ '} {seg}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">3. Contexto (Opcional)</label>
                            <textarea
                                rows={2}
                                className="block w-full text-sm border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-200 focus:ring-blue-500 focus:border-blue-500 p-2"
                                placeholder="Ex: Cliente reclama de chão engordurado..."
                                value={contextText}
                                onChange={(e) => setContextText(e.target.value)}
                            />
                        </div>
                        
                        <button
                            onClick={handleGenerate}
                            disabled={isButtonDisabled}
                            className="w-full mt-4 py-3 rounded-lg text-white font-bold text-lg shadow-lg shadow-blue-500/30 transition-all transform hover:-translate-y-1 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-blue-600 to-blue-700"
                        >
                            {isLoading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                    Analisando...
                                </span>
                            ) : 'Gerar Catálogo de Soluções'}
                        </button>
                    </div>
                </div>

                {/* PREVIEW PANEL (PDF VIEWER STYLE) */}
                <div className="xl:col-span-8 flex flex-col h-full bg-gray-800 dark:bg-gray-900 rounded-xl shadow-inner overflow-hidden border border-gray-700 relative">
                    
                    {/* Toolbar (Sticky Top) */}
                    <div className="bg-white dark:bg-gray-800 p-2 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center shadow-sm z-20">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider ml-2 hidden sm:inline">Visualização</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                                <button onClick={handleZoomOut} className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded text-gray-600 dark:text-gray-300" title="Diminuir Zoom">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 10a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1z" clipRule="evenodd" /></svg>
                                </button>
                                <span className="px-2 py-1 text-xs font-mono font-bold text-gray-600 dark:text-gray-300 min-w-[3rem] text-center flex items-center justify-center">
                                    {Math.round(zoomLevel * 100)}%
                                </span>
                                <button onClick={handleZoomIn} className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded text-gray-600 dark:text-gray-300" title="Aumentar Zoom">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" /></svg>
                                </button>
                            </div>
                            <button onClick={handleResetZoom} className="text-xs text-blue-500 hover:text-blue-600 font-medium px-2">
                                Ajustar
                            </button>
                        </div>
                        <div>
                            <button 
                                onClick={handlePrint}
                                disabled={!catalogData}
                                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-lg text-sm font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                                <span className="hidden sm:inline">Imprimir PDF</span>
                            </button>
                        </div>
                    </div>

                    {/* Scrollable Canvas */}
                    <div className="flex-grow overflow-auto p-8 bg-[#525659] flex justify-center relative shadow-inner">
                        {isLoading && (
                            <div className="absolute inset-0 z-50 flex flex-col justify-center items-center bg-gray-900/80 backdrop-blur-sm text-white">
                                <LoadingSpinner customMessage={loadingStep || "Processando..."} />
                            </div>
                        )}

                        {error && (
                             <div className="absolute inset-0 z-40 flex justify-center items-center bg-gray-900/50">
                                 <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-2xl max-w-md text-center border-2 border-red-500">
                                    <div className="text-red-500 text-5xl mb-4">⚠️</div>
                                    <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Falha na Geração</h3>
                                    <p className="text-gray-600 dark:text-gray-300 mb-6">{error}</p>
                                    <button 
                                        onClick={handleGenerate}
                                        className="bg-red-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-red-700 transition-colors"
                                    >
                                        Tentar Novamente
                                    </button>
                                 </div>
                             </div>
                        )}

                        {!catalogData && !isLoading && !error && (
                            <div className="flex flex-col justify-center items-center text-gray-400 h-full">
                                <div className="bg-gray-700 p-6 rounded-full mb-4">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                </div>
                                <p className="text-lg font-medium">O catálogo aparecerá aqui.</p>
                                <p className="text-sm opacity-60">Carregue uma imagem para começar.</p>
                            </div>
                        )}

                        {catalogData && !isLoading && (
                            <div 
                                id="visual-catalog-print-area" 
                                ref={printAreaRef}
                                className="flex flex-col gap-8 origin-top transition-transform duration-200 ease-out"
                                style={{ transform: `scale(${zoomLevel})` }}
                            >
                                <style>{`
                                    .page { width: 210mm; height: 297mm; background: white; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 10px 10px -5px rgba(0, 0, 0, 0.2); flex-shrink: 0; }
                                `}</style>
                                {pages}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
