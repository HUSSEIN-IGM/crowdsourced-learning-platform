import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { api } from '../services/api'

const LearningPathDetail = () => {
  const { id } = useParams()
  const { user } = useAuth()
  const [path, setPath] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadLearningPath()
  }, [id])

  const loadLearningPath = async () => {
    try {
      const data = await api.getLearningPath(id)
      setPath(data)
    } catch (error) {
      console.error('Error loading learning path:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
          <div className="space-y-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="bg-white rounded-lg shadow p-6">
                <div className="h-6 bg-gray-200 rounded w-2/3 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!path) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Learning Path Not Found</h1>
        <Link to="/learning-paths" className="text-indigo-600 hover:text-indigo-700">
          ← Back to Learning Paths
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link to="/learning-paths" className="inline-flex items-center text-indigo-600 hover:text-indigo-700 mb-6">
        ← Back to Learning Paths
      </Link>

      <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
        <div className="flex flex-wrap gap-2 mb-4">
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
            path.difficulty === 'beginner' ? 'bg-green-100 text-green-800' :
            path.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-800' :
            'bg-red-100 text-red-800'
          }`}>
            {path.difficulty}
          </span>
          <span className="bg-indigo-100 text-indigo-800 text-sm font-medium px-3 py-1 rounded-full">
            {path.category}
          </span>
        </div>
        
        <h1 className="text-4xl font-bold text-gray-900 mb-4">{path.title}</h1>
        <p className="text-lg text-gray-600 mb-6">{path.description}</p>
        
        <div className="flex items-center text-gray-500">
          <span>Created by {path.creator}</span>
          <span className="mx-2">•</span>
          <span>{path.modules?.length || 0} modules</span>
        </div>
      </div>

      <div className="mb-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Learning Modules</h2>
          <span className="text-gray-500">
            {path.modules?.length || 0} modules available
          </span>
        </div>
        
        {path.modules && path.modules.length > 0 ? (
          <div className="space-y-4">
            {path.modules.map((module, index) => (
              <Link
                key={module.id}
                to={`/modules/${module.id}`}
                className="block bg-white rounded-xl shadow-lg border-2 border-transparent hover:border-indigo-300 hover:shadow-xl p-6 transition-all duration-300 group hover:scale-[1.02]"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center mb-4">
                      <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-full flex items-center justify-center font-bold text-lg mr-4">
                        {index + 1}
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
                          {module.title}
                        </h3>
                        <p className="text-gray-600 mt-1">{module.description}</p>
                      </div>
                    </div>
                  </div>
                  <div className="ml-6 flex items-center">
                    <span className="bg-green-100 text-green-800 text-sm font-medium px-3 py-1 rounded-full mr-3">
                      🎯 Start
                    </span>
                    <span className="text-indigo-600 font-semibold text-lg group-hover:translate-x-1 transition-transform">
                      →
                    </span>
                  </div>
                </div>
                
                {/* Progress bar for future use */}
                <div className="mt-4 flex items-center space-x-3 text-sm text-gray-500">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: '0%' }}></div>
                  </div>
                  <span>Not started</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-xl shadow-lg border-2 border-dashed border-gray-300">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Modules Available</h3>
            <p className="text-gray-600 mb-6">This learning path doesn't have any modules yet.</p>
            {user?.role === 'admin' && (
              <button className="bg-indigo-500 hover:bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold">
                Add Modules
              </button>
            )}
          </div>
        )}
      </div>

      {user && (
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-8 text-white">
          <h3 className="text-xl font-bold mb-3">Ready to Start Learning?</h3>
          <p className="opacity-90 mb-4">
            Click on any module to begin your journey. Earn points, unlock achievements, and track your progress!
          </p>
          <div className="flex items-center space-x-6 text-sm">
            <div className="flex items-center space-x-2">
              <span>⭐</span>
              <span>Earn points</span>
            </div>
            <div className="flex items-center space-x-2">
              <span>🏆</span>
              <span>Unlock badges</span>
            </div>
            <div className="flex items-center space-x-2">
              <span>📈</span>
              <span>Track progress</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default LearningPathDetail