"""
RecoverAI - Synthetic Dataset Generator
Generates 15,000 realistic FinTech transaction & recovery records
for training payment recovery ML models.
"""

import os
import numpy as np
import pandas as pd

def generate_synthetic_data(num_samples: int = 15000, seed: int = 42) -> pd.DataFrame:
    np.random.seed(seed)

    # Customer Attributes
    customer_age_days = np.random.exponential(scale=300, size=num_samples).astype(int) + 15
    customer_age_days = np.clip(customer_age_days, 15, 1800)

    segments = ['retail', 'smb', 'mid_market', 'enterprise']
    segment_probs = [0.45, 0.35, 0.15, 0.05]
    customer_segment = np.random.choice(segments, size=num_samples, p=segment_probs)

    # Transaction Count History
    previous_transactions = np.random.geometric(p=0.1, size=num_samples) + 1
    previous_transactions = np.clip(previous_transactions, 1, 80)

    # Historical Success & Failure Rates
    success_ratio = np.random.beta(a=7, b=2, size=num_samples) # Average ~77% success
    successful_transactions = np.round(previous_transactions * success_ratio).astype(int)
    failed_transactions = previous_transactions - successful_transactions

    # Historical Recovery Rate
    # Customers with high past recovery continue to recover better
    past_recovered_count = np.random.binomial(n=np.maximum(1, failed_transactions), p=0.65)
    previous_recovery_rate = np.round(past_recovered_count / np.maximum(1, failed_transactions), 3)

    # Transaction Amounts
    segment_amount_means = {
        'retail': 2500,
        'smb': 12000,
        'mid_market': 45000,
        'enterprise': 125000
    }
    
    avg_tx_amount = np.array([segment_amount_means[s] for s in customer_segment]) * np.random.uniform(0.7, 1.4, size=num_samples)
    transaction_amount = avg_tx_amount * np.random.lognormal(mean=0, sigma=0.4, size=num_samples)
    transaction_amount = np.round(np.clip(transaction_amount, 300, 250000), 2)
    avg_tx_amount = np.round(avg_tx_amount, 2)

    amount_deviation = np.round(transaction_amount / np.maximum(100, avg_tx_amount), 3)

    # Days Overdue & Invoice Age
    days_overdue = np.random.exponential(scale=6, size=num_samples).astype(int) + 1
    days_overdue = np.clip(days_overdue, 1, 60)
    invoice_age = days_overdue + np.random.randint(1, 15, size=num_samples)

    # Retry count
    retry_count = np.random.choice([0, 1, 2, 3, 4, 5], size=num_samples, p=[0.35, 0.30, 0.18, 0.10, 0.05, 0.02])

    # Payment Methods
    methods = ['upi', 'card', 'netbanking', 'emi', 'wallet']
    method_probs = [0.45, 0.30, 0.15, 0.06, 0.04]
    payment_method = np.random.choice(methods, size=num_samples, p=method_probs)

    # Average delay in past payments
    previous_payment_delay = np.random.exponential(scale=3, size=num_samples).astype(int)
    previous_payment_delay = np.clip(previous_payment_delay, 0, 30)

    # Recent activity
    recent_activity = np.random.poisson(lam=4, size=num_samples)
    recent_activity = np.clip(recent_activity, 0, 25)

    # Calculate Ground-Truth Recovery Likelihood (Log-Odds with realistic weights)
    log_odds = (
        1.20 * (previous_recovery_rate - 0.5) * 3.0 +
        1.50 * (success_ratio - 0.7) * 2.5 +
        -0.075 * days_overdue +
        -0.35 * (retry_count >= 3).astype(int) +
        -0.25 * np.log1p(transaction_amount / 10000.0) +
        -0.40 * (amount_deviation > 2.0).astype(int) +
        0.30 * (payment_method == 'upi').astype(int) +
        0.20 * (payment_method == 'netbanking').astype(int) +
        -0.15 * (payment_method == 'emi').astype(int) +
        0.40 * (customer_segment == 'enterprise').astype(int) +
        0.25 * (customer_segment == 'mid_market').astype(int) +
        0.05 * np.log1p(customer_age_days) +
        0.08 * recent_activity +
        -0.06 * previous_payment_delay +
        np.random.normal(loc=0, scale=0.35, size=num_samples)
    )

    recovery_probability = 1.0 / (1.0 + np.exp(-log_odds))
    recovered = (recovery_probability >= 0.50).astype(int)

    df = pd.DataFrame({
        'customer_age_days': customer_age_days,
        'customer_segment': customer_segment,
        'previous_transactions': previous_transactions,
        'successful_transactions': successful_transactions,
        'failed_transactions': failed_transactions,
        'previous_recovery_rate': previous_recovery_rate,
        'transaction_amount': transaction_amount,
        'average_transaction_amount': avg_tx_amount,
        'amount_deviation': amount_deviation,
        'days_overdue': days_overdue,
        'invoice_age': invoice_age,
        'retry_count': retry_count,
        'payment_method': payment_method,
        'previous_payment_delay': previous_payment_delay,
        'recent_activity': recent_activity,
        'recovered': recovered
    })

    return df

if __name__ == "__main__":
    os.makedirs("ml/data", exist_ok=True)
    df = generate_synthetic_data(num_samples=15000)
    output_path = "ml/data/recovery_dataset.csv"
    df.to_csv(output_path, index=False)
    print(f"Generated {len(df)} records saved to {output_path}")
    print(f"Target class distribution:\n{df['recovered'].value_counts(normalize=True)}")
