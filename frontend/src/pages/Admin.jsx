import React, { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { api } from '../services/api'

const Admin = () => {
  const { user } = useAuth()
  const [pendingPaths, setPendingPaths] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user?.role === 'admin') {
      loadPendingPaths()
    }
  }, [user])

  const loadPendingPaths = async () => {
    try {
      const data = await api.request('/admin/pending-paths')
      setPendingPaths(data)
    } catch (error) {
      console.error('Error loading pending paths:', error)
    } finally {
      setLoading(false)
    }
  }

  const approvePath = async (pathId) => {
    try {
      await api.request(`/admin/paths/${pathId}/approve`, { method: 'POST' })
      setPendingPaths(pendingPaths.filter(path => path.id !== pathId))
    } catch (error) {
      console.error('Error approving path:', error)
    }
  }

  if (user?.role !== 'admin') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
        <p className="text-gray-600">Admin access required.</p>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>

      <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Pending Learning Paths</h2>
        
        {loading ? (
          <div className="animate-pulse">
            {[1, 2, 3].map(i => (
              <div key={i} className="border border-gray-200 rounded-lg p-4 mb-4">
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-full mb-1"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        ) : pendingPaths.length === 0 ? (
          <p className="text-gray-600 text-center py-8">No pending learning paths</p>
        ) : (
          <div className="space-y-4">
            {pendingPaths.map(path => (
              <div key={path.id} className="border border-gray-200 rounded-lg p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{path.title}</h3>
                <p className="text-gray-600 mb-4">{path.description}</p>
                <div className="flex justify-between items-center">
                  <div className="text-sm text-gray-500">
                    <span>Category: {path.category}</span>
                    <span className="mx-2">•</span>
                    <span>By: {path.creator}</span>
                  </div>
                  <button
                    onClick={() => approvePath(path.id)}
                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-medium"
                  >
                    Approve
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h3>
          <div className="space-y-3">
            <div>
              <div className="text-2xl font-bold text-indigo-600">{pendingPaths.length}</div>
              <div className="text-gray-600">Pending Paths</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Manage Users</h3>
          <p className="text-gray-600 mb-4">User management features coming soon...</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">System Health</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Database</span>
              <span className="text-green-600 font-medium">✓ Online</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">API</span>
              <span className="text-green-600 font-medium">✓ Running</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Admin