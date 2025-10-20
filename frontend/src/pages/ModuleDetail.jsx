import React, { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { api } from '../services/api'
import CommentSystem from '../components/CommentSystem'
import RatingSystem from '../components/RatingSystem'

const ModuleDetail = () => {
  const { moduleId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [module, setModule] = useState(null)
  const [resources, setResources] = useState([])
  const [quiz, setQuiz] = useState(null)
  const [currentResource, setCurrentResource] = useState(0)
  const [loading, setLoading] = useState(true)
  const [completed, setCompleted] = useState(false)

  useEffect(() => {
    loadModuleData()
  }, [moduleId])

  const loadModuleData = async () => {
    try {
      // Load resources
      const resourcesData = await api.getModuleResources(moduleId)
      setResources(resourcesData)
      
      // Load quiz
      try {
        const quizData = await api.getQuiz(moduleId)
        setQuiz(quizData)
      } catch (error) {
        console.log('No quiz for this module')
      }
      
      setModule({
        id: moduleId,
        title: `Module ${moduleId}`,
        description: 'Sample module description'
      })
    } catch (error) {
      console.error('Error loading module:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCompleteModule = async () => {
    if (!user) return
    
    try {
      await api.completeModule({ module_id: parseInt(moduleId) })
      setCompleted(true)
      alert('Module completed! +100 points earned!')
    } catch (error) {
      console.error('Error completing module:', error)
    }
  }

  const handleTakeQuiz = () => {
    navigate(`/quiz/${moduleId}`)
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Back Navigation */}
      <Link to="/learning-paths" className="inline-flex items-center text-indigo-600 hover:text-indigo-700 mb-6">
        ← Back to Learning Paths
      </Link>

      {/* Module Header */}
      <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">{module?.title}</h1>
            <p className="text-lg text-gray-600">{module?.description}</p>
          </div>
          {completed && (
            <div className="bg-green-100 border border-green-400 text-green-800 px-4 py-2 rounded-lg">
              ✅ Completed
            </div>
          )}
        </div>

        {/* Progress Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-indigo-600">{resources.length}</div>
            <div className="text-gray-600">Resources</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{quiz ? 'Yes' : 'No'}</div>
            <div className="text-gray-600">Quiz Available</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">100</div>
            <div className="text-gray-600">Points</div>
          </div>
        </div>
      </div>

      {/* Resources Section */}
      <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Learning Resources</h2>
        
        <div className="space-y-6">
          {resources.map((resource, index) => (
            <div key={resource.id} className="border border-gray-200 rounded-lg p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {resource.title}
                  </h3>
                  <span className="inline-block bg-gray-100 text-gray-800 text-sm px-3 py-1 rounded-full">
                    {resource.type}
                  </span>
                </div>
                <div className="text-sm text-gray-500">
                  Resource {index + 1} of {resources.length}
                </div>
              </div>
              
              {resource.content && (
                <div className="prose max-w-none mb-4">
                  <p className="text-gray-700">{resource.content}</p>
                </div>
              )}
              
              {resource.url && (
                <a 
                  href={resource.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-indigo-600 hover:text-indigo-700 font-medium"
                >
                  Open Resource →
                </a>
              )}

              {/* Rating and Comment System */}
              <div className="mt-6 border-t pt-6">
                <RatingSystem resourceId={resource.id} />
                <div className="mt-4">
                  <CommentSystem resourceId={resource.id} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {resources.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">📚</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No resources available</h3>
            <p className="text-gray-600">Resources will be added soon.</p>
          </div>
        )}
      </div>

      {/* Quiz Section */}
      {quiz && (
        <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Module Quiz</h2>
          <p className="text-gray-600 mb-6">
            Test your knowledge with this interactive quiz. Earn bonus points for perfect scores!
          </p>
          <button
            onClick={handleTakeQuiz}
            className="bg-indigo-500 hover:bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold"
          >
            🎯 Take Quiz ({quiz.questions?.length || 0} questions)
          </button>
        </div>
      )}

      {/* Completion Section */}
      <div className="bg-white rounded-xl shadow-lg p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Complete This Module</h2>
        <p className="text-gray-600 mb-6">
          Mark this module as complete to earn points and track your progress.
        </p>
        
        {!completed ? (
          <button
            onClick={handleCompleteModule}
            disabled={!user}
            className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ✅ Mark as Complete (+100 points)
          </button>
        ) : (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-green-800 font-medium">🎉 Module completed! Great job!</p>
          </div>
        )}

        {!user && (
          <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-yellow-800">
              Please <Link to="/login" className="font-medium underline">sign in</Link> to track your progress and earn points.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default ModuleDetail