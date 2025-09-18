'use client';

import React from 'react';

interface DashboardChartProps {
  title: string;
  data: {
    labels: string[];
    values: number[];
  };
  type?: 'bar' | 'line' | 'pie';
  className?: string;
}

const DashboardChart: React.FC<DashboardChartProps> = ({ 
  title, 
  data, 
  className = '' 
}) => {
  const maxValue = Math.max(...data.values);
  
  return (
    <div className={`bg-white rounded-lg shadow p-6 ${className}`}>
      <h3 className="text-lg font-semibold mb-4 text-gray-900">{title}</h3>
      
      <div className="h-48 flex items-end space-x-2">
        {data.values.map((value, index) => {
          const height = maxValue > 0 ? (value / maxValue) * 100 : 0;
          
          return (
            <div key={index} className="flex flex-col items-center flex-1">
              <div
                className="w-full bg-blue-500 rounded-t transition-all duration-300"
                style={{ height: `${height}%` }}
              />
              <div className="text-xs text-gray-600 mt-2 text-center">
                {data.labels[index]}
              </div>
              <div className="text-xs font-semibold text-gray-900 mt-1">
                {value}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DashboardChart;