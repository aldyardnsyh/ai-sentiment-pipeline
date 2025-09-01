import React from 'react';
import { Brain } from 'lucide-react';

const RecentAnalysisTable = ({ data }) => {
    return (
        <div className="bg-gray-800/30 backdrop-blur-xl rounded-2xl border border-gray-700/30 overflow-hidden">
            <div className="p-4 sm:p-6 border-b border-gray-700/30">
                <div className="flex items-center justify-between">
                    <div className="flex items-center">
                        <div className="p-2 rounded-lg bg-gradient-to-br from-emerald-500/20 to-teal-500/20">
                            <Brain className="w-5 h-5 text-emerald-400" />
                        </div>
                        <h3 className="text-lg sm:text-xl font-semibold ml-3">Real-time Analysis Stream</h3>
                    </div>
                    <div className="text-sm text-gray-400 hidden sm:block">{data.length} recent entries</div>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="bg-gray-700/20">
                            <th className="text-left py-3 px-4 sm:py-4 sm:px-6 text-sm font-medium text-gray-300">Content</th>
                            <th className="text-left py-3 px-4 sm:py-4 sm:px-6 text-sm font-medium text-gray-300">Score</th>
                            <th className="text-left py-3 px-4 sm:py-4 sm:px-6 text-sm font-medium text-gray-300">Sentiment</th>
                            <th className="text-left py-3 px-4 sm:py-4 sm:px-6 text-sm font-medium text-gray-300">Date</th>
                            <th className="text-left py-3 px-4 sm:py-4 sm:px-6 text-sm font-medium text-gray-300">Time</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.map((item, index) => {
                            const date = new Date(item.created_at);
                            const formattedDate = date.toLocaleDateString('en-US');
                            const formattedTime = date.toLocaleTimeString('en-US', {
                                hour: '2-digit',
                                minute: '2-digit'
                            });

                            return (
                                <tr key={index} className="border-t border-gray-700/20 hover:bg-gray-700/10 transition-colors">
                                    <td className="py-3 px-4 sm:py-4 sm:px-6 max-w-[150px] sm:max-w-md">
                                        <div className="text-gray-200 text-xs sm:text-sm truncate" title={item.content}>
                                            {item.content}
                                        </div>
                                    </td>
                                    <td className="py-3 px-4 sm:py-4 sm:px-6">
                                        <div className={`text-xs sm:text-sm font-mono font-bold ${
                                            item.score > 0.3 ? 'text-emerald-400' :
                                            item.score < -0.3 ? 'text-red-400' : 'text-amber-400'
                                        }`}>
                                            {item.score.toFixed(3)}
                                        </div>
                                        <div className="w-16 bg-gray-700 rounded-full h-1 mt-1 hidden sm:block">
                                            <div
                                                className={`h-1 rounded-full ${
                                                    item.score > 0.3 ? 'bg-emerald-400' :
                                                    item.score < -0.3 ? 'bg-red-400' : 'bg-amber-400'
                                                }`}
                                                style={{ width: `${Math.min(Math.abs(item.score) * 100, 100)}%` }}
                                            ></div>
                                        </div>
                                    </td>
                                    <td className="py-3 px-4 sm:py-4 sm:px-6">
                                        <span className={`inline-flex items-center px-2 sm:px-3 py-1 rounded-full text-xs font-medium ${
                                            item.label === 'positive' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                                            item.label === 'negative' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                                            'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                                        }`}>
                                            <span className="hidden sm:inline-block mr-1">
                                                {item.label === 'positive' ? '😊' : item.label === 'negative' ? '😞' : '😐'}
                                            </span>
                                            {item.label}
                                        </span>
                                    </td>
                                    <td className="py-3 px-4 sm:py-4 sm:px-6">
                                        <div className="text-xs sm:text-sm text-gray-400">
                                            {formattedDate}
                                        </div>
                                    </td>
                                    <td className="py-3 px-4 sm:py-4 sm:px-6">
                                        <div className="text-xs sm:text-sm text-gray-400">
                                            {formattedTime}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default RecentAnalysisTable;