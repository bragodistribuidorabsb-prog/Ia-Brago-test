
import React, { useState, useCallback, useEffect } from 'react';
import { MARKETING_SEGMENTS, MARKETING_CHANNELS, MARKETING_TONES } from '../constants';
import { getMarketingCampaign, generateImageFromPrompt } from '../services/geminiService';
import { MarketingSegment, MarketingChannel, MarketingTone, Product } from '../types';
import { InsightCard } from './InsightCard';
import { printInsight } from '../utils/printHelper';
import { ProductImage } from './ProductImage';
import { getImageUrlFromSku } from '../utils/imageHelper';
import { LoadingSpinner } from './LoadingSpinner';


const FormSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div>
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">{title}</h3>
        {children}
    </div>
);

const RadioGroup: React.FC<{
    name: string;
    options: readonly string[];
    selectedValue: string;
    onChange: (value: any) => void;
    gridCols?: string;
}> = ({ name, options, selectedValue, onChange, gridCols = 'grid-cols-2' }) => (
    <div className={`grid ${gridCols} gap-2`}>
        {(options || []).map(option => (
            <label key={option} className={`flex items-center px-3 py-2 rounded-md transition-colors cursor-pointer text-sm ${selectedValue === option ? 'bg-blue-600 text-white shadow' : 'bg-gray-100 dark:bg-gray-700/50 hover:bg-gray-200 dark:hover:bg-gray-600'}`}>
                <input
                    type="radio"
                    name={name}
                    value={option}
                    checked={selectedValue === option}
                    onChange={(e) => onChange(e.target.value)}
                    className="sr-only"
                />
                <span className="font-medium">{option}</span>
            </label>
        ))}
    </div>
);

interface MarketingStudioProps {
    products: Product[];
}

