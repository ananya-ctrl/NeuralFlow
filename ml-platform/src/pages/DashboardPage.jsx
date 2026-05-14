import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  Upload, History, BookOpen, ArrowRight,
  ChevronLeft, ChevronRight, RefreshCw
} from 'lucide-react'

// ── ML CONCEPTS (30 topics) ───────────────────────────────────────
const ML_CONCEPTS = [
  { title: 'What is overfitting?',         tag: 'Fundamentals', color: '#6c8eff', id: 'overfitting' },
  { title: 'How does Random Forest work?', tag: 'Algorithms',   color: '#00e5c3', id: 'random_forest' },
  { title: 'When to use PCA?',             tag: 'Techniques',   color: '#ff6b35', id: 'pca' },
  { title: 'Classification vs Regression', tag: 'Concepts',     color: '#a78bfa', id: 'classification_vs_regression' },
  { title: 'What is Data Leakage?',        tag: 'Techniques',   color: '#ff6b35', id: 'data_leakage' },
  { title: 'Understanding ROC and AUC',    tag: 'Metrics',      color: '#a78bfa', id: 'precision_recall_curve' },
]

const QUICK_ACTIONS = [
  { icon: Upload,   title: 'New Experiment',    desc: 'Upload a dataset and train a new model',                  to: '/upload',  color: '#6c8eff', badge: 'Start here' },
  { icon: History,  title: 'Past Experiments',  desc: 'Review and compare your training history',                to: '/history', color: '#00e5c3', badge: null },
  { icon: BookOpen, title: 'Learn ML Concepts', desc: 'Plain-English explanations of algorithms and techniques', to: '/learn',   color: '#ff6b35', badge: '30 topics' },
]

