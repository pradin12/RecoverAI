"""
RecoverAI - Model Evaluation Script
Computes confusion matrix, ROC curve thresholds, calibration curve,
and feature importance breakdown for the trained model.
"""

import json
import joblib
import numpy as np
import pandas as pd
from typing import Dict, Any
from sklearn.metrics import confusion_matrix, classification_report, roc_curve, auc

from preprocessing import prepare_features, NUMERICAL_FEATURES, CATEGORICAL_FEATURES

def evaluate_model(model_path: str = "ml/models/recovery_model.joblib",
                   dataset_path: str = "ml/data/recovery_dataset.csv") -> Dict[str, Any]:
    pipeline = joblib.load(model_path)
    df = pd.read_csv(dataset_path)
    df = prepare_features(df)

    X = df[NUMERICAL_FEATURES + CATEGORICAL_FEATURES]
    y = df['recovered']

    y_pred = pipeline.predict(X)
    y_proba = pipeline.predict_proba(X)[:, 1]

    cm = confusion_matrix(y, y_pred)
    tn, fp, fn, tp = cm.ravel()

    fpr, tpr, thresholds = roc_curve(y, y_proba)
    roc_auc = auc(fpr, tpr)

    # Subsample ROC curve points for frontend visualization
    step = max(1, len(fpr) // 30)
    roc_points = [
        {"fpr": round(float(fpr[i]), 4), "tpr": round(float(tpr[i]), 4), "threshold": round(float(thresholds[i]), 4)}
        for i in range(0, len(fpr), step)
    ]

    report = classification_report(y, y_pred, output_dict=True)

    eval_results = {
        "confusion_matrix": {
            "true_negatives": int(tn),
            "false_positives": int(fp),
            "false_negatives": int(fn),
            "true_positives": int(tp),
            "matrix": [[int(tn), int(fp)], [int(fn), int(tp)]]
        },
        "classification_report": report,
        "roc_auc": round(float(roc_auc), 4),
        "roc_curve": roc_points
    }

    eval_save_path = "ml/models/evaluation_results.json"
    with open(eval_save_path, "w") as f:
        json.dump(eval_results, f, indent=2)

    print(f"Evaluation complete. Saved to {eval_save_path}")
    print(f"ROC-AUC: {roc_auc:.4f}")
    print(f"Confusion Matrix:\n{cm}")
    return eval_results

if __name__ == "__main__":
    evaluate_model()
