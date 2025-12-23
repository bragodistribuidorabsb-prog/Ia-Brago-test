
import React, { useState, useCallback, useMemo } from 'react';
import { Segment, Client, Product } from '../types';
import { getSegmentInsights } from '../services/geminiService';
import { LoadingSpinner } from './LoadingSpinner';
import { InsightCard } from './InsightCard';
import { printInsight } from '../utils/printHelper';

interface SegmentAnalysisProps {
    clients: Client[];
    products: Product[];
}

const SegmentButton: React.FC<{
    segment: Segment;
    icon: React.ReactElement;
    isActive: boolean;
    onClick: (segment: Segment) => void;
}> = ({ segment, icon, isActive, onClick }) => (
    <button
        onClick={() => onClick(segment)}
        className={`flex-1 flex flex-col items-center p-4 rounded-lg transition-all duration-300 transform hover:-translate-y-1 ${
            isActive ? 'bg-blue-600 text-white shadow-xl' : 'bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 shadow-md'
        }`}
    >
        {icon}
        <span className="mt-2 text-sm font-semibold text-center">{segment}</span>
    </button>
);

export const SegmentAnalysis: React.FC<SegmentAnalysisProps> = ({ clients, products }) => {
    const [selectedSegment, setSelectedSegment] = useState<Segment>(Segment.Limpeza);
    const [insight, setInsight] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleGetInsights = useCallback(async (segment: Segment) => {
        setSelectedSegment(segment);
        setIsLoading(true);
        setInsight(null);
        const result = await getSegmentInsights(segment, clients, products);
        setInsight(result);
        setIsLoading(false);
    }, [clients, products]);

    const handlePrint = () => {
        if (insight) {
            printInsight(`Insights: ${selectedSegment}`, insight);
        }
    };

    const segmentIcons = useMemo(() => ({
        [Segment.Limpeza]: <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 2a1 1 0 00-1 1v1a1 1 0 002 0V3a1 1 0 00-1-1zM4 5a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zm2 3a1 1 0 000 2h8a1 1 0 100-2H6zM4 11a1 1 0 110 2h12a1 1 0 110-2H4zM4 15a1 1 0 110 2h3a1 1 0 110-2H4z" clipRule="evenodd" /></svg>,
        [Segment.Panificacao]: <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2a2 2 0 00-2 2v2a2 2 0 004 0V4a2 2 0 00-2-2zM6 8v2a2 2 0 104 0V8H6zM4 8a2 2 0 012-2h8a2 2 0 110 4H6a2 2 0 01-2-2zm0 4a2 2 0 012-2h8a2 2 0 110 4H6a2 2 0 01-2-2zm12 0a2 2 0 10-4 0v2a2 2 0 104 0v-2z" /></svg>,
        [Segment.Embalagens]: <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 20 20" fill="currentColor"><path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v2a2 2 0 01-2 2H7a2 2 0 01-2-2V4zm2 2v2h6V6H7zm2 5a1 1 0 100 2h2a1 1 0 100-2H9zM3 13a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" /></svg>,
    }), []);
    
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Análise de Segmentos</h2>
                {insight && !isLoading && (
                    <button 
                        onClick={handlePrint}
                        className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 shadow-sm"
                    >
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                        </svg>
                        Imprimir
                    </button>
                )}
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="lg:col-span-1 space-y-4">
                    {/* Explanatory Card - Moved to Top */}
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800">
                        <h4 className="font-bold text-blue-800 dark:text-blue-300 text-sm mb-2">O que este módulo faz?</h4>
                        <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1 list-disc pl-4">
                            <li>Analisa tendências de mercado para o segmento escolhido.</li>
                            <li>Identifica dores latentes e necessidades específicas.</li>
                            <li>Sugere argumentos de venda técnicos e comerciais.</li>
                            <li>Cruza dados da base Brago para indicar produtos ideais.</li>
                        </ul>
                    </div>

                    <div className="flex flex-col gap-4">
                        {Object.values(Segment).map(segment => (
                            <SegmentButton 
                                key={segment}
                                segment={segment}
                                icon={segmentIcons[segment]}
                                isActive={selectedSegment === segment}
                                onClick={() => handleGetInsights(segment)}
                            />
                        ))}
                    </div>
                </div>

                <div className="lg:col-span-3">
                    {isLoading ? (
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg h-full min-h-[400px]">
                            <LoadingSpinner customMessage={`Bia está analisando as tendências do mercado para ${selectedSegment}...`} />
                        </div>
                    ) : (
                         <InsightCard 
                            title={`Insights de IA para ${selectedSegment}`}
                            content={insight}
                            isLoading={false}
                            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};
