import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'en' | 'cn';

type Translations = {
  [key: string]: {
    en: string;
    cn: string;
  };
};

export const dictionary: Translations = {
  // Login
  inspectorId: { en: 'Inspector ID / Username', cn: '检验员 ID / 用户名' },
  enterName: { en: 'Enter your name or ID', cn: '输入您的姓名或 ID' },
  startSession: { en: 'Start Session', cn: '开始会话' },
  appSubtitle: { en: 'Digital Inspection System', cn: '数字验布系统' },
  versionInfo: { en: 'v1.0.0 • 4-Point System Standard', cn: 'v1.0.0 • 四分制标准' },

  // Common
  lotNo: { en: 'Lot No.', cn: '批号' },
  rollNo: { en: 'Roll No.', cn: '卷号' },
  selectLot: { en: '-- Select Lot --', cn: '-- 选择批号 --' },
  selectRoll: { en: '-- Select Roll --', cn: '-- 选择卷号 --' },
  customer: { en: 'Customer', cn: '客户' },
  productId: { en: 'Product ID', cn: '产品编号' },
  color: { en: 'Color', cn: '颜色' },
  stdWidth: { en: 'Std Width', cn: '标准幅宽' },
  fabricType: { en: 'Fabric Type', cn: '布种' },
  knit: { en: 'Knit / 针织', cn: '针织 / Knit' },
  woven: { en: 'Woven / 梭织', cn: '梭织 / Woven' },
  rollLength: { en: 'Roll Length (m)', cn: '卷长 (m)' },
  rollWidth: { en: 'Roll Width (cm)', cn: '卷宽 (cm)' },
  startInspection: { en: 'Start Inspection', cn: '开始验布' },
  
  // Titles
  basicInfo: { en: 'Basic Information', cn: '基本信息' },
  defectRecording: { en: 'Defect Recording', cn: '疵点记录' },
  inspectionReport: { en: 'Inspection Report', cn: '验布报告' },
  
  // Actions
  finishRoll: { en: 'Finish Roll', cn: '完成本卷' },
  confirm: { en: 'Confirm', cn: '确认' },
  moreDefects: { en: 'More Defects', cn: '更多疵点' },
  hideExtras: { en: 'Hide Extras', cn: '隐藏更多' },
  back: { en: 'Back', cn: '返回' },
  save: { en: 'Save', cn: '保存' },
  cancel: { en: 'Cancel', cn: '取消' },
  addLot: { en: 'Add New Lot', cn: '添加新批号' },
  addRoll: { en: 'Add New Roll', cn: '添加新卷号' },
  viewReport: { en: 'View Report & Export', cn: '查看报告与导出' },
  
  // Modal Actions
  finalizeRoll: { en: 'Finalize Roll', cn: '完成卷验' },
  measuredLength: { en: 'Measured Length (m)', cn: '实测长度 (m)' },
  measuredWidth: { en: 'Measured Width (cm)', cn: '实测幅宽 (cm)' },
  saveNext: { en: 'Save & Next Roll', cn: '保存并下一卷' },
  saveReport: { en: 'Save & Report', cn: '保存并查看报告' },
  export: { en: 'Export', cn: '导出' },
  
  // Stats & Report
  points: { en: 'Points', cn: '扣分' },
  result: { en: 'Result', cn: '结果' },
  pass: { en: 'PASS', cn: '合格' },
  fail: { en: 'FAIL', cn: '不合格' },
  exportPDF: { en: 'Download PDF Report', cn: '下载 PDF 报告' },
  exportCSV: { en: 'Download CSV Data', cn: '下载 CSV 数据' },
  continueInspection: { en: 'Continue Inspection', cn: '继续验布' },
  scoreByRoll: { en: 'Score by Roll', cn: '每卷得分' },
  aiInsights: { en: 'AI Quality Insights', cn: 'AI 质量分析' },
  generateAnalysis: { en: 'Generate Analysis', cn: '生成分析' },
  analyzing: { en: 'Analyzing...', cn: '分析中...' },
  rollList: { en: 'Detailed Roll List', cn: '详细卷单' },
  noInspections: { en: 'No inspections recorded for this lot yet.', cn: '该批次尚无验布记录。' },
  overall: { en: 'Overall', cn: '总体' },
  totalLen: { en: 'Total Len', cn: '总长度' },
  avgScore: { en: 'Avg Pts/100m²', cn: '平均扣分/100m²' },
  user: { en: 'User', cn: '用户' },
  logout: { en: 'Logout', cn: '登出' },
  
  // Inputs
  lotNumber: { en: 'Lot Number', cn: '批号' },
  customerName: { en: 'Customer Name', cn: '客户名称' },
  rollNumber: { en: 'Roll Number', cn: '卷号' },
  
  // Messages
  pleaseComplete: { en: "Please complete all required fields", cn: "请完成所有必填项" },
  sessionExpired: { en: "Session expired or missing data.", cn: "会话过期或数据丢失。" },
  finishConfirm: { en: "Finish inspection for this roll?", cn: "确认完成本卷验布？" }
};

interface LanguageContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [language, setLanguage] = useState<Language>(() => {
        return (localStorage.getItem('tex2tex_lang') as Language) || 'en';
    });

    useEffect(() => {
        localStorage.setItem('tex2tex_lang', language);
    }, [language]);

    const t = (key: string) => {
        return dictionary[key]?.[language] || key;
    };

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => {
    const context = useContext(LanguageContext);
    if (!context) throw new Error("useLanguage must be used within LanguageProvider");
    return context;
};