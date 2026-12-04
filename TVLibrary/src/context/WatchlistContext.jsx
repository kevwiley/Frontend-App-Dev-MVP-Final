import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { updateUserWatchlist } from "../services/authService";

const WatchlistContext = createContext();

export function WatchlistProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const [watchlist, setWatchlist] = useState([]);
  const [selectedShow, setSelectedShow] = useState(null);

  //load current user's watchlist when their account changes
  useEffect(() => {
    if (isAuthenticated && user) {
      setWatchlist(user.watchlist || []);
    } else {
      setWatchlist([]);
    }

    setSelectedShow(null);
  }, [user?.id, isAuthenticated]);

  //add or remove a show from current user's watchlist
  function toggleWatchlist(show) {
    if (!isAuthenticated || !user) return;

    const alreadyAdded = watchlist.some(
      (item) => item.id === show.id
    );

    const updatedWatchlist = alreadyAdded
      ? watchlist.filter((item) => item.id !== show.id)
      : [...watchlist, show];

    setWatchlist(updatedWatchlist);

    //save updated list to this user's account.
    updateUserWatchlist(user.id, updatedWatchlist);
  }

  function isInWatchlist(showId) {
    return watchlist.some((show) => show.id === showId);
  }

  function openShowDetails(show) {
    setSelectedShow(show);
  }

  function closeShowDetails() {
    setSelectedShow(null);
  }

  return (
    <WatchlistContext.Provider
      value={{
        watchlist,
        toggleWatchlist,
        isInWatchlist,
        selectedShow,
        openShowDetails,
        closeShowDetails,
      }}
    >
      {children}
    </WatchlistContext.Provider>
  );
}

export function useWatchlist() {
  return useContext(WatchlistContext);
}
