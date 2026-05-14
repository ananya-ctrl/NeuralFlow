import { useState, useEffect } from 'react'
import { ArrowLeft, BookOpen, ChevronDown, ChevronRight, Brain, Zap, BarChart2, Layers, GitBranch, Target, TrendingUp, Shuffle, Activity, Box, Circle, Star, Cpu, Database, FlaskConical } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, LineChart, Line, Cell, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Legend, AreaChart, Area
} from 'recharts'

// ── CHART THEME ──────────────────────────────────────────────────
const COLORS = ['#6c8eff','#00e5c3','#ff6b35','#a78bfa','#f59e0b','#ec4899']
const TT_STYLE = { background:'#0d0f14', border:'1px solid #1e2330', borderRadius:8, color:'#e8eaf0', fontFamily:'DM Sans' }

// ── ALL CONCEPTS ─────────────────────────────────────────────────
const CONCEPTS = [

  // ════════════════════════════════════════════════════════════════
  //  FUNDAMENTALS
  // ════════════════════════════════════════════════════════════════
  {
    id:'overfitting', title:'Overfitting & Underfitting', tag:'Fundamentals', color:'#6c8eff', icon:TrendingUp,
    summary:'When a model learns too much (or too little) from training data and fails on new data.',
    sections:[
      { heading:'What is Overfitting?',
        content:`Imagine studying for an exam by memorising last year's question paper word for word. You score 100% on practice — but when the real exam has slightly different questions, you fail. That's overfitting.

An overfitted model has memorised training noise instead of learning the real pattern. It performs brilliantly on training data but poorly on unseen test data.`,
        chart:'overfit' },
      { heading:'What is Underfitting?',
        content:`The opposite problem. The model is too simple — it hasn't learned enough from training data and performs poorly on BOTH training and test sets.

Example: using a straight line (linear regression) to model a clearly curved relationship. The model can't capture the complexity and performs badly everywhere.` },
      { heading:'The Bias-Variance Tradeoff',
        content:`Every ML model has two sources of error:

• Bias — error from wrong assumptions (too simple model → underfitting)
• Variance — error from sensitivity to small fluctuations in training data (too complex model → overfitting)

The goal is to find the sweet spot where both bias and variance are low. This is called the Bias-Variance Tradeoff.`,
        chart:'bias_variance' },
      { heading:'How to detect Overfitting',
        content:`Look at the gap between training and test performance:

Training Accuracy: 99%  →  Test Accuracy: 67%  =  OVERFITTING
Training Accuracy: 70%  →  Test Accuracy: 68%  =  UNDERFITTING
Training Accuracy: 91%  →  Test Accuracy: 89%  =  GOOD FIT

A large gap = overfitting. Both scores low = underfitting.` },
      { heading:'How to fix Overfitting',
        content:`1. Get more training data — the single most effective fix
2. Simplify the model — reduce max_depth in trees, use fewer features
3. Regularisation — Ridge (L2) or Lasso (L1) penalise complex models
4. Cross-validation — test on multiple train/test splits
5. Early stopping — stop training before the model memorises noise
6. Dropout — randomly disable neurons (neural networks)
7. Use ensemble methods — Random Forest averages many trees, reducing variance` },
    ]
  },

  {
    id:'train_test_split', title:'Train / Validation / Test Split', tag:'Fundamentals', color:'#6c8eff', icon:Shuffle,
    summary:'How we divide data to train models honestly and measure real-world performance.',
    sections:[
      { heading:'Why split the data at all?',
        content:`If you train a model on ALL your data and evaluate it on the SAME data, you get a fake high score — the model already saw those answers. It is like giving students the exam paper before the test.

Keeping some data hidden during training gives you an honest measure of how the model will perform on new, real-world data.` },
      { heading:'The three splits explained',
        content:`Training Set (60–80%): The model learns from this data. Weights and parameters are adjusted here.

Validation Set (10–20%): Used during training to tune hyperparameters and prevent overfitting. The model does NOT train on this, but we peek at it to make decisions.

Test Set (10–20%): Completely hidden until the very end. This is your final, honest performance measure. Never use it to make modelling decisions.

NeuralFlow uses an 80/20 Train/Test split by default.`,
        chart:'split_visual' },
      { heading:'What is Cross-Validation?',
        content:`For small datasets, a single split might be unlucky. Cross-Validation (CV) solves this:

K-Fold CV (k=5 example):
• Split data into 5 equal parts (folds)
• Train on folds 1,2,3,4 → test on fold 5
• Train on folds 1,2,3,5 → test on fold 4
• Repeat 5 times, each fold is the test set once
• Final score = average of all 5 test scores

This gives a much more reliable estimate of real performance.` },
      { heading:'What is random_state?',
        content:`When splitting, rows are chosen randomly. If you run the split twice you might get different rows, leading to different results — making experiments hard to compare.

Setting random_state=42 (any fixed number) makes the split reproducible. You get the same rows every single time. That is why you see random_state=42 everywhere in ML code.` },
    ]
  },

  {
    id:'feature_engineering', title:'Feature Engineering & Selection', tag:'Fundamentals', color:'#6c8eff', icon:Database,
    summary:'Transforming raw data into features that help machine learning models learn better.',
    sections:[
      { heading:'What is Feature Engineering?',
        content:`Raw data is rarely in the perfect format for ML. Feature engineering is the art of transforming, combining, and creating new columns (features) to help the model learn better.

It is often the difference between a 75% and a 92% accuracy — more impactful than changing the algorithm itself.` },
      { heading:'Common Feature Engineering techniques',
        content:`1. Polynomial Features — create x², x³, x×y to capture non-linear relationships

2. Log Transform — apply log() to skewed distributions (e.g. income, population)

3. Binning — convert continuous values to categories (age → young/middle/senior)

4. Date decomposition — extract year, month, day, weekday, hour from a timestamp

5. Interaction features — multiply two features together (height × weight → BMI proxy)

6. Aggregation — for grouped data, compute mean, max, count per group

7. Text features — word counts, TF-IDF, sentiment scores from text columns` },
      { heading:'Feature Selection — removing bad features',
        content:`Too many features can hurt performance (curse of dimensionality). Feature selection removes irrelevant or redundant features.

Methods:
• Filter methods — correlation, chi-squared test, mutual information
• Wrapper methods — try different subsets and pick the best (slow but thorough)
• Embedded methods — algorithms like Lasso or Random Forest naturally rank features
• Feature importance — remove features with near-zero importance from tree models` },
      { heading:'The Curse of Dimensionality',
        content:`As you add more features, the data becomes increasingly sparse in high-dimensional space. Models need exponentially more data to perform well.

Rule of thumb: you need roughly 5–10 training samples per feature. With 50 features you need 250–500 rows minimum. With 500 features you need 2,500–5,000 rows.

Solution: use PCA or feature selection to reduce dimensions before training.` },
    ]
  },

  // ════════════════════════════════════════════════════════════════
  //  ALGORITHMS — CLASSIFICATION
  // ════════════════════════════════════════════════════════════════
  {
    id:'linear_regression', title:'Linear Regression', tag:'Algorithms', color:'#00e5c3', icon:TrendingUp,
    summary:'Fits the best straight line through your data to predict continuous numerical values.',
    sections:[
      { heading:'How it works',
        content:`Linear Regression finds the line (or hyperplane in multiple dimensions) that minimises the sum of squared distances between the line and each data point. This is called Ordinary Least Squares (OLS).

The formula: y = β₀ + β₁x₁ + β₂x₂ + ... + βₙxₙ

Where β values (coefficients) are what the model learns. Each coefficient tells you: "for every 1 unit increase in this feature, the prediction changes by this much."`,
        chart:'linear_reg' },
      { heading:'Assumptions you must check',
        content:`Linear Regression only works well when these assumptions hold:

1. Linearity — the relationship between features and target is actually linear
2. No multicollinearity — features should not be highly correlated with each other
3. Homoscedasticity — error variance should be constant across all values
4. Normality of residuals — the errors should be roughly normally distributed
5. No autocorrelation — errors should be independent (important for time series)

If these are violated, consider polynomial regression, tree-based models, or log transforms.` },
      { heading:'Ridge vs Lasso Regression',
        content:`Standard Linear Regression can overfit with many features. Regularised versions add a penalty for large coefficients:

Ridge Regression (L2): adds λ × sum(β²) penalty. Shrinks all coefficients towards zero but keeps all features. Best when all features are somewhat relevant.

Lasso Regression (L1): adds λ × sum(|β|) penalty. Can shrink some coefficients to exactly zero, effectively removing features. Best for feature selection.

ElasticNet: combines both L1 and L2 penalties. Best of both worlds.` },
      { heading:'When to use it',
        content:`✅ Target is a continuous number (price, temperature, sales)
✅ Relationship between features and target is roughly linear
✅ You need interpretable coefficients to explain predictions
✅ You have limited data — linear models train fast with less data

❌ Target is categorical → use Logistic Regression instead
❌ Relationship is highly non-linear → use Random Forest or XGBoost
❌ Many outliers → linear regression is sensitive to them` },
    ]
  },

  {
    id:'logistic_regression', title:'Logistic Regression', tag:'Algorithms', color:'#00e5c3', icon:Activity,
    summary:'Despite the name, it is a classification algorithm that predicts probabilities of class membership.',
    sections:[
      { heading:'How it works',
        content:`Logistic Regression takes the linear equation from Linear Regression and passes it through a sigmoid function to squeeze the output between 0 and 1 — a probability.

Sigmoid: σ(z) = 1 / (1 + e^(-z))

If the probability > 0.5 → predict class 1
If the probability < 0.5 → predict class 0

The model learns coefficients that maximise the likelihood of the correct labels.`,
        chart:'sigmoid' },
      { heading:'Multi-class classification',
        content:`For more than 2 classes, Logistic Regression uses:

One-vs-Rest (OvR): trains one binary classifier per class. "Is this class A or not?" × number of classes.

Softmax (Multinomial): trains a single model that outputs a probability for each class simultaneously. All probabilities sum to 1.

scikit-learn chooses automatically based on your data.` },
      { heading:'Key hyperparameters',
        content:`C (Regularisation): Controls how strongly to penalise large coefficients.
• Small C = strong regularisation = simpler model (less overfitting)
• Large C = weak regularisation = more complex model (might overfit)

solver: The optimisation algorithm.
• lbfgs — default, works well for most cases
• liblinear — good for small datasets
• saga — needed for very large datasets or L1 regularisation

max_iter: Maximum number of iterations to converge. Increase if you get "did not converge" warnings.` },
      { heading:'When to use it',
        content:`✅ Binary or multi-class classification problems
✅ When you need probability outputs (not just class labels)
✅ When interpretability matters — coefficients show feature impact
✅ As a fast baseline before trying complex models
✅ When features are linearly separable

❌ Complex non-linear decision boundaries → use SVM with RBF kernel or Random Forest
❌ Many irrelevant features → use Lasso or tree-based models` },
    ]
  },

  {
    id:'decision_tree', title:'Decision Tree', tag:'Algorithms', color:'#00e5c3', icon:GitBranch,
    summary:'Learns a series of if-then-else rules by splitting data at each node to separate classes or predict values.',
    sections:[
      { heading:'How it works',
        content:`A Decision Tree asks a series of yes/no questions about your features, splitting the data at each step. It finds the BEST question to ask at each node — the one that separates the classes most cleanly.

Example for predicting loan default:
Is income > 50,000? 
  → YES: Is credit score > 700? 
        → YES: Predict NOT DEFAULT
        → NO: Predict DEFAULT
  → NO: Predict DEFAULT

The tree keeps splitting until it reaches a stopping condition (max depth, minimum samples, etc.).`,
        chart:'decision_tree_viz' },
      { heading:'How splits are chosen — Gini vs Entropy',
        content:`At each node, the algorithm tries every possible split on every feature and picks the one that reduces impurity the most.

Gini Impurity: measures how often a randomly chosen element would be incorrectly labelled.
Gini = 1 - Σ(pᵢ²)
A node with all one class has Gini = 0 (perfectly pure).

Entropy (Information Gain): measures the disorder/uncertainty in a node.
Entropy = -Σ(pᵢ × log₂(pᵢ))
In practice, Gini and Entropy give very similar results. Gini is slightly faster to compute.` },
      { heading:'Key hyperparameters',
        content:`max_depth: Maximum depth of the tree.
• Shallow trees (3–5) → simpler, less overfitting, more interpretable
• Deep trees → more complex, overfits easily
• Default is None (grows until all leaves are pure) → almost always overfits

min_samples_split: Minimum samples required to split a node. Higher = simpler tree.
min_samples_leaf: Minimum samples required in a leaf node.
criterion: gini or entropy (gini is default and slightly faster).` },
      { heading:'Advantages and Disadvantages',
        content:`✅ Completely interpretable — you can draw and explain the tree
✅ No feature scaling needed
✅ Handles both numerical and categorical features
✅ Handles missing values (with some implementations)
✅ Fast to train and predict

❌ Highly prone to overfitting — a deep tree memorises training data
❌ Unstable — small changes in data can produce completely different trees
❌ Biased towards features with more levels/categories
→ Solution to all three: use Random Forest (many trees combined)` },
    ]
  },

  {
    id:'random_forest', title:'Random Forest', tag:'Algorithms', color:'#00e5c3', icon:GitBranch,
    summary:'An ensemble of many Decision Trees that vote together — more accurate and stable than any single tree.',
    sections:[
      { heading:'The wisdom of crowds',
        content:`Imagine asking 500 different doctors for a diagnosis instead of just one. Each doctor has slightly different knowledge and makes different small mistakes. But when you take the majority vote, the final answer is much more reliable than any single doctor's opinion.

Random Forest works exactly like this. It builds 100–500 Decision Trees and combines their predictions. The individual trees can be wrong, but they are wrong in different ways — so their errors cancel out.`,
        chart:'rf_ensemble' },
      { heading:'Two sources of randomness',
        content:`Each tree is intentionally made DIFFERENT from the others through two randomisation techniques:

1. Bootstrap Sampling (Bagging):
Each tree trains on a random sample of rows (with replacement — some rows appear twice, others not at all). About 63% of rows are used per tree; the rest are "out-of-bag" samples used for validation.

2. Random Feature Subsampling:
At each split, only a random subset of features is considered (typically √n_features for classification, n_features/3 for regression). This forces trees to use different features.

These two sources of randomness ensure each tree is unique, preventing them from making the same mistakes.` },
      { heading:'Feature Importance in Random Forest',
        content:`Random Forest naturally gives you feature importance — how much each feature contributes to predictions across all trees.

Calculated as: the average reduction in impurity (Gini or entropy) caused by splits on that feature, averaged over all trees.

This is extremely useful for:
• Understanding which features drive predictions
• Removing irrelevant features
• Detecting data leakage (a feature with >90% importance is suspicious)`,
        chart:'rf_importance' },
      { heading:'Key hyperparameters',
        content:`n_estimators: Number of trees. More trees = better performance but slower.
• 100 trees is a good starting point
• Diminishing returns after 300–500 trees

max_depth: How deep each tree grows.
• None = fully grown trees (can overfit)
• 10–20 is a good range for most problems

max_features: Features to consider at each split.
• "sqrt" for classification (default)
• "log2" for very high-dimensional data

min_samples_leaf: Minimum samples in leaf nodes. Higher = smoother model.` },
      { heading:'When to use Random Forest',
        content:`✅ Tabular data with mixed feature types
✅ When you need feature importance
✅ When you have missing data (can handle with some configs)
✅ When you want a strong model with minimal tuning
✅ Good baseline before trying XGBoost

❌ Very large datasets (slow training) → try XGBoost or LightGBM
❌ Real-time prediction with strict latency requirements
❌ When you need a fully interpretable single model → use Decision Tree` },
    ]
  },

  {
    id:'knn', title:'K-Nearest Neighbors (KNN)', tag:'Algorithms', color:'#00e5c3', icon:Circle,
    summary:'Classifies data points based on what their K nearest neighbours are — no training, just memory.',
    sections:[
      { heading:'How it works — the lazy learner',
        content:`KNN is called a "lazy learner" because it does NO training at all. It simply memorises all the training data.

When you ask it to classify a new point:
1. Calculate the distance from the new point to every training point
2. Find the K nearest neighbours (smallest distances)
3. For Classification: take the majority vote of their labels
4. For Regression: take the average of their values

That is the entire algorithm. Beautifully simple.`,
        chart:'knn_viz' },
      { heading:'Choosing K — the most important decision',
        content:`K=1: The new point gets the label of its single nearest neighbour.
→ Very sensitive to noise, likely overfits.

K=large: The new point's label is decided by many neighbours.
→ Smooth decision boundary, less overfitting, but might underfit.

Best practice: try odd values of K (to avoid ties) from 1 to 20. Use cross-validation to pick the best K.

Rule of thumb: K = √(number of training samples) is a decent starting point.`,
        chart:'k_comparison' },
      { heading:'Distance metrics',
        content:`KNN relies entirely on distance. Different metrics work better for different data:

Euclidean Distance (default): √(Σ(xᵢ - yᵢ)²)
Best for continuous numerical features. The straight-line distance.

Manhattan Distance: Σ|xᵢ - yᵢ|
Better when features have different scales or when outliers are present.

Minkowski Distance: generalisation of both above (p=2 = Euclidean, p=1 = Manhattan).

Cosine Similarity: measures angle between vectors. Great for text data.` },
      { heading:'Important: Always scale before KNN',
        content:`KNN is extremely sensitive to feature scale. A feature with values 0–10,000 will completely dominate a feature with values 0–1, even if both are equally important.

ALWAYS apply StandardScaler or MinMaxScaler before KNN.

NeuralFlow does this automatically when you select KNN.` },
      { heading:'When to use KNN',
        content:`✅ Small to medium datasets (under 50,000 rows — gets slow with more)
✅ When you need quick prototyping
✅ Image classification (pixels as features)
✅ Recommendation systems

❌ Large datasets → prediction is slow (computes distance to every training point)
❌ High-dimensional data → distances become meaningless (curse of dimensionality)
❌ Imbalanced classes → majority class dominates votes` },
    ]
  },

  {
    id:'svm', title:'Support Vector Machine (SVM)', tag:'Algorithms', color:'#00e5c3', icon:Box,
    summary:'Finds the widest possible boundary (hyperplane) between classes — powerful in high-dimensional spaces.',
    sections:[
      { heading:'The core idea — maximum margin',
        content:`SVM finds the hyperplane (line in 2D, plane in 3D, etc.) that separates classes with the MAXIMUM margin. The margin is the distance between the hyperplane and the nearest data points from each class.

Those nearest data points are called Support Vectors — they are the only points that matter for defining the boundary. All other points can be removed and the boundary stays the same.

Larger margin = better generalisation to unseen data.`,
        chart:'svm_viz' },
      { heading:'The Kernel Trick — handling non-linear data',
        content:`What if classes cannot be separated by a straight line? SVM uses the kernel trick to map data into a higher dimension where it IS linearly separable — without actually computing the high-dimensional coordinates (which would be expensive).

Common kernels:
• Linear: best for linearly separable data and text classification
• RBF (Radial Basis Function): the default, works well for most non-linear problems
• Polynomial: for polynomial decision boundaries
• Sigmoid: similar to neural network activations

Think of it as: you cannot separate red and blue marbles on a table (2D), but if you could flip the table, they would separate perfectly in 3D.` },
      { heading:'Key hyperparameters',
        content:`C (Regularisation):
• Small C: wider margin, some misclassifications allowed → less overfitting
• Large C: narrow margin, tries to classify everything correctly → more overfitting

gamma (for RBF kernel):
• Small gamma: large influence radius → smoother decision boundary
• Large gamma: small influence radius → wiggly boundary, can overfit
• Default "scale" = 1/(n_features × X.var()) works well

Tip: always try C=[0.1, 1, 10, 100] and gamma=["scale","auto"] with cross-validation.` },
      { heading:'When to use SVM',
        content:`✅ High-dimensional data (text classification, gene expression)
✅ When number of features > number of samples
✅ Binary classification with clear margin of separation
✅ Image classification

❌ Large datasets (>100,000 rows) → very slow, use XGBoost instead
❌ Noisy data with overlapping classes → harder to tune
❌ When you need probability outputs → SVC needs extra calibration
❌ Always scale your features before SVM` },
    ]
  },

  {
    id:'naive_bayes', title:'Naive Bayes', tag:'Algorithms', color:'#00e5c3', icon:Brain,
    summary:'A probabilistic classifier based on Bayes theorem — fast, simple, and surprisingly effective for text.',
    sections:[
      { heading:'The Bayes Theorem',
        content:`Naive Bayes is based on Bayes' theorem from probability:

P(Class | Features) = P(Features | Class) × P(Class) / P(Features)

In plain English: "The probability that this email is spam, given its words, equals the probability of seeing those words in spam emails, times the prior probability of spam."

"Naive" means we assume all features are independent of each other — which is rarely true in practice, but the algorithm still works surprisingly well.` },
      { heading:'Three variants',
        content:`Gaussian Naive Bayes: assumes features follow a normal distribution. Best for continuous numerical features. This is what NeuralFlow uses by default.

Multinomial Naive Bayes: assumes features are counts (e.g. word frequencies in a document). Best for text classification.

Bernoulli Naive Bayes: assumes features are binary (0 or 1). Best for bag-of-words with binary term presence.` },
      { heading:'When to use Naive Bayes',
        content:`✅ Text classification (spam detection, sentiment analysis, news categorisation)
✅ When you have very little training data — Naive Bayes needs very little data
✅ Real-time prediction — extremely fast to train and predict
✅ Multi-class classification
✅ As a quick baseline

❌ When features are highly correlated (violates the "naive" assumption)
❌ When relationships between features matter
❌ Regression problems (Naive Bayes is classification only)

Fun fact: Despite the "naive" independence assumption being almost always wrong, Naive Bayes often outperforms much more complex models for text classification.` },
    ]
  },

  {
    id:'xgboost', title:'XGBoost', tag:'Algorithms', color:'#00e5c3', icon:Zap,
    summary:'Gradient boosted trees — one of the most powerful and widely-used algorithms in competitive ML.',
    sections:[
      { heading:'Boosting vs Bagging',
        content:`Random Forest uses Bagging — trains many trees in PARALLEL, each on a random sample, then averages.

XGBoost uses Boosting — trains trees SEQUENTIALLY. Each new tree focuses on the mistakes made by the previous trees. They learn together as a team.

Step 1: Train tree 1 on all data
Step 2: Find where tree 1 was wrong (residuals/errors)
Step 3: Train tree 2 specifically on those errors
Step 4: Add tree 2 to the ensemble
Step 5: Repeat 100–1000 times

Each tree is a small, weak learner. Together they form a very strong predictor.`,
        chart:'boosting_viz' },
      { heading:'Why XGBoost won Kaggle',
        content:`XGBoost dominated Kaggle competitions from 2014–2020 because it combines:

Speed: Parallel processing for split finding, even though boosting is sequential.

Regularisation: Built-in L1 and L2 regularisation prevents overfitting — unlike vanilla Gradient Boosting.

Handling missing values: Automatically learns the best direction to handle NaN values at each split.

Pruning: Uses "max_depth" and prunes trees that don't improve the model (depth-first strategy).

Cross-validation built in: xgb.cv() with early stopping is very convenient.` },
      { heading:'Key hyperparameters',
        content:`n_estimators: Number of boosting rounds (trees). More is usually better with early stopping.

learning_rate (eta): How much each tree contributes. 
• Small (0.01–0.1): better generalisation, needs more trees
• Large (0.3+): faster but risks overfitting

max_depth: Maximum tree depth. 3–8 is typical (shallower than Random Forest).

subsample: Fraction of rows used per tree (0.8 is common).

colsample_bytree: Fraction of features used per tree.

Recommended starting point: n_estimators=500, learning_rate=0.05, max_depth=5, subsample=0.8` },
      { heading:'When to use XGBoost',
        content:`✅ Tabular data — XGBoost is almost always the best algorithm for structured data
✅ Kaggle competitions and real-world production systems
✅ When you need state-of-the-art performance
✅ Large datasets (much faster than Random Forest at scale)
✅ Classification AND Regression AND Ranking

❌ Image, audio, or text data → use deep learning (CNNs, RNNs, Transformers)
❌ When you need full model interpretability (though SHAP values help)
❌ Very small datasets (<100 rows) → might overfit, prefer Logistic Regression` },
    ]
  },

  {
    id:'kmeans', title:'K-Means Clustering', tag:'Algorithms', color:'#00e5c3', icon:Layers,
    summary:'Partitions data into K groups by iteratively assigning points to the nearest cluster centre.',
    sections:[
      { heading:'How it works — step by step',
        content:`K-Means is an unsupervised algorithm — there is no target column. It finds natural groupings in your data.

Step 1: Choose K (number of clusters) — the only hyperparameter you set
Step 2: Randomly place K centroids (cluster centres) in the data space
Step 3: Assign each data point to its nearest centroid
Step 4: Move each centroid to the mean (average) position of its assigned points
Step 5: Repeat steps 3–4 until centroids stop moving (convergence)

The algorithm minimises the total within-cluster sum of squares (inertia) — the total distance of all points from their cluster centres.`,
        chart:'kmeans_viz' },
      { heading:'Choosing the right K — the Elbow Method',
        content:`How do you know how many clusters to use? The Elbow Method:

1. Run K-Means for K = 1, 2, 3, ..., 10
2. Plot the inertia (total within-cluster distance) for each K
3. Look for the "elbow" — where adding more clusters gives diminishing returns

The elbow point is the optimal K. If the plot is smooth with no clear elbow, your data might not have natural clusters.`,
        chart:'elbow' },
      { heading:'Limitations and fixes',
        content:`❌ You must choose K in advance — use Elbow Method or Silhouette Score
❌ Sensitive to initial centroid placement — use K-Means++ initialization (default in scikit-learn)
❌ Assumes spherical clusters of similar size — use DBSCAN for irregular shapes
❌ Sensitive to outliers — outliers become their own cluster centres
❌ Does not work well with high-dimensional data — apply PCA first

Always scale your features before K-Means. A feature with large values will dominate the distance calculation.` },
    ]
  },

  {
    id:'pca', title:'Principal Component Analysis (PCA)', tag:'Algorithms', color:'#00e5c3', icon:Cpu,
    summary:'Reduces the number of features while preserving as much variance (information) as possible.',
    sections:[
      { heading:'The core idea',
        content:`Imagine your dataset has 50 features. Many of them are correlated — height and weight, age and experience, etc. PCA finds new axes (principal components) that capture the most variance in the data.

The first principal component (PC1) is the direction of maximum variance.
PC2 is perpendicular to PC1 and captures the next most variance.
And so on...

You can then keep only the top 2, 5, or 10 components and discard the rest — reducing 50 features to 10 while keeping most of the information.`,
        chart:'pca_viz' },
      { heading:'Explained Variance Ratio',
        content:`Each component has an explained variance ratio — how much of the total variance it captures.

Example output:
PC1: 45% variance
PC2: 23% variance
PC3: 12% variance
PC4: 8% variance
Total (4 components): 88% variance

This means 4 components capture 88% of all information in the original 50 features. You lost only 12% of information while reducing dimensionality by 92%.

Target: aim for 95% cumulative explained variance.` },
      { heading:'When to use PCA',
        content:`✅ Too many features (>20–30 columns)
✅ Many features are correlated with each other
✅ Model is training very slowly — PCA speeds up training significantly
✅ Visualise high-dimensional data in 2D or 3D (use n_components=2)
✅ Remove noise from data before training

❌ When interpretability is crucial — PCA components lose their original meaning
❌ When you have fewer features than samples — not needed
❌ When features are already independent — PCA won't help much

Always apply StandardScaler BEFORE PCA. PCA is sensitive to feature scale.` },
    ]
  },

  // ════════════════════════════════════════════════════════════════
  //  TECHNIQUES
  // ════════════════════════════════════════════════════════════════
  {
    id:'scaling', title:'Feature Scaling', tag:'Techniques', color:'#ff6b35', icon:Zap,
    summary:'Putting all features on the same scale so distance-based and gradient-based algorithms work correctly.',
    sections:[
      { heading:'Why scaling matters',
        content:`Imagine two features:
• Age: values 0–80
• Annual Income: values 20,000–500,000

For KNN, SVM, or Linear Regression, income will completely dominate distance calculations and coefficient magnitudes just because its numbers are bigger — not because it is more important.

Scaling fixes this by bringing all features to the same range, so every feature gets a fair chance.`,
        chart:'scaling_viz' },
      { heading:'StandardScaler (Z-score normalisation)',
        content:`Formula: z = (x - μ) / σ

Result: Mean = 0, Standard Deviation = 1

Best for: KNN, SVM, Logistic Regression, Linear Regression, PCA, Neural Networks

When the data has outliers: StandardScaler is affected by them but still works for most cases.

This is what NeuralFlow uses automatically.` },
      { heading:'MinMaxScaler (Normalisation)',
        content:`Formula: x_scaled = (x - x_min) / (x_max - x_min)

Result: All values between 0 and 1

Best for: When you need values in a bounded range (neural network input layers, image pixel values)

Weakness: Very sensitive to outliers. One extreme outlier can compress all other values into a tiny range.` },
      { heading:'RobustScaler',
        content:`Formula: x_scaled = (x - median) / IQR

Uses the median and interquartile range instead of mean and standard deviation.

Best for: Data with many outliers. The median and IQR are not affected by extreme values.` },
      { heading:'Which algorithms need scaling?',
        content:`MUST scale:
• KNN — distance-based
• SVM — distance-based, kernel computations
• Logistic Regression — gradient descent convergence
• Linear Regression — coefficient magnitudes
• K-Means — distance-based
• PCA — variance calculations
• Neural Networks — gradient descent

Do NOT need scaling:
• Decision Tree — splits on thresholds, not distances
• Random Forest — same as above
• XGBoost — same as above
• Naive Bayes — probability-based` },
    ]
  },

  {
    id:'encoding', title:'Categorical Encoding', tag:'Techniques', color:'#ff6b35', icon:Database,
    summary:'Converting text categories (like "red", "blue") into numbers that ML algorithms can understand.',
    sections:[
      { heading:'Why we need encoding',
        content:`Machine learning algorithms work with numbers, not text. If you have a "Colour" column with values "Red", "Green", "Blue", you must convert them to numbers before training.

But HOW you convert matters enormously — wrong encoding can introduce false relationships or make linear models think there is an ordering where there is none.` },
      { heading:'Label Encoding',
        content:`Assigns a unique integer to each category:
Red → 0, Green → 1, Blue → 2

Problem: This implies an ordering (Blue > Green > Red) that does not exist. Linear models and KNN will treat Blue as "more" than Red.

✅ Use for: Tree-based models (Random Forest, XGBoost, Decision Tree) — they split on thresholds so the false ordering doesn't hurt them.
✅ Use for: Ordinal features with genuine ordering (Small < Medium < Large).
❌ Do NOT use for: Nominal categories with linear/distance-based models.` },
      { heading:'One-Hot Encoding',
        content:`Creates a new binary column for each category:

Colour_Red: [1, 0, 0]
Colour_Green: [0, 1, 0]
Colour_Blue: [0, 0, 1]

No false ordering. Each category is independent.

✅ Use for: Nominal categories with linear models, KNN, SVM
✅ Best practice: use drop_first=True to avoid the dummy variable trap (perfect multicollinearity)
❌ Problem: If a category has hundreds of unique values, you create hundreds of columns (high cardinality). Use target encoding instead.` },
      { heading:'Target Encoding (Mean Encoding)',
        content:`Replaces each category with the mean target value for that category.

Example (predicting house price):
Location "Downtown" → mean price = 450,000
Location "Suburbs" → mean price = 280,000
Location "Rural" → mean price = 150,000

✅ Handles high cardinality (1000+ unique categories)
✅ Captures the relationship between category and target
❌ Risk of data leakage — must use cross-validation when computing means` },
    ]
  },

  {
    id:'missing_values', title:'Handling Missing Values', tag:'Techniques', color:'#ff6b35', icon:FlaskConical,
    summary:'Strategies for dealing with NaN and null values in your dataset before training.',
    sections:[
      { heading:'Why missing values matter',
        content:`Most ML algorithms cannot handle NaN values — they will throw an error or produce garbage results. You must deal with missing values in preprocessing.

First, understand WHY values are missing:
• Missing Completely At Random (MCAR): no pattern, safe to impute
• Missing At Random (MAR): missingness depends on other observed features
• Missing Not At Random (MNAR): missingness depends on the missing value itself (e.g. high earners skip income questions) — hardest to handle` },
      { heading:'Simple imputation strategies',
        content:`Mean imputation: fill with column mean.
→ Fast and simple. Works when data is roughly symmetric.
→ Does not work with skewed distributions or outliers.

Median imputation: fill with column median.
→ Better than mean for skewed data. Robust to outliers.
→ This is what NeuralFlow uses by default.

Mode imputation: fill categorical with most frequent value.
→ Simple but can introduce bias if one category dominates.

Constant imputation: fill with 0, "Unknown", or a sentinel value.
→ Useful when missingness itself is informative.` },
      { heading:'Advanced strategies',
        content:`KNN Imputation: use K nearest neighbours to estimate missing values.
→ More accurate than simple statistics, but slow for large datasets.

Iterative Imputation (MICE): treat each feature with missing values as a target and train a regression model to predict it using all other features. Repeat iteratively.
→ Most accurate, but computationally expensive.

Add missingness indicator: create a new binary column "feature_was_missing" (1=missing, 0=present) alongside your imputed values. This lets the model learn if missingness itself is predictive.` },
      { heading:'When to just drop rows or columns',
        content:`Drop rows: if a row has >50% missing values AND the dataset is large enough to lose those rows.

Drop columns: if a column has >70–80% missing values — imputing that many values introduces too much artificial data.

Never drop columns just because they have some missing values — missing data in a feature might be informative.` },
    ]
  },

  // ════════════════════════════════════════════════════════════════
  //  METRICS
  // ════════════════════════════════════════════════════════════════
  {
    id:'classification_metrics', title:'Classification Metrics', tag:'Metrics', color:'#a78bfa', icon:Target,
    summary:'How to measure whether your classification model is actually good — accuracy is rarely enough.',
    sections:[
      { heading:'Accuracy — the most misunderstood metric',
        content:`Accuracy = Correct Predictions / Total Predictions

Sounds perfect, right? Wrong. Consider this:

Dataset: 950 healthy patients, 50 with cancer.
Model that predicts "healthy" for EVERYONE:
Accuracy = 950/1000 = 95% ← looks great!
But it missed ALL 50 cancer cases.

Accuracy is misleading when classes are imbalanced. Always check Precision, Recall, and F1 too.

Use accuracy when: classes are roughly balanced (within 60/40).`,
        chart:'metrics_compare' },
      { heading:'Confusion Matrix — the full picture',
        content:`A confusion matrix shows all prediction outcomes:

                  Predicted NEG   Predicted POS
Actual NEG   |  True Neg (TN)  | False Pos (FP) |  ← specificity
Actual POS   | False Neg (FN)  | True Pos (TP)  |  ← recall/sensitivity

True Positive (TP): Predicted positive, actually positive ✅
True Negative (TN): Predicted negative, actually negative ✅
False Positive (FP): Predicted positive, actually negative ❌ — Type I Error
False Negative (FN): Predicted negative, actually positive ❌ — Type II Error`,
        chart:'confusion_matrix_viz' },
      { heading:'Precision vs Recall — the tradeoff',
        content:`Precision = TP / (TP + FP)
"Of everything the model called positive, how many actually were?"
→ Minimise false positives
→ Use when FP is costly: spam filter (don't want real emails in spam), fraud alerts (don't alert good customers)

Recall (Sensitivity) = TP / (TP + FN)
"Of everything that was actually positive, how many did the model catch?"
→ Minimise false negatives
→ Use when FN is costly: cancer detection (don't miss sick patients), fraud detection (don't miss fraud)

The Precision-Recall Tradeoff: improving one often hurts the other. Choose based on your use case.` },
      { heading:'F1-Score and when to use it',
        content:`F1-Score = 2 × (Precision × Recall) / (Precision + Recall)

The harmonic mean of Precision and Recall. It penalises extreme imbalance between the two.

F1 = 0.9 means both precision and recall are high
F1 = 0.5 means either precision OR recall (or both) are low

Use F1 when: classes are imbalanced AND both false positives AND false negatives matter.

Variants:
• Macro F1: average F1 across all classes (treats all classes equally)
• Weighted F1: average weighted by class support (accounts for class imbalance)` },
      { heading:'ROC-AUC Score',
        content:`ROC (Receiver Operating Characteristic) curve plots:
• X-axis: False Positive Rate (FPR = FP / (FP+TN))
• Y-axis: True Positive Rate (TPR = TP / (TP+FN)) = Recall

AUC (Area Under the Curve): ranges from 0.5 (random guessing) to 1.0 (perfect).

AUC = 0.5: no better than random
AUC = 0.7–0.8: acceptable
AUC = 0.8–0.9: good
AUC > 0.9: excellent

ROC-AUC is threshold-independent — it measures how well the model ranks positives above negatives, regardless of where you set the classification threshold.` },
    ]
  },

  {
    id:'regression_metrics', title:'Regression Metrics', tag:'Metrics', color:'#a78bfa', icon:TrendingUp,
    summary:'How to measure the error in your regression model predictions — each metric tells a different story.',
    sections:[
      { heading:'R² Score (Coefficient of Determination)',
        content:`R² measures how much of the variance in the target variable your model explains.

R² = 1 - (SS_res / SS_tot)
Where SS_res = sum of squared residuals, SS_tot = total variance of y

R² = 1.0: perfect fit (the model explains 100% of variance)
R² = 0.8: the model explains 80% of variance
R² = 0.0: the model is no better than predicting the mean of y
R² < 0: the model is WORSE than just predicting the mean

Caution: R² always increases when you add more features, even useless ones. Use Adjusted R² when comparing models with different numbers of features.`,
        chart:'r2_viz' },
      { heading:'MAE — Mean Absolute Error',
        content:`MAE = (1/n) × Σ|y_actual - y_predicted|

The average absolute difference between predictions and actual values. Expressed in the same units as your target.

Example: MAE = 5,000 for house price prediction means your predictions are off by £5,000 on average.

✅ Easy to interpret — same units as target
✅ Robust to outliers — large errors don't get extra weight
❌ Doesn't penalise large errors more than small ones
❌ Not differentiable at 0, so harder to optimise mathematically` },
      { heading:'MSE and RMSE',
        content:`MSE = (1/n) × Σ(y_actual - y_predicted)²

Mean Squared Error — squares the errors, so large errors are penalised MUCH more than small ones.

RMSE = √MSE

Root Mean Squared Error — same as MSE but back in the original units. More interpretable.

RMSE = 8,000 means your typical error is about £8,000 (larger than MAE because outliers are penalised more).

✅ RMSE penalises large errors heavily — good when large errors are unacceptable
✅ Differentiable — easier to optimise
❌ Sensitive to outliers — one huge error can make RMSE look terrible` },
      { heading:'Which metric to choose?',
        content:`Use MAE when: outliers exist and large errors are not catastrophically worse than small ones. Example: predicting delivery times — being off by 2 hours vs 4 hours is proportionally bad.

Use RMSE when: large errors are disproportionately bad. Example: self-driving car predictions — a 10cm error is fine, a 10m error is catastrophic.

Use R² when: you want to understand what percentage of variance the model explains. Good for comparing models across different datasets.

Always report multiple metrics. A model with great R² might still have high RMSE if outliers exist.` },
    ]
  },

  {
    id:'clustering_metrics', title:'Clustering Metrics', tag:'Metrics', color:'#a78bfa', icon:Layers,
    summary:'How to evaluate unsupervised clustering when there are no true labels to compare against.',
    sections:[
      { heading:'The challenge of evaluating clustering',
        content:`Clustering is unsupervised — there are no ground truth labels to compare against (if you had labels, you would use classification instead). So how do you know if your clusters are good?

You evaluate clusters based on their internal structure:
• Compactness — points within a cluster should be close to each other
• Separation — different clusters should be far from each other

The ideal clustering has tight, compact clusters that are well-separated from each other.` },
      { heading:'Silhouette Score',
        content:`The silhouette score measures how similar each point is to its own cluster compared to other clusters.

For each point i:
a(i) = average distance to all other points in the SAME cluster
b(i) = average distance to all points in the NEAREST other cluster
silhouette(i) = (b(i) - a(i)) / max(a(i), b(i))

Score ranges from -1 to +1:
+1: point is perfectly in its own cluster, far from others ✅
0: point is on the boundary between two clusters
-1: point might be in the wrong cluster ❌

Average silhouette score > 0.5 indicates reasonable clustering.`,
        chart:'silhouette_viz' },
      { heading:'Inertia (Within-Cluster Sum of Squares)',
        content:`Inertia = total sum of squared distances from each point to its cluster centroid.

Lower inertia = tighter, more compact clusters.

Used in the Elbow Method to choose optimal K:
• Run K-Means with K=1,2,3,...,10
• Plot inertia for each K
• Pick K at the "elbow" — where adding more clusters gives diminishing returns

Limitation: inertia always decreases as K increases (more clusters = tighter fit). It cannot tell you the absolute optimal K alone — combine with Silhouette Score.` },
      { heading:'Davies-Bouldin Index',
        content:`Average similarity ratio between each cluster and its most similar cluster.

DB = (1/K) × Σ max[(σᵢ + σⱼ) / d(cᵢ,cⱼ)]

Where σ = average distance within cluster, d(cᵢ,cⱼ) = distance between cluster centres.

Lower is better. DB = 0 means perfect clustering.

Unlike Silhouette Score, Davies-Bouldin is faster to compute for large datasets but less intuitive to interpret.` },
    ]
  },

  {
    id:'cross_validation', title:'Cross-Validation', tag:'Metrics', color:'#a78bfa', icon:Shuffle,
    summary:'A robust technique for evaluating model performance using multiple train/test splits.',
    sections:[
      { heading:'Why a single train/test split is not enough',
        content:`A single 80/20 split might be "unlucky". The 20% you chose might happen to be easy or hard examples, giving you a misleadingly good or bad score.

Cross-validation solves this by testing on MULTIPLE different 20% chunks and averaging the results.

This gives you:
• A more reliable estimate of true performance
• A measure of performance variance (how consistent is the model?)` },
      { heading:'K-Fold Cross-Validation',
        content:`The most common type. With K=5:

Fold 1: Train on [2,3,4,5] → Test on [1] → Score 1
Fold 2: Train on [1,3,4,5] → Test on [2] → Score 2
Fold 3: Train on [1,2,4,5] → Test on [3] → Score 3
Fold 4: Train on [1,2,3,5] → Test on [4] → Score 4
Fold 5: Train on [1,2,3,4] → Test on [5] → Score 5

Final Score = average of [Score1, Score2, Score3, Score4, Score5]

K=5 or K=10 are the most common choices. Higher K = more reliable but slower.` },
      { heading:'Stratified K-Fold',
        content:`For imbalanced classification problems, regular K-Fold might put all examples of a rare class into one fold.

Stratified K-Fold ensures each fold has the same proportion of each class as the overall dataset.

Always use Stratified K-Fold for classification. scikit-learn's cross_val_score uses it automatically for classifiers.` },
      { heading:'Leave-One-Out (LOO)',
        content:`A special case of K-Fold where K = number of samples. Each sample is the test set once.

✅ Maximum use of data for training
✅ Gives nearly unbiased estimate
❌ Extremely slow for large datasets
❌ High variance in the estimate

Best for: very small datasets (under 100 rows) where every sample counts.` },
    ]
  },

  // ════════════════════════════════════════════════════════════════
  //  FUNDAMENTALS — NEW
  // ════════════════════════════════════════════════════════════════
  {
    id:'what_is_ml', title:'What is Machine Learning?', tag:'Fundamentals', color:'#6c8eff', icon:Brain,
    summary:'Machine Learning is teaching computers to learn from data instead of programming them with explicit rules.',
    sections:[
      { heading:'Traditional Programming vs Machine Learning',
        content:`Traditional Programming:
You write RULES → Feed DATA → Get OUTPUT

Example: "If price < 200 AND rating > 4 → recommend"
You must think of every rule manually.

Machine Learning:
You feed DATA + OUTPUT → The algorithm discovers the RULES

Example: Show 10,000 past purchases and outcomes → the model learns which combinations lead to purchases on its own.

This is the fundamental shift. Instead of programming logic, you program the learning process.`,
        chart:'ml_vs_prog' },
      { heading:'The three ingredients of ML',
        content:`Every ML project needs exactly three things:

1. DATA — historical examples the model learns from
   More data = better models (usually)
   Quality matters more than quantity

2. FEATURES — the input columns (X)
   What information does the model see?
   Age, income, location, past behaviour...

3. LABELS / TARGET — what you want to predict (y)
   For supervised learning: the answer column
   House price, spam/not spam, churn/no churn` },
      { heading:'Types of Machine Learning',
        content:`Supervised Learning: You have labelled data — both input (X) and correct output (y).
The model learns to predict y from X.
Examples: house price prediction, spam detection, disease diagnosis

Unsupervised Learning: You only have input data (X) — no labels.
The model finds hidden structure on its own.
Examples: customer segmentation, anomaly detection, topic modelling

Reinforcement Learning: An agent learns by taking actions in an environment and receiving rewards or penalties.
Examples: game playing (AlphaGo), robotics, trading algorithms

Semi-supervised Learning: A small amount of labelled data + large amount of unlabelled data.
Useful when labelling is expensive (e.g. medical images).` },
      { heading:'The ML workflow in practice',
        content:`Every ML project follows the same steps:

1. Define the problem — What exactly are you predicting? What metric matters?
2. Collect data — Get enough historical examples with labels
3. Explore & clean — Understand your data, fix missing values, remove outliers
4. Feature engineering — Transform raw data into useful features
5. Train a model — Choose algorithm, train on training set
6. Evaluate — Measure performance on test set
7. Tune — Adjust hyperparameters to improve performance
8. Deploy — Put the model in production where it makes real predictions
9. Monitor — Track performance over time, retrain when data drifts

NeuralFlow automates steps 3–7 for you.` },
    ]
  },

  {
    id:'types_of_data', title:'Types of Data in ML', tag:'Fundamentals', color:'#6c8eff', icon:Database,
    summary:'Understanding numerical, categorical, ordinal, and text data — and how each is handled differently.',
    sections:[
      { heading:'Numerical (Quantitative) Data',
        content:`Values that are actual numbers with mathematical meaning.

Continuous: can take any value in a range
Examples: height (1.75m), temperature (36.6°C), price (£245.99)
→ Use mean, median, standard deviation to describe
→ Can apply StandardScaler, MinMaxScaler directly

Discrete: only specific integer values
Examples: number of children (0,1,2,3), star rating (1–5), age in years
→ Sometimes treated as categorical if few unique values
→ Sometimes treated as continuous if many unique values` },
      { heading:'Categorical (Qualitative) Data',
        content:`Values that represent groups or categories — no mathematical meaning between values.

Nominal: no inherent order
Examples: colour (red/blue/green), country, product category, gender
→ Use One-Hot Encoding for linear/distance models
→ Use Label/Ordinal Encoding for tree models

Ordinal: categories WITH a meaningful order
Examples: education level (High School < Bachelor < Master < PhD), satisfaction (low/medium/high)
→ Use Ordinal Encoding to preserve the order
→ Do NOT use One-Hot (loses the order information)` },
      { heading:'Text Data',
        content:`Raw text that needs special handling before it can be used in ML.

Bag of Words: represent each document as word counts
→ "I love cats" → {I:1, love:1, cats:1, dogs:0, ...}

TF-IDF (Term Frequency-Inverse Document Frequency): 
→ Weights rare words higher than common words
→ "the" appears everywhere so gets low weight; "oncology" is rare so gets high weight

Word Embeddings (Word2Vec, GloVe):
→ Represent words as dense vectors that capture meaning
→ Similar words are close in vector space
→ king - man + woman ≈ queen (famous example)` },
      { heading:'Time Series Data',
        content:`Data points collected at regular time intervals.

Special challenges:
• Data points are NOT independent — today depends on yesterday
• Standard train/test split is wrong — you must split by TIME, not randomly
• Must preserve temporal order — never shuffle time series data

Key features to extract from timestamps:
• Hour of day, day of week, month, season
• Time since last event
• Rolling averages (7-day mean, 30-day mean)
• Lag features (value at t-1, t-2, t-7)

Algorithms suited for time series: ARIMA, Prophet, LSTM, XGBoost with lag features` },
    ]
  },

  {
    id:'gradient_descent', title:'Gradient Descent', tag:'Fundamentals', color:'#6c8eff', icon:TrendingUp,
    summary:'The optimisation algorithm that most ML models use to learn — it finds the minimum of the loss function.',
    sections:[
      { heading:'The core intuition',
        content:`Imagine you are blindfolded on a hilly landscape and you want to reach the lowest valley. You cannot see the whole landscape — you can only feel the slope under your feet.

Your strategy: take a small step in the downhill direction. Repeat until you stop descending.

That is Gradient Descent. The "landscape" is the loss function (how wrong the model is). The "valley" is the minimum loss (where the model is most accurate). Each step adjusts the model's weights slightly in the direction that reduces the loss.`,
        chart:'gradient_viz' },
      { heading:'The Learning Rate',
        content:`The learning rate controls how big each step is.

Too large: you overshoot the valley and bounce around, never converging
Too small: you take tiny steps and training takes forever
Just right: smooth convergence to the minimum

Common learning rates: 0.001 to 0.1

Adaptive learning rates (Adam, RMSprop) automatically adjust the learning rate during training — this is why Adam is the default optimiser in most deep learning frameworks.` },
      { heading:'Three variants',
        content:`Batch Gradient Descent: compute gradient on the ENTIRE dataset before taking one step.
→ Very slow for large datasets, but smooth convergence
→ Not practical beyond ~10,000 rows

Stochastic Gradient Descent (SGD): compute gradient on ONE random sample at a time.
→ Very fast, noisy updates, can escape local minima
→ Used in neural networks with large datasets

Mini-Batch Gradient Descent: compute gradient on a SMALL BATCH (32–512 samples).
→ Best of both worlds — fast AND relatively smooth
→ This is what most deep learning uses in practice` },
      { heading:'Loss Functions',
        content:`The loss function measures how wrong the model is. Gradient Descent minimises it.

For Regression:
• MSE (Mean Squared Error): large errors penalised heavily
• MAE (Mean Absolute Error): all errors treated equally
• Huber Loss: MSE for small errors, MAE for large errors (robust to outliers)

For Classification:
• Binary Cross-Entropy: for binary classification
• Categorical Cross-Entropy: for multi-class classification
• Hinge Loss: used by SVM

The choice of loss function shapes what the model optimises for.`,
        chart:'loss_landscape' },
    ]
  },

  // ════════════════════════════════════════════════════════════════
  //  TECHNIQUES — NEW
  // ════════════════════════════════════════════════════════════════
  {
    id:'imbalanced_data', title:'Imbalanced Data & SMOTE', tag:'Techniques', color:'#ff6b35', icon:Layers,
    summary:'When one class has far more samples than another — and how to fix it so your model learns both classes.',
    sections:[
      { heading:'The problem with imbalanced classes',
        content:`Imagine a fraud detection dataset:
• 99,000 legitimate transactions (class 0)
• 1,000 fraudulent transactions (class 1)

A model that predicts "legitimate" for EVERYTHING gets 99% accuracy. But it catches ZERO fraud cases. The model learned to ignore the minority class because it was "punished" so rarely for getting it wrong.

This is the class imbalance problem. It affects: fraud detection, disease diagnosis, rare event prediction, churn prediction.` },
      { heading:'Undersampling — remove majority class samples',
        content:`Random Undersampling: randomly delete samples from the majority class until classes are balanced.

Before: 99,000 legitimate, 1,000 fraud
After: 1,000 legitimate, 1,000 fraud

✅ Fast and simple
✅ Reduces training time
❌ You throw away potentially useful data
❌ Can lose important patterns from the majority class

Better variant — Tomek Links: only removes majority class samples that are closest to the minority class (the borderline ambiguous samples).` },
      { heading:'SMOTE — Synthetic Minority Oversampling',
        content:`SMOTE creates NEW synthetic minority class samples instead of duplicating existing ones.

How SMOTE works:
1. For each minority sample, find its K nearest neighbours (also minority)
2. Draw a line between the sample and one of its neighbours
3. Place a new synthetic sample at a random point along that line

This creates realistic-looking new samples that fill the feature space between real minority samples.

Before: 99,000 legitimate, 1,000 fraud
After: 99,000 legitimate, 99,000 synthetic fraud (or any ratio you choose)

✅ Creates diverse synthetic samples (not just duplicates)
✅ Works well for most tabular data
❌ Can create noise if minority class has outliers` },
      { heading:'Other approaches to imbalanced data',
        content:`Class Weights: tell the algorithm to penalise mistakes on the minority class more heavily.
→ In scikit-learn: class_weight='balanced'
→ No data modification needed — easiest approach

Threshold Moving: instead of default 0.5 decision threshold, lower it to catch more positive cases.
→ Improves recall at the cost of precision
→ Useful when recall matters (medical diagnosis)

Use better metrics: stop using accuracy. Use:
→ F1-Score (balances precision and recall)
→ ROC-AUC (threshold-independent)
→ Precision-Recall AUC (better for severe imbalance)` },
    ]
  },

  {
    id:'hyperparameter_tuning', title:'Hyperparameter Tuning', tag:'Techniques', color:'#ff6b35', icon:Zap,
    summary:'Finding the best settings for your model — the systematic way, not trial and error.',
    sections:[
      { heading:'Parameters vs Hyperparameters',
        content:`Parameters: values the model LEARNS from training data.
Examples: coefficients in Linear Regression, split thresholds in Decision Trees, weights in neural networks.
→ You never set these manually — training sets them automatically.

Hyperparameters: settings YOU choose BEFORE training that control the learning process.
Examples: learning_rate, n_estimators, max_depth, C, kernel, n_neighbors.
→ These are not learned — they must be set by you (or automated search).

The goal of hyperparameter tuning is to find the combination that maximises performance on unseen data.` },
      { heading:'Grid Search',
        content:`Try every combination of hyperparameters from a predefined grid.

Example grid for Random Forest:
n_estimators: [50, 100, 200]
max_depth: [5, 10, 20, None]
criterion: ['gini', 'entropy']

Grid Search tries: 3 × 4 × 2 = 24 combinations
With 5-fold CV: 24 × 5 = 120 model fits

✅ Guaranteed to find the best combination in the grid
❌ Computationally expensive — exponential in the number of hyperparameters
❌ You must know which values to include in the grid`,
        chart:'grid_search_viz' },
      { heading:'Random Search',
        content:`Instead of trying every combination, randomly sample combinations from the hyperparameter space.

Research (Bergstra & Bengio 2012) showed that Random Search finds equally good or better solutions than Grid Search in far fewer iterations — because usually only a few hyperparameters matter, and Random Search explores more values for each.

n_iter=50 with RandomizedSearchCV tries 50 random combinations × 5 folds = 250 fits vs Grid Search's potentially 1000+.

✅ Much faster than Grid Search
✅ Works better when many hyperparameters are irrelevant
✅ Can search continuous distributions, not just discrete grids` },
      { heading:'Bayesian Optimisation',
        content:`The smartest approach. Instead of random or exhaustive search, it uses the results of previous evaluations to decide where to search next.

It builds a probabilistic model (surrogate model) of the loss function and focuses on promising regions.

Tools: Optuna, Hyperopt, scikit-optimize

Process:
1. Try a few random combinations first
2. Fit a surrogate model to results so far
3. Use the surrogate to predict the most promising next combination
4. Evaluate that combination
5. Update the surrogate
6. Repeat

✅ Finds good hyperparameters with far fewer evaluations
✅ Best for expensive models (XGBoost, neural networks)
❌ More complex to set up than Grid/Random Search` },
    ]
  },

  {
    id:'data_leakage', title:'Data Leakage', tag:'Techniques', color:'#ff6b35', icon:Activity,
    summary:'The silent model killer — when information from the future or test set accidentally leaks into training.',
    sections:[
      { heading:'What is data leakage?',
        content:`Data leakage happens when information that would not be available at prediction time is accidentally used during training. The model learns to "cheat" using future information, giving you unrealistically high scores that completely collapse in production.

It is the most common reason why a model scores 99% in development but 60% when deployed.

Two types:
1. Target Leakage — a feature is derived from or correlated with the target after the fact
2. Train-Test Contamination — test data influences the training process` },
      { heading:'Target Leakage — examples',
        content:`Example 1 — Medical:
Predicting whether a patient has pneumonia.
Feature included: "prescribed_antibiotics" (1=yes)
Problem: antibiotics are prescribed BECAUSE of pneumonia — this feature contains the answer!

Example 2 — Finance:
Predicting loan default.
Feature included: "debt_settlement_flag" (whether they settled a debt)
Problem: settling a debt happens AFTER defaulting.

Example 3 — E-commerce:
Predicting if a customer will return a product.
Feature included: "return_label_printed" 
Problem: this happens AFTER the return decision.

Rule: Ask for every feature — "Would I have this information at the time of prediction?"` },
      { heading:'Train-Test Contamination',
        content:`This happens when any step in preprocessing uses information from the test set.

Wrong approach (LEAKAGE):
scaler.fit(X_all_data)          ← fits on test data too!
X_train_scaled = scaler.transform(X_train)
X_test_scaled = scaler.transform(X_test)

Correct approach (NO LEAKAGE):
scaler.fit(X_train)             ← fit ONLY on training data
X_train_scaled = scaler.transform(X_train)
X_test_scaled = scaler.transform(X_test)

Same rule applies to: imputers, encoders, feature selectors, PCA — ALL preprocessing steps must be fit on training data only.

NeuralFlow handles this correctly — all preprocessing is fit on training data and applied to test data.` },
      { heading:'How to detect leakage',
        content:`Red flags to watch for:

1. Suspiciously high accuracy (>99%) — too good to be true
2. One feature with >90% importance — that feature might contain the target
3. Performance collapses immediately in production
4. Model performs far better on test set than validation set
5. A feature that is logically derived from the target (like a confirmation email for a purchase when predicting purchases)

How to investigate:
→ Shuffle the target column — performance should drop to random
→ If shuffling the target barely changes performance, you have leakage
→ Remove suspicious high-importance features and retrain` },
    ]
  },

  {
    id:'regularisation', title:'Regularisation', tag:'Techniques', color:'#ff6b35', icon:GitBranch,
    summary:'Techniques that prevent overfitting by penalising model complexity during training.',
    sections:[
      { heading:'Why we need regularisation',
        content:`Without constraints, a model will keep making itself more complex to perfectly fit every training point — including noise. Regularisation adds a penalty for complexity, forcing the model to stay simple enough to generalise.

Think of it as a tax on complexity. The model can be more complex, but it has to pay a "penalty" in the loss function for every unit of added complexity. This pushes the model to only add complexity when it genuinely helps.` },
      { heading:'L1 Regularisation (Lasso)',
        content:`Adds the sum of absolute values of coefficients to the loss:
Loss = Original Loss + λ × Σ|βᵢ|

Key property: L1 can shrink coefficients to EXACTLY zero, effectively removing features.
This makes Lasso a built-in feature selector.

When to use: when you suspect many features are irrelevant and want automatic feature selection.

λ (lambda / alpha): controls regularisation strength
• λ = 0: no regularisation (plain linear regression)
• Large λ: aggressive regularisation, many features zeroed out` },
      { heading:'L2 Regularisation (Ridge)',
        content:`Adds the sum of squared coefficients to the loss:
Loss = Original Loss + λ × Σβᵢ²

Key property: L2 shrinks all coefficients towards zero but rarely to exactly zero. All features are kept but their influence is reduced.

When to use: when all features might be somewhat relevant, or when features are correlated with each other (multicollinearity).

Comparison:
• L1 (Lasso): sparse solution, feature selection, better when few features matter
• L2 (Ridge): dense solution, all features kept, better when all features matter
• ElasticNet: combines both` },
      { heading:'Regularisation in other algorithms',
        content:`Linear/Logistic Regression: L1 (Lasso), L2 (Ridge), or ElasticNet
→ Controlled by the C parameter (C = 1/λ, so LOWER C = MORE regularisation)

Decision Trees / Random Forest: max_depth, min_samples_leaf, min_samples_split
→ These limit tree complexity instead of adding a penalty

XGBoost: reg_alpha (L1), reg_lambda (L2), plus max_depth, min_child_weight

Neural Networks: dropout (randomly zero out neurons), weight decay (L2 on weights), batch normalisation, early stopping

SVM: the C parameter controls the margin vs misclassification tradeoff` },
    ]
  },

  // ════════════════════════════════════════════════════════════════
  //  ALGORITHMS — NEW
  // ════════════════════════════════════════════════════════════════
  {
    id:'ensemble_methods', title:'Ensemble Methods', tag:'Algorithms', color:'#00e5c3', icon:Star,
    summary:'Combining multiple models to get better predictions than any single model alone.',
    sections:[
      { heading:'Why ensembles work',
        content:`The wisdom of crowds: a group of diverse, independent predictors almost always outperforms the best individual predictor.

Key requirements for ensembles to work:
1. Diversity — models must make different types of errors
2. Independence — models should be trained on different data or with different algorithms
3. Reasonable individual performance — each model should be better than random

The errors of diverse models cancel each other out. Where model A is wrong, model B or C is likely right.`,
        chart:'ensemble_chart' },
      { heading:'Bagging (Bootstrap Aggregating)',
        content:`Train many models IN PARALLEL on different random subsets of the data (with replacement). Combine predictions by averaging (regression) or voting (classification).

Key property: reduces variance — the averaged prediction is much more stable than any individual prediction.

Example algorithms:
• Random Forest: bagging applied to Decision Trees + random feature selection
• Extra Trees: even more randomisation — splits are chosen randomly, not optimally

When to use: high-variance models like Decision Trees benefit most from bagging.` },
      { heading:'Boosting',
        content:`Train models SEQUENTIALLY. Each model focuses on the errors of the previous ones. Later models are weighted more if they correct important mistakes.

Key property: reduces bias AND variance — the ensemble learns progressively harder patterns.

Example algorithms:
• AdaBoost: adjusts sample weights based on previous errors
• Gradient Boosting: fits each new tree to the residuals (errors) of the ensemble
• XGBoost: faster, regularised gradient boosting with many practical improvements
• LightGBM: even faster than XGBoost for very large datasets
• CatBoost: handles categorical features natively without encoding` },
      { heading:'Stacking',
        content:`Train multiple base models (level 0), then train a "meta-learner" (level 1) on their predictions.

Level 0 models: Random Forest, XGBoost, SVM, KNN (each trained on training data)
↓ their predictions become new features
Level 1 meta-learner: Logistic Regression trained on the predictions of level 0 models

The meta-learner learns WHEN to trust each base model.

✅ Often the best performing approach in competitions (Kaggle winning solutions use stacking)
❌ Complex to implement correctly — need to use cross-val predictions to avoid leakage
❌ Slow to train — trains all base models PLUS the meta-learner` },
    ]
  },

  // ════════════════════════════════════════════════════════════════
  //  METRICS — NEW
  // ════════════════════════════════════════════════════════════════
  {
    id:'learning_curves', title:'Learning Curves', tag:'Metrics', color:'#a78bfa', icon:TrendingUp,
    summary:'Diagnosing whether your model needs more data or a different algorithm by plotting performance vs training size.',
    sections:[
      { heading:'What are learning curves?',
        content:`A learning curve plots model performance (training score and validation score) against the number of training samples used.

By looking at the shape of the curve you can diagnose exactly what is wrong with your model:
• Is the model underfitting or overfitting?
• Will more data help?
• Should you use a more complex model?

This takes the guesswork out of model improvement.`,
        chart:'learning_curve_chart' },
      { heading:'Pattern 1 — High Bias (Underfitting)',
        content:`Both training and validation scores are LOW and CONVERGE to a low value.

What you see:
Training score: 72% (plateau)
Validation score: 70% (plateau)
Gap: small

Diagnosis: the model is too simple. It cannot capture the pattern even with more data.

Fixes:
→ Use a more complex algorithm (Random Forest instead of Linear Regression)
→ Add more features or engineer new features
→ Add polynomial features to capture non-linear relationships
→ Decrease regularisation strength` },
      { heading:'Pattern 2 — High Variance (Overfitting)',
        content:`Training score is HIGH but validation score is LOW with a large gap between them.

What you see:
Training score: 96%
Validation score: 74%
Gap: large (22%)

Diagnosis: the model is too complex. It memorises training data but fails to generalise.

Fixes:
→ Get more training data (the gap usually shrinks with more data)
→ Add regularisation (increase max_depth or reduce n_estimators)
→ Use a simpler model
→ Apply feature selection to remove noise features` },
      { heading:'Pattern 3 — Good Fit',
        content:`Training and validation scores are both HIGH and the gap is SMALL.

What you see:
Training score: 92%
Validation score: 89%
Gap: small (3%)

Diagnosis: the model is well-fitted. 

What to do next:
→ If scores are high enough for your use case → deploy
→ If you need even better performance → try XGBoost, ensemble methods, or more feature engineering
→ Adding more data might give marginal improvements` },
    ]
  },

  {
    id:'precision_recall_curve', title:'Precision-Recall & ROC Curves', tag:'Metrics', color:'#a78bfa', icon:Activity,
    summary:'Visual tools for choosing the best classification threshold and comparing models beyond a single number.',
    sections:[
      { heading:'The classification threshold',
        content:`Most classifiers output a probability (e.g. 0.73 = 73% chance of fraud). A threshold converts this to a class label:

Default threshold = 0.5:
Probability ≥ 0.5 → predict positive
Probability < 0.5 → predict negative

But 0.5 is rarely the best threshold. Moving the threshold changes the precision-recall tradeoff:

Lower threshold (e.g. 0.3):
→ More positives predicted
→ Recall increases (catch more true positives)
→ Precision decreases (more false positives)

Higher threshold (e.g. 0.7):
→ Fewer positives predicted
→ Precision increases (predictions are more reliable)
→ Recall decreases (miss more true positives)` },
      { heading:'ROC Curve',
        content:`ROC (Receiver Operating Characteristic) curve plots:
X-axis: False Positive Rate (FPR) = FP / (FP + TN)
Y-axis: True Positive Rate (TPR) = TP / (TP + FN) = Recall

Each point on the curve represents a different threshold.

The diagonal line (FPR = TPR) represents random guessing (AUC = 0.5).
A perfect model has AUC = 1.0 (curve goes to top-left corner).

AUC interpretation:
0.5: random guessing
0.7–0.8: acceptable
0.8–0.9: good
0.9–0.95: very good
> 0.95: excellent (check for data leakage!)`,
        chart:'roc_chart' },
      { heading:'Precision-Recall Curve',
        content:`Better than ROC for severely imbalanced datasets.

Plots:
X-axis: Recall (sensitivity)
Y-axis: Precision

The baseline is the fraction of positive samples in the dataset.
A random classifier on a 1% positive dataset has Average Precision ≈ 0.01.

When to use PR curve instead of ROC:
→ Very imbalanced classes (fraud: 0.1%, rare disease: 0.5%)
→ When you care more about the minority class performance
→ When false positives and false negatives have different costs

Average Precision (AP) summarises the curve as a single number (area under PR curve).` },
      { heading:'Choosing the right threshold for your use case',
        content:`Use the ROC/PR curve to pick the threshold that best fits your business requirements:

Cancer screening: maximise recall (catch every case, even if many false alarms)
→ Pick threshold where recall ≥ 0.95, accept lower precision

Spam filter: maximise precision (don't lose real emails)
→ Pick threshold where precision ≥ 0.98, accept lower recall

Credit approval: balance both
→ Pick threshold that maximises F1-Score

Fraud alert with limited investigators:
→ Pick threshold that maximises precision given a fixed review capacity

The right threshold is a business decision, not a ML decision.` },
    ]
  },

]

