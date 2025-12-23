
import React, { useState, useMemo, useCallback } from 'react';
import type { Client, Product } from '../types';
import { getReactivationScript } from '../services/geminiService';
import { InsightCard } from './InsightCard';
import { printInsight } from '../utils/printHelper';
import { LoadingSpinner } from './LoadingSpinner';

const InactiveClientCard: React.FC<{
    client: Client;
    onSelect: (client: Client) => void;
    isSelected: boolean;
}> = ({ client, onSelect, isSelected }) => (
    <div 
        onClick={() => onSelect(client)}
        className={`p-4 rounded-lg cursor-pointer transition-all duration-300 border-2 ${
            isSelected ? 'bg-blue-100 dark:bg-blue-900/50 border-blue-500 shadow-lg' : 'bg-white dark:bg-gray-800 border-transparent hover:border-blue-400 hover:shadow-md'
        }`}
    >
        <p className="font-bold text-gray-800 dark:text-white">{client.name}</p>
        <p className="text-sm text-gray-500 dark:text-gray-400">{client.segment}</p>
        <p className="text-xs text-red-500 dark:text-red-400 mt-1">Última compra: {client.lastPurchaseDate}</p>
    </div>
);

interface ClientReactivationProps {
    clients: Client[];
    products: Product[];
}

export const ClientReactivation: React.FC<ClientReactivationProps> = ({ clients, products }) => {
    const [selectedClient, setSelectedClient] = useState<Client | null>(null);
    const [strategy, setStrategy] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    // File Upload State
    const [clientFile, setClientFile] = useState<File | null>(null);
    const [clientFileContent, setClientFileContent] = useState<string | null>(null);

    const inactiveClients = useMemo(() => clients.filter(c => !c.isActive), [clients]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setClientFile(file);
            setSelectedClient(null); // Deselect card if file is uploaded
            
            const reader = new FileReader();
            reader.onload = (event) => {
                setClientFileContent(event.target?.result as string);
            };
            reader.readAsText(file);
        }
    };

    const handleAnalyzeFile = useCallback(async () => {
        if (!clientFileContent) return;
        setIsLoading(true);
        setStrategy(null);
        // Pass file content instead of client object
        const result = await getReactivationScript(null, products, clientFileContent);
        setStrategy(result);
        setIsLoading(false);
    }, [clientFileContent, products]);

    const handleAnalyzeClient = useCallback(async (client: Client) => {
        setClientFile(null); // Clear file if card is selected
        setClientFileContent(null);
        setSelectedClient(client);
        
        setIsLoading(true);
        setStrategy(null);
        const result = await getReactivationScript(client, products);
        setStrategy(result);
        setIsLoading(false);
    }, [products]);

    const handlePrint = () => {
        const title = selectedClient ? `Reativação: ${selectedClient.name}` : (clientFile ? `Reativação: Arquivo ${clientFile.name}` : 'Estratégia de Reativação');
        if (strategy) {
            printInsight(title, strategy);
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
            <div className="lg:col-span-1 flex flex-col gap-4">
                {/* Explanatory Card */}
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800">
                    <h4 className="font-bold text-blue-800 dark:text-blue-300 text-sm mb-2">O que este módulo faz?</h4>
                    <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1 list-disc pl-4">
                        <li>Detecta clientes inativos na base.</li>
                        <li>Permite <strong>upload de histórico do ERP</strong>.</li>
                        <li>Cria um script de abordagem personalizado para WhatsApp.</li>
                        <li>Sugere novidades ou reposições para despertar interesse.</li>
                    </ul>
                </div>

                {/* Upload Section */}
                <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Analisar Planilha do ERP</h3>
                    <label className={`flex flex-col items-center justify-center w-full h-24 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${clientFile ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-gray-300 hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700'}`}>
                        <div className="flex flex-col items-center justify-center pt-2 pb-3">
                            {clientFile ? (
                                <>
                                    <svg className="w-6 h-6 text-green-500 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                    <p className="text-xs text-green-600 font-bold max-w-[200px] truncate">{clientFile.name}</p>
                                </>
                            ) : (
                                <>
                                    <svg className="w-6 h-6 text-gray-400 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                                    <p className="text-xs text-gray-500">Enviar Histórico (.csv/.txt)</p>
                                </>
                            )}
                        </div>
                        <input type="file" className="hidden" accept=".csv,.txt" onChange={handleFileChange} />
                    </label>
                    {clientFile && (
                        <button 
                            onClick={handleAnalyzeFile}
                            disabled={isLoading}
                            className="w-full mt-2 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-bold rounded-lg transition-colors"
                        >
                            Analisar Arquivo
                        </button>
                    )}
                </div>

                <div className="flex items-center justify-center text-xs text-gray-400 font-bold uppercase tracking-widest my-1">
                    — OU Selecione da Lista —
                </div>

                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Clientes Inativos (Exemplo)</h2>
                <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl flex-1 overflow-y-auto space-y-3 min-h-[300px] max-h-[500px]">
                    {inactiveClients.length > 0 ? (
                        inactiveClients.map(client => (
                            <InactiveClientCard 
                                key={client.id}
                                client={client}
                                onSelect={handleAnalyzeClient}
                                isSelected={selectedClient?.id === client.id}
                            />
                        ))
                    ) : (
                        <p className="text-center text-gray-500 dark:text-gray-400 p-8">Nenhum cliente inativo encontrado na base demonstrativa.</p>
                    )}
                </div>
            </div>
            
            <div className="lg:col-span-2 flex flex-col gap-4">
                {strategy && !isLoading && (
                    <div className="flex justify-end">
                        <button 
                            onClick={handlePrint}
                            className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 shadow-sm transition-colors"
                        >
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                            </svg>
                            Imprimir Script
                        </button>
                    </div>
                )}

                {isLoading ? (
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg h-full min-h-[400px]">
                        <LoadingSpinner customMessage={`Bia está analisando o histórico para criar a oferta perfeita...`} />
                    </div>
                ) : (
                    <InsightCard
                        title={selectedClient ? `Estratégia para ${selectedClient.name}` : (clientFile ? `Análise do Arquivo: ${clientFile.name}` : "Selecione um Cliente ou Envie Arquivo")}
                        content={strategy}
                        isLoading={false}
                        icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8v8m-3-5v5m-3-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
                    />
                )}
            </div>
        </div>
    );
};
