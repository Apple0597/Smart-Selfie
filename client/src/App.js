// App.js
import { BrowserRouter as Router, Routes, Route, NavLink } from "react-router-dom";
import { FaHome, FaImages, FaCog } from "react-icons/fa";
import Home from "./pages/Home";
import Start from "./pages/Start";
import Gallery from "./pages/Gallery";
import Settings from "./pages/Settings";
import "./App.css";
import bgSvg from "./assets/bg.svg";
import LogoIcon from "./assets/logo.svg";

function App() {
  return (
    <Router>
      <div
        style={{
          minHeight: "100vh",
          backgroundImage: `url(${bgSvg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          fontFamily: "BitcountGrid, sans-serif",
        }}
      >
        {/* Branding (top-left corner) */}
        <div
          style={{
            position: "fixed",
            top: "15px",
            left: "20px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            color: "white",
            fontWeight: "bold",
            zIndex: 1000,
            fontFamily: "BitcountGrid, sans-serif",
          }}
        >
          <img
            src={LogoIcon}
            alt="Smilage Logo"
            style={{ width: "40px", height: "40px", borderRadius: "50%" }}
          />
          <span style={{ marginTop: "5px" }}>Smilage</span>
        </div>

        {/* Routes */}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/start" element={<Start />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>

        {/* Bottom Navigation */}
        <div className="bottom-nav">
          <NavLink to="/" end>
            <FaHome size={20} />
            Home
          </NavLink>
          <NavLink to="/gallery">
            <FaImages size={20} />
            Gallery
          </NavLink>
          <NavLink to="/settings">
            <FaCog size={20} />
            Settings
          </NavLink>
        </div>
      </div>
    </Router>
  );
}

export default App;
