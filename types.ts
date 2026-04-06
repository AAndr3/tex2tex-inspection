export interface User {
    username: string;
    fullName: string;
    jobTitle: string;
    contact?: string;
    role: 'admin' | 'inspector' | 'viewer';
}

export interface DefectDefinition {
    id: string;
    cn: string;
    en: string;
}

export interface DefectEntry {
    type: string; // matches DefectDefinition.id
    points: number; // 1-4
    timestamp: string;
}

export interface LotData {
    lotNo: string;
    customer: string;
    productId: string;
    orderNo: string;
    specification: string;
    color: string;
    composition: string;
    stdWidth: number;
    stdWeight: number;
}

export type FabricType = 'knit' | 'woven';

export interface InspectionReportEntry {
    id: string; // Unique ID for the report entry
    lotNo: string;
    rollNo: string;
    length: number;
    width: number;
    fabricType: FabricType;
    defects: DefectEntry[];
    totalPoints: number;
    ptsPer100m2: number;
    result: 'PASS' | 'FAIL';
    inspector: string;
    inspectorTitle: string;
    timestamp: string;
}

export interface CurrentRollState {
    lotNo: string;
    rollNo: string;
    length: number;
    width: number;
    defects: DefectEntry[];
    pendingValues: Record<string, number>; // defectId -> current toggled value
}

// Extend Window for jsPDF
declare global {
    interface Window {
        jspdf: any;
    }
}