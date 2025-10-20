import React, { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { api } from '../services/api'

const RatingSystem = ({ resourceId }) => {
  const { user } = useAuth()
  const [rating, setRating] = useState(0)
  const [hasRated, setHasRated] = useState(false)
  const [averageRating, setAverageRating] = useState(4.2) // Sample data
  const [totalRatings, setTotalRatings] = useState(15) // Sample data

  const handleRate = async (stars) => {
    if (!user) return

    try {
      await api.request(`/api/resources/${resourceId}/rate`, {
        method: 'POST',
        body: { rating: stars }
      })
      
      setRating(stars)
      setHasRated(true)
      setAverageRating(((averageRating * totalRatings) + stars) / (totalRatings + 1))
      setTotalRatings(totalRatings + 1)
    } catch (error) {
      console.error('Error submitting rating:', error)
    }
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-sm font-medium text-gray-900 mb-1">Rate this resource</h4>
          <div className="flex items-center space-x-1">
            {[1, 2, 3, 4, 5].map(star => (
              <button
                key={star}
                onClick={() => handleRate(star)}
                disabled={!user || hasRated}
                className={`text-2xl ${
                  star <= rating
                    ? 'text-yellow-400'
                    : 'text-gray-300 hover:text-yellow-300'
                } disabled:opacity-50 disabled:cursor-not-allowed transition-colors`}
              >
                ★
              </button>
            ))}
            <span className="ml-2 text-sm text-gray-600">
              {averageRating.toFixed(1)} ({totalRatings} ratings)
            </span>
          </div>
        </div>

        {hasRated && (
          <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-1">
            <span className="text-green-800 text-sm font-medium">+3 points earned!</span>
          </div>
        )}
      </div>

      {!user && (
        <p className="text-sm text-gray-500 mt-2">
          <a href="/login" className="text-indigo-600 hover:text-indigo-500">Sign in</a> to rate this resource
        </p>
      )}
    </div>
  )
}

export default RatingSystem