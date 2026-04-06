import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';

interface LayoutProps {
    children: React.ReactNode;
    step: number;
    titleKey: string;
}

const Layout: React.FC<LayoutProps> = ({ children, step, titleKey }) => {
    const { logout, user } = useAuth();
    const { t } = useLanguage();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="flex flex-col h-full max-w-4xl mx-auto w-full bg-white shadow-xl overflow-hidden md:my-4 md:rounded-xl md:h-[calc(100%-2rem)]">
            <header className="bg-gray-900 text-white p-4 shrink-0">
                <div className="flex justify-between items-center mb-4">
                    <h1 className="text-lg font-bold flex items-center gap-2">
                        Tex2Tex<span className="text-xs align-top">®</span> Inspect
                    </h1>
                    <div className="flex items-center gap-4">
                         <span className="text-xs text-gray-400 hidden sm:inline">{t('user')}: {user?.username}</span>
                        <button onClick={handleLogout} className="p-2 hover:bg-white/10 rounded-lg transition-colors" title={t('logout')}>
                             <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                        </button>
                    </div>
                </div>
                
                {/* Step Indicator */}
                <div className="flex justify-center items-center gap-2">
                    {[1, 2, 3].map((s) => (
                        <React.Fragment key={s}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 
                                ${step === s ? 'bg-primary scale-110' : step > s ? 'bg-success' : 'bg-gray-600'}`}>
                                {s}
                            </div>
                            {s < 3 && <div className="w-10 h-1 bg-gray-600 rounded-full" />}
                        </React.Fragment>
                    ))}
                </div>
            </header>

            <div className="flex-1 flex flex-col overflow-hidden">
                <div className="p-4 border-b bg-gray-50 flex justify-between items-center shrink-0">
                    <h2 className="text-lg font-semibold text-gray-800">{t(titleKey)}</h2>
                </div>
                <div className="flex-1 overflow-y-auto p-4">
                    {children}
                </div>
            </div>
        </div>
    );
};

export default Layout;