
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { Product } from '../types';
import { BIA_AVATAR_URL, BRAGO_SYSTEM_INSTRUCTION } from '../constants';
import { getImageUrlFromSku } from '../utils/imageHelper'; // Import helper for product images
import { marked } from 'marked';

// --- Audio Utils for Gemini Live API ---
// Converts Float32Array (Web Audio) to Int16Array (PCM) for Gemini
function floatTo16BitPCM(input: Float32Array): ArrayBuffer {
    const output = new Int16Array(input.length);
    for (let i = 0; i < input.length; i++) {
        const s = Math.max(-1, Math.min(1, input[i]));
        output[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    return output.buffer;
}

// Converts Base64 to ArrayBuffer
function base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binaryString = window.atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
}

// Converts ArrayBuffer to Base64
function arrayBufferToBase64(buffer: ArrayBuffer): string {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
}

// Helper to read file as Base64 for Chat API
const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            const result = reader.result as string;
            // Robust extraction of base64 data
            const base64String = result.includes(',') ? result.split(',')[1] : result;
            resolve({
                inlineData: {
                    data: base64String,
                    mimeType: file.type
                }
            });
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
};

interface BiaChatProps {
    products: Product[];
}

interface Message {
    id: string;
    role: 'user' | 'model';
    text: string;
    image?: string; // Preview URL for UI
    isAudioTranscript?: boolean;
}

