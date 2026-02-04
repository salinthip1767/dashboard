import React from 'react';
import { X, Sparkles, Bot, FileText, Lightbulb, Target } from 'lucide-react';

interface AIInsightsModalProps {
  isOpen: boolean;
  onClose: () => void;
  insights: string;
  isLoading: boolean;
}

const AIInsightsModal: React.FC<AIInsightsModalProps> = ({ isOpen, onClose, insights, isLoading }) => {
  if (!isOpen) return null;

  // Simple parser to format the plain text response into structured UI
  const renderContent = (text: string) => {
    const lines = text.split('\n').filter(line => line.trim() !== '');
    return lines.map((line, index) => {
      if (line.includes('Executive Summary')) {
        return (
          <div key={index} className="flex items-center gap-2 mt-6 mb-3 text-eco-700 font-bold text-lg border-b border-eco-100 pb-2">
            <FileText className="w-5 h-5" />
            {line.replace(/\*\*/g, '')}
          </div>
        );
      }
      if (line.includes('Key Observations')) {
        return (
          <div key={index} className="flex items-center gap-2 mt-6 mb-3 text-blue-700 font-bold text-lg border-b border-blue-100 pb-2">
            <Target className="w-5 h-5" />
            {line.replace(/\*\*/g, '')}
          </div>
        );
      }
      if (line.includes('Actionable Recommendations') || line.includes('Recommendations')) {
        return (
          <div key={index} className="flex items-center gap-2 mt-6 mb-3 text-amber-700 font-bold text-lg border-b border-amber-100 pb-2">
            <Lightbulb className="w-5 h-5" />
            {line.replace(/\*\*/g, '')}
          </div>
        );
      }
      if (line.trim().startsWith('-') || line.trim().startsWith('•') || line.trim().match(/^\d+\./)) {
         return (
           <div key={index} className="flex gap-3 mb-2 text-gray-700 pl-2">
             <span className="text-eco-500 mt-1.5">•</span>
             <p className="flex-1 leading-relaxed">{line.replace(/^[-•\d+\.]\s*/, '').replace(/\*\*/g, '')}</p>
           </div>
         );
      }
      return (
        <p key={index} className="text-gray-600 mb-3 leading-relaxed">
          {line.replace(/\*\*/g, '')}
        </p>
      );
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity animate-fade-in-up" 
        onClick={onClose}
      />

      {/* Modal Card */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden animate-fade-in-up scale-100">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-eco-600 to-emerald-500 p-6 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3 text-white">
            <div className="bg-white/20 p-2.5 rounded-xl backdrop-blur-md shadow-inner">
              <Sparkles className="w-6 h-6 text-yellow-200" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight">AI Insights Analysis</h2>
              <p className="text-eco-100 text-xs font-medium flex items-center gap-1">
                <Bot className="w-3 h-3" /> Powered by Gemini 3 Flash
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-white/80 hover:text-white hover:bg-white/20 p-2 rounded-full transition-colors focus:outline-none"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto custom-scrollbar bg-slate-50/50 flex-1">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 space-y-6">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-eco-200 border-t-eco-600 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Bot className="w-6 h-6 text-eco-600 animate-bounce" />
                </div>
              </div>
              <div className="text-center space-y-1">
                <p className="text-gray-800 font-semibold text-lg">Analyzing Data Patterns...</p>
                <p className="text-gray-500 text-sm">Identifying opportunities for sustainability.</p>
              </div>
            </div>
          ) : (
            <div className="prose prose-sm prose-stone max-w-none">
              {renderContent(insights)}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 bg-white flex justify-between items-center shrink-0">
          <span className="text-xs text-gray-400 font-medium px-2">
             Generated based on current dashboard filters
          </span>
          <button 
            onClick={onClose}
            className="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-semibold text-sm transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIInsightsModal;