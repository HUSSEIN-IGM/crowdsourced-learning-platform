import React, { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { api } from '../services/api'

const BadgeSystem = () => {
  const { user } = useAuth()
  const [badges, setBadges] = useState([])
  const [userBadges, setUserBadges] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadBadges()
  }, [])

  const loadBadges = async () => {
    try {
      const data = await api.request('/api/badges')
      setBadges(data)
      
      // Sample user badges - in real app, fetch from API
      setUserBadges([1, 3]) // User has badges with IDs 1 and 3
    } catch (error) {
      console.error('Error loading badges:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-gray-200 rounded-lg p-4 h-24"></div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-2xl font-bold text-gray-900 mb-6">Achievements</h3>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {badges.map(badge => {
          const hasBadge = userBadges.includes(badge.id)
          
          return (
            <div
              key={badge.id}
              className={`border-2 rounded-lg p-4 text-center transition-all ${
                hasBadge
                  ? 'border-yellow-400 bg-yellow-50'
                  : 'border-gray-200 bg-gray-50 opacity-50'
              }`}
            >
              <div className="text-3xl mb-2">{badge.icon}</div>
              <h4 className="font-semibold text-gray-900 mb-1">{badge.name}</h4>
              <p className="text-sm text-gray-600">{badge.description}</p>
              
              {!hasBadge && (
                <div className="mt-2 text-xs text-gray-500">
                  Complete: {badge.criteria}
                </div>
              )}
            </div>
          )
        })}
      </div>

      <div className="mt-6 p-4 bg-indigo-50 rounded-lg">
        <div className="flex items-center">
          <span className="text-indigo-600 text-lg mr-3">💡</span>
          <p className="text-indigo-800 text-sm">
            <strong>Tip:</strong> Complete learning paths, contribute content, and engage with the community to earn more badges!
          </p>
        </div>
      </div>
    </div>
  )
}

export default BadgeSystem