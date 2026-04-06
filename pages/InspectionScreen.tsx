import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../contexts/DataContext';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { BASE_DEFECTS, KNIT_EXTRA_DEFECTS, WOVEN_EXTRA_DEFECTS, PASS_THRESHOLD } from '../constants';
import DefectButton from '../components/DefectButton';
import { exportPDF, exportCSV } from '../services/exportService';

const InspectionScreen: React.FC = () => {
    const { 
        currentFabricType, currentRollLength, currentRollWidth, 
        currentDefects, currentPendingDefects,
        togglePendingDefect, confirmDefects, deleteDefect, finishRoll, 
        currentRollId, lots, currentLotId, reports
    } = useData();
    const { user } = useAuth();
    const { t } = useLanguage();
    const navigate = useNavigate();
    
    // UI State
    const [customDefect, setCustomDefect] = useState('');
    const [showFinishModal, setShowFinishModal] = useState(false);
    
    // Finish Modal State
    const [measuredLen, setMeasuredLen] = useState(currentRollLength);
    const [measuredWid, setMeasuredWid] = useState(currentRollWidth);

    // Combine defects: Base + Extras (Always show all)
    const extraDefects = currentFabricType === 'knit' ? KNIT_EXTRA_DEFECTS : WOVEN_EXTRA_DEFECTS;
    const allDefects = [...BASE_DEFECTS, ...extraDefects];
    const currentLot = currentLotId ? lots[currentLotId] : null;

    // Live Calculations for Main Screen
    const totalPoints = currentDefects.reduce((acc, d) => acc + d.points, 0);
    const pendingPoints = (Object.values(currentPendingDefects) as number[]).reduce((acc, val) => acc + val, 0);
    const displayPoints = totalPoints + pendingPoints;
    const area = currentRollLength * (currentRollWidth / 100);
    const score = area > 0 ? (displayPoints / area) * 100 : 0;
    const isPass = score <= PASS_THRESHOLD;

    // Calculations for Modal
    const modalArea = measuredLen * (measuredWid / 100);
    const modalScore = modalArea > 0 ? (totalPoints / modalArea) * 100 : 0;
    const modalPass = modalScore <= PASS_THRESHOLD;

    const handleConfirm = () => {
        confirmDefects(customDefect);
        setCustomDefect('');
    };

    const openFinishModal = () => {
        if (!currentRollId) {
            alert(t('sessionExpired'));
            navigate('/step1');
            return;
        }
        // Sync modal state with current context
        setMeasuredLen(currentRollLength);
        setMeasuredWid(currentRollWidth);
        setShowFinishModal(true);
    };

    const handleFinalize = (action: 'next' | 'report' | 'csv' | 'pdf') => {
        const report = finishRoll(
            user?.fullName || 'Unknown', 
            user?.jobTitle || 'Inspector',
            measuredLen,
            measuredWid
        );

        if (report) {
            const allReports = [
                ...reports.filter(r => r.lotNo === currentLotId && r.rollNo !== currentRollId), 
                report
            ];

            if (action === 'csv' && currentLot) {
                exportCSV(currentLot, allReports);
            }
            if (action === 'pdf' && currentLot) {
                exportPDF(currentLot, allReports);
            }

            if (action === 'next') {
                navigate('/step1'); 
            } else {
                navigate('/step3'); 
            }
        }
    };
    
    // Determine if we have pending items to confirm
    const pendingCount = (Object.values(currentPendingDefects) as number[]).filter(v => v > 0).length + (customDefect.trim() ? 1 : 0);
    const hasPending = pendingCount > 0;

    return (
        <div className="flex flex-col min-h-full pb-4 relative">
            {/* Live Scoreboard - Sticky Header */}
            {/* Added sticky, z-index, and margin adjustments to sit flush against the layout padding */}
            <div className="sticky top-0 z-30 -mt-4 pt-4 pb-2 bg-white/95 backdrop-blur">
                <div className="bg-gray-900 text-white p-4 rounded-xl flex justify-between items-center shadow-lg">
                    <div className="text-center">
                        <div className="text-3xl font-bold">{displayPoints}</div>
                        <div className="text-[10px] text-gray-400 uppercase tracking-wider">{t('points')}</div>
                    </div>
                    <div className="text-center">
                        <div className="text-3xl font-bold">{score.toFixed(1)}</div>
                        <div className="text-[10px] text-gray-400 uppercase tracking-wider">Pts/100m²</div>
                    </div>
                    <div className={`text-center px-4 py-1 rounded-lg ${isPass ? 'bg-success/20 text-success' : 'bg-danger/20 text-danger'}`}>
                        <div className="text-2xl font-bold">{isPass ? t('pass') : t('fail')}</div>
                        <div className="text-[10px] uppercase tracking-wider opacity-70">{t('result')}</div>
                    </div>
                </div>
                 <div className="text-xs text-gray-500 mt-2 flex justify-between px-1">
                    <span>{t('rollNo')}: {currentRollId}</span>
                    <span>Dim: {currentRollLength}m x {currentRollWidth}cm</span>
                </div>
            </div>

            {/* Combined Grid (All Defects) */}
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2 mb-6 mt-2">
                {allDefects.map(def => (
                    <DefectButton 
                        key={def.id}
                        {...def}
                        value={currentPendingDefects[def.id] || 0}
                        onClick={() => togglePendingDefect(def.id)}
                    />
                ))}
            </div>

            {/* Custom Defect Input */}
            <div className="flex gap-2 mb-6">
                <input 
                    className="flex-1 p-3 border rounded-lg text-gray-900 outline-none focus:border-primary transition-colors"
                    placeholder="Custom Defect Name"
                    value={customDefect}
                    onChange={(e) => setCustomDefect(e.target.value)}
                    style={{ backgroundColor: '#ffffff', color: '#000000' }}
                />
                <DefectButton 
                    id="custom_other" cn="其他" en="Other"
                    value={currentPendingDefects['custom_other'] || 0}
                    onClick={() => togglePendingDefect('custom_other')}
                    className="min-h-[50px] !w-auto min-w-[80px]"
                />
            </div>

            {/* Defect Log */}
            <div className="bg-gray-50 rounded-xl p-3 border border-gray-200 mb-8">
                <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">{t('defectRecording')} ({currentDefects.length})</h4>
                <div className="max-h-60 overflow-y-auto space-y-2 pr-1 scrollbar-hide">
                    {currentDefects.length === 0 && <p className="text-center text-gray-400 text-sm py-4">{t('noInspections')}</p>}
                    {currentDefects.map((d, idx) => (
                        <div key={idx} className="flex items-center justify-between bg-white p-2 rounded border border-gray-100 shadow-sm text-sm">
                            <div className="flex items-center gap-2">
                                <span className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold text-white
                                    ${d.points === 1 ? 'bg-success' : d.points === 2 ? 'bg-yellow-400 text-black' : d.points === 3 ? 'bg-warning' : 'bg-danger'}`}>
                                    {d.points}
                                </span>
                                <span className="font-medium text-gray-800">{d.type}</span>
                            </div>
                            <button onClick={() => deleteDefect(idx)} className="text-gray-400 hover:text-danger px-2">×</button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Sticky Action Footer */}
            <div className="sticky -bottom-4 -mx-4 -mb-4 p-4 bg-white/95 backdrop-blur shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-20 border-t border-gray-200">
                <div className="flex flex-col gap-3">
                    {/* Confirm Button - Shown if there are pending defects */}
                    {hasPending && (
                        <button 
                            className="w-full bg-success hover:bg-success-dark text-white rounded-xl font-bold text-lg py-3 shadow-md active:scale-[0.99] transition-all flex items-center justify-center gap-2 animate-in slide-in-from-bottom-2"
                            onClick={handleConfirm}
                        >
                            <span>{t('confirm')}</span>
                            <span className="bg-white/20 px-2 py-0.5 rounded text-sm font-normal">
                                {pendingCount} {pendingCount > 1 ? 'items' : 'item'}
                            </span>
                        </button>
                    )}

                    <div className="flex gap-3">
                        <button 
                            onClick={() => navigate('/step1')} 
                            className="px-4 py-3 text-gray-500 font-medium hover:bg-gray-100 rounded-xl transition-colors"
                        >
                            {t('back')}
                        </button>
                        <button 
                            className={`flex-1 ${hasPending ? 'bg-gray-100 text-gray-600' : 'bg-primary text-white hover:bg-primary-dark shadow-lg'} px-6 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 active:scale-[0.99]`}
                            onClick={openFinishModal}
                        >
                            <span>{t('finishRoll')}</span>
                            <span>→</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Finish Modal */}
            {showFinishModal && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm rounded-xl" style={{ position: 'fixed' }}>
                    <div className="bg-white w-full max-w-lg rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                        <div className="p-4 border-b bg-gray-50">
                            <h3 className="font-bold text-lg text-gray-900">{t('finalizeRoll')}</h3>
                            <div className="text-sm text-gray-500">{currentLotId} - {currentRollId}</div>
                        </div>
                        
                        <div className="p-6 overflow-y-auto">
                            {/* Inputs */}
                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">{t('measuredLength')}</label>
                                    <input 
                                        type="number" 
                                        className="w-full p-3 border-2 border-gray-300 rounded-lg text-xl font-bold text-gray-900"
                                        style={{ backgroundColor: '#ffffff', color: '#000000' }}
                                        value={measuredLen}
                                        onChange={(e) => setMeasuredLen(parseFloat(e.target.value) || 0)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">{t('measuredWidth')}</label>
                                    <input 
                                        type="number" 
                                        className="w-full p-3 border-2 border-gray-300 rounded-lg text-xl font-bold text-gray-900"
                                        style={{ backgroundColor: '#ffffff', color: '#000000' }}
                                        value={measuredWid}
                                        onChange={(e) => setMeasuredWid(parseFloat(e.target.value) || 0)}
                                    />
                                </div>
                            </div>

                            {/* Results Preview */}
                            <div className="bg-blue-50 rounded-xl p-4 mb-6 border border-blue-100">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-gray-600 font-medium">Total Points</span>
                                    <span className="text-xl font-bold">{totalPoints}</span>
                                </div>
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-gray-600 font-medium">Score (Pts/100m²)</span>
                                    <span className="text-2xl font-bold text-primary">{modalScore.toFixed(1)}</span>
                                </div>
                                <div className={`flex justify-between items-center p-2 rounded-lg ${modalPass ? 'bg-success/20 text-success' : 'bg-danger/20 text-danger'}`}>
                                    <span className="font-bold uppercase tracking-wider">{t('result')}</span>
                                    <span className="text-xl font-bold">{modalPass ? 'PASS' : 'FAIL'}</span>
                                </div>
                            </div>

                            {/* Actions Grid */}
                            <div className="grid grid-cols-2 gap-3 mb-3">
                                <button 
                                    onClick={() => handleFinalize('next')}
                                    className="col-span-2 bg-primary hover:bg-primary-dark text-white py-4 rounded-xl font-bold shadow-md text-lg transition-transform active:scale-[0.98]"
                                >
                                    {t('saveNext')} →
                                </button>
                                <button 
                                    onClick={() => handleFinalize('report')}
                                    className="bg-gray-100 hover:bg-gray-200 text-gray-800 py-3 rounded-xl font-medium border border-gray-200"
                                >
                                    {t('saveReport')}
                                </button>
                                <button 
                                    onClick={() => setShowFinishModal(false)}
                                    className="bg-white hover:bg-gray-50 text-gray-500 py-3 rounded-xl font-medium border border-gray-200"
                                >
                                    {t('cancel')}
                                </button>
                            </div>

                             {/* Exports */}
                            <div className="pt-4 border-t border-gray-100">
                                <label className="block text-xs font-bold text-gray-400 uppercase mb-2 text-center">{t('export')}</label>
                                <div className="flex gap-2">
                                    <button 
                                        onClick={() => handleFinalize('csv')}
                                        className="flex-1 flex items-center justify-center gap-2 py-2 bg-green-50 text-green-700 border border-green-200 rounded-lg hover:bg-green-100 font-medium text-sm"
                                    >
                                        <span>.CSV</span>
                                    </button>
                                    <button 
                                        onClick={() => handleFinalize('pdf')}
                                        className="flex-1 flex items-center justify-center gap-2 py-2 bg-red-50 text-red-700 border border-red-200 rounded-lg hover:bg-red-100 font-medium text-sm"
                                    >
                                        <span>.PDF</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default InspectionScreen;