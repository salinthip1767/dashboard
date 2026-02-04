import { PrintRecord, AggregatedData, DeptEfficiency } from '../types';

const DATA_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSlAStVvxwCMPCr2kKFbCNM-TNF0eAhXN8cA_7x0k2ds6Y_zbfV2KSDxYWckBybh6IPeucsonsk1s9o/pub?gid=0&single=true&output=csv';

// Conversion Factors
const SHEETS_PER_TREE = 8333; // Approx 1 tree produces 8,333 sheets
const CO2_PER_SHEET_KG = 0.0045; // ~4.5g CO2 per sheet
const COST_PER_SHEET = 0.50; // Placeholder: 0.50 Currency Unit per sheet (Paper + Toner)
const WATER_PER_SHEET_L = 0.325; // Liters of water to produce 1 sheet

// Robust CSV Line Parser
const parseCSVLine = (text: string): string[] => {
  const result: string[] = [];
  let start = 0;
  let inQuotes = false;
  
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      let field = text.substring(start, i).trim();
      if (field.startsWith('"') && field.endsWith('"')) {
        field = field.substring(1, field.length - 1);
      }
      field = field.replace(/""/g, '"');
      result.push(field);
      start = i + 1;
    }
  }
  
  let lastField = text.substring(start).trim();
  if (lastField.startsWith('"') && lastField.endsWith('"')) {
    lastField = lastField.substring(1, lastField.length - 1);
  }
  lastField = lastField.replace(/""/g, '"');
  result.push(lastField);
  
  return result;
};

const parseNumber = (val: string): number => {
  if (!val) return 0;
  const cleanVal = val.replace(/,/g, '').trim();
  const num = parseInt(cleanVal, 10);
  return isNaN(num) ? 0 : num;
};

// Robust Date Parsing Helper
const parseDate = (dateStr: string): Date | null => {
  if (!dateStr) return null;
  const clean = dateStr.trim();
  const d = new Date(clean);
  if (!isNaN(d.getTime())) return d;
  
  const parts = clean.split(/[-/.]/);
  if (parts.length === 3) {
      const v1 = parseInt(parts[0], 10);
      const v2 = parseInt(parts[1], 10);
      const v3 = parseInt(parts[2], 10);
      
      if (v3 > 1000) return new Date(v3, v2 - 1, v1);
      if (v1 > 1000) return new Date(v1, v2 - 1, v3);
  }
  return null;
};

export const getYearFromDate = (dateStr: string): string => {
  const d = parseDate(dateStr);
  if (d) return d.getFullYear().toString();
  const match = dateStr.match(/\d{4}/);
  if (match) return match[0];
  return 'Unknown';
};

const getMonthLabel = (dateStr: string): { label: string, sortValue: number } => {
  const d = parseDate(dateStr);
  if (d) {
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return {
      label: monthNames[d.getMonth()],
      sortValue: d.getMonth()
    };
  }
  return { label: 'Unknown', sortValue: -1 };
};

const parseCSV = (csvText: string): PrintRecord[] => {
  const lines = csvText.split('\n');
  const records: PrintRecord[] = [];

  for (let i = 1; i < lines.length; i++) {
    const currentLine = lines[i].trim();
    if (!currentLine) continue;

    const values = parseCSVLine(currentLine);
    
    if (values.length >= 7) {
      records.push({
        date: values[0],
        user_type: values[1],
        department: values[2],
        pages_per_sheet: parseNumber(values[3]) || 1,
        total_pages: parseNumber(values[4]),
        copies: parseNumber(values[5]),
        sheet_used: parseNumber(values[6]),
      });
    }
  }
  return records;
};

export const fetchPrintData = async (): Promise<PrintRecord[]> => {
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) {
      throw new Error(`Failed to fetch data: ${response.statusText}`);
    }
    const text = await response.text();
    return parseCSV(text);
  } catch (error) {
    console.error("Error fetching print data:", error);
    throw error;
  }
};

