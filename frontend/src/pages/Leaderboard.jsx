// frontend/src/pages/Leaderboard.jsx
import React, { useState, useEffect } from 'react'
import { api } from '../services/api'
import { useAuth } from '../contexts/AuthContext'

const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    loadLeaderboard()
  }, [])

  const loadLeaderboard = async () => {
    try {
      const data = await api.getLeaderboard()
      setLeaderboard(data)
    } catch (error) {
      console.error('Error loading leaderboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const getRankColor = (index) => {
    if (index === 0) return 'bg-yellow-100 border-yellow-300'
    if (index === 1) return 'bg-gray-100 border-gray-300'
    if (index === 2) return 'bg-orange-100 border-orange-300'
    return 'bg-white border-gray-200'
  }

  const getRankIcon = (index) => {
    if (index === 0) return '🥇'
    if (index === 1) return '🥈'
    if (index === 2) return '🥉'
    return `#${index + 1}`
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="bg-white rounded-lg shadow p-6">
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-gray-900 mb-2">Leaderboard</h1>
      <p className="text-lg text-gray-600 mb-8">
        See how you stack up against other learners in the community
      </p>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="border-b border-gray-200">
          <div className="grid grid-cols-12 gap-4 px-6 py-4 bg-gray-50 text-sm font-medium text-gray-700">
            <div className="col-span-1">Rank</div>
            <div className="col-span-5">User</div>
            <div className="col-span-2 text-center">Points</div>
            <div className="col-span-2 text-center">Level</div>
            <div className="col-span-2 text-center">Badges</div>
          </div>
        </div>
        
        <div className="divide-y divide-gray-200">
          {leaderboard.map((player, index) => (
            <div 
              key={index}
              className={`grid grid-cols-12 gap-4 px-6 py-4 items-center border-l-4 ${
                getRankColor(index)
              } ${user?.username === player.username ? 'bg-indigo-50 border-indigo-200' : ''}`}
            >
              <div className="col-span-1">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                  index === 0 ? 'bg-yellow-200 text-yellow-800' :
                  index === 1 ? 'bg-gray-200 text-gray-800' :
                  index === 2 ? 'bg-orange-200 text-orange-800' :
                  'bg-gray-100 text-gray-600'
                }`}>
                  {getRankIcon(index)}
                </div>
              </div>
              
              <div className="col-span-5">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                    <span className="text-indigo-600 font-medium text-sm">
                      {player.username?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">
                      {player.username}
                      {user?.username === player.username && (
                        <span className="ml-2 bg-indigo-100 text-indigo-800 text-xs font-medium px-2 py-1 rounded-full">
                          You
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="col-span-2 text-center">
                <div className="text-lg font-bold text-gray-900">{player.points}</div>
                <div className="text-xs text-gray-500">points</div>
              </div>
              
              <div className="col-span-2 text-center">
                <div className="text-lg font-bold text-green-600">Lvl {player.level}</div>
              </div>
              
              <div className="col-span-2 text-center">
                <div className="flex justify-center space-x-1">
                  {Array.from({ length: Math.min(player.badges_count, 5) }).map((_, i) => (
                    <span key={i} className="text-yellow-500">★</span>
                  ))}
                  {player.badges_count > 5 && (
                    <span className="text-gray-500 text-sm">+{player.badges_count - 5}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {user && (
        <div className="mt-8 bg-indigo-50 border border-indigo-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-indigo-900 mb-2">How to Climb the Leaderboard</h3>
          <ul className="text-indigo-700 space-y-1">
            <li>• Complete learning modules to earn points</li>
            <li>• Create and share learning paths (Contributors)</li>
            <li>• Participate in community discussions</li>
            <li>• Earn badges for special achievements</li>
          </ul>
        </div>
      )}
    </div>
  )
}

export default Leaderboard