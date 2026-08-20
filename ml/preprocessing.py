"""
RecoverAI - ML Feature Preprocessing Pipeline
Handles categorical encoding, feature scaling, and transformation.
"""

import numpy as np
import pandas as pd
from typing import Tuple, List, Dict, Any
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer

NUMERICAL_FEATURES = [
    'customer_age_days',
    'previous_transactions',
    'successful_transactions',
    'failed_transactions',
    'previous_recovery_rate',
    'transaction_amount',
    'average_transaction_amount',
    'amount_deviation',
    'days_overdue',
    'invoice_age',
    'retry_count',
    'previous_payment_delay',
    'recent_activity'
]

CATEGORICAL_FEATURES = [
    'customer_segment',
    'payment_method'
]

def build_preprocessor() -> ColumnTransformer:
    """Builds a scikit-learn ColumnTransformer for standard preprocessing."""
    numeric_transformer = StandardScaler()
    categorical_transformer = OneHotEncoder(handle_unknown='ignore', sparse_output=False)

    preprocessor = ColumnTransformer(
        transformers=[
            ('num', numeric_transformer, NUMERICAL_FEATURES),
            ('cat', categorical_transformer, CATEGORICAL_FEATURES)
        ],
        remainder='drop'
    )
    return preprocessor

def prepare_features(df: pd.DataFrame) -> pd.DataFrame:
    """Ensures all required columns are present and properly typed."""
    df_clean = df.copy()
    
    # Calculate amount deviation if missing
    if 'amount_deviation' not in df_clean.columns and 'average_transaction_amount' in df_clean.columns:
        df_clean['amount_deviation'] = df_clean['transaction_amount'] / np.maximum(100, df_clean['average_transaction_amount'])

    for col in NUMERICAL_FEATURES:
        if col in df_clean.columns:
            df_clean[col] = pd.to_numeric(df_clean[col], errors='coerce').fillna(0)
            
    for col in CATEGORICAL_FEATURES:
        if col in df_clean.columns:
            df_clean[col] = df_clean[col].astype(str).str.lower().fillna('unknown')

    return df_clean
