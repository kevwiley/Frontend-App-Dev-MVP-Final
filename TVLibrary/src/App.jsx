import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { WatchlistProvider } from "./context/WatchlistContext";
import { FollowProvider } from "./context/FollowContext";

import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

import HomePage from "./pages/HomePage";
import ExplorePage from "./pages/ExplorePage";
import GenresPage from "./pages/GenresPage";
import GenreShowsPage from "./pages/GenreShowsPage";
import ActorsPage from "./pages/ActorsPage";
import WatchlistPage from "./pages/WatchlistPage";
import FollowingPage from "./pages/FollowingPage";
import RegisterPage from "./pages/RegisterPage";
import LoginPage from "./pages/LoginPage";
import NotFoundPage from "./pages/NotFoundPage";
import AdminPage from "./pages/AdminPage";
import AdminSetupPage from "./pages/AdminSetupPage";

function App() {
  return (
    <AuthProvider>
      <WatchlistProvider>
        <FollowProvider>
          <BrowserRouter>
            <Layout>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/explore" element={<ExplorePage />} />
                <Route path="/genres" element={<GenresPage />} />
                <Route path="/genres/:genreId" element={<GenreShowsPage />} />
                <Route path="/actors" element={<ActorsPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/login" element={<LoginPage />} />
                {/* Protected Routes */}
                <Route path="/watchlist" element={<ProtectedRoute><WatchlistPage /></ProtectedRoute>} />
                <Route path="/following" element={<ProtectedRoute><FollowingPage /></ProtectedRoute> } />
                <Route path="/admin-setup" element={<AdminSetupPage />} />
                <Route path="/admin" element={<ProtectedRoute requireAdmin={true}><AdminPage /></ProtectedRoute>}/>
                {/* Not Found */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Layout>
          </BrowserRouter>
        </FollowProvider>
      </WatchlistProvider>
    </AuthProvider>
  );
}

export default App;