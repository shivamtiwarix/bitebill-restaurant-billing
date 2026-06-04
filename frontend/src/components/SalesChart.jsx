import React, { useState } from 'react';

const SalesChart = ({ data = [] }) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  if (!data || data.length === 0) {
    return (
      <div className="h-64 flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
        <p className="text-sm font-medium">Insufficient sales data to display trend chart.</p>
        <p className="text-xs">Invoices must be generated first.</p>
      </div>
    );
  }

  // Formatting labels
  const chartData = data.map((d, index) => {
    const rawDate = new Date(d.date_label || d.created_at);
    const day = rawDate.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
    return {
      label: day,
      value: parseFloat(d.daily_revenue || 0),
      orders: parseInt(d.orders_count || 1),
      original: d
    };
  });

  // Calculate chart boundaries
  const maxVal = Math.max(...chartData.map(d => d.value), 100);
  const roundedMax = Math.ceil(maxVal / 100) * 100;
  
  // Dimensions
  const width = 500;
  const height = 200;
  const paddingLeft = 45;
  const paddingRight = 15;
  const paddingTop = 15;
  const paddingBottom = 25;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  // Project points to SVG coordinates
  const points = chartData.map((d, i) => {
    const x = paddingLeft + (i / (chartData.length - 1 || 1)) * chartWidth;
    const y = paddingTop + chartHeight - (d.value / roundedMax) * chartHeight;
    return { x, y, label: d.label, value: d.value, orders: d.orders };
  });

  // SVG Line path string generator
  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  // SVG Area path string generator (closing the shape at the bottom)
  const areaPath = points.length > 0 
    ? `${linePath} L ${points[points.length - 1].x} ${paddingTop + chartHeight} L ${points[0].x} ${paddingTop + chartHeight} Z`
    : '';

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm transition-colors duration-200">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Weekly Revenue Analytics</h3>
          <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">Sales performance over the last 7 days</p>
        </div>
        <div className="flex gap-4 text-xs font-semibold">
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <span className="w-3 h-3 rounded-full bg-brand-500"></span>
            <span>Gross Revenue (₹)</span>
          </div>
        </div>
      </div>

      {/* SVG Canvas */}
      <div className="relative">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible select-none">
          <defs>
            {/* Soft gradient underneath the area line */}
            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f97316" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#f97316" stopOpacity="0.00" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
            const y = paddingTop + ratio * chartHeight;
            const gridVal = roundedMax * (1 - ratio);
            return (
              <g key={i} className="opacity-40">
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={width - paddingRight}
                  y2={y}
                  stroke="currentColor"
                  className="text-slate-200 dark:text-slate-800"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <text
                  x={paddingLeft - 8}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-slate-400 dark:fill-slate-500 font-mono text-[9px] font-semibold"
                >
                  ₹{Math.round(gridVal)}
                </text>
              </g>
            );
          })}

          {/* Render Area Filled Gradient */}
          {areaPath && (
            <path d={areaPath} fill="url(#chartGradient)" />
          )}

          {/* Render Primary Line */}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke="#f97316"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="drop-shadow-sm"
            />
          )}

          {/* X Axis Labels */}
          {points.map((p, i) => (
            <text
              key={i}
              x={p.x}
              y={height - 8}
              textAnchor="middle"
              className="fill-slate-400 dark:fill-slate-500 font-medium text-[9px]"
            >
              {p.label}
            </text>
          ))}

          {/* Interactive Interactive Dots */}
          {points.map((p, i) => (
            <g
              key={i}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
              className="cursor-pointer"
            >
              {/* Invisible large hover capture zone */}
              <circle cx={p.x} cy={p.y} r="12" fill="transparent" />
              
              {/* Outer ring */}
              <circle
                cx={p.x}
                cy={p.y}
                r={hoveredIndex === i ? '6' : '4'}
                fill={hoveredIndex === i ? '#f97316' : '#fff'}
                stroke="#f97316"
                strokeWidth={hoveredIndex === i ? '2.5' : '2'}
                className="transition-all duration-150"
              />
            </g>
          ))}
        </svg>

        {/* Dynamic Tooltip Widget */}
        {hoveredIndex !== null && points[hoveredIndex] && (
          <div
            className="absolute bg-slate-900 text-white text-[11px] font-medium p-3 rounded-xl shadow-xl pointer-events-none transition-all duration-150 border border-slate-700/50 flex flex-col gap-0.5 z-10"
            style={{
              left: `${(points[hoveredIndex].x / width) * 100}%`,
              top: `${(points[hoveredIndex].y / height) * 100 - 32}%`,
              transform: 'translate(-50%, -100%)',
            }}
          >
            <span className="text-slate-400 text-[9px] uppercase tracking-wider font-bold">
              {points[hoveredIndex].label}
            </span>
            <span className="font-extrabold text-white text-xs">
              Revenue: ₹{points[hoveredIndex].value.toFixed(2)}
            </span>
            <span className="text-brand-400 text-[10px] font-semibold">
              Orders Filled: {points[hoveredIndex].orders}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default SalesChart;
