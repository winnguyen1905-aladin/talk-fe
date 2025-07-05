import React from "react";
import { useRoutes } from "react-router-dom";
import { appRoutes } from "./routes/routes";
import { AuthProvider } from "./hook/AuthContext";
import "./App.css";

/**
 * Main App component that handles routing and provides authentication context
 * @returns The main application component
 */
function App(): JSX.Element {
  const routes = useRoutes(appRoutes);
  
  return (
    <AuthProvider>
      {routes}
    </AuthProvider>
  );
}

export default App;
