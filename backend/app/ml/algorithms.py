from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.tree import DecisionTreeClassifier, DecisionTreeRegressor
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.neighbors import KNeighborsClassifier, KNeighborsRegressor
from sklearn.svm import SVC
from sklearn.naive_bayes import GaussianNB
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA
from xgboost import XGBClassifier, XGBRegressor


def get_model(algorithm: str, problem_type: str, hyperparams: dict):
    """
    Return an instantiated scikit-learn / XGBoost model.
    All hyperparams are passed from the frontend config.
    """
    hp = hyperparams or {}

    # ── Classification ────────────────────────────────────────────
    if algorithm == "logistic_regression":
        return LogisticRegression(
            solver=hp.get("solver", "lbfgs"),
            max_iter=int(hp.get("max_iter", 200)),
            C=float(hp.get("C", 1.0)),
            random_state=42,
        )

    if algorithm == "decision_tree":
        if problem_type == "Regression":
            return DecisionTreeRegressor(
                max_depth=int(hp.get("max_depth", 5)),
                random_state=42,
            )
        return DecisionTreeClassifier(
            max_depth=int(hp.get("max_depth", 5)),
            criterion=hp.get("criterion", "gini"),
            random_state=42,
        )

    if algorithm == "random_forest":
        if problem_type == "Regression":
            return RandomForestRegressor(
                n_estimators=int(hp.get("n_estimators", 100)),
                max_depth=int(hp.get("max_depth", 10)) if hp.get("max_depth") else None,
                random_state=42,
                n_jobs=-1,
            )
        return RandomForestClassifier(
            n_estimators=int(hp.get("n_estimators", 100)),
            max_depth=int(hp.get("max_depth", 10)) if hp.get("max_depth") else None,
            criterion=hp.get("criterion", "gini"),
            random_state=42,
            n_jobs=-1,
        )

    if algorithm == "knn":
        if problem_type == "Regression":
            return KNeighborsRegressor(
                n_neighbors=int(hp.get("n_neighbors", 5)),
                metric=hp.get("metric", "euclidean"),
            )
        return KNeighborsClassifier(
            n_neighbors=int(hp.get("n_neighbors", 5)),
            metric=hp.get("metric", "euclidean"),
        )

    if algorithm == "svm":
        return SVC(
            kernel=hp.get("kernel", "rbf"),
            C=float(hp.get("C", 1.0)),
            probability=True,
            random_state=42,
        )

    if algorithm == "naive_bayes":
        return GaussianNB()

    if algorithm == "xgboost":
        if problem_type == "Regression":
            return XGBRegressor(
                n_estimators=int(hp.get("n_estimators", 100)),
                learning_rate=float(hp.get("learning_rate", 0.1)),
                max_depth=int(hp.get("max_depth", 6)),
                random_state=42,
                verbosity=0,
            )
        return XGBClassifier(
            n_estimators=int(hp.get("n_estimators", 100)),
            learning_rate=float(hp.get("learning_rate", 0.1)),
            max_depth=int(hp.get("max_depth", 6)),
            random_state=42,
            verbosity=0,
            eval_metric="logloss",
        )

    # ── Regression only ───────────────────────────────────────────
    if algorithm == "linear_regression":
        return LinearRegression()

    # ── Clustering ────────────────────────────────────────────────
    if algorithm == "kmeans":
        return KMeans(
            n_clusters=int(hp.get("n_clusters", 3)),
            init=hp.get("init", "k-means++"),
            max_iter=int(hp.get("max_iter", 300)),
            random_state=42,
            n_init=10,
        )

    if algorithm == "pca":
        return PCA(
            n_components=int(hp.get("n_components", 2)),
        )

    raise ValueError(f"Unknown algorithm: {algorithm}")
