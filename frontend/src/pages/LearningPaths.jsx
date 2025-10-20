// frontend/src/pages/LearningPaths.jsx
import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../services/api'

const LearningPaths = () => {
  const [paths, setPaths] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    loadLearningPaths()
  }, [])

  const loadLearningPaths = async () => {
    try {
      const data = await api.getLearningPaths()
      setPaths(data)
    } catch (error) {
      console.error('Error loading learning paths:', error)
    } finally {
      setLoading(false)
    }
  }

  const categories = ['all', ...new Set(paths.map(path => path.category))]
  const difficulties = ['all', 'beginner', 'intermediate', 'advanced']

  const filteredPaths = paths.filter(path => {
    const categoryMatch = filter === 'all' || path.category === filter
    return categoryMatch
  })

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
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
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Learning Paths</h1>
        <p className="text-lg text-gray-600 mb-6">
          Choose from our curated collection of learning paths to start your journey
        </p>
        
        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Learning Paths Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPaths.map(path => (
          <Link
            key={path.id}
            to={`/learning-paths/${path.id}`}
            className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 card-hover block"
          >
            <div className="mb-4">
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                path.difficulty === 'beginner' ? 'bg-green-100 text-green-800' :
                path.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}>
                {path.difficulty}
              </span>
            </div>
            
            <h3 className="text-xl font-semibold text-gray-900 mb-3">{path.title}</h3>
            <p className="text-gray-600 mb-4 line-clamp-2">{path.description}</p>
            
            <div className="flex justify-between items-center text-sm text-gray-500">
              <span>{path.module_count} modules</span>
              <span>By {path.creator}</span>
            </div>
            
            <div className="mt-4 flex items-center justify-between">
              <span className="bg-indigo-100 text-indigo-800 text-xs font-medium px-2.5 py-0.5 rounded">
                {path.category}
              </span>
              <button className="text-indigo-600 hover:text-indigo-700 font-medium">
                Start Learning →
              </button>
            </div>
          </Link>
        ))}
      </div>

      {filteredPaths.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">📚</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No learning paths found</h3>
          <p className="text-gray-600">Try adjusting your filters to see more results.</p>
        </div>
      )}
    </div>
  )
}

export default LearningPaths