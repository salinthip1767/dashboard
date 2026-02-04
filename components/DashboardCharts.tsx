import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, LineChart, Line 
} from 'recharts';
import { AggregatedData } from '../types';
import { RefreshCcw } from 'lucide-react';

interface DashboardChartsProps {
  data: AggregatedData;
  onClearFilters: () => void;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/95 backdrop-blur-sm p-4 border border-gray-100 shadow-xl rounded-xl text-sm">
        <p className="font-bold text-gray-800 mb-1">{label}</p>
        <p className="text-eco-600 font-medium flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-eco-500"></span>
          {`${payload[0].name === 'sheets' ? 'Sheets Used' : payload[0].name}: ${payload[0].value.toLocaleString()}`}
        </p>
      </div>
    );
  }
  return null;
};

const DashboardCharts: React.FC<DashboardChartsProps> = ({ data, onClearFilters }) => {
  const COLORS = ['#34d399', '#059669', '#10b981', '#6ee7b7'];

  // Check if data exists
  if (data.totalRequests === 0) {
    return (
      <div className="bg-white rounded-2xl p-10 text-center border border-gray-100 shadow-sm flex flex-col items-center justify-center h-64">
        <div className="bg-gray-50 p-4 rounded-full mb-4">
          <RefreshCcw className="w-8 h-8 text-gray-400" />
        </div>
        <p className="text-gray-500 font-medium mb-2">No data available for the selected filters.</p>
        <p className="text-sm text-gray-400 mb-6">Try adjusting your filters to see more results.</p>
        <button 
          onClick={onClearFilters}
          className="px-5 py-2 bg-white border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 hover:text-eco-600 hover:border-eco-200 transition-all text-sm font-medium shadow-sm"
        >
          Clear All Filters
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      
      {/* Line Chart - Trend */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 lg:col-span-2 transition-all hover:shadow-md">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-gray-800 flex items-center">
            <div className="w-8 h-8 rounded-lg bg-eco-50 flex items-center justify-center mr-3 text-eco-600">
               <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
            </div>
            Consumption Trend
          </h3>
          <span className="text-xs font-medium px-2 py-1 bg-gray-100 text-gray-500 rounded-full">
            {data.trendType} View
          </span>
        </div>
        <div className="h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.lineData} margin={{ top: 10, right: 30, left: 10, bottom: 5 }}>
              <defs>
                <linearGradient id="colorSheets" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#16a34a" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#16a34a" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
              <XAxis 
                dataKey="date" 
                tick={{ fill: '#9ca3af', fontSize: 12, fontWeight: 500 }} 
                tickLine={false}
                axisLine={false}
                dy={10}
              />
              <YAxis 
                tick={{ fill: '#9ca3af', fontSize: 12, fontWeight: 500 }} 
                tickLine={false}
                axisLine={false}
                dx={-10}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line 
                type="monotone" 
                dataKey="sheets" 
                stroke="#16a34a" 
                strokeWidth={3} 
                dot={{ r: 4, fill: '#fff', strokeWidth: 3, stroke: '#16a34a' }}
                activeDot={{ r: 7, fill: '#16a34a', stroke: '#fff', strokeWidth: 2 }} 
                animationDuration={1500}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bar Chart - Department Usage */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 transition-all hover:shadow-md">
        <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center">
           <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center mr-3 text-blue-600">
               <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
           </div>
           Usage by Department
        </h3>
        <div className="h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.barData.slice(0, 8)} layout="vertical" margin={{ top: 5, right: 30, left: 30, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f3f4f6" />
              <XAxis type="number" hide />
              <YAxis 
                dataKey="name" 
                type="category" 
                width={110} 
                tick={{ fill: '#4b5563', fontSize: 11, fontWeight: 600 }} 
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<CustomTooltip />} cursor={{fill: '#f0fdf4', radius: 4}} />
              <Bar dataKey="sheets" fill="#10b981" radius={[0, 6, 6, 0]} barSize={24} animationDuration={1500} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pie Chart - Efficiency */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 transition-all hover:shadow-md">
        <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center">
           <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center mr-3 text-amber-500">
               <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/></svg>
           </div>
           Resource Efficiency
        </h3>
        <div className="h-[320px] w-full flex items-center justify-center relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data.pieData}
                cx="50%"
                cy="50%"
                innerRadius={70}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
                stroke="none"
              >
                {data.pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend 
                verticalAlign="bottom" 
                height={36} 
                iconType="circle" 
                iconSize={8}
                formatter={(value) => <span className="text-gray-600 font-medium ml-1">{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
          {/* Central label */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-8">
             <span className="text-3xl font-bold text-gray-800">{data.pieData.find(d => d.name.includes('2 Page')) ? Math.round((data.pieData.find(d => d.name.includes('2 Page'))?.value || 0) / data.totalRequests * 100) : 0}%</span>
             <span className="text-xs text-gray-400 font-medium">Saved</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardCharts;