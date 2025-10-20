import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { api } from '../services/api'

const Quiz = () => {
  const { moduleId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [quiz, setQuiz] = useState(null)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState([])
  const [score, setScore] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // For demo - in real app, fetch quiz from API
    const sampleQuiz = {
      id: 1,
      title: 'Web Development Basics',
      questions: [
        {
          id: 1,
          text: 'What does HTML stand for?',
          options: [
            { id: 1, text: 'Hyper Text Markup Language' },
            { id: 2, text: 'High Tech Modern Language' },
            { id: 3, text: 'Hyper Transfer Markup Language' }
          ]
        },
        {
          id: 2,
          text: 'Which CSS property is used to change text color?',
          options: [
            { id: 4, text: 'text-color' },
            { id: 5, text: 'color' },
            { id: 6, text: 'font-color' }
          ]
        }
      ]
    }
    setQuiz(sampleQuiz)
    setLoading(false)
  }, [moduleId])

  const handleAnswer = (optionId) => {
    const newAnswers = [...answers]
    newAnswers[currentQuestion] = {
      question_id: quiz.questions[currentQuestion].id,
      option_id: optionId
    }
    setAnswers(newAnswers)
  }

  const nextQuestion = () => {
    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    }
  }

  const prevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
    }
  }

  const submitQuiz = async () => {
    try {
      const response = await api.request(`/api/quizzes/${quiz.id}/submit`, {
        method: 'POST',
        body: { answers }
      })
      setScore(response)
    } catch (error) {
      console.error('Error submitting quiz:', error)
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/2 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-8"></div>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (score) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Quiz Complete!</h1>
          
          <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
            <div className="text-6xl font-bold text-green-600 mb-2">{score.percentage}%</div>
            <p className="text-green-800 text-lg">
              You scored {score.score} out of {score.total_questions} questions
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-blue-600">{score.points_earned}</div>
              <div className="text-blue-800">Points Earned</div>
            </div>
            <div className="bg-purple-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-purple-600">{score.new_level}</div>
              <div className="text-purple-800">Current Level</div>
            </div>
            <div className="bg-yellow-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-yellow-600">{score.score}</div>
              <div className="text-yellow-800">Correct Answers</div>
            </div>
          </div>

          <button
            onClick={() => navigate('/learning-paths')}
            className="bg-indigo-500 hover:bg-indigo-600 text-white px-8 py-3 rounded-lg font-semibold text-lg"
          >
            Continue Learning
          </button>
        </div>
      </div>
    )
  }

  if (!quiz) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Quiz Not Found</h1>
        <p className="text-gray-600">This module doesn't have a quiz yet.</p>
      </div>
    )
  }

  const question = quiz.questions[currentQuestion]
  const isLastQuestion = currentQuestion === quiz.questions.length - 1
  const currentAnswer = answers[currentQuestion]

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{quiz.title}</h1>
            <p className="text-gray-600">
              Question {currentQuestion + 1} of {quiz.questions.length}
            </p>
          </div>
          <div className="bg-indigo-100 text-indigo-800 px-4 py-2 rounded-full font-semibold">
            {Math.round(((currentQuestion + 1) / quiz.questions.length) * 100)}%
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">{question.text}</h2>
          <div className="space-y-3">
            {question.options.map(option => (
              <button
                key={option.id}
                onClick={() => handleAnswer(option.id)}
                className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                  currentAnswer?.option_id === option.id
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                    : 'border-gray-200 hover:border-indigo-300 hover:bg-indigo-25'
                }`}
              >
                {option.text}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-between pt-6 border-t border-gray-200">
          <button
            onClick={prevQuestion}
            disabled={currentQuestion === 0}
            className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>

          {isLastQuestion ? (
            <button
              onClick={submitQuiz}
              disabled={!currentAnswer}
              className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Submit Quiz
            </button>
          ) : (
            <button
              onClick={nextQuestion}
              disabled={!currentAnswer}
              className="bg-indigo-500 hover:bg-indigo-600 text-white px-6 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next Question
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default Quiz