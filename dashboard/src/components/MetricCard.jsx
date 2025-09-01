import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

const MetricCard = ({ title, value, icon: Icon, change, color = 'blue' }) => (
    <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br from-${color}-500/10 to-${color}-600/20 backdrop-blur-xl border border-${color}-500/20 p-4 sm:p-6 hover:scale-105 transition-all duration-300`}>
        <div className="flex items-center justify-between mb-4">
            <div className={`p-3 rounded-xl bg-${color}-500/20`}>
                <Icon className={`w-6 h-6 text-${color}-400`} />
            </div>
            {change && (
                <div className={`flex items-center text-sm ${change > 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {change > 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                    {Math.abs(change)}%
                </div>
            )}
        </div>
        <div className="text-xl sm:text-2xl font-bold text-white mb-1">{value}</div>
        <div className="text-gray-300 text-sm">{title}</div>
    </div>
);

export default MetricCard;