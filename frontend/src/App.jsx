import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Upload, Moon, Sun, LayoutDashboard } from 'lucide-react';
import './App.css';

import SummaryCards from './components/SummaryCards.jsx';
import Charts from './components/Charts.jsx';
import Filters from './components/Filters.jsx';
import DataTable from './components/DataTable.jsx';
import UploadModal from './components/UploadModal.jsx';
import AIPredictionChart from './components/AIPredictionChart.jsx';

const API_BASE = 'http://localhost:5000';

function App() {
  const [theme, setTheme] = useState('light');
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [summary, setSummary] = useState(null);
  const [categorySales, setCategorySales] = useState([]);
  const [monthlyTrends, setMonthlyTrends] = useState([]);
  const [forecastData, setForecastData] = useState([]);
  const [tableData, setTableData] = useState([]);
  const [page, setPage] = useState(1);
  const [filterOptions, setFilterOptions] = useState({ categories: ['All'], regions: ['All'] });

  const [filters, setFilters] = useState({
    start_date: '',
    end_date: '',
    category: 'All',
    region: 'All',
    product: ''
  });

  // Toggle Theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const fetchFilterOptions = async () => {
    try {
      const res = await axios.get(`${API_BASE}/filter-options`);
      setFilterOptions(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchData = useCallback(async () => {
    try {
      const params = { ...filters, page, per_page: 50 };

      const [summaryRes, categoryRes, trendsRes, tableRes, forecastRes] = await Promise.all([
        axios.get(`${API_BASE}/sales-summary`, { params }),
        axios.get(`${API_BASE}/category-sales`, { params }),
        axios.get(`${API_BASE}/monthly-trends`, { params }),
        axios.get(`${API_BASE}/filtered-data`, { params }),
        axios.get(`${API_BASE}/sales-forecast`, { params })
      ]);

      setSummary(summaryRes.data);
      setCategorySales(categoryRes.data);
      setMonthlyTrends(trendsRes.data);
      setTableData(tableRes.data);
      setForecastData(forecastRes.data);
    } catch (err) {
      console.error('Error fetching data:', err);
    }
  }, [filters, page]);

  useEffect(() => {
    fetchFilterOptions();
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleUploadSuccess = () => {
    setPage(1);
    fetchFilterOptions();
    fetchData();
  };

  const downloadCSV = () => {
    if (tableData.length === 0) return;
    const headers = Object.keys(tableData[0]).join(',');
    const rows = tableData.map(row => Object.values(row).map(v => `"${v}"`).join(',')).join('\\n');
    const csvContent = "data:text/csv;charset=utf-8," + headers + "\\n" + rows;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "filtered_sales_data.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="app-container">
      <header className="header animate-fade-in">
        <div className="header-title text-2xl text-accent">
          <LayoutDashboard size={28} />
          <h1>Sales Dashboard</h1>
        </div>
        <div className="header-actions">
          <button onClick={toggleTheme} className="btn-secondary" style={{ padding: '8px', border: 'none', background: 'transparent' }}>
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>
          <button onClick={() => setIsUploadOpen(true)} className="btn">
            <Upload size={16} /> Upload Data
          </button>
        </div>
      </header>

      <div className="dashboard-layout">
        <Filters
          filters={filters}
          setFilters={(f) => { setFilters(f); setPage(1); }}
          options={filterOptions}
        />
        <SummaryCards summary={summary} />
        <AIPredictionChart forecastData={forecastData} />
        <Charts categorySales={categorySales} monthlyTrends={monthlyTrends} />
        <DataTable
          data={tableData}
          page={page}
          setPage={setPage}
          onDownload={downloadCSV}
        />
      </div>

      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUploadSuccess={handleUploadSuccess}
      />
    </div>
  );
}

export default App;
