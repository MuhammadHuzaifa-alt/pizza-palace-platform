import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import AppRoutes from "./Routes/AppRoutes";

import CartDrawer from "./components/layout/CartDrawer";

import "./App.css";

function App() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "auto",
    });
  }, [location.pathname]);

  return (
    <div className="app">
      <main className="app-main">
        <AppRoutes />
      </main>

      <CartDrawer />
    </div>
  );
}

export default App;