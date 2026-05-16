import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceArea,
  CartesianGrid,
} from 'recharts';
import { format } from 'date-fns';
import { getLabTrend } from '@/api/labResults.api';

const LabTrendChart = ({ biomarker, label, unit }) => {
  const [series, setSeries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getLabTrend(biomarker, { months: 24 })
      .then((res) => {
        if (!active) return;
        setSeries(
          (res.data || []).map((item) => ({
            ...item,
            dateLabel: format(new Date(item.date), 'MMM d'),
          }))
        );
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [biomarker]);

  if (loading) {
    return <p className="text-xs text-gray-500">Loading trend…</p>;
  }
  if (!series.length) {
    return (
      <p className="text-xs text-gray-500">No history yet for {label}.</p>
    );
  }

  const ref = series[series.length - 1]?.referenceRange;

  return (
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={series}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
          <XAxis dataKey="dateLabel" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
          <Tooltip
            formatter={(value) => [`${value} ${unit || ''}`, label]}
            labelClassName="text-xs"
          />
          {ref && Number.isFinite(ref.low) && Number.isFinite(ref.high) && (
            <ReferenceArea
              y1={ref.low}
              y2={ref.high}
              fill="#22c55e"
              fillOpacity={0.08}
            />
          )}
          <Line
            type="monotone"
            dataKey="value"
            stroke="#0ea5e9"
            strokeWidth={2}
            dot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default LabTrendChart;
