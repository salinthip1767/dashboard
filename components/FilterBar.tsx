import React from 'react';
import { Filter, Calendar, Building2, X } from 'lucide-react';

interface FilterBarProps {
  years: string[];
  departments: string[];
  selectedYear: string;
  selectedDept: string;
  onYearChange: (year: string) => void;
  onDeptChange: (dept: string) => void;
  onClearFilters: () => void;
}

const FilterBar: React.FC<FilterBarProps> = ({
  years,
  departments,
  selectedYear,
  selectedDept,
  onYearChange,
  onDeptChange,
  onClearFilters,
}) => {
  const isFiltered = selectedYear !== 'All' || selectedDept !== 'All';

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all">
      <div className="flex items-center space-x-2 text-gray-700">
        <div className="bg-eco-50 p-2 rounded-lg">
          <Filter className="w-5 h-5 text-eco-600" />
        </div>
        <span className="font-semibold">Filter Data</span>
        {isFiltered && (
          <span className="text-xs font-medium text-eco-600 bg-eco-50 px-2 py-1 rounded-full animate-fade-in-up">
            Active
          </span>
        )}
      </div>

      <div className="flex flex-col sm:flex-row w-full md:w-auto gap-3 items-stretch sm:items-center">
        {/* Year Filter */}
        <div className="relative group flex-1 sm:flex-none">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Calendar className="h-4 w-4 text-gray-400 group-hover:text-eco-500 transition-colors" />
          </div>
          <select
            value={selectedYear}
            onChange={(e) => onYearChange(e.target.value)}
            className={`pl-10 pr-8 py-2.5 w-full sm:w-40 border text-sm rounded-xl focus:ring-2 focus:ring-eco-500 focus:border-transparent outline-none transition-all cursor-pointer appearance-none ${selectedYear !== 'All' ? 'bg-eco-50 border-eco-200 text-eco-800 font-medium' : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'}`}
          >
            <option value="All">All Years</option>
            {years.map((year) => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
             <svg className={`w-4 h-4 ${selectedYear !== 'All' ? 'text-eco-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
          </div>
        </div>

        {/* Department Filter */}
        <div className="relative group flex-1 sm:flex-none">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Building2 className="h-4 w-4 text-gray-400 group-hover:text-eco-500 transition-colors" />
          </div>
          <select
            value={selectedDept}
            onChange={(e) => onDeptChange(e.target.value)}
            className={`pl-10 pr-8 py-2.5 w-full sm:w-56 border text-sm rounded-xl focus:ring-2 focus:ring-eco-500 focus:border-transparent outline-none transition-all cursor-pointer appearance-none ${selectedDept !== 'All' ? 'bg-eco-50 border-eco-200 text-eco-800 font-medium' : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'}`}
          >
            <option value="All">All Departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
             <svg className={`w-4 h-4 ${selectedDept !== 'All' ? 'text-eco-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
          </div>
        </div>

        {/* Clear Button */}
        {isFiltered && (
          <button
            onClick={onClearFilters}
            className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 border border-red-100 rounded-xl transition-all duration-200 animate-fade-in-up"
            title="Clear all filters"
          >
            <X size={16} />
            <span className="sm:hidden lg:inline">Clear</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default FilterBar;