
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { SegmentAnalysis } from './components/SegmentAnalysis';
import { CrossSellMatrix } from './components/CrossSellMatrix';
import { ClientReactivation } from './components/ClientReactivation';
import { VisualStrategy } from './components/VisualStrategy';
import { GapAnalysis } from './components/GapAnalysis';
import { MarketingStudio } from './components/MarketingStudio';
import { SalesEngineer } from './components/SalesEngineer';
import { CatalogGenerator } from './components/CatalogGenerator';
import { DataManagement } from './components/DataManagement';
import { DesignStudio } from './components/DesignStudio';
import { HygienePlanGenerator } from './components/HygienePlanGenerator';
import { BiaChat } from './components/BiaChat';
import { Product } from './types';
import { CLIENTS, PRODUCTS as INITIAL_PRODUCTS } from './constants';
import { parseProductsCsv } from './utils/csvHelper';


export type View = 'segments' | 'cross-sell' | 'reactivation' | 'visual-catalog' | 'gaps' | 'marketing-studio' | 'sales-engineer' | 'catalog-generator' | 'data-management' | 'design-studio' | 'hygiene-plan';

export type SyncStatus = 'idle' | 'loading' | 'success' | 'error';

export default function App() {
  const [view, setView] = useState<View>('data-management');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS || []);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [showToast, setShowToast] = useState(false);

  // Automatic Data Sync on Mount
  useEffect(() => {
    const syncDatabase = async () => {
        setSyncStatus('loading');
        // Define target URL
        const targetUrl = 'https://storage.googleapis.com/brago-produtos-v1/produtos/2025%20PLANILHA%20PRODUTOS%20TREINAMENTO%20IA.csv';
        
        try {
            let csvText = '';
            
            // Strategy: Try multiple methods in sequence (Direct -> Proxy 1 -> Proxy 2)
            try {
                // Method 1: Direct Fetch (Fastest, but subject to CORS depending on bucket config)
                console.log('Attempting Method 1: Direct Fetch...');
                const response = await fetch(targetUrl);
                if (!response.ok) throw new Error(`Direct status: ${response.status}`);
                csvText = await response.text();
            } catch (err1) {
                console.warn('Method 1 (Direct) failed, trying Proxy 1...', err1);
                
                try {
                    // Method 2: AllOrigins Proxy
                    // We add a timestamp to prevent caching issues
                    const proxyUrl1 = `https://api.allorigins.win/raw?url=${encodeURIComponent(targetUrl)}&t=${Date.now()}`;
                    const response = await fetch(proxyUrl1);
                    if (!response.ok) throw new Error(`AllOrigins status: ${response.status}`);
                    csvText = await response.text();
                } catch (err2) {
                    console.warn('Method 2 (AllOrigins) failed, trying Proxy 2...', err2);
                    
                    // Method 3: CorsProxy.io (Robust Backup)
                    // Note: We encode the URL for safety
                    const proxyUrl2 = `https://corsproxy.io/?${encodeURIComponent(targetUrl)}`;
                    const response = await fetch(proxyUrl2);
                    if (!response.ok) throw new Error(`CorsProxy status: ${response.status}`);
                    csvText = await response.text();
                }
            }

            // Check if we actually got content
            if (!csvText || csvText.length < 10) {
                throw new Error("Downloaded content is empty or invalid.");
            }

            const parsedProducts = parseProductsCsv(csvText);
            
            if (parsedProducts.length > 0) {
                setProducts(parsedProducts);
                setSyncStatus('success');
                console.log(`Auto-sync success: ${parsedProducts.length} products loaded.`);
                // Show success toast
                setShowToast(true);
                setTimeout(() => setShowToast(false), 6000); // Hide after 6s
            } else {
                console.error('Parsed products array is empty. CSV might be malformed.');
                setSyncStatus('error');
            }
        } catch (error) {
            console.error('All auto-sync methods failed:', error);
            setSyncStatus('error');
        }
    };

    syncDatabase();
  }, []);

  const handleSetView = (newView: View) => {
    setView(newView);
    setIsMobileMenuOpen(false); // Close mobile menu when navigating
  };

  const renderView = () => {
    switch (view) {
      case 'data-management':
          return <DataManagement 
            onUpdateProducts={setProducts} 
            currentCount={products?.length || 0} 
            autoSyncStatus={syncStatus}
          />;
      case 'segments':
        return <SegmentAnalysis clients={CLIENTS || []} products={products || []} />;
      case 'cross-sell':
        return <CrossSellMatrix products={products || []} />;
      case 'reactivation':
        return <ClientReactivation clients={CLIENTS || []} products={products || []} />;
      case 'visual-catalog':
        return <VisualStrategy products={products || []} />;
      case 'gaps':
        return <GapAnalysis products={products || []} />;
      case 'marketing-studio':
        return <MarketingStudio products={products || []} />;
      case 'sales-engineer':
        return <SalesEngineer products={products || []} />;
      case 'catalog-generator':
        return <CatalogGenerator products={products || []} />;
      case 'design-studio':
        return <DesignStudio products={products || []} />;
      case 'hygiene-plan':
        return <HygienePlanGenerator products={products || []} />;
      default:
        return <CatalogGenerator products={products || []} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 overflow-hidden">
      <Sidebar 
        view={view} 
        setView={handleSetView} 
        isOpen={isMobileMenuOpen} 
        onClose={() => setIsMobileMenuOpen(false)}
      />
      
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        <Header onToggleMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)} />
        
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900 p-4 sm:p-6 lg:p-8 w-full">
          {renderView()}
        </main>

        {/* Global Sync Notification Toast */}
        {showToast && (
            <div className="fixed top-24 right-6 z-50 bg-white dark:bg-gray-800 border-l-4 border-green-500 shadow-2xl rounded-lg p-4 flex items-start animate-bounce max-w-sm transition-all duration-500 ease-in-out">
                <div className="flex-shrink-0 text-green-500">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <div className="ml-3">
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white">Base de Dados Sincronizada!</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        A Bia baixou automaticamente a planilha "2025 PLANILHA PRODUTOS". Tudo pronto para uso.
                    </p>
                </div>
                <button onClick={() => setShowToast(false)} className="ml-4 text-gray-400 hover:text-gray-500">
                    <span className="sr-only">Fechar</span>
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
        )}

        {/* Floating Chat Component */}
        <BiaChat products={products} />
      </div>
    </div>
  );
}
