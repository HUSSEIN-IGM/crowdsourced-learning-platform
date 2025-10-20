// frontend/src/pages/Profile.jsx
import React, { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { api } from '../services/api'

const Profile = () => {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      loadProfile()
    }
  }, [user])

  const loadProfile = async () => {
    try {
      const data = await api.getProfile()
      setProfile(data)
    } catch (error) {
      console.error('Error loading profile:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
          </div>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Please sign in to view your profile</h1>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-gray-900 mb-8">Your Profile</h1>

      {/* User Info Card */}
      <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
        <div className="flex items-center mb-6">
          <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center text-2xl font-bold text-indigo-600 mr-6">
            {user.username?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{user.username}</h2>
            <p className="text-gray-600">{user.email}</p>
            <div className="flex items-center space-x-4 mt-2">
              <span className="bg-blue-100 text-blue-800 text-sm font-medium px-3 py-1 rounded-full">
                {user.role}
              </span>
              <span className="bg-green-100 text-green-800 text-sm font-medium px-3 py-1 rounded-full">
                Level {user.level}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-indigo-600">{user.points}</div>
            <div className="text-gray-600 text-sm">Points</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">{user.xp}</div>
            <div className="text-gray-600 text-sm">XP</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600">
              {profile?.stats.completed_modules || 0}
            </div>
            <div className="text-gray-600 text-sm">Modules Completed</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-yellow-600">
              {profile?.stats.badges_earned || 0}
            </div>
            <div className="text-gray-600 text-sm">Badges Earned</div>
          </div>
        </div>
      </div>

      {/* Progress Section */}
      <div className="bg-white rounded-xl shadow-lg p-8">
        <h3 className="text-2xl font-bold text-gray-900 mb-6">Your Learning Journey</h3>
        
        <div className="space-y-6">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-700 font-medium">Current Level</span>
              <span className="text-indigo-600 font-bold">Level {user.level}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className="bg-indigo-600 h-3 rounded-full transition-all duration-500"
                style={{ width: `${(user.xp % 100)}%` }}
              ></div>
            </div>
            <div className="text-right text-sm text-gray-500 mt-1">
              {user.xp % 100}/100 XP to next level
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-indigo-50 rounded-lg p-4">
              <h4 className="font-semibold text-indigo-900 mb-2">Recent Achievements</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">🎯</span>
                  <div>
                    <div className="font-medium text-gray-900">First Steps</div>
                    <div className="text-sm text-gray-600">Complete your first module</div>
                  </div>
                </div>
                {profile?.stats.completed_modules >= 1 && (
                  <div className="flex items-center space-x-3 opacity-100">
                    <span className="text-2xl">⭐</span>
                    <div>
                      <div className="font-medium text-gray-900">Module Master</div>
                      <div className="text-sm text-gray-600">Complete 5 modules</div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-green-50 rounded-lg p-4">
              <h4 className="font-semibold text-green-900 mb-2">Quick Actions</h4>
              <div className="space-y-2">
                <button className="w-full text-left p-3 bg-white rounded-lg border border-green-200 hover:border-green-300 transition-colors">
                  <div className="font-medium text-gray-900">Continue Learning</div>
                  <div className="text-sm text-gray-600">Pick up where you left off</div>
                </button>
                <button className="w-full text-left p-3 bg-white rounded-lg border border-green-200 hover:border-green-300 transition-colors">
                  <div className="font-medium text-gray-900">View Leaderboard</div>
                  <div className="text-sm text-gray-600">See how you rank</div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile