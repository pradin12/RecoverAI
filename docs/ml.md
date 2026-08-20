# RecoverAI — Machine Learning Pipeline & Explainability

RecoverAI incorporates a production-style Machine Learning subsystem trained to predict payment recoverability, estimate expected revenue yields, and attribute predictive factors for explainable AI governance.

---

## 1. Dataset & Feature Engineering

The training dataset comprises **15,000 synthetic fintech transactions** calibrated against empirical B2B and consumer checkout failure patterns.

### Feature Dimensions:
1. `customer_age_days`: Relationship longevity in days.
2. `customer_segment`: `enterprise`, `mid_market`, `smb`, `retail`.
3. `previous_transactions`: Lifetime total transaction volume.
4. `successful_transactions`: Historical successful count.
5. `failed_transactions`: Historical failure count.
6. `previous_recovery_rate`: Proportion of past failed payments successfully resolved.
7. `transaction_amount`: Failed invoice amount (INR).
8. `average_transaction_amount`: Historical mean transaction size for customer.
9. `amount_deviation`: Ratio of current transaction to historical mean.
10. `days_overdue`: Days elapsed since invoice due date.
11. `invoice_age`: Age of invoice from issuance.
12. `retry_count`: Previous failed checkout attempts.
13. `payment_method`: `upi`, `card`, `netbanking`, `emi`, `wallet`.
14. `previous_payment_delay`: Historical delay in clearing past invoices.
15. `recent_activity`: Transaction velocity in the preceding 30 days.

**Target Variable**: `recovered` (Binary: 0 or 1).

---

## 2. Multi-Model Benchmark Comparison

During pipeline training, three classification algorithms were benchmarked on stratified 80/20 train/test splits:

| Algorithm | Accuracy | Precision | Recall | F1-Score | ROC-AUC | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Logistic Regression** (Baseline) | 94.53% | 95.87% | 95.87% | 95.87% | 0.9871 | Evaluated |
| **Random Forest** | 93.13% | 93.29% | 96.58% | 94.91% | 0.9847 | Evaluated |
| **Gradient Boosting** (Champion) | **94.33%** | **95.72%** | **95.72%** | **95.72%** | **0.9872** | **Champion Deployed** |

---

## 3. Feature Importance & Explainability

Relative feature attribution weights extracted from the trained model:

1. **Previous Recovery Rate**: `75.98%`
2. **Days Overdue**: `7.13%`
3. **Successful Transactions Count**: `5.57%`
4. **Failed Transactions Count**: `3.60%`
5. **Previous Payment Delay**: `1.60%`
6. **Recent Account Activity**: `1.09%`
7. **Amount Deviation**: `0.81%`
8. **Transaction Amount**: `0.74%`

### Natural Language Explainability ("Why did the model produce this score?"):
The engine translates mathematical feature importances into clear business explanations:
- *"Customer has successfully completed 9 of their last 10 invoices (90% reliability)."*
- *"Current invoice is only 4 days overdue, placing it in the highest recovery velocity window."*
- *"Transaction amount (₹8,600) is consistent with customer's regular spending patterns."*
- *"Customer historically resolves 85% of failed transactions when sent a direct payment link."*
