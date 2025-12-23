
import React, { useState } from 'react';
import { Product } from '../types';
import { BIA_AVATAR_URL } from '../constants';
import { parseProductsCsv } from '../utils/csvHelper';
import { SyncStatus } from '../App';

interface DataManagementProps {
    onUpdateProducts: (products: Product[]) => void;
    currentCount: number;
    autoSyncStatus: SyncStatus;
}

export const DataManagement: React.FC<DataManagementProps> = ({ onUpdateProducts, currentCount, autoSyncStatus }) => {
    const [file, setFile] = useState<File | null>(null);
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [message, setMessage] = useState('');
    const [showManualUpload, setShowManualUpload] = useState(false); // Collapsed by default if sync works

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setStatus('idle');
            setMessage('');
        }
    };

    const handleUpload = () => {
        if (!file) return;

        setStatus('loading');
        const reader = new FileReader();

        reader.onload = (event) => {
            try {
                const text = event.target?.result as string;
                const newProducts = parseProductsCsv(text);

                if (newProducts.length > 0) {
                    onUpdateProducts(newProducts);
                    setStatus('success');
                    setMessage(`${newProducts.length} produtos processados e carregados!`);
                } else {
                    throw new Error("Nenhum produto encontrado no arquivo.");
                }
            } catch (error) {
                console.error(error);
                setStatus('error');
                setMessage('Erro ao processar o arquivo. Verifique se é um CSV separado por ponto e vírgula.');
            }
        };

        reader.readAsText(file); 
    };

    return (
        <div className="space-y-6">
            {/* Bia Introduction Section */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl p-6 text-white shadow-lg flex flex-col md:flex-row items-center gap-6 animate-fade-in">
                <div className="relative flex-shrink-0">
                    <div className="w-24 h-24 rounded-full border-4 border-white/30 shadow-xl overflow-hidden bg-white">
                        <img 
                            src={BIA_AVATAR_URL} 
                            alt="Bia Assistant" 
                            className="w-full h-full object-cover"
                        />
                    </div>
                    <div className="absolute bottom-0 right-0 w-6 h-6 bg-green-400 border-2 border-blue-800 rounded-full flex items-center justify-center">
                        <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                    </div>
                </div>
                <div className="flex-1 text-center md:text-left">
                    <h2 className="text-2xl font-bold mb-2">Olá! Eu sou a Bia, sua Inteligência Comercial. 🚀</h2>
                    <p className="text-blue-100 text-sm md:text-base leading-relaxed">
                        Minha missão é transformar dados em <strong>vendas, lucro e mix de produtos</strong>. 
                        Estou conectada ao servidor Brago e já sincronizei os dados mais recentes para você.
                    </p>
                </div>
            </div>

            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Status da Base de Conhecimento</h2>
            </div>
            
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg space-y-6">
                
                {/* AUTO SYNC STATUS BANNER - ALWAYS VISIBLE */}
                <div className={`p-6 rounded-xl border flex flex-col sm:flex-row items-center gap-4 transition-all duration-500 shadow-sm
                    ${autoSyncStatus === 'success' ? 'bg-green-50 border-green-200 text-green-800 dark:bg-green-900/20 dark:border-green-800 dark:text-green-300' : 
                      autoSyncStatus === 'loading' ? 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-300' :
                      autoSyncStatus === 'error' ? 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-300' :
                      'bg-gray-50 border-gray-200 text-gray-800'
                    }`}
                >
                    <div className="flex-shrink-0 p-3 bg-white dark:bg-gray-800 rounded-full shadow-sm">
                        {autoSyncStatus === 'loading' && <div className="animate-spin h-8 w-8 border-4 border-current border-t-transparent rounded-full text-blue-500"></div>}
                        {autoSyncStatus === 'success' && <svg className="h-8 w-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                        {autoSyncStatus === 'error' && <svg className="h-8 w-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                    </div>
                    
                    <div className="flex-1 text-center sm:text-left">
                        <h4 className="font-black text-lg uppercase tracking-tight">
                            {autoSyncStatus === 'success' ? 'Sincronização Automática: ATIVA' : 
                             autoSyncStatus === 'loading' ? 'Conectando ao Servidor Brago...' : 
                             autoSyncStatus === 'error' ? 'Falha na Conexão Automática' : 'Aguardando'}
                        </h4>
                        <p className="text-sm opacity-90 mt-1">
                            {autoSyncStatus === 'success' ? 'A Bia está alimentada com a planilha oficial "2025 PLANILHA PRODUTOS TREINAMENTO IA".' : 
                             autoSyncStatus === 'loading' ? 'Baixando dados atualizados da nuvem...' : 
                             autoSyncStatus === 'error' ? 'Não foi possível baixar os dados. Verifique sua internet ou use o upload manual abaixo.' : ''}
                        </p>
                    </div>

                    <div className="text-center bg-white dark:bg-gray-800 px-6 py-2 rounded-lg border border-gray-100 dark:border-gray-700 shadow-sm">
                         <span className="block text-xs font-bold text-gray-400 uppercase">Produtos em Memória</span>
                         <span className="block text-3xl font-black text-blue-600 dark:text-blue-400">{currentCount}</span>
                    </div>
                </div>

                {/* Manual Upload Toggle */}
                <div className="pt-4 border-t border-gray-100 dark:border-gray-700 text-center">
                    <button 
                        onClick={() => setShowManualUpload(!showManualUpload)}
                        className="text-xs font-bold text-gray-400 hover:text-blue-500 uppercase tracking-widest flex items-center justify-center gap-2 mx-auto transition-colors"
                    >
                        {showManualUpload ? 'Ocultar Opções Avançadas' : 'Precisa usar outra planilha? (Upload Manual)'}
                        <svg className={`w-4 h-4 transform transition-transform ${showManualUpload ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                    </button>
                </div>

                {/* Manual Upload Area (Collapsed) */}
                {showManualUpload && (
                    <div className="border border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 bg-gray-50 dark:bg-gray-700/30 animate-fade-in">
                        <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide text-center">Substituição Manual de Dados</h3>
                        
                        <div className="space-y-4 max-w-xl mx-auto">
                            <div className="w-full">
                                <label 
                                    htmlFor="csv-upload" 
                                    className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-xl cursor-pointer transition-colors relative overflow-hidden
                                        ${file 
                                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                                            : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700'
                                        }`}
                                >
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6 px-4 text-center z-10">
                                        {file ? (
                                            <>
                                                <div className="bg-blue-100 dark:bg-blue-800 p-2 rounded-full mb-2">
                                                    <svg className="w-6 h-6 text-blue-600 dark:text-blue-300" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                    </svg>
                                                </div>
                                                <p className="text-xs font-bold text-gray-800 dark:text-white truncate max-w-[200px]">{file.name}</p>
                                            </>
                                        ) : (
                                            <>
                                                <svg className="w-8 h-8 mb-2 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                                </svg>
                                                <p className="text-xs text-gray-600 dark:text-gray-300 font-medium">
                                                    Toque para selecionar .CSV
                                                </p>
                                            </>
                                        )}
                                    </div>
                                    <input 
                                        id="csv-upload" 
                                        type="file" 
                                        accept=".csv, text/csv, application/vnd.ms-excel, text/plain, text/x-csv" 
                                        className="hidden" 
                                        onChange={handleFileChange} 
                                        onClick={(e) => (e.target as HTMLInputElement).value = ''}
                                    />
                                </label>
                            </div>

                            <button 
                                onClick={handleUpload}
                                disabled={!file || status === 'loading'}
                                className={`w-full py-3 rounded-lg font-bold text-white shadow-md transition-all transform active:scale-[0.98] flex items-center justify-center text-sm
                                    ${!file || status === 'loading'
                                        ? 'bg-gray-300 dark:bg-gray-600 cursor-not-allowed text-gray-500 dark:text-gray-400' 
                                        : 'bg-blue-600 hover:bg-blue-700'
                                    }`}
                            >
                                {status === 'loading' ? 'Processando...' : 'Carregar Manualmente'}
                            </button>

                            {status === 'success' && (
                                <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg text-green-700 dark:text-green-300 animate-fade-in text-xs flex items-center justify-center">
                                    <span className="font-bold mr-2">✓</span> {message}
                                </div>
                            )}

                            {status === 'error' && (
                                <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-300 animate-fade-in text-xs flex items-center justify-center">
                                    <span className="font-bold mr-2">✕</span> {message}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
