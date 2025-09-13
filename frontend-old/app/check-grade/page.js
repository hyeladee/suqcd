'use client';

import { useState } from 'react';
import UniversalNavbar from '../components/UniversalNavbar';
import { useMasterData } from '../hooks/useMasterData';
import { fetchFromAPIWithAuth } from '../utils/auth';
import { formatDateDDMMYYYY } from '../utils/format';
import { useToast } from '../components/Toast';

// API Configuration
const API_ENDPOINTS = {
  checkGrade: '/api/trace/check-grade/',
};

export default function CheckGradePage() {
  const { masterData, loading: masterDataLoading } = useMasterData();
  const { showToast } = useToast();
  
  const [formData, setFormData] = useState({
    flavour: '',
    batchNumber: '',
    date: '',
    time: ''
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (field, value) => {
    if (field === 'batchNumber') {
      value = value.toUpperCase().replace(/O/g, "0");
      if (value.length > 10) value = value.slice(0, 10);
    }
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.flavour || !formData.batchNumber || !formData.date || !formData.time) {
      showToast('All fields are required', 'warning');
      return;
    }

    setLoading(true);
    try {
      const time = formData.time.length === 5 ? `${formData.time}:00` : formData.time;
      const params = new URLSearchParams({
        flavour_id: String(parseInt(formData.flavour)),
        batch_number: formData.batchNumber,
        date: formData.date,
        time: time
      });

      const response = await fetchFromAPIWithAuth(`${API_ENDPOINTS.checkGrade}?${params.toString()}`);
      setResult(response);
      
      if (response.grade) {
        showToast('Grade information found', 'success');
      } else {
        showToast('No grade information found for these parameters', 'info');
      }
    } catch (error) {
      if (error.status === 404) {
        setResult({ grade: null, message: 'No data found for the specified parameters' });
        showToast('No grade information found', 'info');
      } else {
        console.error('Failed to check grade:', error);
        showToast('Failed to check grade', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({ flavour: '', batchNumber: '', date: '', time: '' });
    setResult(null);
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

  const selectedFlavour = masterData.flavoursById?.[parseInt(formData.flavour)];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <UniversalNavbar showNavbar={true} />
      
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">Check Grade</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Look up grade information for production batches
          </p>
        </div>

        {/* Search Form */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm mb-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Flavour *
                </label>
                <select
                  value={formData.flavour}
                  onChange={(e) => handleInputChange('flavour', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  required
                >
                  <option value="">Select Flavour</option>
                  {masterData.flavours.map(f => (
                    <option key={f.id} value={f.id}>{f.display_name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Batch Number *
                </label>
                <input
                  type="text"
                  value={formData.batchNumber}
                  onChange={(e) => handleInputChange('batchNumber', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors font-mono"
                  placeholder="KN01A"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Production Date *
                </label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => handleInputChange('date', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Production Time *
                </label>
                <input
                  type="time"
                  value={formData.time}
                  onChange={(e) => handleInputChange('time', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  required
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-6 py-3 rounded-lg font-medium transition-colors disabled:cursor-not-allowed"
              >
                {loading ? 'Checking...' : 'Check Grade'}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                Reset
              </button>
            </div>
          </form>
        </div>

        {/* Results */}
        {result && (
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Search Results
            </h2>
            
            <div className="space-y-4">
              {/* Search Parameters */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Search Parameters</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500 dark:text-gray-400 block">Flavour</span>
                    <span className="text-gray-900 dark:text-gray-100 font-medium">
                      {selectedFlavour?.display_name || 'Unknown'}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400 block">Batch Number</span>
                    <span className="text-gray-900 dark:text-gray-100 font-mono font-medium">
                      {formData.batchNumber}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400 block">Date</span>
                    <span className="text-gray-900 dark:text-gray-100 font-medium">
                      {formatDateDDMMYYYY(formData.date)}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400 block">Time</span>
                    <span className="text-gray-900 dark:text-gray-100 font-medium">
                      {formData.time}
                    </span>
                  </div>
                </div>
              </div>

              {/* Grade Result */}
              {result.grade ? (
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center">
                      <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-green-800 dark:text-green-200">Grade Information Found</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <span className="text-green-700 dark:text-green-300 text-sm font-medium block mb-1">Grade</span>
                      <div className="text-2xl font-bold text-green-800 dark:text-green-200">
                        {result.grade.grade} - {result.grade.name}
                      </div>
                    </div>
                    {result.batch && (
                      <div>
                        <span className="text-green-700 dark:text-green-300 text-sm font-medium block mb-1">Associated Batch</span>
                        <div className="text-lg font-medium text-green-800 dark:text-green-200">
                          {result.batch.batch_number}
                        </div>
                        <div className="text-sm text-green-600 dark:text-green-400">
                          {formatDateDDMMYYYY(result.batch.date)}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-6">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 bg-amber-100 dark:bg-amber-800 rounded-full flex items-center justify-center">
                      <svg className="w-5 h-5 text-amber-600 dark:text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-amber-800 dark:text-amber-200">No Grade Information Found</h3>
                  </div>
                  <p className="text-amber-700 dark:text-amber-300">
                    {result.message || 'No production data found matching the specified parameters.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Help Section */}
        <div className="mt-8 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-800 dark:text-blue-200 mb-3">How to Use</h3>
          <ul className="space-y-2 text-blue-700 dark:text-blue-300 text-sm">
            <li className="flex items-start gap-2">
              <span className="text-blue-500 dark:text-blue-400 mt-0.5">•</span>
              <span>Select the flavour from the dropdown list</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-500 dark:text-blue-400 mt-0.5">•</span>
              <span>Enter the batch number exactly as it appears on the product</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-500 dark:text-blue-400 mt-0.5">•</span>
              <span>Select the production date and time</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-500 dark:text-blue-400 mt-0.5">•</span>
              <span>Click &quot;Check Grade&quot; to search for grade information</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}