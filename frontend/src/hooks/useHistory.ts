import { useState, useEffect } from "react";
import axios from "axios";
import { IDrama } from "../types";


export function useHistory(selectedCategory: string = "All") {
  const [dramas, setDramas] = useState<IDrama[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(0);

  const fetchHistory = async (pageNum: number = 1, append: boolean = false) => {
    setIsLoading(true);
    try {
      const response = await axios.get("/api/drama/history", {
        params: {
          page: pageNum,
          limit: 12,
          category: selectedCategory
        }
      });
      
      const { dramas: fetchedDramas, hasMore: moreAvailable, total: totalCount } = response.data;
      
      if (append) {
        setDramas((prev) => [...prev, ...fetchedDramas]);
      } else {
        setDramas(fetchedDramas);
      }
      
      setPage(pageNum);
      setHasMore(moreAvailable);
      setTotal(totalCount);
    } catch (err) {
      console.error("Error fetching history:", err);

    } finally {
      setIsLoading(false);
    }
  };

  // Re-fetch on category changes
  useEffect(() => {
    fetchHistory(1, false);
  }, [selectedCategory]);

  const loadMore = () => {
    if (!isLoading && hasMore) {
      fetchHistory(page + 1, true);
    }
  };

  const deleteDrama = async (id: string) => {
    try {
      await axios.delete(`/api/drama/${id}`);
      setDramas((prev) => prev.filter((d) => d.id !== id));
      setTotal((t) => Math.max(0, t - 1));

    } catch (err) {
      console.error("Error deleting drama:", err);

    }
  };

  const clearAllHistory = async () => {
    try {
      await axios.delete("/api/drama");
      setDramas([]);
      setTotal(0);
      setHasMore(false);

    } catch (err) {
      console.error("Error clearing history:", err);

    }
  };

  return {
    dramas,
    isLoading,
    hasMore,
    total,
    loadMore,
    deleteDrama,
    clearAllHistory,
    refreshHistory: () => fetchHistory(1, false)
  };
}