// ── FLASHCARD DATA ────────────────────────────────────────────────
const FLASHCARDS = [
  {
    term: 'Overfitting',
    emoji: '📈',
    color: '#6c8eff',
    short: 'Model memorises training data, fails on new data',
    definition: 'When a model learns the training data too well — including its noise — and performs poorly on unseen data. Like memorising last year\'s exam answers instead of understanding the subject.',
    example: 'Training accuracy: 99% → Test accuracy: 67% = Overfitting',
    fix: 'More data, simpler model, or regularisation'
  },
  {
    term: 'Underfitting',
    emoji: '📉',
    color: '#ff6b35',
    short: 'Model is too simple to capture the pattern',
    definition: 'When a model is too simple to learn the underlying pattern. It performs poorly on both training and test data. Like trying to fit a curved line with only a straight ruler.',
    example: 'Training accuracy: 65% → Test accuracy: 64% = Underfitting',
    fix: 'More complex model, more features, less regularisation'
  },
  {
    term: 'Precision',
    emoji: '🎯',
    color: '#00e5c3',
    short: 'Of all predicted positives, how many were correct?',
    definition: 'Precision = TP / (TP + FP). Of everything the model labelled as positive, what fraction was actually positive? Use when false positives are costly.',
    example: 'Spam filter: high precision = fewer real emails in spam folder',
    fix: 'Increase threshold to raise precision (at cost of recall)'
  },
  {
    term: 'Recall',
    emoji: '🔍',
    color: '#a78bfa',
    short: 'Of all actual positives, how many did the model find?',
    definition: 'Recall = TP / (TP + FN). Of everything that was actually positive, what fraction did the model catch? Use when false negatives are costly.',
    example: 'Cancer detection: high recall = fewer missed diagnoses',
    fix: 'Lower threshold to raise recall (at cost of precision)'
  },
  {
    term: 'F1-Score',
    emoji: '⚖️',
    color: '#f59e0b',
    short: 'The balance between Precision and Recall',
    definition: 'F1 = 2 × (Precision × Recall) / (Precision + Recall). The harmonic mean of precision and recall. Use when classes are imbalanced and both false positives and negatives matter.',
    example: 'F1 = 0.9 means both precision and recall are high',
    fix: 'Use when accuracy is misleading due to class imbalance'
  },
  {
    term: 'Gradient Descent',
    emoji: '⛰️',
    color: '#00e5c3',
    short: 'Algorithm that finds the best model parameters',
    definition: 'Iteratively adjusts model parameters to minimise the loss function. Like rolling a ball downhill to find the lowest valley. Each step moves slightly in the direction that reduces error.',
    example: 'Learning rate 0.01 = small careful steps down the hill',
    fix: 'If loss diverges: lower learning rate. If too slow: increase it'
  },
  {
    term: 'Regularisation',
    emoji: '🛡️',
    color: '#ff6b35',
    short: 'Penalty added to prevent overfitting',
    definition: 'Adding a penalty term to the loss function that punishes model complexity. Forces the model to stay simple enough to generalise. L1 (Lasso) can zero out features. L2 (Ridge) shrinks all coefficients.',
    example: 'L1: can remove irrelevant features. L2: keeps all but shrinks them',
    fix: 'Increase regularisation strength if overfitting'
  },
  {
    term: 'Cross-Validation',
    emoji: '🔄',
    color: '#6c8eff',
    short: 'Test on multiple train/test splits for reliable score',
    definition: '5-fold CV splits data into 5 parts, trains on 4 and tests on 1, repeating 5 times. Final score is the average. Much more reliable than a single train/test split.',
    example: 'Scores: [0.87, 0.91, 0.89, 0.88, 0.90] → CV Score: 0.89',
    fix: 'Use k=5 or k=10 for most datasets'
  },
  {
    term: 'Feature Scaling',
    emoji: '📏',
    color: '#a78bfa',
    short: 'Putting all features on the same numerical scale',
    definition: 'Algorithms like KNN and SVM measure distances between points. Without scaling, features with large values dominate. StandardScaler makes mean=0, std=1 for every feature.',
    example: 'Age (0-80) vs Salary (20k-200k) — salary dominates without scaling',
    fix: 'Always scale before KNN, SVM, Logistic Regression, K-Means, PCA'
  },
  {
    term: 'Confusion Matrix',
    emoji: '🟩',
    color: '#00e5c3',
    short: 'Table showing where the classifier gets confused',
    definition: 'A 2×2 table showing True Positives, True Negatives, False Positives, False Negatives. Reveals exactly which classes the model confuses and whether errors are costly.',
    example: 'High FN in cancer detection = dangerous missed diagnoses',
    fix: 'Adjust decision threshold based on which errors cost more'
  },
  {
    term: 'Bias-Variance Tradeoff',
    emoji: '🎚️',
    color: '#f59e0b',
    short: 'Balancing model simplicity vs complexity',
    definition: 'High bias = model is too simple (underfitting). High variance = model is too complex (overfitting). The goal is to find the sweet spot with low bias AND low variance.',
    example: 'Linear model on complex data = high bias. Deep tree = high variance',
    fix: 'Ensemble methods (Random Forest) reduce variance. Regularisation reduces both'
  },
  {
    term: 'ROC-AUC',
    emoji: '📊',
    color: '#6c8eff',
    short: 'How well a model ranks positives above negatives',
    definition: 'ROC curve plots True Positive Rate vs False Positive Rate at every threshold. AUC (area under curve) summarises it in one number. 0.5 = random, 1.0 = perfect.',
    example: 'AUC 0.85 = model correctly ranks 85% of positive-negative pairs',
    fix: 'Use AUC instead of accuracy for imbalanced datasets'
  },
  {
    term: 'Ensemble Methods',
    emoji: '🌲',
    color: '#00e5c3',
    short: 'Combining multiple models for better predictions',
    definition: 'Bagging (Random Forest) trains many models in parallel on random subsets. Boosting (XGBoost) trains sequentially, each fixing the previous model\'s errors. Both beat any single model.',
    example: 'Random Forest = 500 trees voting together',
    fix: 'Use when a single model overfits or underfits consistently'
  },
  {
    term: 'Data Leakage',
    emoji: '🚰',
    color: '#ff6b35',
    short: 'Future information accidentally used during training',
    definition: 'When information that would not be available at prediction time leaks into training. Causes fake high scores that collapse in production. Common cause: fitting scalers on the full dataset before splitting.',
    example: 'Including "loan_settled" to predict loan default — it happens after default!',
    fix: 'Always fit preprocessing on training data ONLY'
  },
  {
    term: 'Silhouette Score',
    emoji: '🫧',
    color: '#a78bfa',
    short: 'Measures how well-separated clusters are',
    definition: 'For each point, measures how similar it is to its own cluster vs the nearest other cluster. Score from -1 to +1. Above 0.5 = reasonable clusters. Near 0 = overlapping clusters.',
    example: 'Silhouette 0.71 = clusters are well-separated and compact',
    fix: 'Use to compare different K values in K-Means'
  },
]

