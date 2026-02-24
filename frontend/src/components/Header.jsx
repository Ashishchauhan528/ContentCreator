import { useContext } from "react";
import { ThemeContext } from "./ThemeContext";
import { Link } from "react-router-dom";

function Header() {
  const { theme, toggleTheme } = useContext(ThemeContext);

  return (
    <header
      style={{
        padding: "15px 40px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: theme === "light" ? "#f0f0f0" : "#333",
        color: theme === "light" ? "#333" : "#f0f0f0"
      }}
    >
      <h2>Full Stack App</h2>

      <div style={{ display: "flex", gap: "20px", alignItems: "center" }}>
        <Link to="/login">Login</Link>
        <Link to="/signup">Signup</Link>
        <Link to="/chat">Chat</Link>

        <button
          onClick={toggleTheme}
          style={{
            padding: "8px 15px",
            cursor: "pointer"
          }}
        >
          {theme === "light" ? "Dark" : "Light"}
        </button>
      </div>
    </header>
  );
}

export default Header;