import { BrowserRouter, Routes, Route } from "react-router-dom";
import PhoneFrame from "./components/PhoneFrame";
import Home from "./pages/Home";
import Studies from "./pages/Studies";
import StudySignup from "./pages/StudySignup";
import Connect from "./pages/Connect";
import ServeSignup from "./pages/ServeSignup";
import About from "./pages/About";

function App() {
  return (
    <BrowserRouter>
      <PhoneFrame>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/studies" element={<Studies />} />
          <Route path="/studies/:groupId" element={<StudySignup />} />
          <Route path="/connect" element={<Connect />} />
          <Route path="/serve/:teamId" element={<ServeSignup />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </PhoneFrame>
    </BrowserRouter>
  );
}

export default App;
