
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Home from "./pages/Home";
import ProtectedRoute from "./components/ProtectedRoute";
import { Toaster } from "react-hot-toast";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import LiveSessionsPage from "./pages/LiveSessions";
import SessionDetailsPage from "./pages/sessionDetailPage";
import LiveSessionView from "./pages/LiveSessionView";
function App() {
  // Initialize React Query's QueryClient
  const queryClient = new QueryClient();
  return (
    <QueryClientProvider client={queryClient}>
      <Toaster
        position="top-center"
        reverseOrder={false}
      />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />

          <Route
            path="/home"
            element={
              <Home />
            }
          />
          <Route
            path="/live"
            element={
              <LiveSessionsPage />
            }
          />
          <Route
            path="/live/:id"
            element={
              <SessionDetailsPage />
            }
          />
          <Route
            path="/live/:id/join"
            element={<LiveSessionView />}
          />

        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;

//  <ProtectedRoute>
//               <Home />
//             </ProtectedRoute>