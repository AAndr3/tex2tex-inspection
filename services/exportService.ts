import { InspectionReportEntry, LotData } from "../types";
import { BASE_DEFECTS, KNIT_EXTRA_DEFECTS, WOVEN_EXTRA_DEFECTS, PDF_TRANSLATIONS, PASS_THRESHOLD } from "../constants";

const getAllDefects = () => [...BASE_DEFECTS, ...KNIT_EXTRA_DEFECTS, ...WOVEN_EXTRA_DEFECTS];

export const exportPDF = (lot: LotData, reports: InspectionReportEntry[]) => {
    if (!window.jspdf) {
        alert("PDF library not loaded.");
        return;
    }

    const { jsPDF } = window.jspdf;
    // Create Document - Landscape A4 (297mm x 210mm)
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const allDefectDefs = getAllDefects();

    // Page Config
    const pageWidth = 297;
    const margin = 10; // Fixed 10mm margin
    const contentWidth = pageWidth - (2 * margin); // 277mm available

    // Brand Colors
    const primaryColor = [148, 126, 155]; // #947E9B
    const darkColor = [33, 33, 33];
    const grayColor = [100, 100, 100];
    const lightRowColor = [252, 252, 254];
    const footerColor = [150, 150, 150]; 

    // --- HELPER: FORMAT HEADER TEXT ---
    // Splits long text into multiple lines for compact headers
    const formatHeader = (text: string): string => {
        if (text.length <= 6) return text;
        // Split by slash or space to create vertical stack
        return text.replace(/\//g, '/\n').replace(/\s/g, '\n');
    };

    // --- HELPER: GENERATE SINGLE PAGE ---
    const generatePage = (lang: 'en' | 'cn', isFirstPage: boolean) => {
        if (!isFirstPage) doc.addPage();
        const tr = (key: keyof typeof PDF_TRANSLATIONS) => PDF_TRANSLATIONS[key][lang];

        // --- HEADER ---
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.setFontSize(24);
        doc.setFont("helvetica", "bold");
        
        // Draw Logo: Tex2Tex
        const logoText = 'Tex2Tex';
        doc.text(logoText, margin, 18);
        
        // Draw Superscript ®
        const logoWidth = doc.getTextWidth(logoText);
        doc.setFontSize(10); // Smaller font for symbol
        doc.text('®', margin + logoWidth + 1, 12); // Slightly higher (y=12 vs y=18)

        doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
        doc.setFontSize(18);
        doc.setFont("helvetica", "normal");
        doc.text(tr('title'), pageWidth - margin, 18, { align: 'right' });

        doc.setFontSize(9);
        doc.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
        doc.text(tr('subtitle'), pageWidth - margin, 24, { align: 'right' });
        
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.5);
        doc.line(margin, 28, pageWidth - margin, 28);

        // --- LOT INFORMATION ---
        let y = 38;
        const infoColWidth = contentWidth / 4;
        const infoCol1 = margin;
        const infoCol2 = margin + infoColWidth;
        const infoCol3 = margin + (infoColWidth * 2);
        const infoCol4 = margin + (infoColWidth * 3);

        doc.setFontSize(9);
        doc.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
        doc.text(tr('lotDetails').toUpperCase(), margin, 34);
        
        doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
        doc.setFontSize(10);
        
        const safeText = (text: any) => text ? String(text) : '-';
        const drawField = (label: string, value: string, x: number, y: number) => {
            doc.setFont("helvetica", "bold");
            doc.text(label, x, y);
            const labelWidth = doc.getTextWidth(label);
            doc.setFont("helvetica", "normal");
            doc.text(value, x + labelWidth + 2, y);
        };

        drawField(tr('customer'), safeText(lot.customer), infoCol1, y);
        drawField(tr('lotNo'), safeText(lot.lotNo), infoCol2, y);
        drawField(tr('product'), safeText(lot.productId), infoCol3, y);
        drawField(tr('date'), new Date().toLocaleDateString(), infoCol4, y);

        y += 6;

        drawField(tr('color'), safeText(lot.color), infoCol1, y);
        drawField(tr('width'), `${safeText(lot.stdWidth)} cm`, infoCol2, y);
        drawField(tr('inspector'), reports.length > 0 ? safeText(reports[0].inspector) : '-', infoCol3, y);

        y += 12;

        // --- DATA PREPARATION ---
        const activeDefectTypes = new Set<string>();
        reports.forEach(r => r.defects.forEach(d => activeDefectTypes.add(d.type)));
        
        const activeCols = allDefectDefs
            .filter(d => activeDefectTypes.has(d.id))
            .map(def => ({ 
                id: def.id, 
                // Format label: insert line breaks for long names
                label: formatHeader(lang === 'cn' ? def.cn : def.en)
            }));

        const numDefects = activeCols.length;

        // --- SUMMARY BOX ---
        const totalRolls = reports.length;
        const totalLen = reports.reduce((a, b) => a + (b.length || 0), 0);
        const avgScore = reports.reduce((a, b) => a + (b.length * (b.width/100)), 0) > 0 
            ? (reports.reduce((a, b) => a + b.totalPoints, 0) / reports.reduce((a, b) => a + (b.length * (b.width/100)), 0)) * 100 
            : 0;
        const passCount = reports.filter(r => r.ptsPer100m2 <= PASS_THRESHOLD).length;

        doc.setFillColor(248, 249, 250);
        doc.setDrawColor(230, 230, 230);
        doc.roundedRect(margin, y - 6, contentWidth, 16, 2, 2, 'FD');

        const statSectionWidth = contentWidth / 4;
        
        const drawStat = (labelKey: keyof typeof PDF_TRANSLATIONS, value: string, index: number, color?: number[]) => {
            const sectionX = margin + (index * statSectionWidth);
            const centerX = sectionX + (statSectionWidth / 2);
            
            doc.setFont("helvetica", "bold");
            doc.setFontSize(11);
            if(color) doc.setTextColor(color[0], color[1], color[2]);
            else doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
            doc.text(String(value), centerX, y + 1, { align: 'center' });
            
            doc.setFont("helvetica", "normal");
            doc.setFontSize(7);
            doc.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
            doc.text(tr(labelKey).toUpperCase(), centerX, y + 6, { align: 'center' });
        };

        drawStat('totalRolls', totalRolls.toString(), 0);
        drawStat('totalLen', `${totalLen}m`, 1);
        drawStat('avgScore', `${avgScore.toFixed(1)}`, 2);
        const passColor = passCount === totalRolls ? [76, 175, 80] : [244, 67, 54];
        drawStat('passRate', `${passCount}/${totalRolls} ${tr('pass')}`, 3, passColor);

        // --- TABLE COLUMN WEIGHTS ---
        const weights = {
            roll: 3.5,
            len: 1.8,
            wid: 1.8,
            // Slightly wider than before to allow comfortable wrapping without rotation
            defect: 1.5, 
            tot: 2.0,
            score: 2.5,
            rslt: 2.5
        };

        const totalWeight = weights.roll + weights.len + weights.wid + 
                          (numDefects * weights.defect) + 
                          weights.tot + weights.score + weights.rslt;

        const unitWidth = contentWidth / totalWeight;
        const w = (factor: number) => unitWidth * factor;

        // Styles
        const columnStyles: Record<string, any> = {
            0: { cellWidth: w(weights.roll), halign: 'center', fontStyle: 'bold' },
            1: { cellWidth: w(weights.len), halign: 'center' },
            2: { cellWidth: w(weights.wid), halign: 'center' },
        };

        // Defect Columns
        for(let i=0; i<numDefects; i++) {
            columnStyles[3+i] = { 
                cellWidth: w(weights.defect), 
                halign: 'center', 
                textColor: [200, 50, 50], 
                fontStyle: 'bold',
                // Ensure text wraps if it's still too long
                overflow: 'linebreak'
            };
        }

        const totIdx = 3 + numDefects;
        columnStyles[totIdx] = { cellWidth: w(weights.tot), halign: 'center', fontStyle: 'bold', fillColor: [250, 250, 250] };
        columnStyles[totIdx+1] = { cellWidth: w(weights.score), halign: 'center', fontStyle: 'bold', fillColor: [250, 250, 250] };
        columnStyles[totIdx+2] = { cellWidth: w(weights.rslt), halign: 'center', fontStyle: 'bold' };

        // --- RENDER TABLE ---
        const tableStartY = y + 18;

        const head = [[
            tr('colRoll'), tr('colLen'), tr('colWid'), 
            ...activeCols.map(c => c.label), 
            tr('colTot'), tr('colScore'), tr('colRslt')
        ]];
        
        const body = reports.map(r => {
            const defectCounts: Record<string, number> = {};
            r.defects.forEach(d => {
                defectCounts[d.type] = (defectCounts[d.type] || 0) + 1;
            });
            const isPass = r.ptsPer100m2 <= PASS_THRESHOLD;
            return [
                safeText(r.rollNo),
                safeText(r.length),
                safeText(r.width),
                ...activeCols.map(c => defectCounts[c.id] || ''),
                safeText(r.totalPoints),
                r.ptsPer100m2.toFixed(1),
                isPass ? tr('pass') : tr('fail')
            ];
        });

        doc.autoTable({
            startY: tableStartY,
            head: head,
            body: body,
            theme: 'grid',
            margin: { left: margin, right: margin },
            tableWidth: contentWidth,
            styles: { 
                fontSize: 8, 
                cellPadding: 1.5, 
                valign: 'middle',
                halign: 'center', // Center everything
                lineWidth: 0.1,
                lineColor: [220, 220, 220],
                font: "helvetica",
                overflow: 'linebreak' // Critical for multi-line headers
            },
            headStyles: { 
                fillColor: primaryColor, 
                textColor: 255,
                fontStyle: 'bold',
                halign: 'center',
                valign: 'middle',
                // Increased minimum height to accommodate stacked text (2-3 lines)
                minCellHeight: 18 
            },
            alternateRowStyles: {
                fillColor: lightRowColor
            },
            columnStyles: columnStyles,
            
            // Result Box Styling (Green/Red)
            didDrawCell: (data: any) => {
                if (data.section === 'body' && data.column.index === data.table.columns.length - 1) {
                    const resStr = String(data.cell.raw);
                    if (resStr.includes('FAIL') || resStr.includes('不合格')) {
                        doc.setFillColor(255, 235, 238); // Red-50
                        doc.rect(data.cell.x + 1, data.cell.y + 1, data.cell.width - 2, data.cell.height - 2, 'F');
                        doc.setTextColor(211, 47, 47); // Red-700
                    } else {
                        doc.setFillColor(232, 245, 233); // Green-50
                        doc.rect(data.cell.x + 1, data.cell.y + 1, data.cell.width - 2, data.cell.height - 2, 'F');
                        doc.setTextColor(56, 142, 60); // Green-700
                    }
                    doc.setFont("helvetica", "bold");
                    doc.text(resStr, data.cell.x + data.cell.width/2, data.cell.y + data.cell.height/2, { align: 'center', baseline: 'middle' });
                }
            }
        });

        // Footer
        const pageCount = doc.internal.getNumberOfPages();
        doc.setPage(pageCount); 
        doc.setFontSize(8);
        doc.setTextColor(footerColor[0], footerColor[1], footerColor[2]);
        doc.text(`Generated by Tex2Tex®`, margin, 200);
        doc.text(`Page ${pageCount} (${lang.toUpperCase()})`, pageWidth - margin, 200, { align: 'right' });
    };

    generatePage('en', true);
    generatePage('cn', false);

    doc.save(`Tex2Tex_Report_${lot.lotNo || 'Export'}.pdf`);
};

