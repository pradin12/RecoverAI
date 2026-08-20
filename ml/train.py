"""
RecoverAI - Machine Learning Training Pipeline
Trains and benchmarks multiple classification algorithms:
1. Logistic Regression (Baseline)
2. Random Forest Classifier
3. Gradient Boosting Classifier
Compares Accuracy, Precision, Recall, F1, and ROC-AUC.
Saves the champion model and training metrics.
"""

import os
import json
import joblib
import numpy as np
import pandas as pd
from typing import Dict, Any

from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score

from data.generate_dataset import generate_synthetic_data
from preprocessing import build_preprocessor, prepare_features, NUMERICAL_FEATURES, CATEGORICAL_FEATURES

def train_and_evaluate_models() -> Dict[str, Any]:
    os.makedirs("ml/models", exist_ok=True)
    os.makedirs("ml/data", exist_ok=True)

    dataset_path = "ml/data/recovery_dataset.csv"
    if os.path.exists(dataset_path):
        print(f"Loading existing dataset from {dataset_path}...")
        df = pd.read_csv(dataset_path)
    else:
        print("Generating synthetic dataset (15,000 samples)...")
        df = generate_synthetic_data(num_samples=15000)
        df.to_csv(dataset_path, index=False)

    df = prepare_features(df)
    X = df[NUMERICAL_FEATURES + CATEGORICAL_FEATURES]
    y = df['recovered']

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )

    models = {
        "Logistic Regression": LogisticRegression(max_iter=1000, random_state=42),
        "Random Forest": RandomForestClassifier(n_estimators=150, max_depth=12, min_samples_split=6, random_state=42, n_jobs=-1),
        "Gradient Boosting": GradientBoostingClassifier(n_estimators=150, learning_rate=0.08, max_depth=5, random_state=42)
    }

    results = {}
    best_score = -1.0
    best_model_name = None
    best_pipeline = None

    print("\n" + "="*70)
    print(f"{'Model':<25} | {'Accuracy':<8} | {'Precision':<9} | {'Recall':<8} | {'F1':<8} | {'ROC-AUC':<8}")
    print("="*70)

    for name, clf in models.items():
        preprocessor = build_preprocessor()
        pipeline = Pipeline(steps=[
            ('preprocessor', preprocessor),
            ('classifier', clf)
        ])

        pipeline.fit(X_train, y_train)

        y_pred = pipeline.predict(X_test)
        y_proba = pipeline.predict_proba(X_test)[:, 1]

        acc = accuracy_score(y_test, y_pred)
        prec = precision_score(y_test, y_pred)
        rec = recall_score(y_test, y_pred)
        f1 = f1_score(y_test, y_pred)
        auc = roc_auc_score(y_test, y_proba)

        results[name] = {
            "accuracy": round(float(acc), 4),
            "precision": round(float(prec), 4),
            "recall": round(float(rec), 4),
            "f1_score": round(float(f1), 4),
            "roc_auc": round(float(auc), 4)
        }

        print(f"{name:<25} | {acc:.4f}   | {prec:.4f}    | {rec:.4f}   | {f1:.4f}   | {auc:.4f}")

        # Choose best based on ROC-AUC
        if auc > best_score:
            best_score = auc
            best_model_name = name
            best_pipeline = pipeline

    print("="*70)
    print(f"Selected Champion Model: {best_model_name} (ROC-AUC: {best_score:.4f})")

    # Extract Feature Importances if available
    feature_importances = {}
    fitted_preprocessor = best_pipeline.named_steps['preprocessor']
    fitted_clf = best_pipeline.named_steps['classifier']

    # Get transformed feature names
    cat_encoder = fitted_preprocessor.named_transformers_['cat']
    cat_names = list(cat_encoder.get_feature_names_out(CATEGORICAL_FEATURES))
    all_feature_names = NUMERICAL_FEATURES + cat_names

    if hasattr(fitted_clf, 'feature_importances_'):
        importances = fitted_clf.feature_importances_
        for feat, imp in zip(all_feature_names, importances):
            feature_importances[feat] = round(float(imp), 4)
    elif hasattr(fitted_clf, 'coef_'):
        coefficients = fitted_clf.coef_[0]
        for feat, coef in zip(all_feature_names, coefficients):
            feature_importances[feat] = round(float(np.abs(coef)), 4)

    # Sort feature importances
    sorted_importances = dict(sorted(feature_importances.items(), key=lambda item: item[1], reverse=True))

    # Save champion model
    model_save_path = "ml/models/recovery_model.joblib"
    joblib.dump(best_pipeline, model_save_path)
    print(f"Saved champion pipeline to {model_save_path}")

    # Save metadata and benchmarks
    metadata = {
        "champion_model": best_model_name,
        "benchmark_comparison": results,
        "champion_metrics": results[best_model_name],
        "top_feature_importances": sorted_importances,
        "numerical_features": NUMERICAL_FEATURES,
        "categorical_features": CATEGORICAL_FEATURES,
        "all_transformed_features": all_feature_names,
        "dataset_size": len(df),
        "test_size": len(X_test)
    }

    metadata_path = "ml/models/model_metadata.json"
    with open(metadata_path, "w") as f:
        json.dump(metadata, f, indent=2)
    print(f"Saved model metadata to {metadata_path}")

    return metadata

if __name__ == "__main__":
    train_and_evaluate_models()
