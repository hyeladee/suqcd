// Master Data hook with enhanced caching

function useMasterData() {
    const [masterData, setMasterData] = React.useState({
        grades: [],
        lines: [],
        truckTypes: [],
        flavours: [],
        states: []
    });
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState(null);

    // Cache key for master data
    const CACHE_KEY = 'suqcd_master_data_cache';

    const loadMasterData = async (forceRefresh = false) => {
        try {
            setLoading(true);
            setError(null);

            // Check localStorage cache first (unless forcing refresh)
            if (!forceRefresh) {
                const cached = window.SUQCD_API.CacheManager.get(CACHE_KEY);
                if (cached) {
                    setMasterData(cached);
                    setLoading(false);
                    return cached;
                }
            }

            // Fetch fresh data from API
            const [gradesRes, linesRes, truckTypesRes, flavoursRes, statesRes] = await Promise.all([
                window.SUQCD_API.fetchFromAPIWithAuth(window.SUQCD_API_ENDPOINTS.grades),
                window.SUQCD_API.fetchFromAPIWithAuth(window.SUQCD_API_ENDPOINTS.lines),
                window.SUQCD_API.fetchFromAPIWithAuth(window.SUQCD_API_ENDPOINTS.truckTypes),
                window.SUQCD_API.fetchFromAPIWithAuth(window.SUQCD_API_ENDPOINTS.flavours),
                window.SUQCD_API.fetchFromAPIWithAuth(window.SUQCD_API_ENDPOINTS.states)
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
            window.SUQCD_API.CacheManager.set(CACHE_KEY, processedData);
            
            setMasterData(processedData);
            return processedData;
        } catch (error) {
            console.error('Failed to load master data:', error);
            setError(error);
            window.SUQCD_API.showGlobalApiError('Failed to load master data');
        } finally {
            setLoading(false);
        }
    };

    // Background refresh function
    const backgroundRefresh = React.useCallback(async () => {
        try {
            console.log('Background refresh of master data...');
            await loadMasterData(true);
        } catch (error) {
            console.warn('Background refresh failed:', error);
        }
    }, []);

    // Load data on mount
    React.useEffect(() => {
        loadMasterData();
    }, []);

    // Auto-refresh master data in background when app becomes active
    React.useEffect(() => {
        const handleVisibilityChange = () => {
            if (!document.hidden) {
                // Check if data is older than 1 hour
                const cached = localStorage.getItem(CACHE_KEY);
                if (cached) {
                    try {
                        const cacheItem = JSON.parse(cached);
                        const ageHours = (Date.now() - cacheItem.timestamp) / (1000 * 60 * 60);
                        if (ageHours > 1) {
                            setTimeout(backgroundRefresh, 1000); // Delay to avoid blocking UI
                        }
                    } catch (e) {
                        console.warn('Failed to check cache age:', e);
                    }
                }
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
    }, [backgroundRefresh]);

    return { 
        masterData, 
        loading, 
        error,
        refresh: () => loadMasterData(true),
        backgroundRefresh
    };
}

// Expose globally
window.SUQCD_HOOKS = window.SUQCD_HOOKS || {};
window.SUQCD_HOOKS.useMasterData = useMasterData;