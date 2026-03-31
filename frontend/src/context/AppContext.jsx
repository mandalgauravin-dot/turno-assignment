import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { bookmarksApi } from '../services/api';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [bookmarks, setBookmarks] = useState([]);
  const [bookmarkIds, setBookmarkIds] = useState(new Set());
  const [loading, setLoading] = useState(false);

  const fetchBookmarks = useCallback(async () => {
    try {
      setLoading(true);
      const res = await bookmarksApi.getAll();
      setBookmarks(res.data);
      setBookmarkIds(new Set(res.data.map((b) => b.vehicle_id)));
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookmarks();
  }, [fetchBookmarks]);

  const toggleBookmark = async (vehicleId) => {
    if (bookmarkIds.has(vehicleId)) {
      const bm = bookmarks.find((b) => b.vehicle_id === vehicleId);
      if (bm) {
        await bookmarksApi.remove(bm.id);
        await fetchBookmarks();
      }
    } else {
      await bookmarksApi.create(vehicleId);
      await fetchBookmarks();
    }
  };

  const isBookmarked = (vehicleId) => bookmarkIds.has(vehicleId);

  return (
    <AppContext.Provider value={{ bookmarks, toggleBookmark, isBookmarked, loading, fetchBookmarks }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
