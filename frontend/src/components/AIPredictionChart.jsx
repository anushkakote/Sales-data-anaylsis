import React, { useMemo } from 'react';
import {
  ComposedChart, Line, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { Sparkles } from 'lucide-react';

export default function AIPredictionChart({ forecastData }) {
  // Format numbers for tooltip
  const formatCurrency = (value) => `$${value.toLocaleString()}`;

  // Process data to split historical and predicted for Recharts
  const processedData = useMemo(() => {
    if (!forecastData || forecastData.length === 0) return [];
    
    const result = [];
    let lastHistoricalVal = null;
    let lastHistoricalMonth = null;

    forecastData.forEach((item) => {
      if (!item.is_prediction) {
        result.push({
          month: item.month,
          historical: item.total_sales,
          predicted: null
        });
        lastHistoricalVal = item.total_sales;
        lastHistoricalMonth = item.month;
      } else {
        // To connect the line smoothly, if this is the first predicted point,
        // we could push the last historical point into predicted line as well.
        // Actually, let's just make sure both exist at the transition.
        if (lastHistoricalMonth) {
          result.push({
            month: lastHistoricalMonth,
            historical: null,
            predicted: lastHistoricalVal,
            isTransition: true
          });
          lastHistoricalMonth = null; // only do it once
        }
        result.push({
          month: item.month,
          historical: null,
          predicted: item.total_sales
        });
      }
    });
    
    // Sort and deduplicate the transition point
    const merged = [];
    result.forEach(d => {
      const existing = merged.find(m => m.month === d.month);
      if (existing) {
        if (d.historical !== null) existing.historical = d.historical;
        if (d.predicted !== null) existing.predicted = d.predicted;
      } else {
        merged.push(d);
      }
    });

    return merged;
  }, [forecastData]);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const isPredicted = payload[0].dataKey === 'predicted';
      return (
        <div style={{ 
          background: 'var(--bg-secondary)', 
          border: `1px solid ${isPredicted ? 'var(--accent-color)' : 'var(--border-color)'}`, 
          padding: '12px', 
          borderRadius: '12px', 
          boxShadow: 'var(--shadow-md)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {isPredicted && (
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: 'var(--accent-color)' }} />
          )}
          <p style={{ margin: 0, fontWeight: 600, color: 'var(--text-primary)' }}>{label}</p>
          <p style={{ margin: '4px 0 0 0', color: isPredicted ? 'var(--accent-color)' : 'var(--text-secondary)' }}>
            {isPredicted ? 'Predicted Sales: ' : 'Actual Sales: '} 
            <span style={{ fontWeight: 'bold' }}>{formatCurrency(payload[0].value)}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-panel animate-fade-in delay-200" style={{ gridColumn: '1 / -1' }}>
      <div className="flex justify-between items-center" style={{ marginBottom: '16px' }}>
        <h3 className="text-xl flex items-center gap-2">
          <Sparkles className="text-accent" size={20} />
          AI Sales Forecast (Next 6 Months)
        </h3>
        <span className="text-sm text-secondary">Based on historical linear regression</span>
      </div>
      
      <div className="chart-container" style={{ height: '300px' }}>
        {processedData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={processedData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorHistorical" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#475569" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#475569" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                </linearGradient>
                <pattern id="diagonalHatch" width="4" height="4" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                  <line x1="0" y1="0" x2="0" y2="4" stroke="#4f46e5" strokeWidth="1" opacity="0.3" />
                </pattern>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
              <XAxis dataKey="month" stroke="var(--text-secondary)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--text-secondary)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value / 1000}k`} />
              <Tooltip content={<CustomTooltip />} />
              
              <Area type="monotone" dataKey="historical" stroke="#475569" strokeWidth={2} fillOpacity={1} fill="url(#colorHistorical)" />
              <Area type="monotone" dataKey="predicted" stroke="#4f46e5" strokeWidth={2} strokeDasharray="5 5" fillOpacity={1} fill="url(#diagonalHatch)" />
            </ComposedChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center w-full h-full text-secondary">
            Not enough data to calculate forecast.
          </div>
        )}
      </div>
    </div>
  );
}
