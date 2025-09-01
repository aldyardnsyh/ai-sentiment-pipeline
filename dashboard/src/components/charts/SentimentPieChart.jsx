import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { Eye } from 'lucide-react';

const SentimentPieChart = ({ data }) => {
    const colors = {
        positive: '#10B981',
        negative: '#EF4444',
        neutral: '#F59E0B'
    };

    const total = Object.values(data).reduce((a, b) => a + b, 0);
    const pieData = Object.entries(data).map(([key, value]) => ({
        name: key,
        value,
        percentage: ((value / total) * 100).toFixed(1)
    }));

    return (
        <div className="bg-gray-800/30 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-6">
            <div className="flex justify-center items-center mb-6">
                <h3 className="text-xl font-semibold">Distribution Analysis</h3>
            </div>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={pieData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            outerRadius={80}
                            innerRadius={40}
                        >
                            {pieData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={colors[entry.name]} />
                            ))}
                        </Pie>
                        <Tooltip />
                    </PieChart>
                </ResponsiveContainer>
            </div>
            <div className="flex justify-center space-x-4 mt-4">
                {pieData.map((entry) => (
                    <div key={entry.name} className="flex items-center">
                        <div
                            className="w-3 h-3 rounded-full mr-2"
                            style={{ backgroundColor: colors[entry.name] }}
                        ></div>
                        <span className="text-sm text-gray-300 capitalize">{entry.name}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SentimentPieChart;