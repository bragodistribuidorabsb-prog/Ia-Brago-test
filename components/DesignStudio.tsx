
import React, { useState } from 'react';
import { generateImageFromPrompt } from '../services/geminiService';
import { Product } from '../types';
import { getImageUrlFromSku } from '../utils/imageHelper';
import { LoadingSpinner } from './LoadingSpinner';

const ChannelOptions = [
    { 
        id: 'whatsapp', 
        label: 'WhatsApp', 
        icon: '💬', 
        aspectRatio: '9:16', 
        desc: 'Status ou envio direto',
        template: 'Crie uma imagem vertical para Status de WhatsApp ofertando o produto [NOME DO PRODUTO]. Use cores vibrantes, texto curto de "Oferta Relâmpago" e destaque o produto.'
    },
    { 
        id: 'instagram_feed', 
        label: 'Instagram (Feed)', 
        icon: '📸', 
        aspectRatio: '1:1', 
        desc: 'Quadrado para timeline',
        template: 'Post quadrado para Instagram estilo lifestyle mostrando o [NOME DO PRODUTO] em uso. Iluminação natural, alta resolução, estética moderna e limpa.'
    },
    { 
        id: 'instagram_story', 
        label: 'Instagram (Stories)', 
        icon: '📱', 
        aspectRatio: '9:16', 
        desc: 'Tela cheia vertical',
        template: 'Story vertical 9:16 criativo para [NOME DO PRODUTO]. Deixe espaço livre no topo para enquete e na base para link. Fundo abstrato moderno.'
    },
    { 
        id: 'email_header', 
        label: 'Email Marketing', 
        icon: '✉️', 
        aspectRatio: '16:9', 
        desc: 'Banner horizontal',
        template: 'Banner horizontal (cabeçalho de email) profissional para [NOME DO PRODUTO]. Fundo neutro corporativo, foco no produto à direita e espaço para texto à esquerda.'
    },
    { 
        id: 'linkedin', 
        label: 'LinkedIn', 
        icon: '💼', 
        aspectRatio: '16:9', 
        desc: 'Post corporativo',
        template: 'Imagem corporativa para LinkedIn sobre [NOME DO PRODUTO]. Ambiente de escritório ou industrial, iluminação profissional, transmitindo confiança e eficiência.'
    },
];

interface DesignStudioProps {
    products: Product[];
}