// ── DAILY CHALLENGE DATA ──────────────────────────────────────────
const CHALLENGES = [
  {
    day: 1,
    emoji: '🌸',
    title: 'Iris Flowers — Classification Starter',
    description: 'The classic ML beginner dataset. 150 flower samples with 4 measurements. Can you classify all 3 species correctly?',
    target: 'species',
    type: 'Classification',
    goal: 'Achieve above 95% accuracy',
    algorithm: 'Random Forest',
    tip: 'Try Random Forest with n_estimators=100. The classes are well-separated so almost any algorithm works well.',
    difficulty: 'Beginner',
    diffColor: '#00e5c3',
    rows: 150,
    features: 4,
    downloadNote: 'Search "iris dataset CSV" on Google or Kaggle',
  },
  {
    day: 2,
    emoji: '🚢',
    title: 'Titanic — Survival Prediction',
    description: 'Predict who survived the Titanic disaster. A classic binary classification challenge with missing values.',
    target: 'Survived',
    type: 'Classification',
    goal: 'Beat 80% accuracy',
    algorithm: 'XGBoost',
    tip: 'Drop the Name and Ticket columns. Fill missing Age values with median. XGBoost handles the rest.',
    difficulty: 'Intermediate',
    diffColor: '#f59e0b',
    rows: 891,
    features: 8,
    downloadNote: 'Search "titanic dataset CSV" on Kaggle',
  },
  {
    day: 3,
    emoji: '🏠',
    title: 'House Prices — Regression Challenge',
    description: 'Predict house sale prices using features like area, location, and quality. A regression classic.',
    target: 'SalePrice',
    type: 'Regression',
    goal: 'Achieve R² above 0.80',
    algorithm: 'Random Forest',
    tip: 'Drop columns with more than 50% missing values. Log-transform SalePrice for better results.',
    difficulty: 'Intermediate',
    diffColor: '#f59e0b',
    rows: 1460,
    features: 79,
    downloadNote: 'Search "house prices dataset CSV" on Kaggle',
  },
  {
    day: 4,
    emoji: '🍷',
    title: 'Wine Quality — Multi-class',
    description: 'Classify wine quality from 1-10 using chemical properties. A multi-class classification problem.',
    target: 'quality',
    type: 'Classification',
    goal: 'Achieve above 65% accuracy',
    algorithm: 'XGBoost',
    tip: 'This is a hard multi-class problem. Try XGBoost with learning_rate=0.05. Accuracy of 65% is excellent here.',
    difficulty: 'Advanced',
    diffColor: '#ff6b35',
    rows: 6497,
    features: 11,
    downloadNote: 'Search "wine quality dataset CSV" on Kaggle',
  },
  {
    day: 5,
    emoji: '🌡️',
    title: 'Diabetes Prediction',
    description: 'Binary classification: predict whether a patient has diabetes based on medical measurements.',
    target: 'Outcome',
    type: 'Classification',
    goal: 'Achieve above 77% accuracy',
    algorithm: 'SVM',
    tip: 'Scale your features — SVM needs StandardScaler. Try kernel=rbf with C=1.0 first.',
    difficulty: 'Intermediate',
    diffColor: '#f59e0b',
    rows: 768,
    features: 8,
    downloadNote: 'Search "Pima Indians diabetes dataset CSV" on Kaggle',
  },
  {
    day: 6,
    emoji: '🛒',
    title: 'Mall Customers — Clustering',
    description: 'Group mall customers by spending behaviour using K-Means. Find natural customer segments.',
    target: 'No target (clustering)',
    type: 'Clustering',
    goal: 'Achieve silhouette score above 0.45',
    algorithm: 'K-Means',
    tip: 'Use Annual Income and Spending Score columns only. Try K=5 for the classic 5-segment result.',
    difficulty: 'Beginner',
    diffColor: '#00e5c3',
    rows: 200,
    features: 5,
    downloadNote: 'Search "mall customers dataset CSV" on Kaggle',
  },
  {
    day: 7,
    emoji: '🎓',
    title: 'Student Performance',
    description: 'Predict student final grades (G3) from study habits, family background, and school data.',
    target: 'G3',
    type: 'Regression',
    goal: 'Achieve R² above 0.75',
    algorithm: 'Random Forest',
    tip: 'G1 and G2 (previous grades) will be very strong predictors. Include them for a strong model.',
    difficulty: 'Beginner',
    diffColor: '#00e5c3',
    rows: 649,
    features: 30,
    downloadNote: 'Search "student performance dataset CSV" on Kaggle',
  },
]

