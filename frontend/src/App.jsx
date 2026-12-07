import { AuthProvider, useAuth } from "./context/AuthContext";
import AuthPage from "./pages/AuthPage.jsx";
import Dashboard from "./components/Dashboard";

// function AppContent() {
//   const { user, loading } = useAuth();

//   if (loading) {
//     return <div className="app-loading">Getting your workspace ready...</div>;
//   }

//   return user ? <Dashboard /> : <AuthPage />;
// }

// export default function App() {
//   return (
//     <AuthProvider>
//       <AppContent />
//     </AuthProvider>
//   );
// }

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;
  return user ? <Dashboard /> : <AuthPage />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}