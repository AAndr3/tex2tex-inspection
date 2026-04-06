import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface DefectButtonProps {
    id: string;
    cn: string;
    en: string;
    value: number;
    onClick: () => void;
    className?: string;
}

const DefectButton: React.FC<DefectButtonProps> = ({ id, cn, en, value, onClick, className = '' }) => {
    const { language } = useLanguage();

    const getSeverityClass = (val: number) => {
        switch (val) {
            case 1: return 'bg-success/10 border-success text-success';
            case 2: return 'bg-yellow-100 border-yellow-400 text-yellow-800';
            case 3: return 'bg-warning/10 border-warning text-warning';
            case 4: return 'bg-danger/10 border-danger text-danger';
            default: return 'bg-white border-gray-300 hover:bg-gray-50';
        }
    };

    const getBadgeClass = (val: number) => {
        switch (val) {
            case 1: return 'bg-success text-white';
            case 2: return 'bg-yellow-500 text-white';
            case 3: return 'bg-warning text-white';
            case 4: return 'bg-danger text-white';
            default: return 'bg-gray-200 text-gray-600';
        }
    };

    // Determine primary and secondary text based on language setting
    const mainText = language === 'cn' ? cn : en;
    const subText = language === 'cn' ? en : cn;

    return (
        <button 
            className={`flex flex-col items-center justify-center p-2 rounded-lg border-2 transition-all duration-150 active:scale-95 min-h-[80px] ${getSeverityClass(value)} ${className}`}
            onClick={onClick}
        >
            <div className="text-center mb-1 leading-tight">
                <div className="text-xs font-bold text-black">{mainText}</div>
                <div className="text-[10px] opacity-60">{subText}</div>
            </div>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-lg ${getBadgeClass(value)}`}>
                {value}
            </div>
        </button>
    );
};

export default DefectButton;