export const processData = (data: PrintRecord[]): AggregatedData => {
  let totalSheets = 0;
  const pieMap = new Map<string, number>();
  const barMap = new Map<string, number>();
  const lineMap = new Map<string, number>();
  const monthSortMap = new Map<string, number>();
  
  // For Dept Efficiency
  const deptStats = new Map<string, { sheets: number, greenSheets: number }>();

  const uniqueYears = new Set(data.map(r => getYearFromDate(r.date)).filter(y => y !== 'Unknown'));
  const trendType = uniqueYears.size === 1 ? 'Monthly' : 'Yearly';

  data.forEach(record => {
    const sheets = record.sheet_used;
    totalSheets += sheets;

    // Pie Chart (1 page vs 2 pages)
    const ppsKey = `${record.pages_per_sheet} Page${record.pages_per_sheet > 1 ? 's' : ''}/Sheet`;
    pieMap.set(ppsKey, (pieMap.get(ppsKey) || 0) + 1); 

    // Bar Chart (Department)
    let dept = record.department ? record.department.trim() : 'Unknown';
    if (dept === '') dept = 'Unknown';
    barMap.set(dept, (barMap.get(dept) || 0) + sheets);

    // Dept Efficiency Tracking
    // We consider "Green" if pages_per_sheet > 1 (e.g., 2-up, 4-up) OR distinct double-sided logic if available.
    // Assuming 'pages_per_sheet' > 1 saves paper directly.
    if (!deptStats.has(dept)) {
      deptStats.set(dept, { sheets: 0, greenSheets: 0 });
    }
    const stat = deptStats.get(dept)!;
    stat.sheets += sheets;
    if (record.pages_per_sheet > 1) {
      stat.greenSheets += sheets; // Count sheets used in "green mode"
    }

    // Line Chart
    let timeKey = '';
    let sortVal = 0;
    if (trendType === 'Monthly') {
      const m = getMonthLabel(record.date);
      timeKey = m.label;
      sortVal = m.sortValue;
      if (!monthSortMap.has(timeKey)) monthSortMap.set(timeKey, sortVal);
    } else {
      timeKey = getYearFromDate(record.date);
      sortVal = parseInt(timeKey) || 0;
    }
    if (timeKey !== 'Unknown') {
        lineMap.set(timeKey, (lineMap.get(timeKey) || 0) + sheets);
    }
  });

  const pieData = Array.from(pieMap, ([name, value]) => ({ 
    name, 
    value,
    fill: name.startsWith('1') ? '#fbbf24' : '#34d399'
  }));

  const barData = Array.from(barMap, ([name, sheets]) => ({ name, sheets }))
    .sort((a, b) => b.sheets - a.sheets);

  const lineData = Array.from(lineMap, ([date, sheets]) => ({ date, sheets }))
    .sort((a, b) => {
        if (trendType === 'Monthly') {
            return (monthSortMap.get(a.date) || 0) - (monthSortMap.get(b.date) || 0);
        }
        return a.date.localeCompare(b.date);
    });

  // Calculate Department Efficiency
  const deptEfficiency: DeptEfficiency[] = Array.from(deptStats, ([name, val]) => ({
    name,
    totalSheets: val.sheets,
    doubleSidedCount: val.greenSheets,
    greenScore: val.sheets > 0 ? Math.round((val.greenSheets / val.sheets) * 100) : 0
  })).sort((a, b) => b.greenScore - a.greenScore); // Sort by Green Score descending

  return {
    totalSheets,
    totalRequests: data.length,
    pieData,
    barData,
    lineData,
    trendType,
    impact: {
      trees: totalSheets / SHEETS_PER_TREE,
      co2kg: totalSheets * CO2_PER_SHEET_KG,
      cost: totalSheets * COST_PER_SHEET,
      waterLiters: totalSheets * WATER_PER_SHEET_L
    },
    deptEfficiency
  };
};

export const exportToCSV = (data: PrintRecord[], filename: string) => {
  if (!data || data.length === 0) return;

  // Define headers and corresponding keys
  const headers = ['Date', 'User Type', 'Department', 'Pages/Sheet', 'Total Pages', 'Copies', 'Sheets Used'];
  const keys: (keyof PrintRecord)[] = ['date', 'user_type', 'department', 'pages_per_sheet', 'total_pages', 'copies', 'sheet_used'];

  // Construct CSV content
  const csvContent = [
    headers.join(','),
    ...data.map(row => keys.map(k => {
      const val = row[k];
      // Escape quotes if string and wrap in quotes
      if (typeof val === 'string') {
        return `"${val.replace(/"/g, '""')}"`;
      }
      return val;
    }).join(','))
  ].join('\n');

  // Create download link
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};