import React from 'react';
import { useData } from '../contexts/DataContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { exportPDF, exportCSV } from '../services/exportService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { PASS_THRESHOLD } from '../constants';

const ReportScreen: React.FC = () => {
    const { reports, currentLotId, lots, deleteReport } = useData();
    const { t } = useLanguage();
    const navigate = useNavigate();

    // Filter reports for current lot
    const lotReports = reports.filter(r => r.lotNo === currentLotId);
    const currentLot = currentLotId ? lots[currentLotId] : null;

    // Stats
    const totalRolls = lotReports.length;
    const totalLength = lotReports.reduce((acc, r) => acc + r.length, 0);
    const totalPoints = lotReports.reduce((acc, r) => acc + r.totalPoints, 0);
    const totalArea = lotReports.reduce((acc, r) => acc + (r.length * (r.width/100)), 0);
    const avgScore = totalArea > 0 ? (totalPoints / totalArea) * 100 : 0;
    const overallResult = avgScore <= PASS_THRESHOLD ? 'PASS' : 'FAIL';

    const handleExportPDF = () => {
        if(currentLot) exportPDF(currentLot, lotReports);
    };

    const handleExportCSV = () => {
        if(currentLot) exportCSV(currentLot, lotReports);
    };

    const chartData = lotReports.map(r => ({
        name: r.rollNo,
        score: parseFloat(r.ptsPer100m2.toFixed(1)),
        result: r.result
    }));

    if(!currentLotId) return <div className="p-4">{t('noInspections')}</div>;

    return (
        <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gray-50 p-4 rounded-xl text-center">
                    <div className="text-2xl font-bold">{totalRolls}</div>
                    <div className="text-xs text-gray-500 uppercase">Rolls</div>
                </div>
                <div className="bg-gray-50 p-4 rounded-xl text-center">
                    <div className="text-2xl font-bold">{totalLength.toFixed(0)}m</div>
                    <div className="text-xs text-gray-500 uppercase">{t('totalLen')}</div>
                </div>
                <div className="bg-gray-50 p-4 rounded-xl text-center">
                    <div className="text-2xl font-bold">{avgScore.toFixed(1)}</div>
                    <div className="text-xs text-gray-500 uppercase">{t('avgScore')}</div>
                </div>
                <div className={`p-4 rounded-xl text-center text-white ${overallResult === 'PASS' ? 'bg-success' : 'bg-danger'}`}>
                    <div className="text-2xl font-bold">{overallResult === 'PASS' ? t('pass') : t('fail')}</div>
                    <div className="text-xs uppercase opacity-80">{t('overall')}</div>
                </div>
            </div>

            {/* Visualization */}
            {lotReports.length > 0 && (
                <div className="h-64 bg-white p-4 rounded-xl border border-gray-200">
                    <h4 className="text-sm font-bold text-gray-600 mb-4">{t('scoreByRoll')}</h4>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" tick={{fontSize: 10}} />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                                {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.score > PASS_THRESHOLD ? '#F44336' : '#4CAF50'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )}

            {/* Roll List */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="p-3 bg-gray-50 border-b border-gray-200 font-bold text-sm text-gray-600">{t('rollList')}</div>
                {lotReports.length === 0 ? (
                    <div className="p-4 text-center text-gray-400 text-sm">{t('noInspections')}</div>
                ) : (
                    <div className="divide-y divide-gray-100">
                        {lotReports.map(r => (
                            <div key={r.id} className="p-3 flex items-center justify-between hover:bg-gray-50">
                                <div>
                                    <div className="font-bold text-sm text-gray-800">Roll #{r.rollNo}</div>
                                    <div className="text-xs text-gray-500">{r.length}m • {r.totalPoints}pts</div>
                                </div>
                                <div className="flex items-center gap-4">
                                     <div className={`px-2 py-1 rounded text-xs font-bold ${r.result === 'PASS' ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`}>
                                        {r.ptsPer100m2.toFixed(1)} ({r.result === 'PASS' ? t('pass') : t('fail')})
                                    </div>
                                    <button onClick={() => deleteReport(r.id)} className="text-gray-400 hover:text-danger">×</button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
                <button 
                    onClick={() => navigate('/step2')}
                    className="flex-1 py-3 border-2 border-gray-300 rounded-lg text-gray-600 font-medium hover:bg-gray-50"
                >
                    {t('continueInspection')}
                </button>
                <div className="flex-1 flex gap-2">
                    <button 
                        onClick={handleExportCSV}
                        className="flex-1 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 shadow-md text-sm"
                    >
                        {t('exportCSV')}
                    </button>
                    <button 
                        onClick={handleExportPDF}
                        className="flex-1 py-3 bg-gray-800 text-white rounded-lg font-medium hover:bg-gray-700 shadow-md text-sm"
                    >
                        {t('exportPDF')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ReportScreen;