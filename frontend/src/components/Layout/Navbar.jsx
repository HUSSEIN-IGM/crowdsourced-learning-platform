// frontend/src/components/Layout/Navbar.jsx
import React from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

const Navbar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const isActive = (path) => location.pathname === path

  return (
    <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
              <span className="text-white font-bold text-lg">LT</span>
            </div>
            <div>
              <span className="font-bold text-2xl bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                LearnTogether
              </span>
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-4">
            <Link 
              to="/learning-paths" 
              className={`px-4 py-2 rounded-lg font-semibold transition-all duration-300 ${
                isActive('/learning-paths') 
                  ? 'bg-indigo-100 text-indigo-700 shadow-inner' 
                  : 'text-gray-600 hover:text-indigo-600 hover:bg-gray-100'
              }`}
            >
              📚 Learning Paths
            </Link>
            <Link 
              to="/leaderboard" 
              className={`px-4 py-2 rounded-lg font-semibold transition-all duration-300 ${
                isActive('/leaderboard') 
                  ? 'bg-green-100 text-green-700 shadow-inner' 
                  : 'text-gray-600 hover:text-green-600 hover:bg-gray-100'
              }`}
            >
              🏆 Leaderboard
            </Link>
            <Link 
              to="/challenges" 
              className={`px-4 py-2 rounded-lg font-semibold transition-all duration-300 ${
                isActive('/challenges') 
                  ? 'bg-yellow-100 text-yellow-700 shadow-inner' 
                  : 'text-gray-600 hover:text-yellow-600 hover:bg-gray-100'
              }`}
            >
              🎯 Challenges
            </Link>
            
            {/* Show admin links only to admins */}
            {user?.role === 'admin' && (
              <Link 
                to="/admin" 
                className={`px-4 py-2 rounded-lg font-semibold transition-all duration-300 ${
                  isActive('/admin') 
                    ? 'bg-red-100 text-red-700 shadow-inner' 
                    : 'text-gray-600 hover:text-red-600 hover:bg-gray-100'
                }`}
              >
                ⚙️ Admin
              </Link>
            )}
            
            {/* Show create path to admins and contributors */}
            {(user?.role === 'admin' || user?.role === 'contributor') && (
              <Link 
                to="/create-path" 
                className={`px-4 py-2 rounded-lg font-semibold transition-all duration-300 ${
                  isActive('/create-path') 
                    ? 'bg-green-100 text-green-700 shadow-inner' 
                    : 'text-gray-600 hover:text-green-600 hover:bg-gray-100'
              }`}
              >
                ➕ Create Path
              </Link>
            )}
          </div>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <Link 
                  to="/profile" 
                  className="flex items-center space-x-3 bg-gradient-to-r from-indigo-50 to-purple-50 px-4 py-2 rounded-xl border border-indigo-100 hover:shadow-md transition-all duration-300"
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center shadow-md">
                    <span className="text-white text-sm font-bold">
                      {user.username?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="hidden sm:block">
                    <div className="text-sm font-semibold text-gray-900">{user.username}</div>
                    <div className="flex items-center space-x-1">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-xs text-green-600 font-medium">Level {user.level}</span>
                    </div>
                  </div>
                </Link>
                <button
                  onClick={handleLogout}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-semibold transition-colors duration-300 border border-gray-200"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <Link 
                  to="/login" 
                  className="text-gray-600 hover:text-indigo-600 font-semibold px-4 py-2 rounded-lg hover:bg-gray-100 transition-all duration-300"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white px-6 py-2 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar