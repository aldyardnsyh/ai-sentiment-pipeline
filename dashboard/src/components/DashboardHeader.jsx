// src/components/DashboardHeader.jsx

import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

const DashboardHeader = ({ isLive, setIsLive }) => {
    const [countdown, setCountdown] = useState(5);

    useEffect(() => {
        if (isLive) {
            const timer = setInterval(() => {
                setCountdown(prevCountdown => {
                    if (prevCountdown === 1) {
                        return 5;
                    }
                    return prevCountdown - 1;
                });
            }, 1000); // Mengurangi setiap 1 detik

            return () => clearInterval(timer);
        } else {
            // Reset countdown ketika pause
            setCountdown(5);
        }
    }, [isLive]);

    return (
        <div className="flex flex-col md:flex-row items-center justify-between mb-8 text-center md:text-left">
            <div className="mb-4 md:mb-0">
                <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent">
                    Sentiment Intelligence Hub
                </h1>
                <p className="text-gray-400 mt-2 text-sm sm:text-base">Advanced AI-powered sentiment analysis & insights</p>
            </div>

            <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4">
                <div className="flex items-center space-x-2 bg-gray-800/50 backdrop-blur-xl rounded-xl px-4 py-2 border border-gray-700/50">
                    <div className={`w-3 h-3 rounded-full ${isLive ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`}></div>
                    <span className="text-sm font-medium">{isLive ? `LIVE (${countdown}s)` : 'PAUSED'}</span>
                    <button
                        onClick={() => setIsLive(!isLive)}
                        className="ml-2 text-gray-400 hover:text-white transition-colors"
                    >
                        {isLive ? 'Pause' : 'Resume'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DashboardHeader;