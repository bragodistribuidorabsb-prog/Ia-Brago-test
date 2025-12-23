
import React, { useState, useEffect } from 'react';
import { BIA_AVATAR_URL, BIA_LOADING_TIPS } from '../constants';
import { marked } from 'marked';

interface LoadingSpinnerProps {
    customMessage?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ customMessage }) => {
    const [currentTip, setCurrentTip] = useState(BIA_LOADING_TIPS[0]);
    const [fade, setFade] = useState(true);

    useEffect(() => {
        const interval = setInterval(() => {
            setFade(false); // Start fade out
            setTimeout(() => {
                // Change tip after fade out
                const randomIndex = Math.floor(Math.random() * BIA_LOADING_TIPS.length);
                setCurrentTip(BIA_LOADING_TIPS[randomIndex]);
                setFade(true); // Fade back in
            }, 300);
        }, 12000); // Extended to 12 seconds for better reading time of complex tips

        return () => clearInterval(interval);
    }, []);

    // Helper to safely render markdown in the bubble
    const createMarkup = (text: string) => {
        return { __html: marked(text) };
    };

    return (
        <div className="flex flex-col justify-center items-center p-8 w-full h-full min-h-[300px] bg-white dark:bg-gray-800 rounded-xl">
            {/* Bia Avatar Container */}
            <div className="relative mb-6">
                <div className="absolute inset-0 bg-blue-500 rounded-full opacity-20 animate-ping"></div>
                <div className="relative w-24 h-24 rounded-full border-4 border-white dark:border-gray-700 shadow-xl overflow-hidden bg-blue-100">
                    <img 
                        src={BIA_AVATAR_URL} 
                        alt="Bia Assistant" 
                        className="w-full h-full object-cover"
                    />
                </div>
                {/* Status Indicator */}
                <div className="absolute bottom-1 right-1 w-6 h-6 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full flex items-center justify-center shadow-sm z-10">
                   <svg className="w-3 h-3 text-white animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                   </svg>
                </div>
            </div>

            {/* Main Loading Status */}
            <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-6 animate-pulse text-center">
                {customMessage || "Bia está analisando os dados..."}
            </h3>

            {/* Tip Bubble */}
            <div className="relative max-w-md w-full bg-blue-50 dark:bg-blue-900/30 p-5 rounded-2xl rounded-tl-none border border-blue-100 dark:border-blue-800 shadow-sm transition-opacity duration-300 ease-in-out" style={{ opacity: fade ? 1 : 0 }}>
                {/* Bubble Triangle */}
                <div className="absolute -top-3 left-6 w-0 h-0 border-l-[10px] border-l-transparent border-b-[15px] border-b-blue-50 dark:border-b-blue-900/30 border-r-[10px] border-r-transparent"></div>
                
                <div 
                    className="text-sm text-gray-700 dark:text-gray-300 prose prose-sm dark:prose-invert max-w-none"
                    dangerouslySetInnerHTML={createMarkup(currentTip)}
                />
            </div>
            
            <p className="mt-8 text-xs text-gray-400 dark:text-gray-500">
                Powered by Gemini 2.5 Flash & Brago Intelligence
            </p>
        </div>
    );
};
