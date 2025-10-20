// frontend/src/pages/Home.jsx
import React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const Home = () => {
  const { user } = useAuth()

  const features = [
    {
      icon: '🎯',
      title: 'Structured Learning',
      description: 'Follow curated learning paths with modules, resources, and quizzes to master new skills systematically.',
      gradient: 'from-blue-500 to-cyan-500'
    },
    {
      icon: '🏆',
      title: 'Gamified Progress',
      description: 'Earn points, unlock badges, and compete on leaderboards to stay motivated and engaged.',
      gradient: 'from-green-500 to-emerald-500'
    },
    {
      icon: '👥',
      title: 'Community Driven',
      description: 'Share resources, rate content, and learn together with a community of passionate learners.',
      gradient: 'from-purple-500 to-pink-500'
    }
  ]

  const stats = [
    { number: '50+', label: 'Learning Paths', color: 'text-blue-600' },
    { number: '1.2k', label: 'Active Learners', color: 'text-green-600' },
    { number: '500+', label: 'Resources', color: 'text-purple-600' },
    { number: '2.5k', label: 'Badges Earned', color: 'text-orange-600' }
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section with Gradient */}
      <div className="relative bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative max-w-7xl mx-auto px-4 py-24 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
              Learn
              <span className="block bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                Together
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-indigo-100 mb-8 max-w-3xl mx-auto leading-relaxed">
              Join our community-driven platform where knowledge sharing meets gamification. 
              Earn points, unlock achievements, and climb the leaderboard.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              {!user ? (
                <>
                  <Link
                    to="/register"
                    className="bg-white text-indigo-600 px-8 py-4 rounded-xl font-bold text-lg hover:scale-105 transform transition-all duration-300 shadow-2xl hover:shadow-3xl"
                  >
                    🚀 Start Learning Free
                  </Link>
                  <Link
                    to="/learning-paths"
                    className="border-2 border-white text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-white hover:text-indigo-600 transition-all duration-300"
                  >
                    Explore Paths
                  </Link>
                </>
              ) : (
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link
                    to="/learning-paths"
                    className="bg-white text-indigo-600 px-8 py-4 rounded-xl font-bold text-lg hover:scale-105 transform transition-all duration-300 shadow-2xl"
                  >
                    Continue Learning
                  </Link>
                  <Link
                    to="/leaderboard"
                    className="bg-yellow-400 text-gray-900 px-8 py-4 rounded-xl font-bold text-lg hover:scale-105 transform transition-all duration-300 shadow-2xl"
                  >
                    View Leaderboard
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* Wave Divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" className="fill-current text-white">
            <path d="M0,64L80,58.7C160,53,320,43,480,48C640,53,800,75,960,74.7C1120,75,1280,53,1360,42.7L1440,32L1440,120L1360,120C1280,120,1120,120,960,120C800,120,640,120,480,120C320,120,160,120,80,120L0,120Z"/>
          </svg>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-white py-16 -mt-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center group">
                <div className={`text-4xl md:text-5xl font-bold ${stat.color} mb-2 group-hover:scale-110 transform transition-transform duration-300`}>
                  {stat.number}
                </div>
                <div className="text-gray-600 font-medium text-sm md:text-base">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Why Choose <span className="text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text">LearnTogether</span>?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We've combined the best of learning platforms with gamification to create an engaging experience.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 group hover:scale-105 border border-gray-100"
              >
                <div className={`w-20 h-20 bg-gradient-to-r ${feature.gradient} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transform transition-transform duration-300 shadow-lg`}>
                  <span className="text-3xl">{feature.icon}</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="relative bg-gradient-to-r from-gray-900 to-indigo-900 py-20 overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative max-w-4xl mx-auto text-center px-4">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Start Your Journey?
          </h2>
          <p className="text-xl text-indigo-200 mb-8 max-w-2xl mx-auto">
            Join thousands of learners accelerating their growth on our platform. 
            Start for free and transform your learning experience.
          </p>
          {!user && (
            <Link
              to="/register"
              className="inline-flex items-center bg-gradient-to-r from-yellow-400 to-orange-400 text-gray-900 px-8 py-4 rounded-xl font-bold text-lg hover:scale-105 transform transition-all duration-300 shadow-2xl hover:shadow-3xl"
            >
              🎯 Create Free Account
              <span className="ml-2">→</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}

export default Home