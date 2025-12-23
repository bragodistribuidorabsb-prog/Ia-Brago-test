
import React, { useState, useCallback } from 'react';
import { DETAILED_SEGMENTS, OPERATION_SIZES, CROSS_SELL_STRATEGIES, PRODUCTS } from '../constants';
import { getCrossSellMatrix } from '../services/geminiService';
import { DetailedSegment, OperationSize, CrossSellStrategy, Product } from '../types';
import { InsightCard } from './InsightCard';
import { printInsight } from '../utils/printHelper';
import { LoadingSpinner } from './LoadingSpinner';

const FormSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div>
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">{title}</h3>
        {children}
    </div>
);

export const CrossSellMatrix: React.FC<{ products?: Product[] }> = ({ products }) => {
    const [anchorProduct, setAnchorProduct] = useState('');
    const [selectedSegment, setSelectedSegment] = useState<DetailedSegment | ''>('');
    const [selectedSize, setSelectedSize] = useState<OperationSize | ''>('');
    const [selectedStrategy, setSelectedStrategy] = useState<CrossSellStrategy | ''>('');
    
    const [result, setResult] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    // File Upload State
    const [clientFile, setClientFile] = useState<File | null>(null);
    const [clientFileContent, setClientFileContent] = useState<string | null>(null);

    // Use props products if available, otherwise fallback to constant PRODUCTS (with safety check)
    const productList = products && products.length > 0 ? products : (PRODUCTS || []);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setClientFile(file);
            
            const reader = new FileReader();
            reader.onload = (event) => {
                setClientFileContent(event.target?.result as string);
            };
            reader.readAsText(file);
        }
    };

    const handleAnalyze = useCallback(async () => {
        if (!anchorProduct || !selectedSegment || !selectedSize || !selectedStrategy) {
            alert('Por favor, preencha todos os campos para a análise.');
            return;
        }
        setIsLoading(true);
        setResult(null);
        
        const analysis = await getCrossSellMatrix(
            anchorProduct, 
            selectedSegment, 
            selectedSize, 
            selectedStrategy, 
            productList,
            clientFileContent || undefined // Pass file content
        );
        
        setResult(analysis);
        setIsLoading(false);
    }, [anchorProduct, selectedSegment, selectedSize, selectedStrategy, productList, clientFileContent]);

    const handlePrint = () => {
        if (result) {
            printInsight(`Matriz de Cross-Sell: ${anchorProduct}`, result);
        }
    };

    const isButtonDisabled = !anchorProduct || !selectedSegment || !selectedSize || !selectedStrategy || isLoading;

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Matriz de Cross-Sell (Aumentar Ticket Médio)</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg space-y-6">
                    {/* Explanatory Card - Moved to Top */}
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800 mb-4">
                        <h4 className="font-bold text-blue-800 dark:text-blue-300 text-sm mb-2">O que este módulo faz?</h4>
                        <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1 list-disc pl-4">
                            <li>Parte de um produto âncora (gatilho).</li>
                            <li>Gera uma matriz de 3 níveis: Premium, Custo-Benefício e Entrada.</li>
                            <li>Cria argumentos "matadores" para cada sugestão.</li>
                            <li>Aumenta o ticket médio oferecendo a solução completa.</li>
                        </ul>
                    </div>

                    <FormSection title="1. Produto Âncora (O Gatilho)">
                        <input
                            type="text"
                            list="product-list"
                            value={anchorProduct}
                            onChange={(e) => setAnchorProduct(e.target.value)}
                            placeholder="Digite o produto que o cliente pediu ou selecione..."
                            className="block w-full shadow-sm sm:text-sm border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-gray-200 focus:ring-blue-500 focus:border-blue-500"
                        />
                         <datalist id="product-list">
                            {(productList || []).map(p => <option key={p.sku} value={`${p.name} (SKU: ${p.sku})`} />)}
                        </datalist>
                    </FormSection>

                    <div>
                        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">2. Perfil do Cliente</h3>
                        <div className="space-y-4">
                            <select
                                value={selectedSegment}
                                onChange={(e) => setSelectedSegment(e.target.value as DetailedSegment)}
                                className="block w-full text-sm border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700/50 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="">-- Selecione o Segmento --</option>
                                {Object.entries(DETAILED_SEGMENTS || {}).map(([group, segments]) => (
                                    <optgroup label={group} key={group}>
                                        {(segments || []).map(segment => <option key={segment} value={segment}>{segment}</option>)}
                                    </optgroup>
                                ))}
                            </select>

                            <div className="flex flex-wrap gap-2">
                                {(OPERATION_SIZES || []).map(size => (
                                    <label key={size} className={`flex items-center px-3 py-2 rounded-md transition-colors cursor-pointer text-sm ${selectedSize === size ? 'bg-blue-600 text-white shadow' : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'}`}>
                                        <input type="radio" name="size" value={size} checked={selectedSize === size} onChange={(e) => setSelectedSize(e.target.value as OperationSize)} className="sr-only" />
                                        <span className="font-medium">{size}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* New Upload Section */}
                    <div>
                        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">3. O que ele JÁ tem? (Opcional)</h3>
                        <label className={`flex flex-col items-center justify-center w-full h-20 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${clientFile ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-gray-300 hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700'}`}>
                            <div className="flex flex-col items-center justify-center">
                                {clientFile ? (
                                    <>
                                        <svg className="w-5 h-5 text-green-500 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                        <p className="text-xs text-green-600 font-bold">{clientFile.name}</p>
                                    </>
                                ) : (
                                    <>
                                        <svg className="w-5 h-5 text-gray-400 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                                        <p className="text-xs text-gray-500">Enviar Lista de Compras (.csv)</p>
                                    </>
                                )}
                            </div>
                            <input type="file" className="hidden" accept=".csv,.txt" onChange={handleFileChange} />
                        </label>
                        <p className="text-[10px] text-gray-400 mt-1">Isso ajuda a IA a não sugerir o que ele já comprou, focando apenas no que falta.</p>
                    </div>

                    <FormSection title="4. Estratégia de Cross-Sell">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {(CROSS_SELL_STRATEGIES || []).map(strategy => (
                                <label key={strategy} className={`flex items-center px-3 py-2 rounded-md transition-colors cursor-pointer text-sm ${selectedStrategy === strategy ? 'bg-blue-600 text-white shadow' : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'}`}>
                                    <input type="radio" name="strategy" value={strategy} checked={selectedStrategy === strategy} onChange={(e) => setSelectedStrategy(e.target.value as CrossSellStrategy)} className="sr-only" />
                                    <span className="font-medium text-center w-full">{strategy}</span>
                                </label>
                            ))}
                        </div>
                    </FormSection>

                    <button
                        onClick={handleAnalyze}
                        disabled={isButtonDisabled}
                        className="w-full inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 dark:disabled:bg-gray-600 disabled:cursor-not-allowed"
                    >
                        {isLoading ? 'Analisando...' : 'Gerar Sugestões de Cross-Sell'}
                    </button>
                </div>
                
                <div className="lg:col-span-1 flex flex-col gap-4">
                    {result && !isLoading && (
                        <button 
                            onClick={handlePrint}
                            className="w-full inline-flex items-center justify-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 shadow-sm transition-colors"
                        >
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                            </svg>
                            Imprimir PDF
                        </button>
                    )}

                    {isLoading ? (
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg h-full min-h-[400px]">
                            <LoadingSpinner customMessage="Bia está calculando a melhor combinação de produtos..." />
                        </div>
                    ) : (
                         <InsightCard
                            title="Matriz de Cross-Sell com IA"
                            content={result}
                            isLoading={false}
                            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};