export const MarketingStudio: React.FC<MarketingStudioProps> = ({ products }) => {
    const [productFocus, setProductFocus] = useState('');
    const [targetSegment, setTargetSegment] = useState<MarketingSegment | ''>('');
    const [channel, setChannel] = useState<MarketingChannel | ''>('');
    const [tone, setTone] = useState<MarketingTone | ''>('');
    const [sellerName, setSellerName] = useState('Vendedor Brago');
    const [sellerPhone, setSellerPhone] = useState('(XX) 9XXXX-XXXX');
    
    const [result, setResult] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    // New state for Image Generation
    const [imagePrompt, setImagePrompt] = useState('');
    const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
    const [isGeneratingImage, setIsGeneratingImage] = useState(false);
    const [imageGenError, setImageGenError] = useState<string | null>(null);
    
    // Safety check for products array
    const safeProducts = products || [];

    // Identify the selected product object based on input (SKU or Name)
    const selectedProduct = safeProducts.find(p => 
        p.sku === productFocus || p.name.toLowerCase() === productFocus.toLowerCase()
    );

    // Helper to fetch image URL and convert to Base64 (Same as DesignStudio)
    const urlToBase64 = async (url: string): Promise<string | null> => {
        try {
            const response = await fetch(url);
            const blob = await response.blob();
            return new Promise((resolve) => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    const result = reader.result as string;
                    // Remove data:image/jpeg;base64, prefix
                    resolve(result.split(',')[1]);
                };
                reader.readAsDataURL(blob);
            });
        } catch (e) {
            console.warn("Failed to fetch image for base64 conversion", e);
            return null;
        }
    };

    const handleGenerate = useCallback(async () => {
        if (!targetSegment || !channel || !tone || !sellerName || !sellerPhone) {
            alert('Por favor, preencha os campos obrigatórios da campanha (Segmento, Canal, Tom e Dados).');
            return;
        }
        setIsLoading(true);
        setResult(null);
        setImagePrompt(''); // Reset image prompt when generating new campaign
        setGeneratedImageUrl(null);
        setImageGenError(null);

        // Resolve the effective text to send to AI.
        const effectiveProductFocus = selectedProduct 
            ? `${selectedProduct.name} (SKU: ${selectedProduct.sku})` 
            : (productFocus.trim() || "Oferta Institucional Brago (Geral)");

        const campaign = await getMarketingCampaign(effectiveProductFocus, targetSegment, channel, tone, sellerName, sellerPhone);
        setResult(campaign);
        setIsLoading(false);
    }, [productFocus, selectedProduct, targetSegment, channel, tone, sellerName, sellerPhone]);

    // Extract the image prompt from the text result automatically
    useEffect(() => {
        if (result) {
            const promptRegex = /`\[PROMPT EM INGLÊS:\s*([\s\S]*?)\]`/i;
            const simpleRegex = /\[PROMPT EM INGLÊS:\s*([\s\S]*?)\]/i;
            
            const match = result.match(promptRegex) || result.match(simpleRegex);
            
            if (match && match[1]) {
                // Add enforcing text to the extracted prompt if not already present
                let extracted = match[1].trim();
                if (!extracted.includes('BRAGO')) {
                    extracted += " Include the logo 'BRAGO' visibly.";
                }
                setImagePrompt(extracted);
            }
        }
    }, [result]);

    const handleGenerateImage = useCallback(async () => {
        if (!imagePrompt) {
            alert('Por favor, insira um prompt para a imagem.');
            return;
        }
        setIsGeneratingImage(true);
        setGeneratedImageUrl(null);
        setImageGenError(null);
        
        // 1. Prepare Reference Image (Product SKU)
        let referenceImageBase64: string | undefined = undefined;

        if (selectedProduct) {
             const productImageUrl = getImageUrlFromSku(selectedProduct.sku);
             const base64 = await urlToBase64(productImageUrl);
             
             if (base64) {
                 referenceImageBase64 = base64;
             }
        }

        // 2. Call Generation Service
        const { imageUrl, error } = await generateImageFromPrompt(imagePrompt, '1:1', referenceImageBase64);
        
        if (error) {
            setImageGenError(error);
        } else {
            setGeneratedImageUrl(imageUrl);
        }
        setIsGeneratingImage(false);
    }, [imagePrompt, selectedProduct]);

    const handlePrint = () => {
        if (result) {
            printInsight('Campanha de Marketing', result);
        }
    };

    const isButtonDisabled = !targetSegment || !channel || !tone || !sellerName || !sellerPhone || isLoading;

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Estúdio Criativo de Marketing</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg space-y-6 h-fit">
                    {/* Explanatory Card - Moved to Top */}
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800 mb-4">
                        <h4 className="font-bold text-blue-800 dark:text-blue-300 text-sm mb-2">O que este módulo faz?</h4>
                        <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1 list-disc pl-4">
                            <li>Cria campanhas de texto persuasivas para WhatsApp/Email.</li>
                            <li>Gera imagens comerciais com a identidade visual Brago.</li>
                            <li>Adapta o tom de voz (Consultivo, Urgente, etc).</li>
                            <li>Inclui seus dados de contato automaticamente.</li>
                        </ul>
                    </div>

                    <FormSection title="1. Definição da Oferta (SKU - Opcional)">
                        <input
                            type="text"
                            list="product-list"
                            value={productFocus}
                            onChange={(e) => setProductFocus(e.target.value)}
                            placeholder="Digite o SKU (ex: 17255) ou deixe em branco para oferta geral..."
                            className="block w-full shadow-sm sm:text-sm border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-gray-200 focus:ring-blue-500 focus:border-blue-500"
                        />
                         <datalist id="product-list">
                            {safeProducts.map(p => (
                                <option key={p.sku} value={p.sku}>{p.name}</option>
                            ))}
                        </datalist>
                    </FormSection>

                    {selectedProduct && selectedProduct.sku && (
                        <FormSection title={`Imagem Oficial: ${selectedProduct?.name || 'Produto'}`}>
                            <div className="rounded-lg w-full h-auto max-h-48 flex justify-center bg-gray-100 dark:bg-gray-700 p-2 relative">
                                <ProductImage 
                                    sku={selectedProduct.sku} 
                                    className="max-h-full max-w-full object-contain shadow-md"
                                />
                                <div className="absolute top-2 right-2 bg-green-500 text-white text-[10px] px-2 py-1 rounded-full shadow font-bold">
                                    REFERÊNCIA PARA IA
                                </div>
                            </div>
                            <p className="text-xs text-green-600 dark:text-green-400 mt-1 text-center">
                                Esta foto será usada como base para garantir fidelidade visual.
                            </p>
                        </FormSection>
                    )}

                    <FormSection title="2. Segmento Alvo">
                        <RadioGroup name="targetSegment" options={MARKETING_SEGMENTS} selectedValue={targetSegment} onChange={setTargetSegment} />
                    </FormSection>

                    <FormSection title="3. Estratégia de Canal">
                        <RadioGroup name="channel" options={MARKETING_CHANNELS} selectedValue={channel} onChange={setChannel} gridCols="grid-cols-1 sm:grid-cols-2"/>
                    </FormSection>
                    
                    <FormSection title="4. Tom de Voz">
                        <RadioGroup name="tone" options={MARKETING_TONES} selectedValue={tone} onChange={setTone} gridCols="grid-cols-1 sm:grid-cols-2"/>
                    </FormSection>
                    
                    <FormSection title="5. Dados do Vendedor">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <input type="text" value={sellerName} onChange={e => setSellerName(e.target.value)} placeholder="Seu Nome" className="block w-full text-sm border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700/50 focus:ring-blue-500 focus:border-blue-500"/>
                            <input type="text" value={sellerPhone} onChange={e => setSellerPhone(e.target.value)} placeholder="Seu Telefone/WhatsApp" className="block w-full text-sm border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700/50 focus:ring-blue-500 focus:border-blue-500"/>
                        </div>
                    </FormSection>

                    <button
                        onClick={handleGenerate}
                        disabled={isButtonDisabled}
                        className="w-full inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 dark:disabled:bg-gray-600 disabled:cursor-not-allowed"
                    >
                        {isLoading ? 'Criando Campanha...' : 'Gerar Campanha de Marketing'}
                    </button>
                </div>
                
                <div className="lg:col-span-1 space-y-6">
                    {result && !isLoading && (
                        <button 
                            onClick={handlePrint}
                            className="w-full inline-flex items-center justify-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 shadow-sm transition-colors"
                        >
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                            </svg>
                            Imprimir Campanha
                        </button>
                    )}

                    {isLoading ? (
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg h-full min-h-[400px]">
                            <LoadingSpinner customMessage="Bia está criando a campanha perfeita..." />
                        </div>
                    ) : (
                        <InsightCard
                            title="Campanha Gerada com IA"
                            content={result}
                            isLoading={false}
                            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" /></svg>}
                        />
                    )}

                    {result && !isLoading && (
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg space-y-4 border border-blue-100 dark:border-gray-700">
                            <div className="flex items-center border-b dark:border-gray-700 pb-3">
                                <div className="p-2 bg-purple-100 dark:bg-purple-900/50 rounded-full mr-3">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-800 dark:text-white">Gerador de Visual (IA)</h3>
                                    <p className="text-xs text-gray-500">Imagem com identidade visual Brago e SKU real</p>
                                </div>
                            </div>
                            
                            <FormSection title="Prompt de Imagem (Editável)">
                                <textarea
                                    rows={4}
                                    value={imagePrompt}
                                    onChange={(e) => setImagePrompt(e.target.value)}
                                    placeholder="Aguardando a geração da campanha para sugerir um prompt..."
                                    className="block w-full shadow-sm sm:text-sm border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-gray-200 focus:ring-blue-500 focus:border-blue-500 p-2"
                                />
                                <p className="text-xs text-gray-500 mt-1">A IA sugere este prompt em inglês. A imagem do produto acima será usada como referência.</p>
                            </FormSection>

                            <button
                                onClick={handleGenerateImage}
                                disabled={!imagePrompt || isGeneratingImage}
                                className="w-full inline-flex items-center justify-center px-6 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:bg-gray-400 dark:disabled:bg-gray-600 disabled:cursor-not-allowed"
                            >
                                {isGeneratingImage ? 'Criando Imagem...' : 'Gerar Imagem'}
                            </button>
                            
                            {isGeneratingImage && (
                                <div className="flex justify-center items-center p-4 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
                                    <p className="ml-3 text-gray-600 dark:text-gray-400 text-sm animate-pulse">Renderizando com Logo Brago...</p>
                                </div>
                            )}

                            {imageGenError && (
                                <div className="p-3 bg-red-100 dark:bg-red-900/50 border border-red-400 text-red-700 dark:text-red-300 text-sm rounded-md">
                                    <p><strong>Erro:</strong> {imageGenError}</p>
                                </div>
                            )}

                            {generatedImageUrl && (
                                <div className="mt-4 animate-fade-in">
                                    <div className="relative group">
                                        <img src={generatedImageUrl} alt="Imagem gerada pela IA" className="rounded-lg w-full shadow-md object-cover" />
                                        <a 
                                            href={generatedImageUrl} 
                                            download="brago-marketing.png" 
                                            target="_blank"
                                            rel="noreferrer"
                                            className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            Download
                                        </a>
                                    </div>
                                    <p className="text-xs text-center text-gray-500 mt-2">Imagem gerada por IA (Gemini). Pode conter imprecisões.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
