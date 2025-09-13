'use client';

import { useState, useEffect } from 'react';
import UniversalNavbar from '../components/UniversalNavbar';
import { useAuth } from '../contexts/AuthContext';
import { useMasterData } from '../hooks/useMasterData';
import { fetchFromAPIWithAuth } from '../utils/auth';
import { formatDateDDMMYYYY, formatDateDDMMMYYYY } from '../utils/format';
import { useToast } from '../components/Toast';

// API Configuration
const API_ENDPOINTS = {
  batches: '/api/lab/batches/',
  hourlyAnalysis: '/api/lab/hourly-analysis/',
};

function LaboratoryApp() {
  const { user } = useAuth();
  const { masterData, loading: masterDataLoading } = useMasterData();
  const { showToast } = useToast();
  
  const [batches, setBatches] = useState([]);
  const [hourlyAnalyses, setHourlyAnalyses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentView, setCurrentView] = useState('batches');
  const [selectedBatch, setSelectedBatch] = useState(null);
  
  // Form states for new entries
  const [batchForm, setBatchForm] = useState({
    date: '',
    batchNumber: '',
    flavour: '',
    grade: ''
  });
  
  const [hourlyForm, setHourlyForm] = useState({
    batch: '',
    time: '',
    co2: '',
    titratable_acid: '',
    brix: ''
  });

  // Check user permissions
  const hasPermission = user && (user.is_manager || user.is_laboratory);

  // Redirect if no permission
  useEffect(() => {
    if (user && !hasPermission) {
      window.location.href = '/?error=403';
    }
  }, [user, hasPermission]);

  // Load data on mount
  useEffect(() => {
    if (hasPermission) {
      loadBatches();
      if (currentView === 'hourly') {
        loadHourlyAnalyses();
      }
    }
  }, [hasPermission, currentView]);

  const loadBatches = async () => {
    setLoading(true);
    try {
      const response = await fetchFromAPIWithAuth(API_ENDPOINTS.batches);
      setBatches(response.results || response || []);
    } catch (error) {
      console.error('Failed to load batches:', error);
      showToast('Failed to load batches', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadHourlyAnalyses = async () => {
    setLoading(true);
    try {
      const response = await fetchFromAPIWithAuth(API_ENDPOINTS.hourlyAnalysis);
      setHourlyAnalyses(response.results || response || []);
    } catch (error) {
      console.error('Failed to load hourly analyses:', error);
      showToast('Failed to load hourly analyses', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleBatchSubmit = async (e) => {
    e.preventDefault();
    if (!batchForm.date || !batchForm.batchNumber || !batchForm.flavour || !batchForm.grade) {
      showToast('All fields are required', 'warning');
      return;
    }

    try {
      const payload = {
        date: batchForm.date,
        batch_number: batchForm.batchNumber,
        flavour: parseInt(batchForm.flavour),
        grade: parseInt(batchForm.grade)
      };

      await fetchFromAPIWithAuth(API_ENDPOINTS.batches, {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      showToast('Batch created successfully', 'success');
      setBatchForm({ date: '', batchNumber: '', flavour: '', grade: '' });
      loadBatches();
    } catch (error) {
      showToast('Failed to create batch', 'error');
    }
  };

  const handleHourlySubmit = async (e) => {
    e.preventDefault();
    if (!hourlyForm.batch || !hourlyForm.time || !hourlyForm.co2 || !hourlyForm.titratable_acid || !hourlyForm.brix) {
      showToast('All fields are required', 'warning');
      return;
    }

    try {
      const payload = {
        batch: parseInt(hourlyForm.batch),
        time: hourlyForm.time,
        co2: parseFloat(hourlyForm.co2),
        titratable_acid: parseFloat(hourlyForm.titratable_acid),
        brix: parseFloat(hourlyForm.brix)
      };

      await fetchFromAPIWithAuth(API_ENDPOINTS.hourlyAnalysis, {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      showToast('Hourly analysis recorded successfully', 'success');
      setHourlyForm({ batch: '', time: '', co2: '', titratable_acid: '', brix: '' });
      loadHourlyAnalyses();
    } catch (error) {
      showToast('Failed to record analysis', 'error');
    }
  };

  const handleDeleteBatch = async (batchId) => {
    if (!window.confirm('Are you sure you want to delete this batch?')) return;
    
    try {
      await fetchFromAPIWithAuth(`${API_ENDPOINTS.batches}${batchId}/`, { method: 'DELETE' });
      showToast('Batch deleted successfully', 'success');
      loadBatches();
    } catch (error) {
      showToast('Failed to delete batch', 'error');
    }
  };

  const handleDeleteAnalysis = async (analysisId) => {
    if (!window.confirm('Are you sure you want to delete this analysis?')) return;
    
    try {
      await fetchFromAPIWithAuth(`${API_ENDPOINTS.hourlyAnalysis}${analysisId}/`, { method: 'DELETE' });
      showToast('Analysis deleted successfully', 'success');
      loadHourlyAnalyses();
    } catch (error) {
      showToast('Failed to delete analysis', 'error');
    }
  };

  // Show loading screen while loading master data
  if (masterDataLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading master data...</p>
        </div>
      </div>
    );
  }

  if (!hasPermission) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-400">Checking permissions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <UniversalNavbar showNavbar={true} />
      
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4">Laboratory</h1>
          
          {/* Navigation tabs */}
          <div className="flex space-x-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
            <button
              onClick={() => setCurrentView('batches')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                currentView === 'batches'
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
              }`}
            >
              Batches
            </button>
            <button
              onClick={() => setCurrentView('hourly')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                currentView === 'hourly'
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
              }`}
            >
              Hourly Analysis
            </button>
          </div>
        </div>

        {/* Batches View */}
        {currentView === 'batches' && (
          <div className="space-y-6">
            {/* New Batch Form */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Create New Batch</h2>
              
              <form onSubmit={handleBatchSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date</label>
                  <input
                    type="date"
                    value={batchForm.date}
                    onChange={(e) => setBatchForm({...batchForm, date: e.target.value})}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Batch Number</label>
                  <input
                    type="text"
                    value={batchForm.batchNumber}
                    onChange={(e) => setBatchForm({...batchForm, batchNumber: e.target.value.toUpperCase()})}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                    placeholder="KN01A"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Flavour</label>
                  <select
                    value={batchForm.flavour}
                    onChange={(e) => setBatchForm({...batchForm, flavour: e.target.value})}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    <option value="">Select Flavour</option>
                    {masterData.flavours.map(f => (
                      <option key={f.id} value={f.id}>{f.display_name}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Grade</label>
                  <select
                    value={batchForm.grade}
                    onChange={(e) => setBatchForm({...batchForm, grade: e.target.value})}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    <option value="">Select Grade</option>
                    {masterData.grades.map(g => (
                      <option key={g.id} value={g.id}>{g.grade} - {g.name}</option>
                    ))}
                  </select>
                </div>
                
                <div className="md:col-span-2 lg:col-span-4">
                  <button
                    type="submit"
                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                  >
                    Create Batch
                  </button>
                </div>
              </form>
            </div>

            {/* Batches List */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm">
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Recent Batches</h2>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Batch Number</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Flavour</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Grade</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {batches.map(batch => (
                      <tr key={batch.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          {formatDateDDMMYYYY(batch.date)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900 dark:text-gray-100">
                          {batch.batch_number}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          {masterData.flavoursById?.[batch.flavour]?.display_name || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          {masterData.gradesById?.[batch.grade]?.grade || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => handleDeleteBatch(batch.id)}
                            className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                {batches.length === 0 && !loading && (
                  <div className="text-center py-12">
                    <p className="text-gray-500 dark:text-gray-400">No batches found</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Hourly Analysis View */}
        {currentView === 'hourly' && (
          <div className="space-y-6">
            {/* New Analysis Form */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Record Hourly Analysis</h2>
              
              <form onSubmit={handleHourlySubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Batch</label>
                  <select
                    value={hourlyForm.batch}
                    onChange={(e) => setHourlyForm({...hourlyForm, batch: e.target.value})}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    <option value="">Select Batch</option>
                    {batches.map(batch => (
                      <option key={batch.id} value={batch.id}>
                        {batch.batch_number} - {formatDateDDMMYYYY(batch.date)}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Time</label>
                  <input
                    type="time"
                    value={hourlyForm.time}
                    onChange={(e) => setHourlyForm({...hourlyForm, time: e.target.value})}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">CO₂</label>
                  <input
                    type="number"
                    step="0.01"
                    value={hourlyForm.co2}
                    onChange={(e) => setHourlyForm({...hourlyForm, co2: e.target.value})}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="3.85"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Titratable Acid</label>
                  <input
                    type="number"
                    step="0.001"
                    value={hourlyForm.titratable_acid}
                    onChange={(e) => setHourlyForm({...hourlyForm, titratable_acid: e.target.value})}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="0.155"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Brix</label>
                  <input
                    type="number"
                    step="0.1"
                    value={hourlyForm.brix}
                    onChange={(e) => setHourlyForm({...hourlyForm, brix: e.target.value})}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="10.5"
                    required
                  />
                </div>
                
                <div className="md:col-span-2 lg:col-span-5">
                  <button
                    type="submit"
                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                  >
                    Record Analysis
                  </button>
                </div>
              </form>
            </div>

            {/* Hourly Analyses List */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm">
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Recent Analyses</h2>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Batch</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Time</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">CO₂</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Titratable Acid</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Brix</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {hourlyAnalyses.map(analysis => {
                      const batch = batches.find(b => b.id === analysis.batch);
                      return (
                        <tr key={analysis.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900 dark:text-gray-100">
                            {batch?.batch_number || `Batch ${analysis.batch}`}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                            {analysis.time}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                            {analysis.co2}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                            {analysis.titratable_acid}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                            {analysis.brix}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button
                              onClick={() => handleDeleteAnalysis(analysis.id)}
                              className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                
                {hourlyAnalyses.length === 0 && !loading && (
                  <div className="text-center py-12">
                    <p className="text-gray-500 dark:text-gray-400">No hourly analyses found</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function LaboratoryPage() {
  return <LaboratoryApp />;
}