export const DesignStudio: React.FC<DesignStudioProps> = ({ products }) => {
    const [selectedChannel, setSelectedChannel] = useState(ChannelOptions[1]);
    const [userPrompt, setUserPrompt] = useState('');
    const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [detectedProduct, setDetectedProduct] = useState<Product | null>(null);

    // Helper to fetch image URL and convert to Base64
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

    const handlePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const text = e.target.value;
        setUserPrompt(text);

        // Simple detection logic: Check if any SKU or exact product name is in the prompt
        // This allows the user to say "Create a post for 17255" and we find the product.
        const found = products.find(p => 
            text.includes(p.sku) || 
            (p.name.length > 5 && text.toLowerCase().includes(p.name.toLowerCase()))
        );
        
        setDetectedProduct(found || null);
    };

    const handleChannelSelect = (channel: typeof ChannelOptions[0]) => {
        setSelectedChannel(channel);
        
        // UX Improvement: Auto-fill prompt only if empty to guide the user without overwriting work
        if (userPrompt.trim() === '') {
            setUserPrompt(channel.template);
        }
    };

    const handleGenerate = async () => {
        if (!userPrompt) {
            alert("Por favor, descreva o que você deseja criar.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setGeneratedImageUrl(null);

        // 1. Base Prompt Enhancement
        let enhancedPrompt = "";
        switch(selectedChannel.id) {
            case 'whatsapp':
                enhancedPrompt = `A vertical image for WhatsApp Status promoting "${userPrompt}". Bright colors, clear large text if any, high contrast.`;
                break;
            case 'instagram_story':
                enhancedPrompt = `A vertical 9:16 high-quality Instagram Story design for "${userPrompt}". Modern, trendy aesthetic.`;
                break;
            case 'email_header':
                enhancedPrompt = `A professional horizontal 16:9 email banner header for "${userPrompt}". Clean corporate design.`;
                break;
            case 'linkedin':
                enhancedPrompt = `A professional horizontal image for a LinkedIn post about "${userPrompt}". Corporate business style.`;
                break;
            default: // Feed 1:1
                enhancedPrompt = `A square 1:1 high-resolution social media post for "${userPrompt}". Commercial product photography.`;
                break;
        }

        // 2. FORCE BRANDING RULE (The user's request)
        // Since we cannot inject SVG directly into the model's pixel generation effectively without canvas composition,
        // we use a strong system instruction in the prompt.
        enhancedPrompt += " MANDATORY BRANDING: You must include the logo 'BRAGO' visibly in the design. The logo text is 'BRAGO' in bold, professional typography. Place it in a corner or header.";

        let referenceImageBase64: string | undefined = undefined;

        // 3. PRODUCT VISUAL RULE (The user's request)
        // If a product was detected, fetch its image from Google Cloud and pass as reference
        if (detectedProduct) {
             const productImageUrl = getImageUrlFromSku(detectedProduct.sku);
             const base64 = await urlToBase64(productImageUrl);
             
             if (base64) {
                 referenceImageBase64 = base64;
                 enhancedPrompt += ` IMPORTANT: The design MUST feature the product shown in the reference image (SKU: ${detectedProduct.sku}). Maintain the product's visual identity exactly.`;
             }
        }

        enhancedPrompt += " Photorealistic, 4k quality.";

        try {
            // Call service with optional reference image
            const { imageUrl, error } = await generateImageFromPrompt(
                enhancedPrompt, 
                selectedChannel.aspectRatio,
                referenceImageBase64
            );
            
            if (error) {
                setError(error);
            } else {
                setGeneratedImageUrl(imageUrl);
            }
        } catch (e) {
            setError("Erro inesperado ao gerar imagem.");
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Estúdio de Design & Social Media</h2>
            <p className="text-gray-600 dark:text-gray-400">Crie imagens profissionais com a identidade Brago. A IA detectará SKUs automaticamente para usar a foto real do produto.</p>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Column: Controls */}
                <div className="lg:col-span-5 space-y-6">
                    {/* Explanatory Card - Moved to Top */}
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800">
                        <h4 className="font-bold text-blue-800 dark:text-blue-300 text-sm mb-2">O que este módulo faz?</h4>
                        <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1 list-disc pl-4">
                            <li>Cria artes para redes sociais (Stories, Feed, LinkedIn).</li>
                            <li>Detecta o SKU para usar a foto real do produto.</li>
                            <li>Aplica automaticamente o logo e identidade da Brago.</li>
                            <li>Gera prompts otimizados para alta qualidade visual.</li>
                        </ul>
                    </div>

                    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">1. Escolha o Canal</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {ChannelOptions.map((channel) => (
                                <button
                                    key={channel.id}
                                    onClick={() => handleChannelSelect(channel)}
                                    className={`relative flex items-start p-3 rounded-lg border transition-all text-left group ${
                                        selectedChannel.id === channel.id
                                            ? 'bg-purple-50 dark:bg-purple-900/30 border-purple-500 ring-2 ring-purple-500 shadow-md transform scale-[1.02]'
                                            : 'bg-gray-50 dark:bg-gray-700/30 border-gray-200 dark:border-gray-700 hover:border-purple-300 hover:shadow'
                                    }`}
                                >
                                    <span className="text-2xl mr-3">{channel.icon}</span>
                                    <div>
                                        <p className={`font-semibold text-sm ${selectedChannel.id === channel.id ? 'text-purple-700 dark:text-purple-300' : 'text-gray-700 dark:text-gray-200'}`}>
                                            {channel.label}
                                        </p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{channel.desc}</p>
                                        <span className={`inline-block mt-2 text-[10px] px-1.5 py-0.5 rounded font-medium ${
                                            selectedChannel.id === channel.id 
                                            ? 'bg-purple-200 dark:bg-purple-800 text-purple-800 dark:text-purple-100' 
                                            : 'bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300'
                                        }`}>
                                            {channel.aspectRatio}
                                        </span>
                                    </div>
                                    {selectedChannel.id === channel.id && (
                                        <div className="absolute top-2 right-2 text-purple-600 dark:text-purple-400">
                                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg>
                                        </div>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">2. Descreva sua Arte</h3>
                        <div className="space-y-4">
                            <textarea
                                rows={5}
                                value={userPrompt}
                                onChange={handlePromptChange}
                                placeholder="Descreva como você quer a imagem ou selecione um canal acima para ver uma sugestão..."
                                className="block w-full shadow-sm sm:text-sm border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-gray-200 focus:ring-purple-500 focus:border-purple-500 p-3 transition-colors"
                            />
                            
                            {/* Product Detection Feedback */}
                            {detectedProduct ? (
                                <div className="flex items-center p-3 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-md animate-fade-in">
                                    <div className="mr-3">
                                        <img 
                                            src={getImageUrlFromSku(detectedProduct.sku)} 
                                            alt={detectedProduct.name}
                                            className="h-10 w-10 object-contain rounded bg-white"
                                            onError={(e) => e.currentTarget.style.display = 'none'}
                                        />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-green-700 dark:text-green-300">Produto Detectado: {detectedProduct.sku}</p>
                                        <p className="text-xs text-green-600 dark:text-green-400">A IA usará a foto real deste produto na geração.</p>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-xs text-gray-500">
                                    💡 Dica: Digite o SKU (ex: 17255) no texto para a IA usar a foto real do produto.
                                </p>
                            )}
                            
                            <button
                                onClick={handleGenerate}
                                disabled={isLoading || !userPrompt}
                                className="w-full inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:bg-gray-400 dark:disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
                            >
                                {isLoading ? (
                                    <>
                                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Criando Arte...
                                    </>
                                ) : (
                                    'Gerar Design com Identidade Brago'
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right Column: Preview */}
                <div className="lg:col-span-7">
                    <div className="bg-gray-100 dark:bg-gray-900 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl flex items-center justify-center min-h-[500px] h-full relative overflow-hidden">
                        
                        {!generatedImageUrl && !isLoading && !error && (
                            <div className="text-center p-6">
                                <div className="mx-auto h-24 w-24 bg-gray-200 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                                    <span className="text-4xl">🎨</span>
                                </div>
                                <h3 className="text-xl font-medium text-gray-500 dark:text-gray-400">Preview da Arte</h3>
                                <p className="text-gray-400 dark:text-gray-500 mt-2 max-w-xs mx-auto">
                                    Sua imagem aparecerá aqui. <br/>
                                    <strong>Regra Ativa:</strong> Logomarca BRAGO inclusa automaticamente.
                                </p>
                            </div>
                        )}

                        {isLoading && (
                            <div className="absolute inset-0 bg-white dark:bg-gray-900 flex flex-col items-center justify-center z-10 w-full h-full">
                                <LoadingSpinner customMessage="Bia está aplicando a identidade visual e renderizando a arte..." />
                            </div>
                        )}

                        {error && (
                             <div className="p-6 text-center max-w-md">
                                <div className="mx-auto h-16 w-16 bg-red-100 dark:bg-red-900/50 rounded-full flex items-center justify-center mb-4">
                                    <span className="text-2xl text-red-600">⚠️</span>
                                </div>
                                <h3 className="text-lg font-medium text-red-600 dark:text-red-400">Falha na Geração</h3>
                                <p className="text-gray-600 dark:text-gray-300 mt-2">{error}</p>
                            </div>
                        )}

                        {generatedImageUrl && (
                            <div className="w-full h-full flex flex-col items-center justify-center p-4">
                                <img 
                                    src={generatedImageUrl} 
                                    alt="Design Gerado" 
                                    className="max-w-full max-h-[600px] shadow-2xl rounded-lg object-contain"
                                    style={{ aspectRatio: selectedChannel.aspectRatio.replace(':', '/') }}
                                />
                                <div className="mt-6 flex space-x-4">
                                    <a 
                                        href={generatedImageUrl} 
                                        download={`brago-design-${selectedChannel.id}.png`}
                                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                                    >
                                        <svg className="-ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                                        </svg>
                                        Baixar Imagem
                                    </a>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