// ── DAILY CHALLENGE COMPONENT ─────────────────────────────────────
function DailyChallenge() {
  const today = new Date()
  const dayIndex = today.getDay() // 0-6
  const [current, setCurrent] = useState(dayIndex % CHALLENGES.length)
  const [expanded, setExpanded] = useState(false)
  const challenge = CHALLENGES[current]

  const prev = () => setCurrent(i => (i - 1 + CHALLENGES.length) % CHALLENGES.length)
  const next = () => setCurrent(i => (i + 1) % CHALLENGES.length)

  return (
    <div className="panel-card overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base"
            style={{ background: `${challenge.diffColor}15`, border: `1px solid ${challenge.diffColor}25` }}>
            🎯
          </div>
          <div>
            <span className="font-display font-600 text-text text-sm">Daily ML Challenge</span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[9px] px-2 py-0.5 rounded-full font-500"
                style={{ background: `${challenge.diffColor}15`, color: challenge.diffColor, border: `1px solid ${challenge.diffColor}25` }}>
                {challenge.difficulty}
              </span>
              <span className="text-muted text-[10px]">{challenge.type}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={prev}
            className="w-7 h-7 rounded-lg flex items-center justify-center btn-ghost transition-all">
            <ChevronLeft size={14} />
          </button>
          <span className="text-muted text-xs font-mono px-1">{current + 1}/{CHALLENGES.length}</span>
          <button onClick={next}
            className="w-7 h-7 rounded-lg flex items-center justify-center btn-ghost transition-all">
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-5">
        <div className="flex items-start gap-3 mb-4">
          <span className="text-3xl flex-shrink-0">{challenge.emoji}</span>
          <div>
            <h3 className="font-display font-600 text-text text-base mb-1">{challenge.title}</h3>
            <p className="text-subtle text-sm leading-relaxed">{challenge.description}</p>
          </div>
        </div>

        {/* Goal banner */}
        <div className="flex items-center gap-3 p-3 rounded-xl mb-4"
          style={{ background: `${challenge.diffColor}10`, border: `1px solid ${challenge.diffColor}20` }}>
          <span className="text-lg">🏆</span>
          <div>
            <div className="text-xs font-600" style={{ color: challenge.diffColor }}>Your Goal</div>
            <div className="text-text text-sm font-500">{challenge.goal}</div>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          {[
            { label: 'Rows', value: challenge.rows.toLocaleString() },
            { label: 'Features', value: challenge.features },
            { label: 'Target', value: challenge.target === 'No target (clustering)' ? 'None' : challenge.target },
          ].map(({ label, value }) => (
            <div key={label} className="text-center p-2.5 rounded-lg"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="font-mono font-600 text-text text-sm">{value}</div>
              <div className="text-muted text-[10px] mt-0.5">{label}</div>
            </div>
          ))}
        </div>

        {/* Expandable tip */}
        <button onClick={() => setExpanded(e => !e)}
          className="w-full flex items-center justify-between p-3 rounded-xl transition-all hover:bg-white/[0.03] text-left"
          style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex items-center gap-2">
            <span className="text-sm">💡</span>
            <span className="text-subtle text-sm">Pro tip for this challenge</span>
          </div>
          <ChevronRight size={13} className={`text-muted transition-transform duration-200 ${expanded ? 'rotate-90' : ''}`} />
        </button>

        {expanded && (
          <div className="mt-2 p-3 rounded-xl text-sm text-subtle leading-relaxed animate-fade-in"
            style={{ background: 'rgba(108,142,255,0.06)', border: '1px solid rgba(108,142,255,0.15)' }}>
            <span className="text-accent font-500">Tip: </span>{challenge.tip}
            <div className="mt-2 text-muted text-xs">
              📥 {challenge.downloadNote}
            </div>
          </div>
        )}

        {/* CTA */}
        <Link to="/upload"
          className="btn-accent w-full mt-4 py-2.5 rounded-xl flex items-center justify-center gap-2 text-sm font-500 font-display">
          Try this challenge <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  )
}

