import { useState, useEffect } from 'react';
import { fetchFromAPIWithAuth } from '@/lib/api';

// API endpoints
const API_ENDPOINTS = {
  grades: '/api/trace/grades/',
  lines: '/api/trace/lines/',
  flavours: '/api/trace/flavours/',
  containers: '/api/trace/containers/',
  sizes: '/api/trace/sizes/',
  states: '/api/trace/states/',
  truckTypes: '/api/trace/truck-types/',
};

export interface Grade {
  id: number;
  grade: string;
  name: string;
}

export interface Line {
  id: number;
  line: string;
}

export interface Flavour {
  id: number;
  flavour: string;
  sugar: boolean;
  container_code?: string;
  container?: {
    container?: string;
  };
  display_name?: string;
}

export interface Container {
  id: number;
  container: string;
}

export interface Size {
  id: number;
  size: string;
}

export interface State {
  id: number;
  state: string;
}

export interface TruckType {
  id: number;
  truck_type: string;
}

export interface MasterData {
  grades: Grade[];
  lines: Line[];
  flavours: Flavour[];
  containers: Container[];
  sizes: Size[];
  states: State[];
  truckTypes: TruckType[];
  // Create lookup objects for direct access
  gradesById: Record<number, Grade>;
  linesById: Record<number, Line>;
  flavoursById: Record<number, Flavour>;
  containersById: Record<number, Container>;
  sizesById: Record<number, Size>;
  statesById: Record<number, State>;
  truckTypesById: Record<number, TruckType>;
}

// Enhanced cache for master data with localStorage persistence
const masterDataCache = {
  data: null as MasterData | null,
  timestamp: null as number | null,

  isValid: function() {
    return this.data && this.timestamp && (Date.now() - this.timestamp < 60 * 60 * 1000); // 1 hour
  },

  save: function() {
    if (this.data && this.timestamp) {
      try {
        localStorage.setItem('suqcd_master_data_cache', JSON.stringify({
          data: this.data,
          timestamp: this.timestamp
        }));
      } catch (e) {
        console.warn('Failed to save master data to localStorage:', e);
      }
    }
  },

  load: function() {
    try {
      const cached = localStorage.getItem('suqcd_master_data_cache');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed.data && parsed.timestamp && (Date.now() - parsed.timestamp < 60 * 60 * 1000)) {
          this.data = parsed.data;
          this.timestamp = parsed.timestamp;
          return true;
        }
      }
    } catch (e) {
      console.warn('Failed to load master data from localStorage:', e);
      localStorage.removeItem('suqcd_master_data_cache');
    }
    return false;
  },

  clear: function() {
    this.data = null;
    this.timestamp = null;
    localStorage.removeItem('suqcd_master_data_cache');
  }
};

export function useMasterData() {
  const [masterData, setMasterData] = useState<MasterData>({
    grades: [],
    lines: [],
    flavours: [],
    containers: [],
    sizes: [],
    states: [],
    truckTypes: [],
    gradesById: {},
    linesById: {},
    flavoursById: {},
    containersById: {},
    sizesById: {},
    statesById: {},
    truckTypesById: {}
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMasterData = async () => {
      try {
        // Check localStorage cache first
        if (masterDataCache.load() && masterDataCache.isValid()) {
          console.log('Loading master data from cache');
          setMasterData(masterDataCache.data!);
          setLoading(false);
          return;
        }

        console.log('Loading master data from API...');
        const [gradesRes, linesRes, flavoursRes, containersRes, sizesRes, statesRes, truckTypesRes] = await Promise.all([
          fetchFromAPIWithAuth(API_ENDPOINTS.grades),
          fetchFromAPIWithAuth(API_ENDPOINTS.lines),
          fetchFromAPIWithAuth(API_ENDPOINTS.flavours),
          fetchFromAPIWithAuth(API_ENDPOINTS.containers),
          fetchFromAPIWithAuth(API_ENDPOINTS.sizes),
          fetchFromAPIWithAuth(API_ENDPOINTS.states),
          fetchFromAPIWithAuth(API_ENDPOINTS.truckTypes)
        ]);

        console.log('Master data API responses:', {
          grades: gradesRes,
          lines: linesRes,
          flavours: flavoursRes,
          containers: containersRes,
          sizes: sizesRes,
          states: statesRes,
          truckTypes: truckTypesRes
        });

        const normalize = (data: any) => Array.isArray(data) ? data : (data && Array.isArray(data.results) ? data.results : []);

        const normalizedGrades = normalize(gradesRes);
        const normalizedLines = normalize(linesRes);
        const normalizedFlavours = normalize(flavoursRes);
        const normalizedContainers = normalize(containersRes);
        const normalizedSizes = normalize(sizesRes);
        const normalizedStates = normalize(statesRes);
        const normalizedTruckTypes = normalize(truckTypesRes);

        console.log('Normalized master data:', {
          grades: normalizedGrades,
          lines: normalizedLines,
          flavours: normalizedFlavours,
          containers: normalizedContainers,
          sizes: normalizedSizes,
          states: normalizedStates,
          truckTypes: normalizedTruckTypes
        });

        const processedData: MasterData = {
          grades: normalizedGrades,
          lines: normalizedLines,
          flavours: normalizedFlavours,
          containers: normalizedContainers,
          sizes: normalizedSizes,
          states: normalizedStates,
          truckTypes: normalizedTruckTypes,
          // Create lookup objects for direct access
          gradesById: normalizedGrades.reduce((acc: Record<number, Grade>, item: Grade) => { acc[item.id] = item; return acc; }, {}),
          linesById: normalizedLines.reduce((acc: Record<number, Line>, item: Line) => { acc[item.id] = item; return acc; }, {}),
          flavoursById: normalizedFlavours.reduce((acc: Record<number, Flavour>, item: Flavour) => { acc[item.id] = item; return acc; }, {}),
          containersById: normalizedContainers.reduce((acc: Record<number, Container>, item: Container) => { acc[item.id] = item; return acc; }, {}),
          sizesById: normalizedSizes.reduce((acc: Record<number, Size>, item: Size) => { acc[item.id] = item; return acc; }, {}),
          statesById: normalizedStates.reduce((acc: Record<number, State>, item: State) => { acc[item.id] = item; return acc; }, {}),
          truckTypesById: normalizedTruckTypes.reduce((acc: Record<number, TruckType>, item: TruckType) => { acc[item.id] = item; return acc; }, {})
        };

        // Cache the data in memory and localStorage
        masterDataCache.data = processedData;
        masterDataCache.timestamp = Date.now();
        masterDataCache.save();

        setMasterData(processedData);
      } catch (error) {
        console.error('Failed to load master data:', error);
        // Show error via global error handling (already handled by fetchFromAPIWithAuth)
      } finally {
        setLoading(false);
      }
    };

    loadMasterData();
  }, []);

  return { masterData, loading };
}