// Cache management utilities
export const CACHE_DURATION = {
  MASTER_DATA: 4 * 60 * 60 * 1000, // 4 hours
  USER_DATA: 30 * 60 * 1000,       // 30 minutes
  DRAFT_DATA: 7 * 24 * 60 * 60 * 1000 // 7 days
};

export const CacheManager = {
  set: function(key, data, duration) {
    if (typeof window === 'undefined') return false;
    
    duration = duration || CACHE_DURATION.MASTER_DATA;
    try {
      const cacheItem = {
        data: data,
        timestamp: Date.now(),
        expires: Date.now() + duration
      };
      localStorage.setItem(key, JSON.stringify(cacheItem));
      return true;
    } catch (e) {
      console.warn('Failed to cache ' + key + ':', e);
      return false;
    }
  },

  get: function(key, maxAge) {
    if (typeof window === 'undefined') return null;
    
    try {
      const cached = localStorage.getItem(key);
      if (!cached) return null;

      const cacheItem = JSON.parse(cached);
      const now = Date.now();
      
      if (cacheItem.expires && now > cacheItem.expires) {
        localStorage.removeItem(key);
        return null;
      }

      if (maxAge && (now - cacheItem.timestamp > maxAge)) {
        return null;
      }

      return cacheItem.data;
    } catch (e) {
      console.warn('Failed to load cache ' + key + ':', e);
      if (typeof window !== 'undefined') {
        localStorage.removeItem(key);
      }
      return null;
    }
  },

  isValid: function(key, maxAge) {
    const cached = this.get(key, maxAge);
    return cached !== null;
  },

  remove: function(key) {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(key);
  },

  clear: function() {
    if (typeof window === 'undefined') return;
    const keys = Object.keys(localStorage);
    keys.forEach(function(key) {
      if (key.startsWith('suqcd_')) {
        localStorage.removeItem(key);
      }
    });
  }
};