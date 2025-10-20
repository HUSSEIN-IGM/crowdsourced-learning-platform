from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from datetime import datetime, timedelta
from werkzeug.security import generate_password_hash, check_password_hash
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'sqlite:///learning_platform.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET', 'dev-secret-key')
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=24)

db = SQLAlchemy(app)
jwt = JWTManager(app)
CORS(app)

# ==================== MODELS ====================
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(128))
    role = db.Column(db.String(20), default='learner')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    points = db.Column(db.Integer, default=0)
    xp = db.Column(db.Integer, default=0)
    level = db.Column(db.Integer, default=1)
    
    learning_paths = db.relationship('LearningPath', backref='creator', lazy=True)
    completed_modules = db.relationship('CompletedModule', backref='user', lazy=True)
    badges = db.relationship('UserBadge', backref='user', lazy=True)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

class LearningPath(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    category = db.Column(db.String(100))
    difficulty = db.Column(db.String(50))
    is_approved = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    creator_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    modules = db.relationship('Module', backref='learning_path', lazy=True)

class Module(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    order = db.Column(db.Integer, nullable=False)
    learning_path_id = db.Column(db.Integer, db.ForeignKey('learning_path.id'), nullable=False)
    resources = db.relationship('Resource', backref='module', lazy=True)
    quiz = db.relationship('Quiz', backref='module', uselist=False, lazy=True)

class Resource(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    url = db.Column(db.String(500))
    type = db.Column(db.String(50))
    content = db.Column(db.Text)
    module_id = db.Column(db.Integer, db.ForeignKey('module.id'), nullable=False)

class Quiz(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    module_id = db.Column(db.Integer, db.ForeignKey('module.id'), nullable=False)
    questions = db.relationship('Question', backref='quiz', lazy=True)

class Question(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    text = db.Column(db.Text, nullable=False)
    quiz_id = db.Column(db.Integer, db.ForeignKey('quiz.id'), nullable=False)
    options = db.relationship('Option', backref='question', lazy=True)

class Option(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    text = db.Column(db.String(300), nullable=False)
    is_correct = db.Column(db.Boolean, default=False)
    question_id = db.Column(db.Integer, db.ForeignKey('question.id'), nullable=False)

class CompletedModule(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    module_id = db.Column(db.Integer, db.ForeignKey('module.id'), nullable=False)
    completed_at = db.Column(db.DateTime, default=datetime.utcnow)
    score = db.Column(db.Integer)

class Badge(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text)
    icon = db.Column(db.String(200))
    criteria = db.Column(db.String(100))

class UserBadge(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    badge_id = db.Column(db.Integer, db.ForeignKey('badge.id'), nullable=False)
    earned_at = db.Column(db.DateTime, default=datetime.utcnow)

# ==================== BADGE AUTO-AWARDING ====================
def check_and_award_badges(user_id):
    user = User.query.get(user_id)
    
    # First Module Badge
    completed_modules = CompletedModule.query.filter_by(user_id=user_id).count()
    if completed_modules >= 1:
        first_steps_badge = Badge.query.filter_by(name='First Steps').first()
        if first_steps_badge and not UserBadge.query.filter_by(user_id=user_id, badge_id=first_steps_badge.id).first():
            user_badge = UserBadge(user_id=user_id, badge_id=first_steps_badge.id)
            db.session.add(user_badge)
            user.points += 25  # Bonus points for first badge
    
    # Pathfinder Badge (complete 5 modules)
    if completed_modules >= 5:
        pathfinder_badge = Badge.query.filter_by(name='Pathfinder').first()
        if pathfinder_badge and not UserBadge.query.filter_by(user_id=user_id, badge_id=pathfinder_badge.id).first():
            user_badge = UserBadge(user_id=user_id, badge_id=pathfinder_badge.id)
            db.session.add(user_badge)
            user.points += 50  # Bonus points
    
    # Contributor Badge
    created_paths = LearningPath.query.filter_by(creator_id=user_id).count()
    if created_paths >= 1:
        contributor_badge = Badge.query.filter_by(name='Contributor').first()
        if contributor_badge and not UserBadge.query.filter_by(user_id=user_id, badge_id=contributor_badge.id).first():
            user_badge = UserBadge(user_id=user_id, badge_id=contributor_badge.id)
            db.session.add(user_badge)
            user.points += 75  # Bonus points for contributing
    
    db.session.commit()

# ==================== AUTH ROUTES ====================
@app.route('/api/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        
        if User.query.filter_by(username=data['username']).first():
            return jsonify({'error': 'Username already exists'}), 400
            
        if User.query.filter_by(email=data['email']).first():
            return jsonify({'error': 'Email already exists'}), 400
            
        user = User(
            username=data['username'],
            email=data['email'],
            role=data.get('role', 'learner')
        )
        user.set_password(data['password'])
        
        db.session.add(user)
        db.session.commit()
        
        access_token = create_access_token(identity=user.id)
        return jsonify({
            'message': 'User created successfully',
            'access_token': access_token,
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'role': user.role,
                'points': user.points,
                'xp': user.xp,
                'level': user.level
            }
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        user = User.query.filter_by(username=data['username']).first()
        
        if not user or not user.check_password(data['password']):
            return jsonify({'error': 'Invalid credentials'}), 401
            
        access_token = create_access_token(identity=user.id)
        return jsonify({
            'access_token': access_token,
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'role': user.role,
                'points': user.points,
                'xp': user.xp,
                'level': user.level
            }
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==================== LEARNING PATHS ROUTES ====================
@app.route('/api/learning-paths', methods=['GET'])
def get_learning_paths():
    try:
        paths = LearningPath.query.filter_by(is_approved=True).all()
        result = []
        for path in paths:
            result.append({
                'id': path.id,
                'title': path.title,
                'description': path.description,
                'category': path.category,
                'difficulty': path.difficulty,
                'creator': path.creator.username,
                'module_count': len(path.modules)
            })
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/learning-paths/<int:path_id>', methods=['GET'])
def get_learning_path(path_id):
    try:
        path = LearningPath.query.get_or_404(path_id)
        modules = []
        for module in path.modules:
            modules.append({
                'id': module.id,
                'title': module.title,
                'description': module.description,
                'order': module.order
            })
        
        return jsonify({
            'id': path.id,
            'title': path.title,
            'description': path.description,
            'category': path.category,
            'difficulty': path.difficulty,
            'creator': path.creator.username,
            'modules': modules
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==================== GAMIFICATION ROUTES ====================
@app.route('/api/leaderboard', methods=['GET'])
def get_leaderboard():
    try:
        users = User.query.order_by(User.points.desc()).limit(20).all()
        leaderboard = []
        for user in users:
            leaderboard.append({
                'username': user.username,
                'points': user.points,
                'level': user.level,
                'badges_count': len(user.badges)
            })
        return jsonify(leaderboard)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/complete-module', methods=['POST'])
@jwt_required()
def complete_module():
    try:
        data = request.get_json()
        current_user_id = get_jwt_identity()
        
        existing = CompletedModule.query.filter_by(
            user_id=current_user_id, 
            module_id=data['module_id']
        ).first()
        
        if existing:
            return jsonify({'error': 'Module already completed'}), 400
            
        completion = CompletedModule(
            user_id=current_user_id,
            module_id=data['module_id'],
            score=data.get('score', 100)
        )
        
        user = User.query.get(current_user_id)
        user.points += 100
        user.xp += 50
        user.level = user.xp // 100 + 1
        
        db.session.add(completion)
        db.session.commit()
        
        # Check for badges after completion
        check_and_award_badges(current_user_id)
        
        return jsonify({
            'message': 'Module completed successfully',
            'points_earned': 100,
            'xp_earned': 50,
            'new_level': user.level
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==================== PROFILE ROUTES ====================
@app.route('/api/profile', methods=['GET'])
@jwt_required()
def get_profile():
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        completed_modules = CompletedModule.query.filter_by(user_id=current_user_id).count()
        created_paths = LearningPath.query.filter_by(creator_id=current_user_id).count()
        
        return jsonify({
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'role': user.role,
                'points': user.points,
                'xp': user.xp,
                'level': user.level,
                'joined_at': user.created_at.isoformat()
            },
            'stats': {
                'completed_modules': completed_modules,
                'created_paths': created_paths,
                'badges_earned': len(user.badges)
            }
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==================== QUIZ ROUTES ====================
@app.route('/api/modules/<int:module_id>/quiz', methods=['GET'])
@jwt_required()
def get_quiz(module_id):
    try:
        quiz = Quiz.query.filter_by(module_id=module_id).first()
        if not quiz:
            return jsonify({'error': 'No quiz found for this module'}), 404
            
        questions = []
        for question in quiz.questions:
            options = [{'id': opt.id, 'text': opt.text} for opt in question.options]
            questions.append({
                'id': question.id,
                'text': question.text,
                'options': options
            })
            
        return jsonify({
            'quiz_id': quiz.id,
            'title': quiz.title,
            'questions': questions
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/quizzes/<int:quiz_id>/submit', methods=['POST'])
@jwt_required()
def submit_quiz(quiz_id):
    try:
        data = request.get_json()
        current_user_id = get_jwt_identity()
        
        quiz = Quiz.query.get_or_404(quiz_id)
        user_answers = data.get('answers', {})
        
        # Calculate score
        correct_answers = 0
        total_questions = len(quiz.questions)
        
        for question in quiz.questions:
            user_answer_id = user_answers.get(str(question.id))
            if user_answer_id:
                correct_option = next((opt for opt in question.options if opt.is_correct), None)
                if correct_option and str(correct_option.id) == user_answer_id:
                    correct_answers += 1
        
        score = int((correct_answers / total_questions) * 100) if total_questions > 0 else 0
        
        # Award points based on performance
        base_points = 50
        bonus_points = 50 if score == 100 else 25 if score >= 80 else 0
        total_points = base_points + bonus_points
        
        # Update user
        user = User.query.get(current_user_id)
        user.points += total_points
        user.xp += total_points
        
        # Check for Quiz Master badge
        if score == 100:
            quiz_master_badge = Badge.query.filter_by(name='Quiz Master').first()
            if quiz_master_badge and not UserBadge.query.filter_by(user_id=current_user_id, badge_id=quiz_master_badge.id).first():
                user_badge = UserBadge(user_id=current_user_id, badge_id=quiz_master_badge.id)
                db.session.add(user_badge)
        
        db.session.commit()
        
        return jsonify({
            'score': score,
            'correct_answers': correct_answers,
            'total_questions': total_questions,
            'points_earned': total_points,
            'bonus_points': bonus_points,
            'message': 'Quiz completed successfully!'
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==================== MODULE CONTENT ROUTES ====================
@app.route('/api/modules/<int:module_id>/resources', methods=['GET'])
def get_module_resources(module_id):
    try:
        resources = Resource.query.filter_by(module_id=module_id).all()
        result = []
        for resource in resources:
            result.append({
                'id': resource.id,
                'title': resource.title,
                'type': resource.type,
                'content': resource.content,
                'url': resource.url
            })
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==================== CONTENT CREATION ROUTES ====================
@app.route('/api/learning-paths', methods=['POST'])
@jwt_required()
def create_learning_path():
    try:
        data = request.get_json()
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if user.role not in ['admin', 'contributor']:
            return jsonify({'error': 'Insufficient permissions'}), 403
            
        path = LearningPath(
            title=data['title'],
            description=data['description'],
            category=data['category'],
            difficulty=data['difficulty'],
            creator_id=current_user_id,
            is_approved=user.role == 'admin'
        )
        
        db.session.add(path)
        db.session.commit()
        
        return jsonify({
            'message': 'Learning path created successfully', 
            'id': path.id,
            'needs_approval': user.role != 'admin'
        }), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/learning-paths/<int:path_id>/modules', methods=['POST'])
@jwt_required()
def create_module(path_id):
    try:
        data = request.get_json()
        current_user_id = get_jwt_identity()
        path = LearningPath.query.get_or_404(path_id)
        
        if path.creator_id != current_user_id and User.query.get(current_user_id).role != 'admin':
            return jsonify({'error': 'Not authorized'}), 403
            
        module = Module(
            title=data['title'],
            description=data.get('description', ''),
            order=data['order'],
            learning_path_id=path_id
        )
        
        db.session.add(module)
        db.session.commit()
        
        return jsonify({'message': 'Module created successfully', 'id': module.id}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/modules/<int:module_id>/resources', methods=['POST'])
@jwt_required()
def create_resource(module_id):
    try:
        data = request.get_json()
        current_user_id = get_jwt_identity()
        module = Module.query.get_or_404(module_id)
        
        if module.learning_path.creator_id != current_user_id and User.query.get(current_user_id).role != 'admin':
            return jsonify({'error': 'Not authorized'}), 403
            
        resource = Resource(
            title=data['title'],
            url=data.get('url', ''),
            type=data['type'],
            content=data.get('content', ''),
            module_id=module_id
        )
        
        db.session.add(resource)
        db.session.commit()
        
        return jsonify({'message': 'Resource created successfully', 'id': resource.id}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==================== ADMIN ROUTES ====================
@app.route('/api/admin/pending-paths', methods=['GET'])
@jwt_required()
def get_pending_paths():
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if user.role != 'admin':
            return jsonify({'error': 'Insufficient permissions'}), 403
            
        paths = LearningPath.query.filter_by(is_approved=False).all()
        result = []
        for path in paths:
            result.append({
                'id': path.id,
                'title': path.title,
                'description': path.description,
                'category': path.category,
                'creator': path.creator.username,
                'created_at': path.created_at.isoformat()
            })
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/admin/paths/<int:path_id>/approve', methods=['POST'])
@jwt_required()
def approve_path(path_id):
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if user.role != 'admin':
            return jsonify({'error': 'Insufficient permissions'}), 403
            
        path = LearningPath.query.get_or_404(path_id)
        path.is_approved = True
        db.session.commit()
        
        return jsonify({'message': 'Learning path approved'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==================== BADGE SYSTEM ROUTES ====================
@app.route('/api/badges', methods=['GET'])
def get_badges():
    try:
        badges = Badge.query.all()
        result = []
        for badge in badges:
            result.append({
                'id': badge.id,
                'name': badge.name,
                'description': badge.description,
                'icon': badge.icon,
                'criteria': badge.criteria
            })
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/users/<int:user_id>/badges', methods=['POST'])
@jwt_required()
def award_badge(user_id):
    try:
        data = request.get_json()
        current_user_id = get_jwt_identity()
        current_user = User.query.get(current_user_id)
        
        if current_user.role != 'admin':
            return jsonify({'error': 'Insufficient permissions'}), 403
            
        user = User.query.get_or_404(user_id)
        badge = Badge.query.get_or_404(data['badge_id'])
        
        existing = UserBadge.query.filter_by(user_id=user_id, badge_id=badge.id).first()
        if existing:
            return jsonify({'error': 'User already has this badge'}), 400
            
        user_badge = UserBadge(user_id=user_id, badge_id=badge.id)
        db.session.add(user_badge)
        db.session.commit()
        
        return jsonify({'message': f'Badge {badge.name} awarded to {user.username}'}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==================== COMMENT & RATING ROUTES ====================
@app.route('/api/resources/<int:resource_id>/comments', methods=['POST'])
@jwt_required()
def add_comment(resource_id):
    try:
        data = request.get_json()
        current_user_id = get_jwt_identity()
        
        user = User.query.get(current_user_id)
        user.points += 5
        db.session.commit()
        
        return jsonify({'message': 'Comment added', 'points_earned': 5}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/resources/<int:resource_id>/rate', methods=['POST'])
@jwt_required()
def rate_resource(resource_id):
    try:
        data = request.get_json()
        current_user_id = get_jwt_identity()
        
        user = User.query.get(current_user_id)
        user.points += 3
        db.session.commit()
        
        return jsonify({'message': 'Resource rated', 'points_earned': 3}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==================== CHALLENGE ROUTES ====================
@app.route('/api/challenges', methods=['GET'])
def get_challenges():
    try:
        challenges = [
            {
                'id': 1,
                'title': 'Complete 5 Modules',
                'description': 'Finish any 5 learning modules this week',
                'reward_points': 50,
                'type': 'weekly',
                'progress': 0,
                'target': 5
            },
            {
                'id': 2,
                'title': 'Path Explorer',
                'description': 'Complete your first learning path',
                'reward_points': 100,
                'type': 'one_time',
                'progress': 0,
                'target': 1
            },
            {
                'id': 3,
                'title': 'Quiz Champion',
                'description': 'Score 100% on 3 different quizzes',
                'reward_points': 75,
                'type': 'monthly',
                'progress': 0,
                'target': 3
            }
        ]
        return jsonify(challenges)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==================== SEARCH ROUTES ====================
@app.route('/api/search', methods=['GET'])
def search():
    try:
        query = request.args.get('q', '')
        if not query:
            return jsonify([])
            
        paths = LearningPath.query.filter(
            (LearningPath.title.ilike(f'%{query}%')) | 
            (LearningPath.description.ilike(f'%{query}%'))
        ).filter_by(is_approved=True).all()
        
        result = []
        for path in paths:
            result.append({
                'type': 'learning_path',
                'id': path.id,
                'title': path.title,
                'description': path.description,
                'category': path.category
            })
            
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==================== INITIALIZATION ====================
def create_sample_data():
    # Create sample badges
    badges_data = [
        {'name': 'First Steps', 'description': 'Complete your first module', 'icon': '🚶', 'criteria': 'first_module'},
        {'name': 'Pathfinder', 'description': 'Complete a full learning path', 'icon': '🧭', 'criteria': 'complete_path'},
        {'name': 'Contributor', 'description': 'Create your first learning path', 'icon': '⭐', 'criteria': 'create_path'},
        {'name': 'Quiz Master', 'description': 'Score 100% on any quiz', 'icon': '🏆', 'criteria': 'perfect_quiz'},
    ]
    
    for badge_data in badges_data:
        if not Badge.query.filter_by(name=badge_data['name']).first():
            badge = Badge(**badge_data)
            db.session.add(badge)
    
    # Only create if no data exists
    if LearningPath.query.first():
        print("Data already exists - skipping creation")
        return
    
    print("🔄 Creating REAL learning content...")
    
    # Create admin user
    admin_user = User(username='admin', email='admin@example.com', role='admin')
    admin_user.set_password('admin123')
    db.session.add(admin_user)
    db.session.commit()
    print("✅ Admin user created")

    # ==================== REAL LEARNING PATH 1: WEB DEVELOPMENT ====================
    print("📝 Creating Web Development path...")
    web_path = LearningPath(
        title='Web Development Fundamentals',
        description='Learn HTML, CSS, and JavaScript to build modern websites. Perfect for absolute beginners!',
        category='Programming',
        difficulty='beginner',
        creator_id=admin_user.id,
        is_approved=True
    )
    db.session.add(web_path)
    db.session.flush()

    # MODULE 1: HTML Basics
    html_module = Module(
        title='HTML Basics - Web Page Structure',
        description='Learn the foundation of all websites. Understand HTML tags, elements, and page structure.',
        order=1,
        learning_path_id=web_path.id
    )
    db.session.add(html_module)
    db.session.flush()

    # HTML Resources
    html_resources = [
        Resource(
            title='HTML Introduction: Building Blocks of the Web',
            type='article',
            content='HTML (HyperText Markup Language) is the standard markup language for creating web pages. It uses tags to structure content like headings, paragraphs, links, and images.',
            url='',
            module_id=html_module.id
        ),
        Resource(
            title='Essential HTML Tags Cheat Sheet',
            type='article', 
            content='''Common HTML tags:
- <h1> to <h6>: Headings
- <p>: Paragraphs
- <a>: Links
- <img>: Images
- <div>: Division/section
- <span>: Inline section''',
            url='',
            module_id=html_module.id
        )
    ]
    for resource in html_resources:
        db.session.add(resource)

    # HTML Quiz
    html_quiz = Quiz(title='HTML Basics Quiz', module_id=html_module.id)
    db.session.add(html_quiz)
    db.session.flush()

    html_questions = [
        {
            'text': 'What does HTML stand for?',
            'options': [
                {'text': 'Hyper Text Markup Language', 'is_correct': True},
                {'text': 'High Tech Modern Language', 'is_correct': False},
                {'text': 'Home Tool Markup Language', 'is_correct': False}
            ]
        },
        {
            'text': 'Which tag is used for the largest heading?',
            'options': [
                {'text': '<h1>', 'is_correct': True},
                {'text': '<head>', 'is_correct': False},
                {'text': '<heading>', 'is_correct': False}
            ]
        }
    ]
    
    for q_data in html_questions:
        question = Question(text=q_data['text'], quiz_id=html_quiz.id)
        db.session.add(question)
        db.session.flush()
        for opt_data in q_data['options']:
            option = Option(text=opt_data['text'], is_correct=opt_data['is_correct'], question_id=question.id)
            db.session.add(option)

    # MODULE 2: CSS Styling
    css_module = Module(
        title='CSS Styling - Make Websites Beautiful',
        description='Learn CSS to style your web pages with colors, layouts, and responsive design.',
        order=2,
        learning_path_id=web_path.id
    )
    db.session.add(css_module)
    db.session.flush()

    # CSS Resources
    css_resources = [
        Resource(
            title='CSS Fundamentals: Selectors and Properties',
            type='article',
            content='CSS (Cascading Style Sheets) controls how HTML elements are displayed. Learn about selectors, properties like color, font-size, and margin.',
            url='',
            module_id=css_module.id
        ),
        Resource(
            title='CSS Layout: Flexbox and Grid',
            type='article',
            content='Modern CSS layout techniques: Flexbox for one-dimensional layouts and CSS Grid for two-dimensional layouts.',
            url='',
            module_id=css_module.id
        )
    ]
    for resource in css_resources:
        db.session.add(resource)

    # CSS Quiz
    css_quiz = Quiz(title='CSS Basics Quiz', module_id=css_module.id)
    db.session.add(css_quiz)
    db.session.flush()

    css_questions = [
        {
            'text': 'What does CSS stand for?',
            'options': [
                {'text': 'Cascading Style Sheets', 'is_correct': True},
                {'text': 'Computer Style Sheets', 'is_correct': False},
                {'text': 'Creative Style System', 'is_correct': False}
            ]
        },
        {
            'text': 'Which CSS property changes text color?',
            'options': [
                {'text': 'color', 'is_correct': True},
                {'text': 'text-color', 'is_correct': False},
                {'text': 'font-color', 'is_correct': False}
            ]
        }
    ]
    
    for q_data in css_questions:
        question = Question(text=q_data['text'], quiz_id=css_quiz.id)
        db.session.add(question)
        db.session.flush()
        for opt_data in q_data['options']:
            option = Option(text=opt_data['text'], is_correct=opt_data['is_correct'], question_id=question.id)
            db.session.add(option)

    # ==================== REAL LEARNING PATH 2: PYTHON PROGRAMMING ====================
    print("🐍 Creating Python programming path...")
    python_path = LearningPath(
        title='Python for Beginners',
        description='Learn Python programming from scratch. Master variables, functions, and build your first applications.',
        category='Programming',
        difficulty='beginner',
        creator_id=admin_user.id,
        is_approved=True
    )
    db.session.add(python_path)
    db.session.flush()

    # MODULE 1: Python Basics
    python_module = Module(
        title='Python Syntax and Fundamentals',
        description='Learn Python basic syntax, data types, variables, and write your first Python program.',
        order=1,
        learning_path_id=python_path.id
    )
    db.session.add(python_module)
    db.session.flush()

    # Python Resources
    python_resources = [
        Resource(
            title='Python Introduction: Why Learn Python?',
            type='article',
            content='Python is a versatile, beginner-friendly programming language used in web development, data science, AI, and automation. Its simple syntax makes it easy to learn.',
            url='',
            module_id=python_module.id
        ),
        Resource(
            title='Python Data Types and Variables',
            type='article',
            content='''Python basic data types:
- Strings: text data
- Integers: whole numbers  
- Floats: decimal numbers
- Booleans: True/False
- Lists: ordered collections''',
            url='',
            module_id=python_module.id
        )
    ]
    for resource in python_resources:
        db.session.add(resource)

    # Python Quiz
    python_quiz = Quiz(title='Python Basics Quiz', module_id=python_module.id)
    db.session.add(python_quiz)
    db.session.flush()

    python_questions = [
        {
            'text': 'How do you print "Hello World" in Python?',
            'options': [
                {'text': 'print("Hello World")', 'is_correct': True},
                {'text': 'echo "Hello World"', 'is_correct': False},
                {'text': 'console.log("Hello World")', 'is_correct': False}
            ]
        },
        {
            'text': 'Which symbol is used for comments in Python?',
            'options': [
                {'text': '#', 'is_correct': True},
                {'text': '//', 'is_correct': False},
                {'text': '--', 'is_correct': False}
            ]
        }
    ]
    
    for q_data in python_questions:
        question = Question(text=q_data['text'], quiz_id=python_quiz.id)
        db.session.add(question)
        db.session.flush()
        for opt_data in q_data['options']:
            option = Option(text=opt_data['text'], is_correct=opt_data['is_correct'], question_id=question.id)
            db.session.add(option)

    # ==================== REAL LEARNING PATH 3: DATA SCIENCE ====================
    print("📊 Creating Data Science path...")
    data_science_path = LearningPath(
        title='Data Science Essentials',
        description='Introduction to data analysis, visualization, and machine learning with Python.',
        category='Data Science',
        difficulty='intermediate',
        creator_id=admin_user.id,
        is_approved=True
    )
    db.session.add(data_science_path)
    db.session.flush()

    # MODULE 1: Data Analysis
    data_module = Module(
        title='Data Analysis with Pandas',
        description='Learn to manipulate and analyze data using the Pandas library in Python.',
        order=1,
        learning_path_id=data_science_path.id
    )
    db.session.add(data_module)
    db.session.flush()

    # Data Science Resources
    data_resources = [
        Resource(
            title='Introduction to Data Science',
            type='article',
            content='Data science combines statistics, programming, and domain knowledge to extract insights from data. Learn about the data science workflow.',
            url='',
            module_id=data_module.id
        ),
        Resource(
            title='Pandas DataFrames: Working with Tabular Data',
            type='article',
            content='Pandas is a Python library for data manipulation and analysis. Learn to work with DataFrames, Series, and perform data cleaning.',
            url='',
            module_id=data_module.id
        )
    ]
    for resource in data_resources:
        db.session.add(resource)

    db.session.commit()
    print("✅ REAL learning content created successfully!")
    print("📚 Learning Paths: 3")
    print("📖 Modules: 4") 
    print("📄 Resources: 8")
    print("🎯 Quizzes: 3")

# Initialize database
with app.app_context():
    db.create_all()
    create_sample_data()

if __name__ == '__main__':
    app.run(debug=True, port=5000)