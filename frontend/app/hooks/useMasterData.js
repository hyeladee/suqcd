'use client';

import { useState, useEffect } from 'react';
import { fetchFromAPIWithAuth } from '../utils/auth';
import { CacheManager, CACHE_DURATION } from '../utils/cache';

// API Endpoints
const API_ENDPOINTS = {
  grades: '/api/trace/grades/',
  lines: '/api/trace/lines/',
  truckTypes: '/api/trace/truck-types/',
  flavours: '/api/trace/flavours/',
  states: '/api/trace/states/',
};

const CACHE_KEY = 'suqcd_master_data_cache';

export function useMasterData() {
  const [masterData, setMasterData] = useState({
    grades: [],
    lines: [],
    truckTypes: [],
    flavours: [],
    states: [],
    gradesById: {},
    linesById: {},
    truckTypesById: {},
    flavoursById: {},
    statesById: {}
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMasterData();
  }, []);

  const loadMasterData = async () => {
    try {
      // Check cache first
      const cached = CacheManager.get(CACHE_KEY);
      if (cached) {
        setMasterData(cached);
        setLoading(false);
        return;
      }

      const [gradesRes, linesRes, truckTypesRes, flavoursRes, statesRes] = await Promise.all([
        fetchFromAPIWithAuth(API_ENDPOINTS.grades),
        fetchFromAPIWithAuth(API_ENDPOINTS.lines),
        fetchFromAPIWithAuth(API_ENDPOINTS.truckTypes),
        fetchFromAPIWithAuth(API_ENDPOINTS.flavours),
        fetchFromAPIWithAuth(API_ENDPOINTS.states)
      ]);

      const normalize = (data) => Array.isArray(data) ? data : (data && Array.isArray(data.results) ? data.results : []);

      const normalizedGrades = normalize(gradesRes);
      const normalizedLines = normalize(linesRes);
      const normalizedTruckTypes = normalize(truckTypesRes);
      const normalizedFlavours = normalize(flavoursRes);
      const normalizedStates = normalize(statesRes);

      const processedData = {
        grades: normalizedGrades,
        lines: normalizedLines,
        truckTypes: normalizedTruckTypes,
        flavours: normalizedFlavours,
        states: normalizedStates,
        // Create lookup objects for direct access
        gradesById: normalizedGrades.reduce((acc, item) => { acc[item.id] = item; return acc; }, {}),
        linesById: normalizedLines.reduce((acc, item) => { acc[item.id] = item; return acc; }, {}),
        truckTypesById: normalizedTruckTypes.reduce((acc, item) => { acc[item.id] = item; return acc; }, {}),
        flavoursById: normalizedFlavours.reduce((acc, item) => { acc[item.id] = item; return acc; }, {}),
        statesById: normalizedStates.reduce((acc, item) => { acc[item.id] = item; return acc; }, {})
      };
      
      // Cache the data
      CacheManager.set(CACHE_KEY, processedData, CACHE_DURATION.MASTER_DATA);
      
      setMasterData(processedData);
    } catch (error) {
      console.error('Failed to load master data:', error);
    } finally {
      setLoading(false);
    }
  };

  return { masterData, loading, reload: loadMasterData };
}