// ── FLASHCARD COMPONENT (Ultimate: Shuffle + Ratings + AI Generation) ──────
const RATINGS = [
  { label: 'Hard',   emoji: '😓', color: '#ff6b35', weight: 3 },
  { label: 'Medium', emoji: '🤔', color: '#f59e0b', weight: 2 },
  { label: 'Easy',   emoji: '😊', color: '#00e5c3', weight: 1 },
]

const CARD_COLORS = ['#6c8eff','#00e5c3','#ff6b35','#a78bfa','#f59e0b','#ec4899']

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

async function generateAICard(existingTerms) {
  const termsList = existingTerms.slice(-20).join(', ')
  const prompt = `You are an ML educator. Generate ONE new machine learning flashcard that is NOT any of these: ${termsList}.

Return ONLY valid JSON (no markdown, no backticks) in exactly this format:
{
  "term": "Term Name",
  "emoji": "one relevant emoji",
  "color": "one of: #6c8eff or #00e5c3 or #ff6b35 or #a78bfa or #f59e0b",
  "short": "one sentence summary under 12 words",
  "definition": "2-3 sentence plain English explanation a beginner can understand",
  "example": "one concrete real-world example under 20 words",
  "fix": "when to use it or how to fix related problems, under 15 words"
}`

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompt }]
    })
  })
  const data = await res.json()
  const text = data.content?.[0]?.text || ''
  const clean = text.replace(/```json|```/g, '').trim()
  const parsed = JSON.parse(clean)
  parsed.aiGenerated = true
  return parsed
}

function FlashCards() {
  const [deck, setDeck]           = useState(() => shuffle(FLASHCARDS))
  const [index, setIndex]         = useState(0)
  const [flipped, setFlipped]     = useState(false)
  const [ratings, setRatings]     = useState({})   // term -> weight
  const [fading, setFading]       = useState(false)
  const [generating, setGenerating] = useState(false)
  const [genCount, setGenCount]   = useState(0)
  const [toast, setToast]         = useState(null)
  const [shuffleAnim, setShuffleAnim] = useState(false)
  const [showComplete, setShowComplete] = useState(false)

  const card = deck[index]
  const totalRated = Object.keys(ratings).length
  const hardCount  = Object.values(ratings).filter(w => w === 3).length
  const progress   = Math.round((totalRated / deck.length) * 100)

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  const navigate = (nextIndex) => {
    setFading(true)
    setFlipped(false)
    setTimeout(() => {
      setIndex(nextIndex)
      setFading(false)
    }, 180)
  }

  const handleRating = async (weight, label) => {
    const newRatings = { ...ratings, [card.term]: weight }
    setRatings(newRatings)

    const ratedAll = Object.keys(newRatings).length >= deck.length

    if (ratedAll) {
      // Build next deck: hard cards appear more, easy cards less
      const weighted = []
      deck.forEach(c => {
        const w = newRatings[c.term] || 2
        for (let i = 0; i < w; i++) weighted.push(c)
      })
      const nextDeck = shuffle(weighted).slice(0, Math.max(deck.length, 15))

      // If all easy → generate AI card
      const allEasy = Object.values(newRatings).every(w => w === 1)
      if (allEasy && genCount < 10) {
        setShowComplete(true)
        setGenerating(true)
        showToast('🤖 All easy! Generating new AI card...')
        try {
          const terms = deck.map(c => c.term)
          const newCard = await generateAICard(terms)
          nextDeck.unshift(newCard)
          setGenCount(g => g + 1)
          showToast('✨ New AI card added to your deck!')
        } catch {
          showToast('Could not generate card — check connection')
        } finally {
          setGenerating(false)
        }
      } else {
        setShowComplete(true)
      }

      setTimeout(() => {
        setDeck(nextDeck)
        setIndex(0)
        setRatings({})
        setFlipped(false)
        setShowComplete(false)
      }, 2200)
      return
    }

    // Move to next unrated card (prioritise hard ones)
    let nextIdx = (index + 1) % deck.length
    const unrated = deck.map((c, i) => ({ c, i })).filter(({ c }) => !newRatings[c.term])
    if (unrated.length > 0) {
      const hardFirst = unrated.find(({ c }) => (newRatings[c.term] || 0) === 3)
      nextIdx = (hardFirst || unrated[0]).i
    }
    navigate(nextIdx)
  }

  const doShuffle = () => {
    setShuffleAnim(true)
    setTimeout(() => {
      setDeck(d => shuffle(d))
      setIndex(0)
      setFlipped(false)
      setRatings({})
      setShuffleAnim(false)
      showToast('🔀 Deck shuffled!')
    }, 400)
  }

  // Completion overlay
  if (showComplete) {
    return (
      <div className="panel-card overflow-hidden flex flex-col items-center justify-center p-8 text-center"
        style={{ minHeight: '420px' }}>
        {generating ? (
          <>
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 animate-pulse2"
              style={{ background: 'rgba(108,142,255,0.15)', border: '1px solid rgba(108,142,255,0.3)' }}>
              <span className="text-3xl">🤖</span>
            </div>
            <h3 className="font-display font-700 text-xl text-text mb-2">Generating new card...</h3>
            <p className="text-subtle text-sm">Claude is creating a unique ML term just for you</p>
            <div className="flex gap-1.5 mt-4">
              {[0,1,2].map(i => (
                <div key={i} className="w-2 h-2 rounded-full bg-accent animate-bounce"
                  style={{ animationDelay: `${i*0.15}s` }} />
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="text-5xl mb-4">🎉</div>
            <h3 className="font-display font-700 text-xl text-text mb-2">Round complete!</h3>
            <p className="text-subtle text-sm mb-1">
              {hardCount > 0
                ? `${hardCount} hard card${hardCount > 1 ? 's' : ''} added extra times next round`
                : 'You aced everything — reshuffling deck'}
            </p>
            <p className="text-muted text-xs">Starting next round...</p>
          </>
        )}
      </div>
    )
  }

  return (
    <div className="panel-card overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base"
            style={{ background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.2)' }}>
            🃏
          </div>
          <div>
            <span className="font-display font-600 text-text text-sm">ML Flashcards</span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-muted text-[10px]">{index + 1}/{deck.length}</span>
              {card?.aiGenerated && (
                <span className="text-[9px] px-1.5 py-0.5 rounded-full"
                  style={{ background: 'rgba(108,142,255,0.15)', color: '#6c8eff', border: '1px solid rgba(108,142,255,0.25)' }}>
                  ✨ AI
                </span>
              )}
              {genCount > 0 && (
                <span className="text-[9px] px-1.5 py-0.5 rounded-full"
                  style={{ background: 'rgba(0,229,195,0.12)', color: '#00e5c3' }}>
                  +{genCount} AI cards
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button onClick={doShuffle}
            className={`w-7 h-7 rounded-lg flex items-center justify-center btn-ghost transition-all ${shuffleAnim ? 'animate-spin' : ''}`}
            title="Shuffle deck">
            <RefreshCw size={12} />
          </button>
          <button onClick={() => navigate((index - 1 + deck.length) % deck.length)}
            className="w-7 h-7 rounded-lg flex items-center justify-center btn-ghost">
            <ChevronLeft size={14} />
          </button>
          <button onClick={() => navigate((index + 1) % deck.length)}
            className="w-7 h-7 rounded-lg flex items-center justify-center btn-ghost">
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1 bg-border relative">
        <div className="h-full transition-all duration-500 rounded-r"
          style={{ width: `${progress}%`, background: `linear-gradient(90deg, #6c8eff, #00e5c3)` }} />
      </div>

      {/* Rating progress row */}
      <div className="px-4 py-2 flex items-center justify-between border-b border-border/50">
        <div className="flex items-center gap-3">
          {RATINGS.map(r => {
            const count = Object.values(ratings).filter(w => w === r.weight).length
            return (
              <div key={r.label} className="flex items-center gap-1">
                <span className="text-[10px]">{r.emoji}</span>
                <span className="text-[10px] font-mono" style={{ color: r.color }}>{count}</span>
              </div>
            )
          })}
        </div>
        <div className="text-[10px] text-muted">{totalRated}/{deck.length} rated</div>
      </div>

      {/* Card */}
      <div className="p-4">
        <button
          onClick={() => setFlipped(f => !f)}
          className="w-full rounded-2xl p-4 text-left cursor-pointer transition-all duration-200"
          style={{
            background: flipped ? `${card?.color}10` : 'rgba(255,255,255,0.03)',
            border: `1px solid ${flipped ? (card?.color + '30') : 'rgba(255,255,255,0.07)'}`,
            minHeight: '180px',
            opacity: fading ? 0 : 1,
            transform: fading ? 'scale(0.97)' : 'scale(1)',
          }}>
          {!flipped ? (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{card?.emoji}</span>
                <span className="text-[9px] font-500 px-2 py-0.5 rounded-full"
                  style={{ background: `${card?.color}15`, color: card?.color, border: `1px solid ${card?.color}25` }}>
                  {ratings[card?.term] ? `Rated ${RATINGS.find(r=>r.weight===ratings[card?.term])?.label}` : 'TAP TO FLIP'}
                </span>
              </div>
              <div className="font-display font-700 text-xl text-text">{card?.term}</div>
              <div className="text-subtle text-sm leading-relaxed">{card?.short}</div>
              <div className="flex items-center gap-1.5 mt-1" style={{ color: card?.color }}>
                <RefreshCw size={10} />
                <span className="text-[11px]">Tap to reveal definition</span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5 animate-fade-in">
              <div className="flex items-center gap-2">
                <span className="text-lg">{card?.emoji}</span>
                <span className="font-display font-700 text-text">{card?.term}</span>
              </div>
              <p className="text-subtle text-sm leading-relaxed">{card?.definition}</p>
              <div className="p-2.5 rounded-lg"
                style={{ background: `${card?.color}08`, border: `1px solid ${card?.color}20` }}>
                <div className="text-[9px] font-600 mb-1" style={{ color: card?.color }}>EXAMPLE</div>
                <div className="text-xs text-subtle font-mono">{card?.example}</div>
              </div>
              <div className="p-2.5 rounded-lg"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
                <div className="text-[9px] font-600 text-accent mb-1">💡 WHEN TO USE / FIX</div>
                <div className="text-xs text-subtle">{card?.fix}</div>
              </div>
            </div>
          )}
        </button>

        {/* Rating buttons — show after flip */}
        {flipped && (
          <div className="mt-3 animate-fade-up" style={{ animationFillMode: 'both' }}>
            <p className="text-center text-muted text-[10px] mb-2">How well did you know this?</p>
            <div className="grid grid-cols-3 gap-2">
              {RATINGS.map(({ label, emoji, color, weight }) => (
                <button key={label} onClick={() => handleRating(weight, label)}
                  className="py-2 rounded-xl text-xs font-600 transition-all duration-200 hover:-translate-y-0.5 active:scale-95"
                  style={{
                    background: ratings[card?.term] === weight ? `${color}25` : `${color}10`,
                    border: `1px solid ${ratings[card?.term] === weight ? color : color + '30'}`,
                    color,
                  }}>
                  {emoji} {label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Dot nav */}
        <div className="flex items-center justify-center gap-1 mt-3 flex-wrap">
          {deck.slice(0, 15).map((c, i) => (
            <button key={i} onClick={() => navigate(i)}
              className="transition-all duration-200"
              style={{
                width: i === index ? '14px' : '5px',
                height: '5px',
                borderRadius: '3px',
                background: ratings[c.term]
                  ? RATINGS.find(r => r.weight === ratings[c.term])?.color
                  : i === index ? card?.color : 'rgba(255,255,255,0.15)',
              }} />
          ))}
          {deck.length > 15 && (
            <span className="text-muted text-[9px] ml-1">+{deck.length - 15}</span>
          )}
        </div>

        <p className="text-center text-muted text-[10px] mt-2">
          Tap card · Rate it · Hard cards repeat · All easy = new AI card ✨
        </p>
      </div>

      {/* Toast */}
      {toast && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-xl text-xs font-500 animate-fade-up z-10 whitespace-nowrap"
          style={{ background: '#12151d', border: '1px solid #1e2330', color: '#e8eaf0', boxShadow: '0 4px 20px rgba(0,0,0,0.4)' }}>
          {toast}
        </div>
      )}
    </div>
  )
}

// ── MAIN DASHBOARD ────────────────────────────────────────────────
export default function DashboardPage() {
  const { user } = useAuth()
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  // Keyboard navigation for flashcards handled inside component
  return (
    <div className="min-h-screen pt-20 px-6 pb-16 relative">
      <div className="fixed inset-0 bg-grid-pattern bg-grid opacity-60 pointer-events-none" />
      <div className="orb w-[500px] h-[500px] top-0 right-0 pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(108,142,255,0.08) 0%, transparent 70%)' }} />
      <div className="orb w-[400px] h-[400px] bottom-0 left-0 pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(0,229,195,0.05) 0%, transparent 70%)' }} />

      <div className="max-w-7xl mx-auto relative">

        {/* ── Header ── */}
        <div className="pt-10 mb-10 animate-fade-up" style={{ animationFillMode: 'both' }}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-muted text-sm mb-1">{greeting}</p>
              <h1 className="font-display text-4xl font-700 text-text">
                {user?.name || 'Researcher'} <span className="inline-block">👋</span>
              </h1>
              <p className="text-subtle mt-2">Your ML workspace is ready. What are we training today?</p>
            </div>
            <Link to="/upload"
              className="btn-accent hidden md:flex items-center gap-2 px-5 py-2.5 rounded-xl font-display font-500">
              <Upload size={15} /> New Experiment
            </Link>
          </div>
        </div>

        {/* ── Quick Actions ── */}
        <div className="mb-10">
          <h2 className="font-display text-lg font-600 text-text mb-4">Quick Actions</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {QUICK_ACTIONS.map(({ icon: Icon, title, desc, to, color, badge }) => (
              <Link key={to} to={to}
                className="panel-card shimmer-card p-6 group hover:-translate-y-1 transition-all duration-300 animate-fade-up"
                style={{ animationFillMode: 'both' }}>
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110"
                    style={{ background: `${color}12`, border: `1px solid ${color}25` }}>
                    <Icon size={22} style={{ color }} />
                  </div>
                  {badge && (
                    <span className="text-[10px] font-500 px-2 py-1 rounded-full"
                      style={{ background: `${color}18`, color, border: `1px solid ${color}30` }}>
                      {badge}
                    </span>
                  )}
                </div>
                <h3 className="font-display font-600 text-text text-lg mb-1.5">{title}</h3>
                <p className="text-subtle text-sm leading-relaxed mb-4">{desc}</p>
                <div className="flex items-center gap-1.5 transition-all duration-200 group-hover:gap-2.5" style={{ color }}>
                  <span className="text-sm font-500">Get started</span>
                  <ArrowRight size={14} />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* ── Daily Challenge + Flashcards (side by side) ── */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-600 text-text">Learn & Practice</h2>
            <span className="badge-accent text-[10px]">Interactive</span>
          </div>
          <div className="grid lg:grid-cols-2 gap-5">
            <DailyChallenge />
            <FlashCards />
          </div>
        </div>

        {/* ── ML Concepts ── */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-600 text-text">Learn ML Concepts</h2>
            <Link to="/learn" className="badge-accent text-[10px] hover:opacity-80 transition-opacity">
              View all 30 →
            </Link>
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            {ML_CONCEPTS.map(({ title, tag, color, id }) => (
              <Link key={id} to={`/learn?topic=${id}`}
                className="panel-card p-4 flex items-center justify-between group hover:border-accent/20 hover:-translate-y-0.5 transition-all duration-200">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: color }} />
                  <span className="text-text text-sm">{title}</span>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-[10px] px-2 py-0.5 rounded-full hidden sm:inline-block"
                    style={{ background: `${color}15`, color, border: `1px solid ${color}25` }}>
                    {tag}
                  </span>
                  <ArrowRight size={13} className="text-muted group-hover:text-accent transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}
