import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split

from app.ml.preprocessor import preprocess
from app.ml.algorithms import get_model
from app.ml.evaluator import (
    evaluate_classification, evaluate_regression, evaluate_clustering
)
from app.ml.visualizer import (
    correlation_heatmap, distribution_plot,
    confusion_matrix_chart, actual_vs_predicted_chart,
    feature_importance_chart, cluster_scatter_chart, cluster_sizes_chart,
)


def build_interpretation(metrics: dict, problem_type: str, algorithm: str) -> str:
    algo_name = algorithm.replace("_", " ").title()

    if problem_type == "Classification":
        acc = metrics.get("Accuracy", 0)
        f1 = metrics.get("F1-Score", 0)
        rec = metrics.get("Recall", 0)
        if acc >= 0.95:
            quality = f"Excellent! Your {algo_name} model achieved {acc*100:.1f}% accuracy — outstanding performance."
        elif acc >= 0.85:
            quality = f"Great results. Your {algo_name} model reached {acc*100:.1f}% accuracy and generalizes well."
        elif acc >= 0.75:
            quality = f"Decent performance at {acc*100:.1f}% accuracy. Consider tuning hyperparameters or trying a more powerful algorithm."
        else:
            quality = f"Moderate accuracy of {acc*100:.1f}%. Try feature engineering, balancing your classes, or a different algorithm."
        if rec < 0.65:
            quality += f" Note: Recall is low ({rec*100:.1f}%) — the model is missing many positive cases. Consider class balancing."
        return quality

    elif problem_type == "Regression":
        r2 = metrics.get("R² Score", 0)
        rmse = metrics.get("RMSE", "?")
        if r2 >= 0.90:
            return f"Excellent predictive power. Your {algo_name} explains {r2*100:.1f}% of the target variance (R² = {r2}). RMSE = {rmse}."
        elif r2 >= 0.75:
            return f"Good regression performance. {algo_name} explains {r2*100:.1f}% of variance (R² = {r2}). Consider feature engineering to push higher."
        elif r2 >= 0.50:
            return f"Moderate fit with R² = {r2}. The model explains {r2*100:.1f}% of variance. Try polynomial features or ensemble methods."
        else:
            return f"Weak fit — R² = {r2} means the model explains only {r2*100:.1f}% of variance. Check for non-linear patterns or outliers."

    else:  # Clustering
        sil = metrics.get("Silhouette Score", 0)
        k = metrics.get("Clusters", "?")
        if sil >= 0.7:
            return f"Strong clustering. Found {k} well-separated clusters (Silhouette Score = {sil}). The data has clear natural groupings."
        elif sil >= 0.4:
            return f"Moderate clustering quality with {k} clusters (Silhouette = {sil}). Try different K values to find the optimal number."
        else:
            return f"Weak cluster separation (Silhouette = {sil}). The data may not have {k} natural clusters — try K={max(2, int(k)-1)} or K={int(k)+1}."


def run_pipeline(df: pd.DataFrame, algorithm: str, problem_type: str,
                 target_column: str | None, hyperparameters: dict) -> dict:
    """
    Full ML pipeline. Returns a result dict ready to be stored and sent to frontend.
    """
    result = {
        "metrics": {},
        "cleaning_steps": [],
        "feature_importance": [],
        "charts": {},
        "interpretation": "",
        "class_report": [],
        "confusion_matrix": [],
        "actual_vs_pred": [],
        "cluster_sizes": [],
    }

    # ── STEP 1: Preprocess ─────────────────────────────────────────
    df_clean, steps, scaler_info, label_enc = preprocess(
        df, target_column, algorithm, problem_type
    )
    result["cleaning_steps"] = steps

    # ── STEP 2: Generate charts from cleaned data ──────────────────
    try:
        result["charts"]["correlation"] = correlation_heatmap(df_clean)
    except Exception:
        pass
    try:
        result["charts"]["distribution"] = distribution_plot(df_clean, target_column)
    except Exception:
        pass

    # ── STEP 3: Split features / target ───────────────────────────
    if problem_type in ["Classification", "Regression"] and target_column:
        if target_column not in df_clean.columns:
            raise ValueError(f"Target column '{target_column}' not found after preprocessing")
        X = df_clean.drop(columns=[target_column])
        y = df_clean[target_column]
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42
        )
    else:
        X = df_clean
        X_train = X_test = X
        y_train = y_test = None

    # ── STEP 4: Train model ────────────────────────────────────────
    model = get_model(algorithm, problem_type, hyperparameters)

    if problem_type == "Clustering" or algorithm == "pca":
        model.fit(X_train)
    else:
        model.fit(X_train, y_train)

    # ── STEP 5: Predict + Evaluate ────────────────────────────────
    if problem_type == "Classification":
        y_pred = model.predict(X_test)
        metrics, cm, class_report = evaluate_classification(y_test, y_pred, label_enc)
        result["metrics"] = metrics
        result["confusion_matrix"] = cm
        result["class_report"] = class_report

        # Confusion matrix chart
        class_names = list(label_enc.classes_) if label_enc else None
        try:
            result["charts"]["confusion_matrix"] = confusion_matrix_chart(cm, class_names)
        except Exception:
            pass

    elif problem_type == "Regression":
        y_pred = model.predict(X_test)
        metrics, actual_vs_pred = evaluate_regression(y_test, y_pred)
        result["metrics"] = metrics
        result["actual_vs_pred"] = actual_vs_pred
        try:
            result["charts"]["actual_vs_predicted"] = actual_vs_predicted_chart(actual_vs_pred)
        except Exception:
            pass

    elif problem_type == "Clustering":
        if algorithm == "pca":
            transformed = model.transform(X)
            result["metrics"] = {
                "Components": int(model.n_components_),
                "Explained Variance": round(float(model.explained_variance_ratio_.sum()), 4),
            }
            result["interpretation"] = f"PCA reduced the dataset to {model.n_components_} components, explaining {model.explained_variance_ratio_.sum()*100:.1f}% of total variance."
            return result
        else:
            labels = model.fit_predict(X)
            metrics, cluster_sizes = evaluate_clustering(X.values, labels, model)
            result["metrics"] = metrics
            result["cluster_sizes"] = cluster_sizes
            try:
                result["charts"]["cluster_scatter"] = cluster_scatter_chart(X.values, labels)
            except Exception:
                pass
            try:
                result["charts"]["cluster_sizes"] = cluster_sizes_chart(cluster_sizes)
            except Exception:
                pass

    # ── STEP 6: Feature importance ────────────────────────────────
    feature_names = list(X_train.columns)
    importances = None

    if hasattr(model, "feature_importances_"):
        importances = model.feature_importances_
    elif hasattr(model, "coef_"):
        coef = model.coef_
        if coef.ndim > 1:
            importances = np.abs(coef).mean(axis=0)
        else:
            importances = np.abs(coef)

    if importances is not None and len(importances) == len(feature_names):
        fi = sorted(
            zip(feature_names, importances.tolist()),
            key=lambda x: x[1], reverse=True
        )
        result["feature_importance"] = [{"name": n, "value": round(v, 5)} for n, v in fi[:15]]
        try:
            names, vals = zip(*[(f["name"], f["value"]) for f in result["feature_importance"]])
            result["charts"]["feature_importance"] = feature_importance_chart(list(names), list(vals))
        except Exception:
            pass

    # ── STEP 7: Interpretation ────────────────────────────────────
    result["interpretation"] = build_interpretation(result["metrics"], problem_type, algorithm)

    return result
