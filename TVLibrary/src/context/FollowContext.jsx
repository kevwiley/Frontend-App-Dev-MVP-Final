import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { updateUserFollowedActors } from "../services/authService";

const FollowContext = createContext();

export function FollowProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const [followedActors, setFollowedActors] = useState([]);

  //load current user's followed actors when their account changes
  useEffect(() => {
    if (isAuthenticated && user) {
      setFollowedActors(user.followedActors || []);
    } else {
      setFollowedActors([]);
    }
  }, [user?.id, isAuthenticated]);

  //follow or unfollow an actor
  function toggleFollow(actor) {
    if (!isAuthenticated || !user) return;

    const alreadyFollowing = followedActors.some(
      (item) => item.id === actor.id
    );

    const updatedFollowedActors = alreadyFollowing
      ? followedActors.filter((item) => item.id !== actor.id)
      : [...followedActors, actor];

    setFollowedActors(updatedFollowedActors);

    //save the updated list to user's account
    updateUserFollowedActors(user.id, updatedFollowedActors);
  }

  function isFollowing(actorId) {
    return followedActors.some((actor) => actor.id === actorId);
  }

  return (
    <FollowContext.Provider
      value={{
        followedActors,
        toggleFollow,
        isFollowing,
      }}
    >
      {children}
    </FollowContext.Provider>
  );
}

export function useFollow() {
  return useContext(FollowContext);
}
