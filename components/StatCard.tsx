import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  colorClass?: string; // e.g., 'text-emerald-600 bg-emerald-50'
  description?: string;
  trend?: string; // Optional trend indicator logic could be added here
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon, colorClass = "text-emerald-600 bg-emerald-50", description }) => {
  // Extract the base color name (e.g., 'emerald') for border usage, simplistic approach
  const borderClass = colorClass.includes('blue') ? 'border-blue-100' : 
                      colorClass.includes('orange') ? 'border-orange-100' : 
                      colorClass.includes('emerald') ? 'border-emerald-100' : 'border-gray-100';

  return (
    <div className={`group relative bg-white rounded-2xl p-6 transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-1 border ${borderClass}`}>
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-xl ${colorClass} bg-opacity-60`}>
          <Icon size={24} strokeWidth={2} />
        </div>
      </div>
      <div>
        <h3 className="text-3xl font-bold text-gray-800 tracking-tight">{value}</h3>
        <p className="text-sm font-medium text-gray-500 mt-1">{title}</p>
        {description && (
          <div className="mt-3 pt-3 border-t border-gray-50">
             <p className="text-xs text-gray-400 font-medium">{description}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;