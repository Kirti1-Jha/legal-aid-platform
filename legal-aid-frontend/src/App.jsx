import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import LoginPage    from "./pages/LoginPage"
import DashboardPage from "./pages/DashboardPage"
import UploadPage   from "./pages/UploadPage"
import ResultPage   from "./pages/ResultPage"
import AssistantPage from "./pages/AssistantPage"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"          element={<Navigate to="/login" />} />
        <Route path="/login"     element={<LoginPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/upload"    element={<UploadPage />} />
        <Route path="/result"    element={<ResultPage />} />
        <Route path="/assistant" element={<AssistantPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
