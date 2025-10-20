import React, { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { api } from '../services/api'

const Challenges = () => {
  const { user } = useAuth()
  const [challenges, setChallenges] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadChallenges()
  }, [])

  const loadChallenges = async () => {
    try {
      const data = await api.request('/api/challenges')
      setChallenges(data)
    } catch (error) {
      console.error('Error loading challenges:', error)
    } finally {
      setLoading(false)
    }
  }

  const getChallengeTypeColor = (type) => {
    switch (type) {
      case 'weekly': return 'bg-blue-100 text-blue-800'
      case 'monthly': return 'bg-purple-100 text-purple-800'
      case 'one_time': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="grid md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map(i => (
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
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-gray-900 mb-2">Challenges</h1>
      <p className="text-lg text-gray-600 mb-8">
        Complete challenges to earn bonus points and climb the leaderboard faster!
      </p>

      <div className="grid md:grid-cols-2 gap-6">
        {challenges.map(challenge => (
          <div key={challenge.id} className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-semibold text-gray-900">{challenge.title}</h3>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getChallengeTypeColor(challenge.type)}`}>
                {challenge.type.replace('_', ' ')}
              </span>
            </div>
            
            <p className="text-gray-600 mb-4">{challenge.description}</p>
            
            <div className="space-y-3">
              <div className="flex justify-between text-sm text-gray-500">
                <span>Progress: {challenge.progress}/{challenge.target}</span>
                <span className="font-semibold">{challenge.reward_points} points</span>
              </div>
              
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${(challenge.progress / challenge.target) * 100}%` }}
                ></div>
              </div>
            </div>

            <button className="w-full mt-4 bg-indigo-500 hover:bg-indigo-600 text-white py-2 rounded-lg font-medium transition-colors">
              Start Challenge
            </button>
          </div>
        ))}
      </div>

      {challenges.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">🎯</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No challenges available</h3>
          <p className="text-gray-600">Check back later for new challenges!</p>
        </div>
      )}

      {user && (
        <div className="mt-12 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-8 text-white">
          <h2 className="text-2xl font-bold mb-4">Challenge Tips</h2>
          <ul className="space-y-2 opacity-90">
            <li>• Complete modules to progress in challenges</li>
            <li>• Weekly challenges reset every Monday</li>
            <li>• One-time challenges can only be completed once</li>
            <li>• Higher difficulty paths give more challenge progress</li>
          </ul>
        </div>
      )}
    </div>
  )
}

export default Challenges