// ── TAG CONFIG ────────────────────────────────────────────────────
const TAG_CONFIG = {
  Fundamentals: { color:'#6c8eff', desc:'Core ML concepts everyone should know' },
  Algorithms:   { color:'#00e5c3', desc:'How each algorithm actually works' },
  Techniques:   { color:'#ff6b35', desc:'Data preparation and engineering methods' },
  Metrics:      { color:'#a78bfa', desc:'How to measure model performance' },
}

// ── INLINE CHARTS ─────────────────────────────────────────────────
function InlineChart({ type }) {
  const dark = { background:'transparent' }

  if (type === 'overfit') {
    const data = [
      { epoch:1, train:60, test:58 }, { epoch:2, train:68, test:66 },
      { epoch:3, train:75, test:72 }, { epoch:4, train:81, test:76 },
      { epoch:5, train:86, test:78 }, { epoch:6, train:90, test:77 },
      { epoch:7, train:93, test:74 }, { epoch:8, train:95, test:71 },
      { epoch:9, train:97, test:68 }, { epoch:10, train:99, test:64 },
    ]
    return (
      <div className="mt-4 p-4 rounded-xl" style={{ background:'#0d0f14', border:'1px solid #1e2330' }}>
        <p className="text-subtle text-xs mb-3 font-500">Overfitting: training score keeps rising but test score drops</p>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2330" />
            <XAxis dataKey="epoch" tick={{ fill:'#4a5270', fontSize:10 }} label={{ value:'Training Epochs', position:'insideBottom', offset:-2, fill:'#4a5270', fontSize:10 }} />
            <YAxis tick={{ fill:'#4a5270', fontSize:10 }} domain={[50,100]} />
            <Tooltip contentStyle={TT_STYLE} formatter={(v,n) => [v+'%', n==='train'?'Training':'Test']} />
            <Legend wrapperStyle={{ color:'#8891aa', fontSize:11 }} />
            <Line type="monotone" dataKey="train" stroke="#6c8eff" strokeWidth={2} dot={false} name="train" />
            <Line type="monotone" dataKey="test" stroke="#ff6b35" strokeWidth={2} dot={false} name="test" strokeDasharray="5 3" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    )
  }

  if (type === 'bias_variance') {
    const data = [
      { complexity:'Very Simple', bias:90, variance:5, total:95 },
      { complexity:'Simple', bias:70, variance:15, total:85 },
      { complexity:'Moderate', bias:30, variance:25, total:55 },
      { complexity:'Complex', bias:12, variance:55, total:67 },
      { complexity:'Very Complex', bias:5, variance:85, total:90 },
    ]
    return (
      <div className="mt-4 p-4 rounded-xl" style={{ background:'#0d0f14', border:'1px solid #1e2330' }}>
        <p className="text-subtle text-xs mb-3 font-500">Bias-Variance Tradeoff — sweet spot is in the middle</p>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2330" />
            <XAxis dataKey="complexity" tick={{ fill:'#4a5270', fontSize:9 }} />
            <YAxis tick={{ fill:'#4a5270', fontSize:10 }} />
            <Tooltip contentStyle={TT_STYLE} />
            <Legend wrapperStyle={{ color:'#8891aa', fontSize:11 }} />
            <Line type="monotone" dataKey="bias" stroke="#ff6b35" strokeWidth={2} dot={false} name="Bias" />
            <Line type="monotone" dataKey="variance" stroke="#6c8eff" strokeWidth={2} dot={false} name="Variance" />
            <Line type="monotone" dataKey="total" stroke="#00e5c3" strokeWidth={2} dot={false} name="Total Error" strokeDasharray="5 3" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    )
  }

  if (type === 'linear_reg') {
    const data = Array.from({length:20}, (_,i) => ({ x: i*5, y: i*3.5 + 10 + (Math.random()-0.5)*15 }))
    return (
      <div className="mt-4 p-4 rounded-xl" style={{ background:'#0d0f14', border:'1px solid #1e2330' }}>
        <p className="text-subtle text-xs mb-3 font-500">Linear Regression — best fit line through data points</p>
        <ResponsiveContainer width="100%" height={180}>
          <ScatterChart>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2330" />
            <XAxis dataKey="x" tick={{ fill:'#4a5270', fontSize:10 }} name="Feature X" />
            <YAxis dataKey="y" tick={{ fill:'#4a5270', fontSize:10 }} name="Target Y" />
            <Tooltip contentStyle={TT_STYLE} />
            <Scatter data={data} fill="#6c8eff" fillOpacity={0.7} />
            <Line data={[{x:0,y:10},{x:95,y:79}]} type="linear" dataKey="y" stroke="#00e5c3" strokeWidth={2} dot={false} />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    )
  }

  if (type === 'sigmoid') {
    const data = Array.from({length:40}, (_,i) => {
      const x = -5 + i*0.25
      return { x: x.toFixed(2), y: parseFloat((1/(1+Math.exp(-x))).toFixed(3)) }
    })
    return (
      <div className="mt-4 p-4 rounded-xl" style={{ background:'#0d0f14', border:'1px solid #1e2330' }}>
        <p className="text-subtle text-xs mb-3 font-500">Sigmoid function — maps any value to a probability between 0 and 1</p>
        <ResponsiveContainer width="100%" height={160}>
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2330" />
            <XAxis dataKey="x" tick={{ fill:'#4a5270', fontSize:9 }} interval={7} />
            <YAxis tick={{ fill:'#4a5270', fontSize:10 }} domain={[0,1]} />
            <Tooltip contentStyle={TT_STYLE} formatter={v=>[v,'P(class=1)']} />
            <Area type="monotone" dataKey="y" stroke="#6c8eff" fill="#6c8eff22" strokeWidth={2} name="σ(z)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    )
  }

  if (type === 'rf_importance') {
    const data = [
      { feature:'Income', importance: 0.32 },
      { feature:'Age', importance: 0.24 },
      { feature:'Credit Score', importance: 0.19 },
      { feature:'Debt Ratio', importance: 0.13 },
      { feature:'Employment', importance: 0.08 },
      { feature:'Location', importance: 0.04 },
    ]
    return (
      <div className="mt-4 p-4 rounded-xl" style={{ background:'#0d0f14', border:'1px solid #1e2330' }}>
        <p className="text-subtle text-xs mb-3 font-500">Feature Importance — which features the forest uses most</p>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={data} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2330" horizontal={false} />
            <XAxis type="number" tick={{ fill:'#4a5270', fontSize:10 }} />
            <YAxis type="category" dataKey="feature" tick={{ fill:'#8891aa', fontSize:10 }} width={80} />
            <Tooltip contentStyle={TT_STYLE} formatter={v=>[(v*100).toFixed(1)+'%','Importance']} />
            <Bar dataKey="importance" radius={[0,4,4,0]}>
              {data.map((_,i) => <Cell key={i} fill={`rgba(108,142,255,${1-i*0.12})`} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    )
  }

  if (type === 'knn_viz') {
    const classA = Array.from({length:12},()=>({ x:Math.random()*40+5, y:Math.random()*40+5, label:'A' }))
    const classB = Array.from({length:12},()=>({ x:Math.random()*40+55, y:Math.random()*40+55, label:'B' }))
    return (
      <div className="mt-4 p-4 rounded-xl" style={{ background:'#0d0f14', border:'1px solid #1e2330' }}>
        <p className="text-subtle text-xs mb-3 font-500">KNN — classify new point (★) by majority vote of K nearest neighbours</p>
        <ResponsiveContainer width="100%" height={180}>
          <ScatterChart>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2330" />
            <XAxis type="number" dataKey="x" tick={{ fill:'#4a5270', fontSize:10 }} domain={[0,100]} />
            <YAxis type="number" dataKey="y" tick={{ fill:'#4a5270', fontSize:10 }} domain={[0,100]} />
            <Tooltip contentStyle={TT_STYLE} />
            <Scatter data={classA} fill="#6c8eff" fillOpacity={0.8} name="Class A" />
            <Scatter data={classB} fill="#ff6b35" fillOpacity={0.8} name="Class B" />
            <Scatter data={[{x:52,y:48}]} fill="#00e5c3" shape="star" name="New Point" />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    )
  }

  if (type === 'kmeans_viz') {
    const c1 = Array.from({length:15},()=>({ x:20+Math.random()*20, y:20+Math.random()*20, c:0 }))
    const c2 = Array.from({length:15},()=>({ x:65+Math.random()*20, y:20+Math.random()*20, c:1 }))
    const c3 = Array.from({length:15},()=>({ x:40+Math.random()*20, y:65+Math.random()*20, c:2 }))
    return (
      <div className="mt-4 p-4 rounded-xl" style={{ background:'#0d0f14', border:'1px solid #1e2330' }}>
        <p className="text-subtle text-xs mb-3 font-500">K-Means with K=3 — three natural clusters found</p>
        <ResponsiveContainer width="100%" height={180}>
          <ScatterChart>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2330" />
            <XAxis type="number" dataKey="x" tick={{ fill:'#4a5270', fontSize:10 }} domain={[0,100]} />
            <YAxis type="number" dataKey="y" tick={{ fill:'#4a5270', fontSize:10 }} domain={[0,100]} />
            <Tooltip contentStyle={TT_STYLE} />
            <Scatter data={c1} fill="#6c8eff" fillOpacity={0.8} name="Cluster 1" />
            <Scatter data={c2} fill="#00e5c3" fillOpacity={0.8} name="Cluster 2" />
            <Scatter data={c3} fill="#ff6b35" fillOpacity={0.8} name="Cluster 3" />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    )
  }

  if (type === 'elbow') {
    const data = [
      {k:1,inertia:3200},{k:2,inertia:2100},{k:3,inertia:900},{k:4,inertia:750},
      {k:5,inertia:680},{k:6,inertia:640},{k:7,inertia:610},{k:8,inertia:595},{k:9,inertia:585},{k:10,inertia:578}
    ]
    return (
      <div className="mt-4 p-4 rounded-xl" style={{ background:'#0d0f14', border:'1px solid #1e2330' }}>
        <p className="text-subtle text-xs mb-3 font-500">Elbow Method — K=3 is the optimal choice (biggest drop before it flattens)</p>
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2330" />
            <XAxis dataKey="k" tick={{ fill:'#4a5270', fontSize:10 }} label={{ value:'K (clusters)', position:'insideBottom', offset:-2, fill:'#4a5270', fontSize:10 }} />
            <YAxis tick={{ fill:'#4a5270', fontSize:10 }} label={{ value:'Inertia', angle:-90, position:'insideLeft', fill:'#4a5270', fontSize:10 }} />
            <Tooltip contentStyle={TT_STYLE} />
            <Line type="monotone" dataKey="inertia" stroke="#00e5c3" strokeWidth={2} dot={{ fill:'#00e5c3', r:4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    )
  }

  if (type === 'metrics_compare') {
    const data = [
      { metric:'Accuracy', good:95, meaning:'Overall correct' },
      { metric:'Precision', good:45, meaning:'Correct positives' },
      { metric:'Recall', good:12, meaning:'Found positives' },
      { metric:'F1', good:19, meaning:'Balance' },
    ]
    return (
      <div className="mt-4 p-4 rounded-xl" style={{ background:'#0d0f14', border:'1px solid #1e2330' }}>
        <p className="text-subtle text-xs mb-3 font-500">Imbalanced dataset (95% class 0): accuracy looks great but other metrics reveal the truth</p>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2330" />
            <XAxis dataKey="metric" tick={{ fill:'#8891aa', fontSize:10 }} />
            <YAxis tick={{ fill:'#4a5270', fontSize:10 }} domain={[0,100]} />
            <Tooltip contentStyle={TT_STYLE} formatter={v=>[v+'%','Score']} />
            <Bar dataKey="good" radius={[4,4,0,0]}>
              {data.map((d,i) => <Cell key={i} fill={d.good > 70 ? '#6c8eff' : d.good > 40 ? '#f59e0b' : '#ff6b35'} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    )
  }

  if (type === 'r2_viz') {
    const actual = [20,35,42,55,61,70,78,85,90,100]
    const predicted = [22,33,45,52,64,68,80,83,93,98]
    const mean = actual.reduce((a,b)=>a+b,0)/actual.length
    const data = actual.map((a,i)=>({ x:i+1, actual:a, predicted:predicted[i], mean:Math.round(mean) }))
    return (
      <div className="mt-4 p-4 rounded-xl" style={{ background:'#0d0f14', border:'1px solid #1e2330' }}>
        <p className="text-subtle text-xs mb-3 font-500">R² Score — how close predictions are to actual values vs just predicting the mean</p>
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2330" />
            <XAxis dataKey="x" tick={{ fill:'#4a5270', fontSize:10 }} />
            <YAxis tick={{ fill:'#4a5270', fontSize:10 }} />
            <Tooltip contentStyle={TT_STYLE} />
            <Legend wrapperStyle={{ color:'#8891aa', fontSize:10 }} />
            <Line type="monotone" dataKey="actual" stroke="#00e5c3" strokeWidth={2} dot={{ r:3 }} name="Actual" />
            <Line type="monotone" dataKey="predicted" stroke="#6c8eff" strokeWidth={2} dot={{ r:3 }} name="Predicted" strokeDasharray="4 2" />
            <Line type="monotone" dataKey="mean" stroke="#ff6b35" strokeWidth={1} dot={false} name="Mean baseline" strokeDasharray="8 4" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    )
  }

  if (type === 'scaling_viz') {
    const before = [
      { feature:'Age', min:18, max:80 },{ feature:'Income', min:20000, max:200000 },
      { feature:'Score', min:300, max:850 },{ feature:'Years', min:0, max:40 },
    ]
    return (
      <div className="mt-4 p-4 rounded-xl" style={{ background:'#0d0f14', border:'1px solid #1e2330' }}>
        <p className="text-subtle text-xs mb-3 font-500">Before scaling: Income dominates. After StandardScaler: all features on equal footing.</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-[10px] text-muted mb-2 text-center">Before Scaling</p>
            {before.map(f=>(
              <div key={f.feature} className="mb-2">
                <div className="flex justify-between text-[9px] text-muted mb-0.5"><span>{f.feature}</span><span>{f.max.toLocaleString()}</span></div>
                <div className="h-2 rounded-full bg-border overflow-hidden">
                  <div className="h-full rounded-full" style={{ width:`${(f.max/200000)*100}%`, background:'#ff6b35' }} />
                </div>
              </div>
            ))}
          </div>
          <div>
            <p className="text-[10px] text-muted mb-2 text-center">After StandardScaler</p>
            {before.map(f=>(
              <div key={f.feature} className="mb-2">
                <div className="flex justify-between text-[9px] text-muted mb-0.5"><span>{f.feature}</span><span>~1.0 σ</span></div>
                <div className="h-2 rounded-full bg-border overflow-hidden">
                  <div className="h-full rounded-full" style={{ width:'60%', background:'#6c8eff' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (type === 'boosting_viz') {
    const data = [
      { round:1, trainErr:35, testErr:37 },{ round:2, trainErr:28, testErr:30 },
      { round:3, trainErr:22, testErr:24 },{ round:4, trainErr:17, testErr:20 },
      { round:5, trainErr:13, testErr:17 },{ round:6, trainErr:10, testErr:15 },
      { round:7, trainErr:8, testErr:14 },{ round:8, trainErr:6, testErr:13 },
    ]
    return (
      <div className="mt-4 p-4 rounded-xl" style={{ background:'#0d0f14', border:'1px solid #1e2330' }}>
        <p className="text-subtle text-xs mb-3 font-500">XGBoost — error decreases with each boosting round as trees learn from previous mistakes</p>
        <ResponsiveContainer width="100%" height={160}>
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2330" />
            <XAxis dataKey="round" tick={{ fill:'#4a5270', fontSize:10 }} label={{ value:'Boosting Round', position:'insideBottom', offset:-2, fill:'#4a5270', fontSize:10 }} />
            <YAxis tick={{ fill:'#4a5270', fontSize:10 }} label={{ value:'Error %', angle:-90, position:'insideLeft', fill:'#4a5270', fontSize:10 }} />
            <Tooltip contentStyle={TT_STYLE} formatter={v=>[v+'%']} />
            <Legend wrapperStyle={{ color:'#8891aa', fontSize:10 }} />
            <Area type="monotone" dataKey="trainErr" stroke="#6c8eff" fill="#6c8eff22" strokeWidth={2} name="Train Error" />
            <Area type="monotone" dataKey="testErr" stroke="#00e5c3" fill="#00e5c322" strokeWidth={2} name="Test Error" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    )
  }

  if (type === 'silhouette_viz') {
    const data = [
      { k:2, score:0.42 },{ k:3, score:0.71 },{ k:4, score:0.65 },
      { k:5, score:0.58 },{ k:6, score:0.49 },{ k:7, score:0.44 },
    ]
    return (
      <div className="mt-4 p-4 rounded-xl" style={{ background:'#0d0f14', border:'1px solid #1e2330' }}>
        <p className="text-subtle text-xs mb-3 font-500">Silhouette Score by K — K=3 has the best cluster separation</p>
        <ResponsiveContainer width="100%" height={150}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2330" />
            <XAxis dataKey="k" tick={{ fill:'#4a5270', fontSize:10 }} label={{ value:'K (clusters)', position:'insideBottom', offset:-2, fill:'#4a5270', fontSize:10 }} />
            <YAxis tick={{ fill:'#4a5270', fontSize:10 }} domain={[0,1]} />
            <Tooltip contentStyle={TT_STYLE} formatter={v=>[v,'Silhouette Score']} />
            <Bar dataKey="score" radius={[4,4,0,0]}>
              {data.map((d,i)=><Cell key={i} fill={d.score===0.71?'#00e5c3':'#6c8eff88'} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    )
  }

  if (type === 'ml_vs_prog') {
    const traditional = [
      { step: 'Rules', val: 100 }, { step: 'Data', val: 100 }, { step: 'Output', val: 100 }
    ]
    const ml = [
      { step: 'Data', val: 100 }, { step: 'Output', val: 100 }, { step: 'Rules', val: 100 }
    ]
    return (
      <div className="mt-4 p-4 rounded-xl" style={{ background:'#0d0f14', border:'1px solid #1e2330' }}>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-[10px] text-muted mb-3 font-500 text-center">Traditional Programming</p>
            <div className="space-y-2">
              {['Rules (you write)','+ Data','→ Output'].map((s,i)=>(
                <div key={i} className="flex items-center gap-2 p-2 rounded-lg text-xs"
                  style={{ background: i===2?'rgba(0,229,195,0.1)':'rgba(255,107,53,0.08)', border:`1px solid ${i===2?'rgba(0,229,195,0.2)':'rgba(255,107,53,0.15)'}`, color: i===2?'#00e5c3':'#ff6b35' }}>
                  {s}
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[10px] text-muted mb-3 font-500 text-center">Machine Learning</p>
            <div className="space-y-2">
              {['Data (examples)','+ Output (labels)','→ Rules (learned!)'].map((s,i)=>(
                <div key={i} className="flex items-center gap-2 p-2 rounded-lg text-xs"
                  style={{ background: i===2?'rgba(108,142,255,0.1)':'rgba(0,229,195,0.08)', border:`1px solid ${i===2?'rgba(108,142,255,0.2)':'rgba(0,229,195,0.15)'}`, color: i===2?'#6c8eff':'#00e5c3' }}>
                  {s}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (type === 'gradient_viz') {
    const data = Array.from({length:30},(_,i)=>{
      const x = -3 + i*0.2
      return { x: x.toFixed(1), y: parseFloat((x*x + 1 + Math.random()*0.2).toFixed(2)) }
    })
    return (
      <div className="mt-4 p-4 rounded-xl" style={{ background:'#0d0f14', border:'1px solid #1e2330' }}>
        <p className="text-subtle text-xs mb-3 font-500">Loss landscape — gradient descent rolls downhill to find the minimum</p>
        <ResponsiveContainer width="100%" height={160}>
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2330" />
            <XAxis dataKey="x" tick={{ fill:'#4a5270', fontSize:10 }} label={{ value:'Model Parameters', position:'insideBottom', offset:-2, fill:'#4a5270', fontSize:10 }} />
            <YAxis tick={{ fill:'#4a5270', fontSize:10 }} label={{ value:'Loss', angle:-90, position:'insideLeft', fill:'#4a5270', fontSize:10 }} />
            <Tooltip contentStyle={TT_STYLE} formatter={v=>[v,'Loss']} />
            <Area type="monotone" dataKey="y" stroke="#6c8eff" fill="#6c8eff15" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    )
  }

  if (type === 'loss_landscape') {
    const data = [
      {epoch:1,loss:2.4},{epoch:2,loss:1.8},{epoch:3,loss:1.4},{epoch:4,loss:1.1},
      {epoch:5,loss:0.85},{epoch:6,loss:0.68},{epoch:7,loss:0.55},{epoch:8,loss:0.47},
      {epoch:9,loss:0.42},{epoch:10,loss:0.39},{epoch:11,loss:0.37},{epoch:12,loss:0.36},
    ]
    return (
      <div className="mt-4 p-4 rounded-xl" style={{ background:'#0d0f14', border:'1px solid #1e2330' }}>
        <p className="text-subtle text-xs mb-3 font-500">Loss decreasing over training epochs — model is learning</p>
        <ResponsiveContainer width="100%" height={150}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2330" />
            <XAxis dataKey="epoch" tick={{ fill:'#4a5270', fontSize:10 }} label={{ value:'Epoch', position:'insideBottom', offset:-2, fill:'#4a5270', fontSize:10 }} />
            <YAxis tick={{ fill:'#4a5270', fontSize:10 }} label={{ value:'Loss', angle:-90, position:'insideLeft', fill:'#4a5270', fontSize:10 }} />
            <Tooltip contentStyle={TT_STYLE} />
            <Line type="monotone" dataKey="loss" stroke="#ff6b35" strokeWidth={2} dot={{ r:3, fill:'#ff6b35' }} name="Training Loss" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    )
  }

  if (type === 'grid_search_viz') {
    const data = []
    const depths = [3,5,10,20]
    const estimators = [50,100,200]
    depths.forEach(d => estimators.forEach(e => {
      data.push({ config:`d${d}_e${e}`, score: parseFloat((0.72 + Math.random()*0.2).toFixed(3)) })
    }))
    data.sort((a,b)=>b.score-a.score)
    return (
      <div className="mt-4 p-4 rounded-xl" style={{ background:'#0d0f14', border:'1px solid #1e2330' }}>
        <p className="text-subtle text-xs mb-3 font-500">Grid Search results — each bar is one hyperparameter combination</p>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={data.slice(0,8)}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2330" />
            <XAxis dataKey="config" tick={{ fill:'#4a5270', fontSize:8 }} />
            <YAxis tick={{ fill:'#4a5270', fontSize:10 }} domain={[0.65,0.95]} />
            <Tooltip contentStyle={TT_STYLE} formatter={v=>[v,'CV Score']} />
            <Bar dataKey="score" radius={[4,4,0,0]}>
              {data.slice(0,8).map((_,i)=><Cell key={i} fill={i===0?'#00e5c3':'#6c8eff66'} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    )
  }

  if (type === 'ensemble_chart') {
    const data = [
      { model:'Decision Tree', score:78 },
      { model:'Logistic Reg', score:81 },
      { model:'KNN', score:76 },
      { model:'Naive Bayes', score:74 },
      { model:'SVM', score:83 },
      { model:'Ensemble\n(Voting)', score:91 },
    ]
    return (
      <div className="mt-4 p-4 rounded-xl" style={{ background:'#0d0f14', border:'1px solid #1e2330' }}>
        <p className="text-subtle text-xs mb-3 font-500">Ensemble beats every individual model by combining their strengths</p>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2330" />
            <XAxis dataKey="model" tick={{ fill:'#8891aa', fontSize:9 }} />
            <YAxis tick={{ fill:'#4a5270', fontSize:10 }} domain={[65,95]} />
            <Tooltip contentStyle={TT_STYLE} formatter={v=>[v+'%','Accuracy']} />
            <Bar dataKey="score" radius={[4,4,0,0]}>
              {data.map((_,i)=><Cell key={i} fill={i===data.length-1?'#00e5c3':'#6c8eff66'} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    )
  }

  if (type === 'learning_curve_chart') {
    const sizes = [50,100,200,400,700,1000,1500,2000]
    const highVariance = sizes.map(s=>({ size:s, train: parseFloat((98-s*0.005+Math.random()*1).toFixed(1)), val: parseFloat((60+s*0.012+Math.random()*1).toFixed(1)) }))
    return (
      <div className="mt-4 p-4 rounded-xl" style={{ background:'#0d0f14', border:'1px solid #1e2330' }}>
        <p className="text-subtle text-xs mb-3 font-500">High Variance model: large gap between train/val scores that narrows with more data</p>
        <ResponsiveContainer width="100%" height={170}>
          <LineChart data={highVariance}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2330" />
            <XAxis dataKey="size" tick={{ fill:'#4a5270', fontSize:10 }} label={{ value:'Training samples', position:'insideBottom', offset:-2, fill:'#4a5270', fontSize:10 }} />
            <YAxis tick={{ fill:'#4a5270', fontSize:10 }} domain={[50,100]} label={{ value:'Score %', angle:-90, position:'insideLeft', fill:'#4a5270', fontSize:10 }} />
            <Tooltip contentStyle={TT_STYLE} formatter={v=>[v+'%']} />
            <Legend wrapperStyle={{ color:'#8891aa', fontSize:10 }} />
            <Line type="monotone" dataKey="train" stroke="#6c8eff" strokeWidth={2} dot={false} name="Training score" />
            <Line type="monotone" dataKey="val" stroke="#00e5c3" strokeWidth={2} dot={false} name="Validation score" strokeDasharray="5 3" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    )
  }

  if (type === 'roc_chart') {
    const roc = [
      {fpr:0,tpr:0},{fpr:0.05,tpr:0.5},{fpr:0.1,tpr:0.72},{fpr:0.2,tpr:0.85},
      {fpr:0.3,tpr:0.91},{fpr:0.5,tpr:0.95},{fpr:0.7,tpr:0.97},{fpr:1,tpr:1}
    ]
    const random = [{fpr:0,tpr:0},{fpr:1,tpr:1}]
    return (
      <div className="mt-4 p-4 rounded-xl" style={{ background:'#0d0f14', border:'1px solid #1e2330' }}>
        <p className="text-subtle text-xs mb-3 font-500">ROC Curve (AUC ≈ 0.92) — the higher the curve, the better the model</p>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2330" />
            <XAxis dataKey="fpr" type="number" domain={[0,1]} tick={{ fill:'#4a5270', fontSize:10 }} label={{ value:'False Positive Rate', position:'insideBottom', offset:-2, fill:'#4a5270', fontSize:10 }} />
            <YAxis dataKey="tpr" type="number" domain={[0,1]} tick={{ fill:'#4a5270', fontSize:10 }} label={{ value:'True Positive Rate', angle:-90, position:'insideLeft', fill:'#4a5270', fontSize:10 }} />
            <Tooltip contentStyle={TT_STYLE} formatter={v=>[v.toFixed(2)]} />
            <Legend wrapperStyle={{ color:'#8891aa', fontSize:10 }} />
            <Line data={roc} type="monotone" dataKey="tpr" stroke="#6c8eff" strokeWidth={2} dot={false} name="Our Model (AUC=0.92)" />
            <Line data={random} type="monotone" dataKey="tpr" stroke="#ff6b35" strokeWidth={1} dot={false} name="Random (AUC=0.5)" strokeDasharray="6 4" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    )
  }

  if (type === 'confusion_matrix_viz') {
    return (
      <div className="mt-4 p-4 rounded-xl" style={{ background:'#0d0f14', border:'1px solid #1e2330' }}>
        <p className="text-subtle text-xs mb-3 font-500">Example confusion matrix for cancer detection model</p>
        <div className="grid grid-cols-3 gap-1 max-w-[260px] mx-auto text-center text-xs">
          <div className="p-2" />
          <div className="p-2 text-muted text-[10px]">Pred: Healthy</div>
          <div className="p-2 text-muted text-[10px]">Pred: Cancer</div>
          <div className="p-2 text-muted text-[10px] flex items-center">Act: Healthy</div>
          <div className="p-3 rounded-lg" style={{ background:'rgba(0,229,195,0.12)', border:'1px solid rgba(0,229,195,0.25)' }}>
            <div className="font-display text-lg font-800 text-neon">920</div>
            <div className="text-[9px] text-muted">True Neg ✅</div>
          </div>
          <div className="p-3 rounded-lg" style={{ background:'rgba(255,107,53,0.08)', border:'1px solid rgba(255,107,53,0.2)' }}>
            <div className="font-display text-lg font-800 text-ember">30</div>
            <div className="text-[9px] text-muted">False Pos ❌</div>
          </div>
          <div className="p-2 text-muted text-[10px] flex items-center">Act: Cancer</div>
          <div className="p-3 rounded-lg" style={{ background:'rgba(255,107,53,0.08)', border:'1px solid rgba(255,107,53,0.2)' }}>
            <div className="font-display text-lg font-800 text-ember">8</div>
            <div className="text-[9px] text-muted">False Neg ❌</div>
          </div>
          <div className="p-3 rounded-lg" style={{ background:'rgba(0,229,195,0.12)', border:'1px solid rgba(0,229,195,0.25)' }}>
            <div className="font-display text-lg font-800 text-neon">42</div>
            <div className="text-[9px] text-muted">True Pos ✅</div>
          </div>
        </div>
        <p className="text-[10px] text-muted text-center mt-3">Accuracy: 96.2% — but 8 cancer cases were MISSED (false negatives)</p>
      </div>
    )
  }

  return null
}

// ── CONCEPT CARD ──────────────────────────────────────────────────
function ConceptCard({ concept, onClick }) {
  const Icon = concept.icon
  return (
    <button onClick={()=>onClick(concept)}
      className="panel-card shimmer-card p-4 text-left w-full group hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-3">
      <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-300 group-hover:scale-110"
        style={{ background:`${concept.color}15`, border:`1px solid ${concept.color}25` }}>
        <Icon size={16} style={{ color:concept.color }} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-display font-600 text-text text-sm mb-0.5">{concept.title}</div>
        <p className="text-muted text-xs leading-relaxed line-clamp-1">{concept.summary}</p>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <span className="text-[9px] px-2 py-0.5 rounded-full hidden sm:block"
          style={{ background:`${TAG_CONFIG[concept.tag].color}15`, color:TAG_CONFIG[concept.tag].color, border:`1px solid ${TAG_CONFIG[concept.tag].color}25` }}>
          {concept.tag}
        </span>
        <ChevronRight size={13} className="text-muted group-hover:text-subtle transition-colors" />
      </div>
    </button>
  )
}

// ── CONCEPT DETAIL ────────────────────────────────────────────────
function ConceptDetail({ concept, onBack }) {
  const [openSection, setOpenSection] = useState(0)
  const Icon = concept.icon

  return (
    <div className="animate-fade-up" style={{ animationFillMode:'both' }}>
      <button onClick={onBack}
        className="flex items-center gap-2 text-muted hover:text-subtle transition-colors mb-6 text-sm">
        <ArrowLeft size={14} /> All Concepts
      </button>

      <div className="panel-card p-6 mb-5">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background:`${concept.color}15`, border:`1px solid ${concept.color}25` }}>
            <Icon size={22} style={{ color:concept.color }} />
          </div>
          <div className="flex-1">
            <span className="text-[10px] px-2.5 py-0.5 rounded-full font-500 mb-2 inline-block"
              style={{ background:`${TAG_CONFIG[concept.tag].color}15`, color:TAG_CONFIG[concept.tag].color, border:`1px solid ${TAG_CONFIG[concept.tag].color}25` }}>
              {concept.tag}
            </span>
            <h1 className="font-display font-700 text-2xl text-text mb-2">{concept.title}</h1>
            <p className="text-subtle leading-relaxed">{concept.summary}</p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {concept.sections.map((section, i) => (
          <div key={i} className="panel-card overflow-hidden">
            <button onClick={()=>setOpenSection(openSection===i ? -1 : i)}
              className="w-full p-5 flex items-center justify-between hover:bg-white/[0.02] transition-colors text-left">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-mono font-600"
                  style={{ background:`${concept.color}15`, color:concept.color }}>
                  {i+1}
                </div>
                <span className="font-display font-600 text-text">{section.heading}</span>
              </div>
              <ChevronDown size={15} className={`text-muted transition-transform duration-200 ${openSection===i?'rotate-180':''}`} />
            </button>
            {openSection===i && (
              <div className="px-5 pb-5 border-t border-border animate-fade-in">
                <div className="pt-4 text-subtle text-sm leading-[1.9] whitespace-pre-line font-body">
                  {section.content}
                </div>
                {section.chart && <InlineChart type={section.chart} />}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

// ── MAIN PAGE ─────────────────────────────────────────────────────
export default function LearnPage() {
  const [selected, setSelected] = useState(null)
  const [filter, setFilter] = useState('All')
  const [searchParams] = useSearchParams()

  // Auto-open topic if coming from dashboard card
  useEffect(() => {
    const topicId = searchParams.get('topic')
    if (topicId) {
      const found = CONCEPTS.find(c => c.id === topicId)
      if (found) setSelected(found)
    }
  }, [searchParams])

  const tags = ['All', ...Object.keys(TAG_CONFIG)]
  const filtered = filter==='All' ? CONCEPTS : CONCEPTS.filter(c=>c.tag===filter)

  const counts = Object.keys(TAG_CONFIG).reduce((acc,tag)=>({
    ...acc, [tag]: CONCEPTS.filter(c=>c.tag===tag).length
  }), {})

  return (
    <div className="min-h-screen pt-20 px-4 pb-16 relative">
      <div className="fixed inset-0 bg-grid-pattern bg-grid opacity-50 pointer-events-none" />
      <div className="orb w-[400px] h-[400px] top-20 right-0 pointer-events-none"
        style={{ background:'radial-gradient(circle, rgba(108,142,255,0.07) 0%, transparent 70%)' }} />
      <div className="orb w-[300px] h-[300px] bottom-0 left-0 pointer-events-none"
        style={{ background:'radial-gradient(circle, rgba(0,229,195,0.05) 0%, transparent 70%)' }} />

      <div className="max-w-5xl mx-auto relative">
        {!selected ? (
          <>
            {/* Header */}
            <div className="pt-10 mb-8 animate-fade-up" style={{ animationFillMode:'both' }}>
              <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-muted text-sm hover:text-subtle transition-colors mb-4">
                <ArrowLeft size={13} /> Dashboard
              </Link>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background:'rgba(108,142,255,0.1)', border:'1px solid rgba(108,142,255,0.2)' }}>
                  <BookOpen size={20} style={{ color:'#6c8eff' }} />
                </div>
                <div>
                  <h1 className="font-display text-3xl font-700 text-text">ML Knowledge Base</h1>
                  <p className="text-subtle text-sm">Plain-English explanations with charts and real examples</p>
                </div>
              </div>
            </div>

            {/* Category cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 animate-fade-up delay-100" style={{ animationFillMode:'both' }}>
              {Object.entries(TAG_CONFIG).map(([tag,{color,desc}])=>(
                <button key={tag} onClick={()=>setFilter(filter===tag?'All':tag)}
                  className={`panel-card p-4 text-left transition-all duration-200 hover:-translate-y-0.5 ${filter===tag?'border-opacity-100':''}`}
                  style={{ borderColor: filter===tag ? `${color}40` : undefined }}>
                  <div className="font-display font-600 text-sm mb-0.5" style={{ color }}>{tag}</div>
                  <div className="text-muted text-[10px] mb-2">{desc}</div>
                  <div className="font-display text-2xl font-800" style={{ color }}>{counts[tag]}</div>
                  <div className="text-muted text-[10px]">topics</div>
                </button>
              ))}
            </div>

            {/* Filter pills */}
            <div className="flex items-center gap-2 mb-5 flex-wrap animate-fade-up delay-100" style={{ animationFillMode:'both' }}>
              {tags.map(tag=>(
                <button key={tag} onClick={()=>setFilter(tag)}
                  className={`px-3 py-1.5 rounded-lg text-xs transition-all duration-200 ${
                    filter===tag ? 'bg-accent/15 text-accent border border-accent/25' : 'text-muted hover:text-subtle btn-ghost'
                  }`}>
                  {tag} {tag!=='All' && `(${counts[tag]})`}
                </button>
              ))}
            </div>

            {/* Concept list */}
            <div className="space-y-2">
              {filtered.map((concept,i)=>(
                <div key={concept.id} className="animate-fade-up"
                  style={{ animationDelay:`${i*0.04}s`, animationFillMode:'both' }}>
                  <ConceptCard concept={concept} onClick={setSelected} />
                </div>
              ))}
            </div>

            {/* Footer stats */}
            <div className="mt-8 panel-card p-5 flex items-center justify-around text-center animate-fade-up" style={{ animationFillMode:'both' }}>
              {[
                { val: CONCEPTS.length, label:'Total Topics' },
                { val: CONCEPTS.reduce((a,c)=>a+c.sections.length,0), label:'Sections' },
                { val: CONCEPTS.filter(c=>c.sections.some(s=>s.chart)).length, label:'With Charts' },
              ].map(({val,label})=>(
                <div key={label}>
                  <div className="font-display text-2xl font-800 text-accent">{val}</div>
                  <div className="text-muted text-xs">{label}</div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="pt-10">
            <ConceptDetail concept={selected} onBack={()=>setSelected(null)} />
          </div>
        )}
      </div>
    </div>
  )
}
