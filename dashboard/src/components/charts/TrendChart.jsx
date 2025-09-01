// src/components/charts/TrendChart.jsx

import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp } from 'lucide-react';

const TrendChart = ({ data, timeRange }) => {
    // Pastikan data yang diterima valid sebelum merender
    if (!data || data.length === 0) {
        return (
            <div className="bg-gray-800/30 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-6 flex flex-col items-center justify-center text-gray-400">
                <TrendingUp className="w-12 h-12 mb-4" />
                <p className="text-center">No data available for the selected time range.</p>
            </div>
        );
    }

    // Sort data berdasarkan timestamp untuk memastikan urutan yang benar
    const sortedData = [...data].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            const date = new Date(label);

            // Tambahkan validasi tanggal di sini
            if (isNaN(date)) {
                return null;
            }

            const formattedDate = date.toLocaleDateString('en-US');
            const formattedTime = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

            return (
                <div className="bg-gray-900/95 backdrop-blur-xl border border-gray-700 rounded-xl p-4 shadow-xl">
                    <p className="text-gray-300 text-sm mb-2">{`${formattedDate} ${formattedTime}`}</p>
                    {payload.map((entry, index) => (
                        <p key={index} style={{ color: entry.color }} className="text-sm font-medium">
                            {`${entry.name}: ${entry.value}`}
                        </p>
                    ))}
                </div>
            );
        }
        return null;
    };

    // Fungsi untuk memformat label XAxis
    const formatXAxis = (tickItem) => {
        const date = new Date(tickItem);

        // Tambahkan validasi tanggal di sini
        if (isNaN(date)) {
            return '';
        }

        if (timeRange === '24h') {
            return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        } else {
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }
    };

    return (
        <div className="col-span-1 xl:col-span-2 bg-gray-800/30 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-4 sm:p-6 flex flex-col">
            <div className="flex items-center mb-4">
                <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500/20 to-cyan-500/20">
                    <TrendingUp className="w-5 h-5 text-blue-400" />
                </div>
                <h3 className="text-lg sm:text-xl font-semibold ml-3">24-Hour Sentiment Trends</h3>
            </div>
            <div className="h-48 sm:h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={sortedData}>
                        <defs>
                            <linearGradient id="positiveGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="negativeGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="neutralGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#F59E0B" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis
                            dataKey="timestamp"
                            stroke="#9CA3AF"
                            fontSize={12}
                            tickFormatter={formatXAxis}
                        />
                        <YAxis stroke="#9CA3AF" fontSize={12} />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend />
                        <Area
                            type="monotone"
                            dataKey="positive"
                            stackId="1"
                            stroke="#10B981"
                            fill="url(#positiveGradient)"
                            strokeWidth={2}
                        />
                        <Area
                            type="monotone"
                            dataKey="neutral"
                            stackId="1"
                            stroke="#F59E0B"
                            fill="url(#neutralGradient)"
                            strokeWidth={2}
                        />
                        <Area
                            type="monotone"
                            dataKey="negative"
                            stackId="1"
                            stroke="#EF4444"
                            fill="url(#negativeGradient)"
                            strokeWidth={2}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default TrendChart;