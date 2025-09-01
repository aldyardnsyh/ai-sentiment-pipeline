import React from 'react';

const SentimentCard = ({ sentiment, count, percentage, trend }) => {
    const colorMap = {
        positive: 'emerald',
        negative: 'red',
        neutral: 'amber'
    };
    const iconMap = {
        positive: '😊',
        negative: '😞',
        neutral: '😐'
    };
    const color = colorMap[sentiment];

    return (
        <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br from-${color}-500/20 to-${color}-600/30 backdrop-blur-xl border border-${color}-500/30 p-6 hover:scale-105 transition-all duration-300`}>
            <div className="flex items-center justify-between mb-4">
                <div className="text-3xl">{iconMap[sentiment]}</div>
                <div className={`px-3 py-1 rounded-full bg-${color}-500/20 text-${color}-400 text-sm font-medium`}>
                    {percentage}%
                </div>
            </div>
            <div className="text-3xl font-bold text-white mb-2">{count.toLocaleString()}</div>
            <div className="text-gray-300 text-sm capitalize mb-3">{sentiment}</div>
            <div className="flex items-center justify-between">
                <div className={`w-full bg-${color}-500/20 rounded-full h-2`}>
                    <div
                        className={`bg-gradient-to-r from-${color}-400 to-${color}-500 h-2 rounded-full transition-all duration-1000`}
                        style={{ width: `${percentage}%` }}
                    ></div>
                </div>
                {trend && (
                    <div className={`ml-3 flex items-center text-xs ${trend > 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {trend > 0 ? '↗' : '↘'} {Math.abs(trend)}%
                    </div>
                )}
            </div>
        </div>
    );
};

export default SentimentCard;