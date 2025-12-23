
import React from 'react';
import type { View } from '../App';
import { BRAGO_LOGO_URL } from '../constants';

interface SidebarProps {
  view: View;
  setView: (view: View) => void;
  isOpen: boolean;
  onClose: () => void;
}

const BragoLogo = () => (
    <div className="flex items-center justify-center p-4">
        <img 
            src={BRAGO_LOGO_URL}
            alt="Brago Distribuidora" 
            className="h-12 w-auto object-contain"
        />
    </div>
);

const NavItem: React.FC<{
  icon: React.ReactElement;
  label: string;
  isActive: boolean;
  isComingSoon?: boolean;
  onClick: () => void;
}> = ({ icon, label, isActive, isComingSoon, onClick }) => (
  <li className="px-4 py-1.5">
    <a
      href="#"
      onClick={(e) => {
        e.preventDefault();
        if (!isComingSoon) onClick();
      }}
      className={`flex items-center p-3 rounded-lg transition-all duration-200 relative group ${
        isActive
          ? 'bg-blue-600 text-white shadow-lg'
          : isComingSoon 
            ? 'text-gray-500 cursor-not-allowed grayscale'
            : 'text-gray-300 hover:bg-gray-700 hover:text-white'
      }`}
    >
      <div className={isComingSoon ? 'opacity-50' : ''}>
        {icon}
      </div>
      <span className={`ml-4 text-sm font-medium ${isComingSoon ? 'opacity-50' : ''}`}>{label}</span>
      
      {isComingSoon && (
        <span className="absolute right-2 top-1/2 -translate-y-1/2 bg-amber-500 text-[8px] font-black text-white px-1.5 py-0.5 rounded-full uppercase tracking-tighter animate-pulse">
          Em breve
        </span>
      )}
    </a>
  </li>
);

export const Sidebar: React.FC<SidebarProps> = ({ view, setView, isOpen, onClose }) => {
  const navItems: { id: View; label: string; icon: React.ReactElement; comingSoon?: boolean }[] = [
    {
        id: 'data-management',
        label: 'Gerenciar Dados',
        icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" /></svg>,
    },
    {
        id: 'catalog-generator',
        label: 'Gerador de Catálogos',
        icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 9h16M8 13h2M8 17h4" /></svg>,
    },
    {
      id: 'hygiene-plan',
      label: 'Plano de Higiene (POP)',
      icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>,
    },
    {
      id: 'sales-engineer',
      label: 'Inteligência de Campo',
      icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>,
    },
    {
      id: 'design-studio',
      label: 'Estúdio de Design',
      comingSoon: true,
      icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>,
    },
    {
        id: 'marketing-studio',
        label: 'Campanhas de Texto',
        comingSoon: true,
        icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" /></svg>,
    },
    {
        id: 'gaps',
        label: 'Análise de Gaps',
        comingSoon: true,
        icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z" /></svg>,
    },
    {
      id: 'cross-sell',
      label: 'Matriz de Cross-Sell',
      comingSoon: true,
      icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>,
    },
    {
      id: 'reactivation',
      label: 'Reativação de Clientes',
      comingSoon: true,
      icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7a4 4 0 11-8 0 4 4 0 018 0zM9 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>,
    },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
            onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside 
        className={`
            fixed md:relative top-0 left-0 z-50 h-full w-64 bg-gray-800 text-white shadow-xl transform transition-transform duration-300 ease-in-out
            ${isOpen ? 'translate-x-0' : '-translate-x-full'}
            md:translate-x-0 md:flex md:flex-col
        `}
      >
        <div className="flex justify-between items-center md:block">
            <BragoLogo />
            {/* Close button for mobile */}
            <button 
                onClick={onClose}
                className="md:hidden p-4 text-gray-400 hover:text-white focus:outline-none"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>

        <nav className="flex-1 mt-6 overflow-y-auto">
            <ul>
            {navItems.map((item) => (
                <NavItem
                key={item.id}
                icon={item.icon}
                label={item.label}
                isActive={view === item.id}
                isComingSoon={item.comingSoon}
                onClick={() => setView(item.id)}
                />
            ))}
            </ul>
        </nav>
        <div className="p-4 border-t border-gray-700">
            <p className="text-xs text-gray-400">© 2024 Brago Distribuidora</p>
        </div>
      </aside>
    </>
  );
};
