import React, { createContext, useContext, useState, useEffect } from 'react';
import { LotData, InspectionReportEntry, FabricType, DefectEntry } from '../types';
import { SAMPLE_LOTS, SAMPLE_ROLLS, PASS_THRESHOLD } from '../constants';

interface DataContextType {
    lots: Record<string, LotData>;
    rolls: Record<string, string[]>;
    reports: InspectionReportEntry[];
    currentLotId: string | null;
    currentRollId: string | null;
    currentFabricType: FabricType | null;
    currentRollLength: number;
    currentRollWidth: number;
    currentDefects: DefectEntry[];
    currentPendingDefects: Record<string, number>;
    
    addLot: (lotNo: string, data: LotData) => void;
    addRoll: (lotNo: string, rollNo: string) => void;
    selectLot: (lotNo: string) => void;
    selectRoll: (rollNo: string) => void;
    setFabricType: (type: FabricType) => void;
    setRollDimensions: (length: number, width: number) => void;
    
    // Inspection actions
    togglePendingDefect: (defectId: string) => void;
    confirmDefects: (customName?: string) => void;
    deleteDefect: (index: number) => void;
    finishRoll: (inspectorName: string, inspectorTitle: string, finalLen?: number, finalWid?: number) => InspectionReportEntry | null;
    deleteReport: (id: string) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    // Initial data load
    const [lots, setLots] = useState<Record<string, LotData>>(SAMPLE_LOTS);
    const [rolls, setRolls] = useState<Record<string, string[]>>(SAMPLE_ROLLS);
    const [reports, setReports] = useState<InspectionReportEntry[]>([]);
    
    // Session State - Persistent
    const [currentLotId, setCurrentLotId] = useState<string | null>(() => localStorage.getItem('tex2tex_currentLotId'));
    const [currentRollId, setCurrentRollId] = useState<string | null>(() => localStorage.getItem('tex2tex_currentRollId'));
    const [currentFabricType, setCurrentFabricType] = useState<FabricType | null>(() => {
        const saved = localStorage.getItem('tex2tex_currentFabricType');
        return (saved === 'knit' || saved === 'woven') ? (saved as FabricType) : null;
    });
    const [currentRollLength, setCurrentRollLength] = useState<number>(() => parseFloat(localStorage.getItem('tex2tex_currentRollLength') || '0'));
    const [currentRollWidth, setCurrentRollWidth] = useState<number>(() => parseFloat(localStorage.getItem('tex2tex_currentRollWidth') || '0'));
    
    const [currentDefects, setCurrentDefects] = useState<DefectEntry[]>(() => {
        try { return JSON.parse(localStorage.getItem('tex2tex_currentDefects') || '[]'); } catch { return []; }
    });
    const [currentPendingDefects, setCurrentPendingDefects] = useState<Record<string, number>>(() => {
        try { return JSON.parse(localStorage.getItem('tex2tex_currentPendingDefects') || '{}'); } catch { return {}; }
    });

    useEffect(() => {
        const savedReports = localStorage.getItem('tex2tex_reports');
        if (savedReports) {
            try { setReports(JSON.parse(savedReports)); } catch (e) { console.error("Failed to load reports", e); }
        }
        const savedLots = localStorage.getItem('tex2tex_lots');
        if(savedLots) setLots(JSON.parse(savedLots));
        const savedRolls = localStorage.getItem('tex2tex_rolls');
        if(savedRolls) setRolls(JSON.parse(savedRolls));
    }, []);

    // Persist Data
    useEffect(() => { localStorage.setItem('tex2tex_reports', JSON.stringify(reports)); }, [reports]);
    useEffect(() => { localStorage.setItem('tex2tex_lots', JSON.stringify(lots)); }, [lots]);
    useEffect(() => { localStorage.setItem('tex2tex_rolls', JSON.stringify(rolls)); }, [rolls]);

    // Persist Session
    useEffect(() => { 
        if(currentLotId) localStorage.setItem('tex2tex_currentLotId', currentLotId);
        else localStorage.removeItem('tex2tex_currentLotId');
    }, [currentLotId]);

    useEffect(() => { 
        if(currentRollId) localStorage.setItem('tex2tex_currentRollId', currentRollId);
        else localStorage.removeItem('tex2tex_currentRollId');
    }, [currentRollId]);

    useEffect(() => { 
        if(currentFabricType) localStorage.setItem('tex2tex_currentFabricType', currentFabricType);
        else localStorage.removeItem('tex2tex_currentFabricType');
    }, [currentFabricType]);

