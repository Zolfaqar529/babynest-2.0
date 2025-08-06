import { TimelineDay, SummaryData, ChartData } from '@/hooks/useOverviewData';

export interface PDFReportData {
  userProfile: {
    motherName: string;
    expectedDate: string;
    babyName: string;
    currentWeek: number;
  };
  timelineData: TimelineDay[];
  summaryData: SummaryData;
  chartData: ChartData;
  generatedDate: string;
}

export const generatePDFReport = async (data: PDFReportData): Promise<Blob> => {
  // This is a placeholder implementation
  // In a real implementation, you would use a library like jsPDF or html2pdf
  
  const reportContent = `
    BabyNest+ Sundhedsrapport
    
    Genereret: ${data.generatedDate}
    Patient: ${data.userProfile.motherName}
    Termin: ${data.userProfile.expectedDate}
    Nuværende uge: ${data.userProfile.currentWeek}
    
    UGENS OPSUMMERING:
    ${data.summaryData.weeklySummary}
    
    Gennemsnit humør: ${data.summaryData.averageMood}/10
    Gennemsnit energi: ${data.summaryData.averageEnergy}/10
    
    Mest rapporterede symptomer:
    ${data.summaryData.mostCommonSymptoms.map(s => `- ${s.symptom}: ${s.count} gange`).join('\n')}
    
    DATA DÆKNING:
    ${data.summaryData.daysWithData} af ${data.summaryData.totalDays} dage
    
    VIGTIG BEMÆRKNING:
    Denne rapport er ikke en erstatning for lægefaglig vurdering. 
    Konsulter altid din læge eller jordemoder ved bekymringer.
  `;

  // Create a simple text-based PDF (placeholder)
  const blob = new Blob([reportContent], { type: 'text/plain' });
  return blob;
};

export const exportToCSV = (data: PDFReportData): string => {
  const headers = ['Dato', 'Humør', 'Energi', 'Søvn', 'Vægt', 'Symptomer', 'Motion'];
  
  const csvRows = [
    headers.join(','),
    ...data.timelineData.map(day => [
      day.date,
      day.mood || '',
      day.energy || '',
      day.sleep || '',
      day.weight || '',
      day.symptoms.join(';') || '',
      day.exercise || ''
    ].join(','))
  ];
  
  return csvRows.join('\n');
}; 