export const BiaChat: React.FC<BiaChatProps> = ({ products }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { id: 'welcome', role: 'model', text: 'Olá! Sou a Bia. Pode me perguntar sobre produtos, regras da ANVISA ou pedir dicas de vendas. Se preferir, clique no microfone para falar comigo! 🎙️' }
    ]);
    const [inputText, setInputText] = useState('');
    const [suggestions, setSuggestions] = useState<Product[]>([]); // State for product suggestions
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    
    const [isLoading, setIsLoading] = useState(false);
    const [isLiveActive, setIsLiveActive] = useState(false);
    const [audioVolume, setAudioVolume] = useState(0);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const chatSessionRef = useRef<any>(null); // For Text Chat
    const liveSessionRef = useRef<any>(null); // For Live API
    const fileInputRef = useRef<HTMLInputElement>(null);
    const inputRef = useRef<HTMLInputElement>(null); // Ref for text input focus
    
    // Audio Context Refs
    const audioContextRef = useRef<AudioContext | null>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);
    const processorRef = useRef<ScriptProcessorNode | null>(null);
    const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
    const audioQueueRef = useRef<AudioBufferSourceNode[]>([]);
    const nextStartTimeRef = useRef<number>(0);

    // Prepare Context
    const productContext = useMemo(() => {
        return products.map(p => 
            `- SKU: ${p.sku} | ${p.name} | ${p.segment} | ${p.description}`
        ).join('\n');
    }, [products]);

    // Scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isOpen]);

    // Initialize Text Chat Session
    const getChatSession = async () => {
        if (!chatSessionRef.current) {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            chatSessionRef.current = ai.chats.create({
                model: 'gemini-2.5-flash',
                config: {
                    systemInstruction: BRAGO_SYSTEM_INSTRUCTION + `\n\nBASE DE DADOS ATUALIZADA:\n${productContext}`,
                }
            });
        }
        return chatSessionRef.current;
    };

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            const file = event.target.files[0];
            setSelectedImage(file);
            const previewUrl = URL.createObjectURL(file);
            setImagePreview(previewUrl);
        }
    };

    const clearImageSelection = () => {
        setSelectedImage(null);
        setImagePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    // Product Suggestion Logic
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const text = e.target.value;
        setInputText(text);

        if (text.length >= 3) {
            const lowerText = text.toLowerCase();
            const matches = products.filter(p => 
                p.name.toLowerCase().includes(lowerText) || 
                p.sku.toLowerCase().includes(lowerText)
            ).slice(0, 5); // Limit to top 5 suggestions
            setSuggestions(matches);
        } else {
            setSuggestions([]);
        }
    };

    const handleSelectSuggestion = (product: Product) => {
        // Pre-fill the input with the formatted product name and SKU
        setInputText(`Gostaria de saber sobre o ${product.name} (SKU: ${product.sku}) `);
        setSuggestions([]);
        inputRef.current?.focus();
    };

    const handleSendMessage = async () => {
        if (!inputText.trim() && !selectedImage) return;

        const currentText = inputText;
        const currentImage = selectedImage;
        const currentPreview = imagePreview;

        // Reset inputs immediately for UX
        setInputText('');
        setSuggestions([]);
        clearImageSelection();
        setIsLoading(true);

        // Add user message to UI
        const userMsg: Message = { 
            id: Date.now().toString(), 
            role: 'user', 
            text: currentText,
            image: currentPreview || undefined
        };
        setMessages(prev => [...prev, userMsg]);

        try {
            const chat = await getChatSession();
            
            let responseResult;

            if (currentImage) {
                // Multimodal Request
                const imagePart = await fileToGenerativePart(currentImage);
                // Construct message with parts array
                const parts: any[] = [imagePart];
                if (currentText) {
                    parts.push({ text: currentText });
                }
                
                // IMPORTANT FIX: Pass the array directly to 'message' property
                // Do not nest deeper or add 'role'.
                responseResult = await chat.sendMessage({ 
                    message: parts
                });
            } else {
                // Text Only Request
                responseResult = await chat.sendMessage({ message: currentText });
            }

            const modelMsg: Message = { id: (Date.now() + 1).toString(), role: 'model', text: responseResult.text };
            setMessages(prev => [...prev, modelMsg]);
        } catch (error) {
            console.error("Chat Error:", error);
            setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: 'Desculpe, tive um erro de conexão ao processar sua mensagem. Se enviou uma imagem muito pesada, tente uma menor.' }]);
        } finally {
            setIsLoading(false);
        }
    };

    // --- LIVE API LOGIC (VOICE) ---

    const stopAudio = () => {
        if (audioContextRef.current) {
            audioContextRef.current.close();
            audioContextRef.current = null;
        }
        if (mediaStreamRef.current) {
            mediaStreamRef.current.getTracks().forEach(track => track.stop());
            mediaStreamRef.current = null;
        }
        if (processorRef.current) {
            processorRef.current.disconnect();
            processorRef.current = null;
        }
        if (sourceRef.current) {
            sourceRef.current.disconnect();
            sourceRef.current = null;
        }
        // Stop all playing audio
        audioQueueRef.current.forEach(source => source.stop());
        audioQueueRef.current = [];
        nextStartTimeRef.current = 0;
        setAudioVolume(0);
    };

    const playAudioChunk = async (base64Audio: string) => {
        if (!audioContextRef.current) return;
        
        try {
            const arrayBuffer = base64ToArrayBuffer(base64Audio);
            // Decode raw PCM 24kHz (Gemini Output)
            // Note: Web Audio API decodeAudioData expects file headers usually, but for raw PCM we construct buffer manually
            // Gemini sends 24kHz, 1 channel, PCM 16-bit usually.
            
            // Manual Decoding for PCM 16-bit Little Endian
            const view = new DataView(arrayBuffer);
            const numSamples = arrayBuffer.byteLength / 2;
            const float32Data = new Float32Array(numSamples);
            for (let i = 0; i < numSamples; i++) {
                // Convert int16 to float32 (-1.0 to 1.0)
                const int16 = view.getInt16(i * 2, true); // Little endian
                float32Data[i] = int16 / 32768.0;
            }

            const audioBuffer = audioContextRef.current.createBuffer(1, numSamples, 24000);
            audioBuffer.getChannelData(0).set(float32Data);

            const source = audioContextRef.current.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(audioContextRef.current.destination);

            const currentTime = audioContextRef.current.currentTime;
            const startTime = Math.max(currentTime, nextStartTimeRef.current);
            source.start(startTime);
            nextStartTimeRef.current = startTime + audioBuffer.duration;
            
            audioQueueRef.current.push(source);
            source.onended = () => {
                const index = audioQueueRef.current.indexOf(source);
                if (index > -1) audioQueueRef.current.splice(index, 1);
            };

        } catch (e) {
            console.error("Error playing audio chunk", e);
        }
    };

    const toggleLiveMode = async () => {
        if (isLiveActive) {
            // Stop
            setIsLiveActive(false);
            if (liveSessionRef.current) {
                // There is no explicit .close() on session object in some versions, but we close connection logic
                // Actually the SDK might handle it, but we stop sending audio.
                // Re-creating the connection next time is safer.
                liveSessionRef.current = null; 
            }
            stopAudio();
            return;
        }

        // Start
        setIsLiveActive(true);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            
            // Setup Audio Context for Input
            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            mediaStreamRef.current = await navigator.mediaDevices.getUserMedia({ audio: {
                channelCount: 1,
                sampleRate: 16000,
            }});

            const sessionPromise = ai.live.connect({
                model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                config: {
                    systemInstruction: BRAGO_SYSTEM_INSTRUCTION + `\n\nBASE DE DADOS:\n${productContext}`,
                    responseModalities: [Modality.AUDIO],
                    speechConfig: {
                        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
                    },
                    // Enable transcription to update the chat UI
                    inputAudioTranscription: { model: "gemini-2.5-flash-native-audio-preview-09-2025" },
                    outputAudioTranscription: { model: "gemini-2.5-flash-native-audio-preview-09-2025" },
                },
                callbacks: {
                    onopen: () => {
                        console.log("Live connection opened");
                        // Start recording
                        if (!audioContextRef.current || !mediaStreamRef.current) return;
                        
                        sourceRef.current = audioContextRef.current.createMediaStreamSource(mediaStreamRef.current);
                        processorRef.current = audioContextRef.current.createScriptProcessor(4096, 1, 1);
                        
                        processorRef.current.onaudioprocess = (e) => {
                            const inputData = e.inputBuffer.getChannelData(0);
                            
                            // Visual volume meter logic
                            let sum = 0;
                            for(let i=0; i<inputData.length; i++) sum += inputData[i] * inputData[i];
                            setAudioVolume(Math.sqrt(sum / inputData.length));

                            // Convert and Send
                            const pcm16 = floatTo16BitPCM(inputData);
                            const base64Data = arrayBufferToBase64(pcm16);
                            
                            sessionPromise.then(session => {
                                session.sendRealtimeInput({
                                    media: {
                                        mimeType: "audio/pcm;rate=16000",
                                        data: base64Data
                                    }
                                });
                            });
                        };

                        sourceRef.current.connect(processorRef.current);
                        processorRef.current.connect(audioContextRef.current.destination);
                    },
                    onmessage: (msg: LiveServerMessage) => {
                        // Handle Audio Output
                        const audioData = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
                        if (audioData) {
                            playAudioChunk(audioData);
                        }

                        // Handle Transcriptions
                        const inputTrans = msg.serverContent?.inputTranscription?.text;
                        if (inputTrans) {
                           // Update UI with user speech (debounced ideally, but simple append here)
                           // Note: Real-time transcription sends partials. We'd need complex logic to update the last message.
                           // For simplicity, we just log or could append if "turnComplete"
                        }
                        
                        if (msg.serverContent?.turnComplete) {
                            // When turn is complete, we might have full transcriptions available if configured, 
                            // but usually they stream.
                            // Due to complexity of merging partial transcripts in this simple component,
                            // we rely on the audio for feedback, but we can try to push text if available.
                        }
                    },
                    onclose: () => {
                        console.log("Live connection closed");
                        setIsLiveActive(false);
                        stopAudio();
                    },
                    onerror: (err) => {
                        console.error("Live connection error", err);
                        setIsLiveActive(false);
                        stopAudio();
                        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: '⚠️ Erro na conexão de voz.' }]);
                    }
                }
            });

            liveSessionRef.current = sessionPromise;

        } catch (err) {
            console.error(err);
            setIsLiveActive(false);
            stopAudio();
            alert("Não foi possível iniciar o modo de voz. Verifique as permissões do microfone.");
        }
    };

    return (
        <div className="fixed bottom-4 right-4 z-[9999] flex flex-col items-end">
            {/* Chat Window */}
            {isOpen && (
                <div className="mb-4 w-[90vw] sm:w-[400px] h-[500px] bg-white dark:bg-gray-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-gray-700 animate-scale-in">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-4 flex justify-between items-center text-white">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-white p-0.5 overflow-hidden">
                                <img src={BIA_AVATAR_URL} alt="Bia" className="w-full h-full object-cover rounded-full" />
                            </div>
                            <div>
                                <h3 className="font-bold text-sm">Bia - Assistente Brago</h3>
                                <div className="flex items-center gap-1.5">
                                    <span className={`w-2 h-2 rounded-full ${isLiveActive ? 'bg-red-400 animate-pulse' : 'bg-green-400'}`}></span>
                                    <span className="text-xs text-blue-100">{isLiveActive ? 'Ouvindo...' : 'Online'}</span>
                                </div>
                            </div>
                        </div>
                        <button onClick={() => setIsOpen(false)} className="text-white/80 hover:text-white">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-900/50">
                        {messages.map((msg) => (
                            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                {msg.role === 'model' && (
                                    <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 overflow-hidden mr-2 flex-shrink-0 border border-blue-200">
                                        <img src={BIA_AVATAR_URL} alt="Bia" className="w-full h-full object-cover" />
                                    </div>
                                )}
                                <div className="flex flex-col gap-1 max-w-[80%]">
                                    {msg.image && (
                                        <div className="rounded-2xl rounded-br-none overflow-hidden border-2 border-blue-600 bg-white">
                                            <img src={msg.image} alt="User Upload" className="max-w-full h-auto max-h-48 object-cover" />
                                        </div>
                                    )}
                                    {msg.text && (
                                        <div 
                                            className={`rounded-2xl p-3 text-sm shadow-sm ${
                                                msg.role === 'user' 
                                                ? 'bg-blue-600 text-white rounded-br-none' 
                                                : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-tl-none border border-gray-100 dark:border-gray-600'
                                            }`}
                                        >
                                            <div dangerouslySetInnerHTML={{ __html: marked(msg.text) }} />
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="bg-gray-200 dark:bg-gray-700 rounded-full px-4 py-2 flex items-center gap-1">
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></div>
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Image Preview Area */}
                    {imagePreview && (
                        <div className="px-4 py-2 bg-gray-100 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-12 h-12 rounded-lg overflow-hidden border border-gray-300 relative">
                                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                </div>
                                <span className="text-xs text-gray-500 dark:text-gray-400 max-w-[150px] truncate">
                                    {selectedImage?.name}
                                </span>
                            </div>
                            <button 
                                onClick={clearImageSelection}
                                className="p-1 bg-gray-200 dark:bg-gray-700 rounded-full hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>
                    )}

                    {/* Input Area */}
                    <div className="p-3 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 flex items-center gap-2 relative">
                        
                        {/* Suggestion Popover */}
                        {suggestions.length > 0 && (
                            <div className="absolute bottom-full left-0 right-0 mb-2 mx-3 bg-white dark:bg-gray-700 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-600 overflow-hidden z-20 max-h-60 overflow-y-auto">
                                <div className="p-2 text-xs font-bold text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 border-b dark:border-gray-600 sticky top-0">
                                    Sugestões de Produtos
                                </div>
                                {suggestions.map((product) => (
                                    <button
                                        key={product.sku}
                                        onClick={() => handleSelectSuggestion(product)}
                                        className="w-full text-left p-3 hover:bg-blue-50 dark:hover:bg-gray-600 transition-colors flex items-center gap-3 border-b border-gray-100 dark:border-gray-600 last:border-0"
                                    >
                                        <div className="w-10 h-10 rounded bg-white border border-gray-200 flex-shrink-0 overflow-hidden">
                                            <img 
                                                src={getImageUrlFromSku(product.sku)} 
                                                alt={product.name}
                                                className="w-full h-full object-contain"
                                                onError={(e) => e.currentTarget.src = "https://placehold.co/40x40/e2e8f0/1e293b?text=..."}
                                            />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-gray-800 dark:text-gray-200 line-clamp-1">{product.name}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">SKU: {product.sku}</p>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Hidden File Input */}
                        <input 
                            type="file" 
                            accept="image/*" 
                            className="hidden" 
                            ref={fileInputRef}
                            onChange={handleFileSelect}
                            onClick={(e) => (e.target as HTMLInputElement).value = ''}
                        />

                        {/* Image Upload Button */}
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isLiveActive}
                            className={`p-2 rounded-full transition-colors text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 ${isLiveActive ? 'opacity-30 cursor-not-allowed' : ''}`}
                            title="Enviar Imagem"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </button>

                        {/* Mic Button with Visualizer */}
                        <button
                            onClick={toggleLiveMode}
                            className={`p-3 rounded-full transition-all duration-300 relative overflow-hidden flex-shrink-0 ${
                                isLiveActive 
                                ? 'bg-red-500 text-white shadow-lg ring-4 ring-red-200' 
                                : 'bg-gray-100 dark:bg-gray-700 text-gray-500 hover:bg-gray-200'
                            }`}
                        >
                            {isLiveActive && (
                                <div 
                                    className="absolute inset-0 bg-red-600 transition-all duration-75 ease-linear opacity-50"
                                    style={{ height: `${Math.min(audioVolume * 500, 100)}%`, bottom: 0, top: 'auto' }}
                                />
                            )}
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                {isLiveActive ? (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /> // Stop icon-ish
                                ) : (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                                )}
                            </svg>
                        </button>

                        <input
                            ref={inputRef}
                            type="text"
                            value={inputText}
                            onChange={handleInputChange}
                            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                            placeholder={isLiveActive ? "Conversa por voz ativa..." : "Digite para buscar produto..."}
                            disabled={isLiveActive}
                            className="flex-1 bg-gray-100 dark:bg-gray-700 border-none rounded-full px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                        />
                        
                        <button 
                            onClick={handleSendMessage}
                            disabled={(!inputText.trim() && !selectedImage) || isLiveActive}
                            className="p-2 text-blue-600 hover:text-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                        </button>
                    </div>
                </div>
            )}

            {/* Floating Action Button (FAB) */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`
                    w-16 h-16 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 transform hover:scale-105
                    ${isOpen ? 'bg-gray-500 rotate-90' : 'bg-blue-600 hover:bg-blue-700'}
                `}
            >
                {isOpen ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                ) : (
                    <div className="relative w-full h-full">
                        <img 
                            src={BIA_AVATAR_URL} 
                            alt="Chat com Bia" 
                            className="w-full h-full object-cover rounded-full border-2 border-white"
                        />
                        {/* Notification Dot */}
                        <div className="absolute top-0 right-0 w-4 h-4 bg-red-500 border-2 border-white rounded-full"></div>
                    </div>
                )}
            </button>
        </div>
    );
};