    useEffect(() => { localStorage.setItem('tex2tex_currentRollLength', currentRollLength.toString()); }, [currentRollLength]);
    useEffect(() => { localStorage.setItem('tex2tex_currentRollWidth', currentRollWidth.toString()); }, [currentRollWidth]);
    useEffect(() => { localStorage.setItem('tex2tex_currentDefects', JSON.stringify(currentDefects)); }, [currentDefects]);
    useEffect(() => { localStorage.setItem('tex2tex_currentPendingDefects', JSON.stringify(currentPendingDefects)); }, [currentPendingDefects]);


    const addLot = (lotNo: string, data: LotData) => {
        setLots(prev => ({ ...prev, [lotNo]: data }));
    };

    const addRoll = (lotNo: string, rollNo: string) => {
        setRolls(prev => {
            const existing = prev[lotNo] || [];
            if (existing.includes(rollNo)) return prev;
            return { ...prev, [lotNo]: [...existing, rollNo] };
        });
    };

    const selectLot = (lotNo: string) => {
        setCurrentLotId(lotNo);
        // Reset roll selection when lot changes
        setCurrentRollId(null);
        setCurrentRollLength(0);
        setCurrentRollWidth(0);
        // Inherit width from lot if available
        if (lots[lotNo]?.stdWidth) {
            setCurrentRollWidth(lots[lotNo].stdWidth);
        }
    };

    const selectRoll = (rollNo: string) => {
        setCurrentRollId(rollNo);
        setCurrentDefects([]);
        setCurrentPendingDefects({});
    };

    const setFabricType = (type: FabricType) => setCurrentFabricType(type);
    const setRollDimensions = (l: number, w: number) => {
        setCurrentRollLength(l);
        setCurrentRollWidth(w);
    };

    const togglePendingDefect = (defectId: string) => {
        setCurrentPendingDefects(prev => {
            const currentVal = prev[defectId] || 0;
            const newVal = (currentVal + 1) % 5;
            return { ...prev, [defectId]: newVal };
        });
    };

    const confirmDefects = (customName?: string) => {
        const newDefects: DefectEntry[] = [];
        Object.entries(currentPendingDefects).forEach(([id, val]) => {
            const points = val as number;
            if (points > 0) {
                newDefects.push({
                    type: id === 'custom_other' && customName ? customName : id,
                    points,
                    timestamp: new Date().toISOString()
                });
            }
        });
        
        if (newDefects.length > 0) {
            setCurrentDefects(prev => [...prev, ...newDefects]);
            setCurrentPendingDefects({});
        }
    };

    const deleteDefect = (index: number) => {
        setCurrentDefects(prev => prev.filter((_, i) => i !== index));
    };

    const finishRoll = (inspector: string, inspectorTitle: string, finalLen?: number, finalWid?: number): InspectionReportEntry | null => {
        if (!currentLotId || !currentRollId) return null;

        const len = finalLen !== undefined ? finalLen : currentRollLength;
        const wid = finalWid !== undefined ? finalWid : currentRollWidth;

        const totalPoints = currentDefects.reduce((acc, d) => acc + d.points, 0);
        const area = len * (wid / 100);
        const ptsPer100m2 = area > 0 ? (totalPoints / area) * 100 : 0;
        
        const report: InspectionReportEntry = {
            id: `${currentLotId}-${currentRollId}-${Date.now()}`,
            lotNo: currentLotId,
            rollNo: currentRollId,
            length: len,
            width: wid,
            fabricType: currentFabricType || 'woven',
            defects: [...currentDefects],
            totalPoints,
            ptsPer100m2,
            result: ptsPer100m2 <= PASS_THRESHOLD ? 'PASS' : 'FAIL',
            inspector,
            inspectorTitle,
            timestamp: new Date().toISOString()
        };

        setReports(prev => [...prev.filter(r => !(r.lotNo === currentLotId && r.rollNo === currentRollId)), report]);
        
        // Reset current session but keep lot info
        setCurrentRollId(null);
        setCurrentDefects([]);
        setCurrentPendingDefects({});
        setCurrentRollLength(0);
        
        return report;
    };

    const deleteReport = (id: string) => {
        setReports(prev => prev.filter(r => r.id !== id));
    };

    return (
        <DataContext.Provider value={{
            lots, rolls, reports,
            currentLotId, currentRollId, currentFabricType, currentRollLength, currentRollWidth,
            currentDefects, currentPendingDefects,
            addLot, addRoll, selectLot, selectRoll, setFabricType, setRollDimensions,
            togglePendingDefect, confirmDefects, deleteDefect, finishRoll, deleteReport
        }}>
            {children}
        </DataContext.Provider>
    );
};

export const useData = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error("useData must be used within DataProvider");
    return context;
};