export interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'ADMIN' | 'FINANCE_MANAGER' | 'ANALYST' | 'VIEWER';
  is_active: boolean;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

export interface DashboardKPIs {
  total_revenue: number;
  revenue_at_risk: number;
  potential_recovery: number;
  recovered_revenue: number;
  recovery_rate_pct: number;
  failed_payments_count: number;
  active_cases_count: number;
  ai_actions_executed: number;
  avg_recovery_time_hours: number;
}

export interface RevenueRecoveryPoint {
  period: string;
  revenue_at_risk: number;
  recovered_revenue: number;
  unrecovered_revenue: number;
}

export interface PaymentSuccessDistribution {
  status: string;
  count: number;
  amount: number;
  percentage: number;
}

export interface RecoveryFunnelStage {
  stage: string;
  count: number;
  amount: number;
  conversion_pct: number;
}

export interface FailureReasonBreakdown {
  reason: string;
  count: number;
  percentage: number;
  amount: number;
}

export interface AIActionPerformance {
  action_type: string;
  attempts: number;
  success_count: number;
  recovery_rate_pct: number;
  recovered_amount: number;
}

export interface DashboardOverview {
  kpis: DashboardKPIs;
  revenue_chart: RevenueRecoveryPoint[];
  payment_chart: PaymentSuccessDistribution[];
  funnel: RecoveryFunnelStage[];
  failure_reasons: FailureReasonBreakdown[];
  action_performance: AIActionPerformance[];
}

export interface RecoveryCase {
  id: string;
  case_id: string;
  payment_id: string;
  customer_id: string;
  customer_name: string;
  customer_email: string;
  amount: number;
  currency: string;
  days_overdue: number;
  status: 'DETECTED' | 'ANALYZING' | 'PENDING_APPROVAL' | 'ACTION_TAKEN' | 'RECOVERED' | 'FAILED' | 'ESCALATED';
  recovery_probability: number;
  risk_score: number;
  expected_recovery_amount: number;
  recommended_priority: 'HIGH' | 'MEDIUM' | 'LOW';
  recommended_action: string;
  payment_method: string;
  failure_reason: string;
  requires_human_approval: string;
  approval_status: 'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'MODIFIED';
  created_at: string;
  updated_at: string;
}

export interface AIFactorExplanation {
  factor: string;
  value: string;
  impact: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
  description: string;
}

export interface AIExplanation {
  summary: string;
  why_priority: string[];
  key_drivers: AIFactorExplanation[];
  model_confidence: number;
  recommended_strategy: string;
}

export interface RecoveryCaseDetail extends RecoveryCase {
  customer: Customer;
  payment: Payment;
  ai_reasoning?: string;
  ai_explanation?: AIExplanation;
}

export interface Customer {
  id: string;
  customer_id: string;
  name: string;
  email: string;
  phone?: string;
  segment: 'retail' | 'smb' | 'mid_market' | 'enterprise';
  clv: number;
  total_payments: number;
  successful_payments: number;
  failed_payments: number;
  recovered_payments: number;
  previous_recovery_rate: number;
  average_payment_delay_days: number;
  average_transaction_amount: number;
  risk_score: number;
  risk_category: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  created_at: string;
  timeline?: {
    timestamp: string;
    type: string;
    title: string;
    description: string;
    amount?: number;
    status?: string;
  }[];
}

export interface Payment {
  id: string;
  payment_id: string;
  order_id?: string;
  customer_id: string;
  customer_name?: string;
  customer_email?: string;
  amount: number;
  currency: string;
  status: 'SUCCESS' | 'FAILED' | 'PENDING' | 'AUTHORIZED' | 'REFUNDED' | 'PARTIALLY_PAID';
  method: string;
  failure_reason?: string;
  error_code?: string;
  retry_count: number;
  created_at: string;
}

export interface PaymentLink {
  id: string;
  link_id: string;
  case_id?: string;
  customer_id: string;
  customer_name?: string;
  customer_email?: string;
  amount: number;
  currency: string;
  description?: string;
  short_url: string;
  status: 'created' | 'paid' | 'expired' | 'cancelled';
  expire_by?: string;
  paid_at?: string;
  created_at: string;
}

export interface AgentActionLog {
  id: string;
  timestamp: string;
  case_id: string;
  case_code?: string;
  customer_name?: string;
  amount?: number;
  action_type: string;
  confidence: number;
  reason: string;
  priority: string;
  tool_name?: string;
  execution_status: string;
  requires_human_approval: boolean;
  human_approved?: boolean;
  result: string;
}

export interface WebhookLog {
  id: string;
  event_id: string;
  event_type: string;
  signature_verified: boolean;
  processed: boolean;
  status: string;
  error?: string;
  received_at: string;
  processed_at?: string;
  payload: any;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  entity_type: string;
  entity_id?: string;
  old_value?: any;
  new_value?: any;
  metadata_json?: any;
}

export interface SystemSettings {
  razorpay_connected: boolean;
  razorpay_mode: string;
  razorpay_key_id_masked: string;
  webhook_status: string;
  llm_provider: string;
  llm_model: string;
  llm_temperature: number;
  agent_enabled: boolean;
  auto_actions_enabled: boolean;
  auto_action_max_amount: number;
  human_approval_threshold: number;
  max_retry_attempts: number;
  reminder_interval_days: number;
  demo_mode: boolean;
}
