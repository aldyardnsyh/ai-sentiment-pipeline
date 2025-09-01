// src/components/DataViewSection.jsx

import React, { useState, useEffect } from 'react';
import api from '../api/api';
import RecentAnalysisTable from './tables/RecentAnalysisTable';
import TrendChart from './charts/TrendChart';
import SentimentCard from './SentimentCard';
import TopKeywordsCard from './TopKeywordsCard';
import { Brain, CheckCircle2, XCircle, Minus } from 'lucide-react';

const DataViewSection = ({
    viewMode,
    setViewMode,
    hourlyData,
    summaryData,
    timeRange,
    setTimeRange,
    onLimitChange
}) => {
    const [keywords, setKeywords] = useState({ positive: [], negative: [], neutral: [] });
    const [comparisonData, setComparisonData] = useState([]);
    const [recentData, setRecentData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [overviewLimit, setOverviewLimit] = useState(10);
    const [comparisonLimit, setComparisonLimit] = useState(10);

    const fetchKeywords = async () => {
        setLoading(true);
        setError(null);
        try {
            // Tidak menggunakan timeRange untuk analytics
            const data = await api.fetchTopKeywords();
            setKeywords(data || { positive: [], negative: [], neutral: [] });
        } catch (error) {
            console.error('Error fetching keywords:', error);
            setError('Failed to load keywords data. Please try again.');
            setKeywords({ positive: [], negative: [], neutral: [] });
        } finally {
            setLoading(false);
        }
    };

    const fetchModelComparison = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await api.fetchModelComparison(timeRange, comparisonLimit);
            setComparisonData(data || []);
        } catch (error) {
            console.error('Failed to fetch model comparison:', error);
            setError('Failed to load comparison data. Please try again.');
            setComparisonData([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchRecentData = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await api.fetchRecent(overviewLimit, timeRange);
            setRecentData(data || []);
        } catch (error) {
            console.error('Error fetching recent data:', error);
            setError('Failed to load recent data. Please try again.');
            setRecentData([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setError(null); // Reset error saat viewMode atau timeRange berubah
        if (viewMode === 'analytics') {
            fetchKeywords();
        } else if (viewMode === 'comparison') {
            fetchModelComparison();
        } else if (viewMode === 'overview' || viewMode === 'default') {
            fetchRecentData();
        }
        if (onLimitChange) {
            onLimitChange(overviewLimit);
        }
    }, [viewMode, timeRange, overviewLimit, comparisonLimit]);

    // Fungsi untuk menghitung tanggal 'since' berdasarkan timeRange
    const getSinceDate = (timeRange) => {
        const now = new Date();
        let since = new Date();
        if (timeRange === '24h') {
            since.setHours(now.getHours() - 24);
        } else if (timeRange === '3d') {
            since.setDate(now.getDate() - 3);
        } else if (timeRange === '7d') {
            since.setDate(now.getDate() - 7);
        } else if (timeRange === '1m') {
            since.setMonth(now.getMonth() - 1);
        }
        return since;
    };

    // Filter dan urutkan data di sisi klien untuk memastikan hanya data dalam timeRange
    const since = getSinceDate(timeRange);
    const filteredRecentData = recentData
        .filter(item => new Date(item.created_at) >= since)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    const filteredComparisonData = comparisonData
        .filter(item => item.created_at ? new Date(item.created_at) >= since : true)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    const total = Object.values(summaryData || {}).reduce((a, b) => a + b, 0);
    const sentimentOrder = ['positive', 'negative', 'neutral'];

    const getSentimentIcon = (sentiment) => {
        switch (sentiment) {
            case 'positive':
                return <CheckCircle2 className="w-4 h-4 text-green-400" />;
            case 'negative':
                return <XCircle className="w-4 h-4 text-red-400" />;
            default:
                return <Minus className="w-4 h-4 text-yellow-400" />;
        }
    };

    const getSentimentColor = (sentiment) => {
        switch (sentiment) {
            case 'positive':
                return 'text-green-400 bg-green-400/10';
            case 'negative':
                return 'text-red-400 bg-red-400/10';
            default:
                return 'text-yellow-400 bg-yellow-400/10';
        }
    };

    const getConfidenceLevel = (score) => {
        const absScore = Math.abs(score);
        if (absScore >= 0.6) return 'High';
        if (absScore >= 0.3) return 'Medium';
        return 'Low';
    };

    const renderTimeRangeFilter = () => (
        <div className="flex justify-end items-center mb-4 space-x-2">
            <span className="text-gray-400 text-sm">Time Range:</span>
            {['24h', '3d', '7d', '1m'].map((range) => (
                <button
                    key={range}
                    onClick={() => setTimeRange(range)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                        timeRange === range
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                >
                    {range === '24h' ? '1 Day' : range === '3d' ? '3 Days' : range === '7d' ? '1 Week' : '1 Month'}
                </button>
            ))}
        </div>
    );

    const renderLimitFilter = (currentLimit, setLimit, options) => (
        <div className="flex justify-end items-center mb-4 space-x-2">
            <span className="text-gray-400 text-sm">Show:</span>
            {options.map((limit) => (
                <button
                    key={limit}
                    onClick={() => {
                        setLimit(limit);
                        if (onLimitChange) {
                            onLimitChange(limit);
                        }
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                        currentLimit === limit
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                >
                    {limit}
                </button>
            ))}
        </div>
    );

    const renderModelComparison = () => (
        <div className="space-y-4">
            <div className="bg-gray-800/20 rounded-xl p-4 mb-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center">
                        <h4 className="text-lg font-semibold text-white mb-2">Model Analysis Comparison</h4>
                    </div>
                    <div className="text-sm text-gray-400 hidden sm:block">{filteredComparisonData.length} recent entries</div>
                </div>
                <p className="text-gray-400 text-sm">
                    Comparing VADER (lexicon-based) and BERT (transformer-based) models for sentiment analysis accuracy and agreement.
                </p>
            </div>

            <div className="flex justify-between items-center mb-4">
                {renderTimeRangeFilter()}
                {renderLimitFilter(comparisonLimit, setComparisonLimit, [10, 25, 50, 100])}
            </div>

            {loading ? (
                <div className="flex justify-center items-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
                </div>
            ) : error ? (
                <div className="text-red-400 text-center py-8">{error}</div>
            ) : filteredComparisonData.length === 0 ? (
                <div className="text-gray-400 text-center py-8">No comparison data available.</div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-gray-700/50">
                                <th className="text-left p-3 text-gray-400 font-medium">Content</th>
                                <th className="text-left p-3 text-gray-400 font-medium">VADER</th>
                                <th className="text-left p-3 text-gray-400 font-medium">BERT</th>
                                <th className="text-left p-3 text-gray-400 font-medium">Agreement</th>
                                <th className="text-left p-3 text-gray-400 font-medium">Final</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredComparisonData.map((item, index) => (
                                <tr key={index} className="border-b border-gray-800/30 hover:bg-gray-800/20 transition-colors">
                                    <td className="p-3">
                                        <div className="max-w-xs truncate text-gray-300">
                                            {item.content}
                                        </div>
                                    </td>
                                    <td className="p-3">
                                        <div className="flex flex-col">
                                            <span className={`px-2 py-1 rounded text-xs font-medium mb-1 ${getSentimentColor(item.vader_sentiment)}`}>
                                                {item.vader_sentiment}
                                            </span>
                                            <span className="text-xs text-gray-400 font-mono">
                                                {item.vader_score.toFixed(3)}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="p-3">
                                        <div className="flex flex-col">
                                            <span className={`px-2 py-1 rounded text-xs font-medium mb-1 ${getSentimentColor(item.bert_sentiment)}`}>
                                                {item.bert_sentiment}
                                            </span>
                                            <span className="text-xs text-gray-400 font-mono">
                                                {item.bert_score.toFixed(3)}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="p-3">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                            item.agreement
                                                ? 'bg-green-900/30 text-green-400'
                                                : 'bg-red-900/30 text-red-400'
                                        }`}>
                                            {item.agreement ? '✓ Match' : '✗ Differ'}
                                        </span>
                                    </td>
                                    <td className="p-3">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSentimentColor(item.final_sentiment)}`}>
                                            {item.final_sentiment}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                <div className="bg-gray-800/30 rounded-xl p-4">
                    <h5 className="font-semibold text-white mb-2">VADER Advantages</h5>
                    <ul className="text-sm text-gray-400 space-y-1">
                        <li>• Fast processing speed</li>
                        <li>• Good for social media text</li>
                        <li>• Handles slang and emoticons</li>
                        <li>• Lightweight and efficient</li>
                    </ul>
                </div>
                <div className="bg-gray-800/30 rounded-xl p-4">
                    <h5 className="font-semibold text-white mb-2">BERT Advantages</h5>
                    <ul className="text-sm text-gray-400 space-y-1">
                        <li>• Better context understanding</li>
                        <li>• Higher accuracy on complex text</li>
                        <li>• Handles sarcasm better</li>
                        <li>• State-of-the-art performance</li>
                    </ul>
                </div>
            </div>
        </div>
    );

    const renderContent = () => {
        switch (viewMode) {
            case 'overview':
                return (
                    <>
                        <div className="flex justify-between items-center mb-4">
                            {renderTimeRangeFilter()}
                            {renderLimitFilter(overviewLimit, setOverviewLimit, [10, 25, 50, 100])}
                        </div>
                        {loading ? (
                            <div className="flex justify-center items-center py-8">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
                            </div>
                        ) : error ? (
                            <div className="text-red-400 text-center py-8">{error}</div>
                        ) : filteredRecentData.length === 0 ? (
                            <div className="text-gray-400 text-center py-8">No recent data available.</div>
                        ) : (
                            <RecentAnalysisTable data={filteredRecentData} />
                        )}
                    </>
                );
            case 'trends':
                return (
                    <>
                        {renderTimeRangeFilter()}
                        <TrendChart data={hourlyData} timeRange={timeRange} />
                    </>
                );
            case 'analytics':
                return (
                    <>
                        {loading ? (
                            <div className="flex justify-center items-center py-8">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
                            </div>
                        ) : error ? (
                            <div className="text-red-400 text-center py-8">{error}</div>
                        ) : (!summaryData || total === 0) && keywords.positive.length === 0 && keywords.negative.length === 0 && keywords.neutral.length === 0 ? (
                            <div className="text-gray-400 text-center py-8">No analytics data available.</div>
                        ) : (
                            <div className="flex flex-col gap-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                                    {sentimentOrder.map((sentiment) => {
                                        const count = summaryData?.[sentiment] || 0;
                                        return (
                                            <SentimentCard
                                                key={sentiment}
                                                sentiment={sentiment}
                                                count={count}
                                                percentage={total > 0 ? ((count / total) * 100).toFixed(1) : '0'}
                                            />
                                        );
                                    })}
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                                    <TopKeywordsCard
                                        title="Top Positive Keywords"
                                        data={keywords.positive.slice(0, 5)}
                                        color="emerald"
                                    />
                                    <TopKeywordsCard
                                        title="Top Negative Keywords"
                                        data={keywords.negative.slice(0, 5)}
                                        color="red"
                                    />
                                    <TopKeywordsCard
                                        title="Top Neutral Keywords"
                                        data={keywords.neutral.slice(0, 5)}
                                        color="amber"
                                    />
                                </div>
                            </div>
                        )}
                    </>
                );
            case 'comparison':
                return renderModelComparison();
            default:
                return (
                    <>
                        <div className="flex justify-between items-center mb-4">
                            {renderTimeRangeFilter()}
                            {renderLimitFilter(overviewLimit, setOverviewLimit, [10, 25, 50, 100])}
                        </div>
                        {loading ? (
                            <div className="flex justify-center items-center py-8">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
                            </div>
                        ) : error ? (
                            <div className="text-red-400 text-center py-8">{error}</div>
                        ) : filteredRecentData.length === 0 ? (
                            <div className="text-gray-400 text-center py-8">No recent data available.</div>
                        ) : (
                            <RecentAnalysisTable data={filteredRecentData} />
                        )}
                    </>
                );
        }
    };

    return (
        <div className="bg-gray-800/30 backdrop-blur-xl rounded-2xl border border-gray-700/30 overflow-hidden">
            <div className="p-4 sm:p-6 border-b border-gray-700/30 flex justify-between items-center">
                <div className="flex items-center">
                    <div className="p-2 rounded-lg bg-gradient-to-br from-emerald-500/20 to-teal-500/20">
                        <Brain className="w-5 h-5 text-emerald-400" />
                    </div>
                    <h3 className="text-lg sm:text-xl font-semibold ml-3">Data Stream Analysis</h3>
                </div>
                <div className="flex bg-gray-800/50 backdrop-blur-xl rounded-xl border border-gray-700/50 p-1">
                    {['overview', 'trends', 'analytics', 'comparison'].map((mode) => (
                        <button
                            key={mode}
                            onClick={() => setViewMode(mode)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 capitalize ${
                                viewMode === mode ? 'bg-blue-500 text-white' : 'text-gray-400 hover:text-white'
                            }`}
                        >
                            {mode}
                        </button>
                    ))}
                </div>
            </div>

            <div className="p-4 sm:p-6">
                {renderContent()}
            </div>
        </div>
    );
};

export default DataViewSection;