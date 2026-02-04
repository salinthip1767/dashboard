import React from 'react';
import { Trees, CloudFog, Coins, Droplets } from 'lucide-react';
import { ImpactMetrics } from '../types';

interface ImpactSectionProps {
  impact: ImpactMetrics;
}

const ImpactCard = ({ label, value, subtext, icon: Icon, color, delay }: any) => (
  <div className={`bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center space-x-4 animate-fade-in-up`} style={{ animationDelay: delay }}>
    <div className={`p-3 rounded-full ${color} bg-opacity-10 text-white`}>
      <Icon size={24} className={color.replace('bg-', 'text-')} />
    </div>
    <div>
      <p className="text-sm text-gray-500 font-medium">{label}</p>
      <h4 className="text-xl font-bold text-gray-800">{value}</h4>
      <p className="text-xs text-gray-400">{subtext}</p>
    </div>
  </div>
);

const ImpactSection: React.FC<ImpactSectionProps> = ({ impact }) => {
  return (
    <div className="mb-8">
      <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
        <span className="w-2 h-6 bg-eco-500 rounded-full mr-2"></span>
        Environmental & Cost Impact
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ImpactCard 
          label="Trees Consumed" 
          value={impact.trees.toFixed(2)} 
          subtext="Mature trees estimated"
          icon={Trees} 
          color="bg-emerald-600"
          delay="0ms"
        />
        <ImpactCard 
          label="CO2 Emissions" 
          value={`${impact.co2kg.toFixed(1)} kg`} 
          subtext="Equivalent carbon footprint"
          icon={CloudFog} 
          color="bg-gray-600"
          delay="100ms"
        />
        <ImpactCard 
          label="Water Used" 
          value={`${impact.waterLiters.toLocaleString()} L`} 
          subtext="Production water footprint"
          icon={Droplets} 
          color="bg-blue-500"
          delay="200ms"
        />
        <ImpactCard 
          label="Estimated Cost" 
          value={`฿${impact.cost.toLocaleString()}`} 
          subtext="Paper & Toner (Approx)"
          icon={Coins} 
          color="bg-amber-500"
          delay="300ms"
        />
      </div>
    </div>
  );
};

export default ImpactSection;