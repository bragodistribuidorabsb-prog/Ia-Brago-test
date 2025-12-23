
import React, { useState, useCallback } from 'react';
import { DETAILED_SEGMENTS, OPERATION_SIZES } from '../constants';
import { getGapAnalysis } from '../services/geminiService';
import { DetailedSegment, OperationSize, Product } from '../types';
import { InsightCard } from './InsightCard';
import { printInsight } from '../utils/printHelper';
import { LoadingSpinner } from './LoadingSpinner';

interface GapAnalysisProps {
    products: Product[];
}

export const GapAnalysis: React.FC<GapAnalysisProps> = ({ products }) => {
    const [selectedSegment, setSelectedSegment] = useState<DetailedSegment | ''>('');
    const [selectedSize, setSelectedSize] = useState<OperationSize | ''>('');
    const [currentProducts, setCurrentProducts] = useState('');
    const [result, setResult] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    
    // File State
    const [clientFile, setClientFile] = useState<File | null>(null);
    const [clientFileContent, setClientFileContent] = useState<string | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setClientFile(file);
            
            // Read file content
            const reader = new FileReader();
            reader.onload = (event) => {
                setClientFileContent(event.target?.result as string);
            };
            reader.readAsText(file);
        }
    };

    const handleAnalyze = useCallback(async () => {
        if (!selectedSegment || !selectedSize) {
            alert('Por favor, selecione um segmento e o porte da operação.');
            return;
        }
        setIsLoading(true);
        setResult(null);
        
        // Pass optional file content
        const analysis = await getGapAnalysis(
            selectedSegment, 
            selectedSize, 
            currentProducts, 
            products,
            clientFileContent || undefined
        );
        
        setResult(analysis);
        setIsLoading(false);
    }, [selectedSegment, selectedSize, currentProducts, products, clientFileContent]);

    const handlePrint = () => {
        if (result) {
            printInsight('Análise de Gaps & Oportunidades', result);
        }
    };

    const isButtonDisabled = !selectedSegment || !selectedSize || isLoading;

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Inteligência de Gaps e Mix</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg space-y-6">
                    {/* Explanatory Card - Moved to Top */}
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800 mb-4">
                        <h4 className="font-bold text-blue-800 dark:text-blue-300 text-sm mb-2">O que este módulo faz?</h4>
                        <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1 list-disc pl-4">
                            <li>Compara o perfil do cliente com o mix ideal.</li>
                            <li>Identifica "buracos" no catálogo de compras atual.</li>
                            <li>Sugere categorias faltantes essenciais para o segmento.</li>
                            <li>Gera um plano de ataque para blindar o cliente.</li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">1. Perfil do Cliente</h3>
                        
                        <fieldset className="space-y-4">
                            <legend className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Segmentação Detalhada</legend>
                            {Object.entries(DETAILED_SEGMENTS).map(([group, segments]) => (
                                <div key={group}>
                                    <p className="font-semibold text-sm text-gray-600 dark:text-gray-400">{group}</p>
                                    <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        {segments.map(segment => (
                                            <label key={segment} className={`flex items-center p-2 rounded-md transition-colors cursor-pointer ${selectedSegment === segment ? 'bg-blue-100 dark:bg-blue-900/50' : 'hover:bg-gray-100 dark:hover:bg-gray-700/50'}`}>
                                                <input
                                                    type="radio"
                                                    name="segment"
                                                    value={segment}
                                                    checked={selectedSegment === segment}
                                                    onChange={(e) => setSelectedSegment(e.target.value as DetailedSegment)}
                                                    className="h-4 w-4 text-blue-600 border-gray-300 dark:border-gray-500 focus:ring-blue-500 bg-transparent"
                                                />
                                                <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">{segment}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </fieldset>
                    </div>
                    
                    <div>
                        <fieldset>
                            <legend className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Porte da Operação</legend>
                            <div className="flex flex-wrap gap-2">
                                {OPERATION_SIZES.map(size => (
                                    <label key={size} className={`flex items-center px-3 py-2 rounded-md transition-colors cursor-pointer ${selectedSize === size ? 'bg-blue-600 text-white shadow' : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'}`}>
                                        <input
                                            type="radio"
                                            name="size"
                                            value={size}
                                            checked={selectedSize === size}
                                            onChange={(e) => setSelectedSize(e.target.value as OperationSize)}
                                            className="sr-only"
                                        />
                                        <span className="text-sm font-medium">{size}</span>
                                    </label>
                                ))}
                            </div>
                        </fieldset>
                    </div>

                    <div>
                        <label htmlFor="current-products" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">2. O que ele já compra?</label>
                        
                        {/* File Upload Option */}
                        <div className="mb-3">
                            <label className={`flex flex-col items-center justify-center w-full h-24 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${clientFile ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-gray-300 hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700'}`}>
                                <div className="flex flex-col items-center justify-center pt-2 pb-3">
                                    {clientFile ? (
                                        <>
                                            <svg className="w-6 h-6 text-green-500 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                            <p className="text-xs text-green-600 font-bold">{clientFile.name}</p>
                                        </>
                                    ) : (
                                        <>
                                            <svg className="w-6 h-6 text-gray-400 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
                                            <p className="text-xs text-gray-500">Clique para enviar Planilha (.CSV/.TXT)</p>
                                        </>
                                    )}
                                </div>
                                <input type="file" className="hidden" accept=".csv,.txt" onChange={handleFileChange} />
                            </label>
                        </div>

                        <p className="text-center text-xs text-gray-400 mb-2">- OU Digite Manualmente -</p>

                        <textarea
                            id="current-products"
                            rows={3}
                            className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-200 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Liste os produtos que o cliente já compra..."
                            value={currentProducts}
                            onChange={(e) => setCurrentProducts(e.target.value)}
                        />
                    </div>

                    <button
                        onClick={handleAnalyze}
                        disabled={isButtonDisabled}
                        className="w-full inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 dark:disabled:bg-gray-600 disabled:cursor-not-allowed"
                    >
                        {isLoading ? 'Analisando...' : 'Analisar Gaps de Mix'}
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
                            <LoadingSpinner customMessage="Bia está caçando oportunidades de venda perdidas..." />
                        </div>
                    ) : (
                         <InsightCard
                            title="Plano de Ataque: Gaps de Mix"
                            content={result}
                            isLoading={false}
                            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14v6m-3-3v3m-3-3v3m-3-3v3M5 14h14M5 14a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v6a2 2 0 01-2 2M5 14l6-6 6 6" /></svg>}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};
