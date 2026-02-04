import React from 'react';
import { Trophy, Leaf } from 'lucide-react';
import { DeptEfficiency } from '../types';

interface EfficiencyTableProps {
  data: DeptEfficiency[];
}

const EfficiencyTable: React.FC<EfficiencyTableProps> = ({ data }) => {
  // Take top 5 departments
  const topDepts = data.filter(d => d.totalSheets > 50).slice(0, 5); // Filter out low volume noise if needed

  if (topDepts.length === 0) return null;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden h-full flex flex-col">
      <div className="p-6 border-b border-gray-100 flex justify-between items-center">
        <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-500" />
          Eco-Champions Leaderboard
        </h3>
        <span className="text-xs text-eco-600 bg-eco-50 px-2 py-1 rounded-full font-medium">Top Efficient Depts</span>
      </div>
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50/50">
            <tr>
              <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Rank</th>
              <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Department</th>
              <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Green Score</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {topDepts.map((dept, index) => (
              <tr key={dept.name} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap">
                   <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${index === 0 ? 'bg-amber-100 text-amber-700' : index === 1 ? 'bg-gray-200 text-gray-700' : index === 2 ? 'bg-orange-100 text-orange-800' : 'bg-slate-100 text-slate-500'}`}>
                     {index + 1}
                   </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-700">
                  {dept.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <div className="flex items-center justify-end gap-2">
                    <span className="text-sm font-bold text-eco-700">{dept.greenScore}%</span>
                    <Leaf className={`w-3 h-3 ${dept.greenScore > 50 ? 'text-eco-500' : 'text-gray-300'}`} />
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-1.5 mt-1 ml-auto max-w-[80px]">
                    <div className="bg-eco-500 h-1.5 rounded-full" style={{ width: `${dept.greenScore}%` }}></div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="p-4 bg-gray-50/50 text-xs text-center text-gray-400 border-t border-gray-100">
        *Green Score based on ratio of resource-saving prints (2+ pages/sheet)
      </div>
    </div>
  );
};

export default EfficiencyTable;