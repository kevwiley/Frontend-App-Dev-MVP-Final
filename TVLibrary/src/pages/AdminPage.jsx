import { useState } from "react";
import { getAllUsers } from "../services/authService";

function AdminPage() {
  const [users] = useState(() => getAllUsers());
  const [selectedUser, setSelectedUser] = useState(null);

  return (
    <main className="admin-page">
      <div className="admin-header">
        <p className="eyebrow">ADMINISTRATION</p>
        <h1>Admin Dashboard</h1>
        <p>
          View registered users and inspect their personal TVLibrary lists.
        </p>
      </div>

      <section className="admin-section">
        <h2>Registered Users</h2>

        <p className="admin-count">
          Total accounts: {users.length}
        </p>

        {users.length === 0 ? (
          <p>No registered users found.</p>
        ) : (
          <div className="admin-user-list">
            {users.map((user) => (
              <div className="admin-user-card" key={user.id}>
                <div className="admin-user-info">
                  <h3>{user.username}</h3>
                  <span className={`admin-role ${user.role}`}>
                    {user.role}
                  </span>
                </div>

                <div className="admin-user-stats">
                  <span>
                    Watchlist: {user.watchlist.length}
                  </span>
                  <span>
                    Following: {user.followedActors.length}
                  </span>
                </div>

                <button
                  className="admin-view-button"
                  onClick={() =>
                    setSelectedUser(
                      selectedUser?.id === user.id ? null : user
                    )
                  }
                >
                  {selectedUser?.id === user.id
                    ? "Hide Details"
                    : "View Details"}
                </button>

                {selectedUser?.id === user.id && (
                  <div className="admin-user-details">
                    <div>
                      <h4>Watchlist</h4>

                      {user.watchlist.length === 0 ? (
                        <p>This user has no saved shows.</p>
                      ) : (
                        <ul>
                          {user.watchlist.map((show) => (
                            <li key={show.id}>
                              {show.name || show.title}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div>
                      <h4>Following</h4>

                      {user.followedActors.length === 0 ? (
                        <p>This user is not following any actors.</p>
                      ) : (
                        <ul>
                          {user.followedActors.map((actor) => (
                            <li key={actor.id}>
                              {actor.name}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminPage;
