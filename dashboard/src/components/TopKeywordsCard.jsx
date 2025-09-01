// src/components/TopKeywordsCard.jsx

import React from 'react';
import { Sparkles } from 'lucide-react';

const TopKeywordsCard = ({ title, data, color }) => {
    return (
        <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br from-${color}-500/10 to-${color}-600/20 backdrop-blur-xl border border-${color}-500/20 p-6`}>
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                    <div className={`p-2 rounded-xl bg-${color}-500/20`}>
                        <Sparkles className={`w-5 h-5 text-${color}-400`} />
                    </div>
                    <h4 className="text-lg font-semibold ml-2">{title}</h4>
                </div>
            </div>
            <ul className="text-gray-300 space-y-2">
                {data.map((item, index) => (
                    <li key={index} className="flex justify-between items-center">
                        <span className="font-medium">{item.keyword}</span>
                        <span className="text-sm text-gray-400">{item.count}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default TopKeywordsCard;