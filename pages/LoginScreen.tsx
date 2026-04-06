import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';

const LoginScreen: React.FC = () => {
    const [username, setUsername] = useState('');
    const { login } = useAuth();
    const { t, language, setLanguage } = useLanguage();
    const navigate = useNavigate();

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (username.trim()) {
            login(username);
            navigate('/step1');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
            <div className="absolute top-4 right-4 bg-white p-1 rounded-lg shadow-sm border border-gray-200 z-10">
                 <div className="inline-flex">
                    <button 
                        onClick={() => setLanguage('en')}
                        className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${language === 'en' ? 'bg-gray-100 text-primary font-bold' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        English
                    </button>
                    <button 
                        onClick={() => setLanguage('cn')}
                        className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${language === 'cn' ? 'bg-gray-100 text-primary font-bold' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        中文
                    </button>
                </div>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-xl w-full max-w-md border-t-4 border-primary">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Tex2Tex<span className="text-primary text-sm align-top">®</span></h1>
                    <p className="text-gray-500">{t('appSubtitle')}</p>
                </div>
                
                <form onSubmit={handleLogin} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t('inspectorId')}</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-gray-900 bg-white"
                            style={{ backgroundColor: '#ffffff', color: '#000000' }} 
                            placeholder={t('enterName')}
                            required
                        />
                    </div>
                    
                    <button
                        type="submit"
                        className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3 rounded-lg transition-colors shadow-lg hover:shadow-xl transform active:scale-[0.98] duration-200"
                    >
                        {t('startSession')}
                    </button>
                </form>

                <div className="mt-6 text-center text-xs text-gray-400">
                    {t('versionInfo')}
                </div>
            </div>
        </div>
    );
};

export default LoginScreen;