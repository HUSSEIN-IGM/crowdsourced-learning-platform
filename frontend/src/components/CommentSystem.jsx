import React, { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { api } from '../services/api'

const CommentSystem = ({ resourceId }) => {
  const { user } = useAuth()
  const [comment, setComment] = useState('')
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(false)

  // Sample comments - in real app, fetch from API
  const sampleComments = [
    { id: 1, user: 'learner123', text: 'This resource was very helpful!', timestamp: '2 hours ago' },
    { id: 2, user: 'coding_pro', text: 'Great explanation of the concepts.', timestamp: '1 day ago' }
  ]

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!comment.trim() || !user) return

    setLoading(true)
    try {
      await api.request(`/api/resources/${resourceId}/comments`, {
        method: 'POST',
        body: { text: comment }
      })
      
      // Add new comment to list
      const newComment = {
        id: comments.length + 1,
        user: user.username,
        text: comment,
        timestamp: 'Just now'
      }
      setComments([newComment, ...comments])
      setComment('')
    } catch (error) {
      console.error('Error posting comment:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-xl font-semibold text-gray-900 mb-4">Discussion</h3>

      {/* Comment Form */}
      {user ? (
        <form onSubmit={handleSubmit} className="mb-6">
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your thoughts or ask a question..."
            rows="3"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
          />
          <div className="flex justify-between items-center mt-2">
            <span className="text-sm text-gray-500">
              Earn 5 points for helpful comments
            </span>
            <button
              type="submit"
              disabled={!comment.trim() || loading}
              className="bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <p className="text-yellow-800 text-sm">
            Please <a href="/login" className="font-medium underline">sign in</a> to join the discussion.
          </p>
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-4">
        {sampleComments.map(comment => (
          <div key={comment.id} className="border-b border-gray-100 pb-4 last:border-0">
            <div className="flex justify-between items-start mb-2">
              <span className="font-medium text-gray-900">{comment.user}</span>
              <span className="text-sm text-gray-500">{comment.timestamp}</span>
            </div>
            <p className="text-gray-700">{comment.text}</p>
          </div>
        ))}
      </div>

      {sampleComments.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No comments yet. Be the first to comment!
        </div>
      )}
    </div>
  )
}

export default CommentSystem