export const exportCSV = (lot: LotData, reports: InspectionReportEntry[]) => {
    if (!reports || reports.length === 0) return;
    const ss = (val: any) => val ? String(val).replace(/,/g, ' ') : '';

    const metaRows = [
        ['Tex2Tex™ Digital Inspection Report'],
        ['Generated Date', new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString()],
        [], 
        ['Lot Information'],
        ['Lot No', ss(lot.lotNo)],
        ['Customer', ss(lot.customer)],
        ['Product ID', ss(lot.productId)],
        ['Color', ss(lot.color)],
        ['Std Width', ss(lot.stdWidth)],
        [], 
    ];

    const tableHeaders = [
        'Roll No',
        'Date',
        'Length(m)',
        'Width(cm)',
        'Fabric Type',
        'Total Points',
        'Score(pts/100m2)',
        'Result',
        'Inspector',
        'Defects Detail'
    ];

    const dataRows = reports.map(r => {
        const defectSummary = r.defects.map(d => `(${d.points}) ${d.type}`).join('; ');
        return [
            ss(r.rollNo),
            new Date(r.timestamp).toLocaleDateString(),
            ss(r.length),
            ss(r.width),
            ss(r.fabricType),
            ss(r.totalPoints),
            r.ptsPer100m2.toFixed(2),
            ss(r.result),
            ss(r.inspector),
            `"${defectSummary}"` 
        ];
    });

    const csvContent = [
        ...metaRows.map(row => row.join(',')),
        tableHeaders.join(','),
        ...dataRows.map(row => row.join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Tex2Tex_Data_${ss(lot.lotNo)}_${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};