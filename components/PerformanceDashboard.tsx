
import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { WeeklyStats, CATEGORY_LABELS } from '../types';

interface Props {
  stats: WeeklyStats;
}

const PerformanceDashboard: React.FC<Props> = ({ stats }) => {
  const chartData = [
    { subject: CATEGORY_LABELS.WAJIB, value: stats.wajibScore, fullMark: 100 },
    { subject: CATEGORY_LABELS.ANTI_DISTRAKSI, value: stats.antiDistraksiScore, fullMark: 100 },
    { subject: CATEGORY_LABELS.MENTAL_DIRI, value: stats.mentalDiriScore, fullMark: 100 },
  ];

  const barData = [
    { name: 'Wajib', score: stats.wajibScore, color: '#818cf8' },
    { name: 'Anti Distraksi', score: stats.antiDistraksiScore, color: '#fb7185' },
    { name: 'Mental', score: stats.mentalDiriScore, color: '#10b981' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      <div className="glass-card rounded-2xl p-6">
        <h4 className="text-lg font-semibold mb-4 text-slate-300">Rasio Performa</h4>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
              <PolarGrid stroke="#334155" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <Radar
                name="Score"
                dataKey="value"
                stroke="#6366f1"
                fill="#6366f1"
                fillOpacity={0.6}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6">
        <h4 className="text-lg font-semibold mb-4 text-slate-300">Progres Mingguan (%)</h4>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} layout="vertical">
              <XAxis type="number" hide domain={[0, 100]} />
              <YAxis dataKey="name" type="category" width={100} tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <Tooltip 
                cursor={{ fill: 'transparent' }}
                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
              />
              <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                {barData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default PerformanceDashboard;
