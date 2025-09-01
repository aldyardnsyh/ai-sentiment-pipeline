// src/api/api.js

const api = {
    baseURL: 'http://127.0.0.1:8000',

    async fetchSummary() {
        try {
            const response = await fetch(`${this.baseURL}/stats/summary`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Error fetching summary:', error);
            throw error;
        }
    },

    async fetchSummaryAll() {
        try {
            const response = await fetch(`${this.baseURL}/stats/summary/all`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Error fetching comparison summary:', error);
            throw error;
        }
    },

    async fetchRecent(limit = 10, timeRange = '24h') {
        const url = `${this.baseURL}/data/recent?limit=${limit}&time_range=${timeRange}&order_by=created_at_desc`;
        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            console.log('Fetched recent data:', data);
            return data;
        } catch (error) {
            console.error('Error fetching recent data:', error);
            throw error;
        }
    },

    async fetchHourlyData(timeRange = '24h') {
        try {
            const response = await fetch(`${this.baseURL}/data/trends/hourly?time_range=${timeRange}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Error fetching hourly trend data:', error);
            throw error;
        }
    },

    async fetchByTopic(topic) {
        try {
            const response = await fetch(`${this.baseURL}/sentiment/?topic=${topic}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Error fetching topic data:', error);
            throw error;
        }
    },

    async fetchTopKeywords() {
        const url = `${this.baseURL}/data/keywords/top`;
        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            console.log('Fetched top keywords:', data);
            return data;
        } catch (error) {
            console.error('Error fetching top keywords:', error);
            throw error;
        }
    },

    async fetchModelComparison(timeRange = '24h', limit = 10) {
        const url = `${this.baseURL}/data/comparison/models?time_range=${timeRange}&limit=${limit}`;
        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            console.log('Fetched model comparison:', data);
            return data;
        } catch (error) {
            console.error('Error fetching model comparison:', error);
            throw error;
        }
    }
};

export default api;