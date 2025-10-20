// frontend/src/App.jsx
import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import Navbar from './components/Layout/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import LearningPaths from './pages/LearningPaths'
import LearningPathDetail from './pages/LearningPathDetail'
import Profile from './pages/Profile'
import Leaderboard from './pages/Leaderboard'
import ModuleDetail from './pages/ModuleDetail'
import Admin from './pages/Admin'
import CreatePath from './pages/CreatePath'
import Quiz from './pages/Quiz'
import Challenges from './pages/Challenges'



function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/learning-paths" element={<LearningPaths />} />
            <Route path="/learning-paths/:id" element={<LearningPathDetail />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/modules/:moduleId" element={<ModuleDetail />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/create-path" element={<CreatePath />} />
            <Route path="/quiz/:moduleId" element={<Quiz />} />
            <Route path="/challenges" element={<Challenges />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  )
}

export default App