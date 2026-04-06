import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../contexts/DataContext';
import { useLanguage } from '../contexts/LanguageContext';

const LotSetupScreen: React.FC = () => {
    const { lots, rolls, reports, selectLot, selectRoll, setFabricType, currentLotId, currentRollId, setRollDimensions, currentFabricType, currentRollLength, currentRollWidth, addLot, addRoll } = useData();
    const { t, language, setLanguage } = useLanguage();
    const navigate = useNavigate();

    const [isAddLotOpen, setAddLotOpen] = useState(false);
    const [newLotId, setNewLotId] = useState('');
    const [newCustomer, setNewCustomer] = useState('');
    
    // Add Roll State
    const [isAddRollOpen, setAddRollOpen] = useState(false);
    const [newRollNo, setNewRollNo] = useState('');

    const handleLotChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        selectLot(e.target.value);
    };

    const handleRollChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        selectRoll(e.target.value);
    };

    const handleNext = () => {
        if (!currentLotId || !currentRollId || !currentFabricType || currentRollLength <= 0 || currentRollWidth <= 0) {
            alert(t('pleaseComplete'));
            return;
        }
        navigate('/step2');
    };
    
    const handleAddLot = (e: React.FormEvent) => {
        e.preventDefault();
        if(newLotId && newCustomer) {
            addLot(newLotId, {
                lotNo: newLotId,
                customer: newCustomer,
                productId: 'New Prod',
                orderNo: 'N/A',
                specification: 'N/A',
                color: 'N/A',
                composition: 'N/A',
                stdWidth: 150,
                stdWeight: 200
            });
            setAddLotOpen(false);
            selectLot(newLotId);
        }
    };

    const handleAddRoll = (e: React.FormEvent) => {
        e.preventDefault();
        if(currentLotId && newRollNo) {
            addRoll(currentLotId, newRollNo);
            setAddRollOpen(false);
            selectRoll(newRollNo);
        }
    };

    const currentLot = currentLotId ? lots[currentLotId] : null;
    const hasReports = currentLotId ? reports.some(r => r.lotNo === currentLotId) : false;

    return (
        <div className="space-y-6 pb-20">
            {/* Language Selector */}
            <div className="flex justify-between items-center mb-2">
                 <div>
                    {hasReports && (
                        <button 
                            onClick={() => navigate('/step3')}
                            className="text-xs bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full font-bold hover:bg-indigo-200 transition-colors"
                        >
                            📄 {t('viewReport')}
                        </button>
                    )}
                 </div>
                <div className="bg-gray-200 p-1 rounded-lg inline-flex">
                    <button 
                        onClick={() => setLanguage('en')}
                        className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${language === 'en' ? 'bg-white shadow text-primary' : 'text-gray-500'}`}
                    >
                        English
                    </button>
                    <button 
                        onClick={() => setLanguage('cn')}
                        className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${language === 'cn' ? 'bg-white shadow text-primary' : 'text-gray-500'}`}
                    >
                        中文
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('lotNo')}</label>
                    <div className="flex gap-2">
                        <select 
                            className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-primary outline-none bg-white text-gray-900"
                            style={{ backgroundColor: '#ffffff', color: '#000000' }}
                            value={currentLotId || ''}
                            onChange={handleLotChange}
                        >
                            <option value="">{t('selectLot')}</option>
                            {Object.keys(lots).map(id => (
                                <option key={id} value={id}>{id}</option>
                            ))}
                        </select>
                         <button onClick={() => setAddLotOpen(true)} className="px-3 bg-gray-200 rounded hover:bg-gray-300 text-gray-700">+</button>
                    </div>
                </div>
                
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('rollNo')}</label>
                    <div className="flex gap-2">
                         <select 
                            className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-primary outline-none bg-white text-gray-900 disabled:bg-gray-100"
                            style={{ backgroundColor: currentLotId ? '#ffffff' : '#f3f4f6', color: '#000000' }}
                            value={currentRollId || ''}
                            onChange={handleRollChange}
                            disabled={!currentLotId}
                        >
                            <option value="">{t('selectRoll')}</option>
                            {currentLotId && rolls[currentLotId]?.map(id => (
                                <option key={id} value={id}>{id}</option>
                            ))}
                        </select>
                        <button onClick={() => setAddRollOpen(true)} disabled={!currentLotId} className="px-3 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50 text-gray-700">+</button>
                    </div>
                </div>
            </div>

            {/* Info Grid */}
            <div className="bg-gray-50 p-4 rounded-xl grid grid-cols-2 gap-4 text-sm border border-gray-200">
                <div>
                    <span className="block text-xs text-gray-500 uppercase">{t('customer')}</span>
                    <span className="font-medium text-gray-900">{currentLot?.customer || '-'}</span>
                </div>
                <div>
                    <span className="block text-xs text-gray-500 uppercase">{t('productId')}</span>
                    <span className="font-medium text-gray-900">{currentLot?.productId || '-'}</span>
                </div>
                <div>
                    <span className="block text-xs text-gray-500 uppercase">{t('color')}</span>
                    <span className="font-medium text-gray-900">{currentLot?.color || '-'}</span>
                </div>
                <div>
                    <span className="block text-xs text-gray-500 uppercase">{t('stdWidth')}</span>
                    <span className="font-medium text-gray-900">{currentLot?.stdWidth || '-'} cm</span>
                </div>
            </div>

            {/* Fabric Type */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{t('fabricType')}</label>
                <div className="flex gap-4">
                    <button 
                        onClick={() => setFabricType('knit')}
                        className={`flex-1 p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${currentFabricType === 'knit' ? 'border-primary bg-blue-50 text-primary' : 'border-gray-200 hover:bg-gray-50 bg-white'}`}
                    >
                        <span className="font-bold">{t('knit')}</span>
                    </button>
                    <button 
                        onClick={() => setFabricType('woven')}
                        className={`flex-1 p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${currentFabricType === 'woven' ? 'border-primary bg-blue-50 text-primary' : 'border-gray-200 hover:bg-gray-50 bg-white'}`}
                    >
                        <span className="font-bold">{t('woven')}</span>
                    </button>
                </div>
            </div>

            {/* Dimensions */}
            <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('rollLength')}</label>
                    <input 
                        type="number" 
                        className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-primary outline-none bg-white text-gray-900"
                        style={{ backgroundColor: '#ffffff', color: '#000000' }}
                        value={currentRollLength || ''}
                        onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            setRollDimensions(isNaN(val) ? 0 : val, currentRollWidth);
                        }}
                        placeholder="0.0"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('rollWidth')}</label>
                    <input 
                        type="number" 
                        className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-primary outline-none bg-white text-gray-900"
                        style={{ backgroundColor: '#ffffff', color: '#000000' }}
                        value={currentRollWidth || ''}
                        onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            setRollDimensions(currentRollLength, isNaN(val) ? 0 : val);
                        }}
                        placeholder="0.0"
                    />
                </div>
            </div>

             <div className="pt-4 border-t flex justify-end">
                <button 
                    onClick={handleNext}
                    className="bg-primary hover:bg-primary-dark text-white px-8 py-3 rounded-lg font-bold transition-colors shadow-lg"
                >
                    {t('startInspection')} →
                </button>
            </div>

            {/* Add Lot Modal */}
            {isAddLotOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <form onSubmit={handleAddLot} className="bg-white p-6 rounded-xl w-full max-w-sm text-gray-900">
                        <h3 className="font-bold text-lg mb-4">{t('addLot')}</h3>
                        <input className="w-full mb-3 p-2 border rounded" placeholder={t('lotNumber')} value={newLotId} onChange={e=>setNewLotId(e.target.value)} required style={{ backgroundColor: '#ffffff', color: '#000000' }}/>
                        <input className="w-full mb-4 p-2 border rounded" placeholder={t('customerName')} value={newCustomer} onChange={e=>setNewCustomer(e.target.value)} required style={{ backgroundColor: '#ffffff', color: '#000000' }}/>
                        <div className="flex gap-2 justify-end">
                            <button type="button" onClick={() => setAddLotOpen(false)} className="px-4 py-2 text-gray-500">{t('cancel')}</button>
                            <button type="submit" className="px-4 py-2 bg-primary text-white rounded">{t('save')}</button>
                        </div>
                    </form>
                </div>
            )}
             {/* Add Roll Modal */}
            {isAddRollOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <form onSubmit={handleAddRoll} className="bg-white p-6 rounded-xl w-full max-w-sm text-gray-900">
                        <h3 className="font-bold text-lg mb-4">{t('addRoll')}</h3>
                        <input className="w-full mb-4 p-2 border rounded" placeholder={t('rollNumber')} value={newRollNo} onChange={e=>setNewRollNo(e.target.value)} required style={{ backgroundColor: '#ffffff', color: '#000000' }}/>
                        <div className="flex gap-2 justify-end">
                            <button type="button" onClick={() => setAddRollOpen(false)} className="px-4 py-2 text-gray-500">{t('cancel')}</button>
                            <button type="submit" className="px-4 py-2 bg-primary text-white rounded">{t('save')}</button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default LotSetupScreen;