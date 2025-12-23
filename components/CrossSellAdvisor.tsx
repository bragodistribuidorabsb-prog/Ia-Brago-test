import React, { useState, useCallback } from 'react';
import { Client, Product } from '../types';
import { getCrossSellSuggestion } from '../services/geminiService';
import { CLIENTS, PRODUCTS } from '../constants';
import { InsightCard } from './InsightCard';
import { LoadingSpinner } from './LoadingSpinner';

export const CrossSellAdvisor = () => {
    const [selectedClientId, setSelectedClientId] = useState<string>('');
    const [suggestion, setSuggestion] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleAnalyzeClient = useCallback(async () => {
        if (!selectedClientId) return;
        const client = CLIENTS.find(c => c.id === selectedClientId);
        if (!client) return;
        
        setIsLoading(true);
        setSuggestion(null);
        const result = await getCrossSellSuggestion(client, PRODUCTS);
        setSuggestion(result);
        setIsLoading(false);
    }, [selectedClientId]);

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Consultor de Cross-Sell com IA</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg h-fit">
                    <label htmlFor="client-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Selecione um Cliente para Análise
                    </label>
                    <div className="flex flex-col gap-4">
                        <select
                            id="client-select"
                            value={selectedClientId}
                            onChange={(e) => setSelectedClientId(e.target.value)}
                            className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-200"
                        >
                            <option value="">-- Escolha um cliente --</option>
                            {CLIENTS.filter(c => c.isActive).map(client => (
                                <option key={client.id} value={client.id}>{client.name} - ({client.segment})</option>
                            ))}
                        </select>
                        <button
                            onClick={handleAnalyzeClient}
                            disabled={!selectedClientId || isLoading}
                            className="w-full inline-flex items-center justify-center px-6 py-3 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
                        >
                            {isLoading ? 'Analisando...' : 'Gerar Sugestões'}
                        </button>
                    </div>
                </div>

                <div className="lg:col-span-1">
                    {isLoading ? (
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg h-full min-h-[300px]">
                            <LoadingSpinner customMessage="Bia está analisando o histórico de compras para encontrar oportunidades..." />
                        </div>
                    ) : (
                        <InsightCard
                            title="Oportunidades de Cross-Sell"
                            content={suggestion}
                            isLoading={false}
                            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01M12 6a2 2 0 100-4 2 2 0 000 4zm0 12a2 2 0 100-4 2 2 0 000 4z" /></svg>}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};
