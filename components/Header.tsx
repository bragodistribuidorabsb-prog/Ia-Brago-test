
import React from 'react';

interface HeaderProps {
    onToggleMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleMenu }) => {
    return (
        <header className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 border-b dark:border-gray-700 shadow-sm z-10 relative">
            <div className="flex items-center">
                <button
                    onClick={onToggleMenu}
                    className="mr-4 p-2 rounded-md text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white focus:outline-none md:hidden"
                    aria-label="Abrir menu"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                </button>
                <h1 className="text-lg sm:text-2xl font-semibold text-gray-800 dark:text-white truncate">
                    Assistente IA SMarketing
                </h1>
            </div>
            
            <div className="flex items-center">
                <span className="hidden sm:inline text-sm font-medium mr-4 text-gray-600 dark:text-gray-300">Bem-vindo, Vendedor</span>
                <div className="w-9 h-9 sm:w-10 sm:h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold shadow-md">
                    B
                </div>
            </div>
        </header>
    );
}
