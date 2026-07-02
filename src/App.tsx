import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import PhoneFrame from "./components/PhoneFrame";
import AuthShell from "./components/AuthShell";
import Login from "./pages/Login";
import Home from "./pages/Home";
import Studies from "./pages/Studies";
import Connect from "./pages/Connect";
import About from "./pages/About";

function App() {
  const [authed, setAuthed] = useState(false);

  if (!authed) {
    return (
      <AuthShell>
        <Login onComplete={() => setAuthed(true)} />
      </AuthShell>
    );
  }

  return (
    <BrowserRouter>
      <PhoneFrame>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/studies" element={<Studies />} />
          <Route path="/connect" element={<Connect />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </PhoneFrame>
    </BrowserRouter>
  );
}

export default App;
