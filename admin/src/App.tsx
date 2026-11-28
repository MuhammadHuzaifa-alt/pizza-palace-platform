import AppRoutes from "./routes/AppRoutes";

import "./styles/variables.css";
import "./styles/global.css";
import "./styles/admin.css";

function App() {
  return (
    <div className="admin-app">
      <AppRoutes />
    </div>
  );
}

export default App;