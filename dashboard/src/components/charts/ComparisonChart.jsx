import React, { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from "chart.js";
import api from "../../api/api";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const ComparisonChart = () => {
    const [data, setData] = useState({ VADER: {}, BERT: {} });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                const res = await api.fetchSummaryAll();
                setData(res);
                setError(null);
            } catch (error) {
                console.error("Error fetching comparison data:", error);
                setError("Failed to load comparison data");
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    if (loading) {
        return (
            <div className="bg-gray-800/30 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-6">
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-gray-800/30 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-6">
                <div className="flex items-center justify-center h-64 text-red-400">
                    <p>{error}</p>
                </div>
            </div>
        );
    }

    const labels = ["positive", "negative", "neutral"];
    const vaderData = labels.map(label => data.VADER?.[label] || 0);
    const bertData = labels.map(label => data.BERT?.[label] || 0);

    const chartData = {
        labels,
        datasets: [
            {
                label: "VADER",
                data: vaderData,
                backgroundColor: "rgba(59, 130, 246, 0.8)", // biru
                borderColor: "rgba(59, 130, 246, 1)",
                borderWidth: 1,
            },
            {
                label: "BERT",
                data: bertData,
                backgroundColor: "rgba(16, 185, 129, 0.8)", // hijau
                borderColor: "rgba(16, 185, 129, 1)",
                borderWidth: 1,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: {
                    color: "#e5e7eb",
                    font: { size: 12 }
                },
                position: 'top',
            },
            title: {
                display: true,
                text: "Sentiment Comparison (VADER vs BERT)",
                color: "#fff",
                font: { size: 16, weight: 'bold' },
                padding: { bottom: 20 }
            },
        },
        scales: {
            x: {
                ticks: {
                    color: "#9ca3af",
                    font: { size: 11 }
                },
                grid: {
                    color: "rgba(255,255,255,0.1)",
                    borderColor: "rgba(255,255,255,0.2)"
                }
            },
            y: {
                ticks: {
                    color: "#9ca3af",
                    font: { size: 11 }
                },
                grid: {
                    color: "rgba(255,255,255,0.1)",
                    borderColor: "rgba(255,255,255,0.2)"
                },
                beginAtZero: true
            },
        },
        animation: {
            duration: 1000,
            easing: 'easeInOutQuart'
        }
    };

    return (
        <div className="bg-gray-800/30 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-6">
            <div className="h-80">
                <Bar data={chartData} options={options} />
            </div>
        </div>
    );
};

export default ComparisonChart;