/**
 * RecoverAI - Centralized API Service Client
 */

const BASE_URL = '/api';

function getHeaders(): HeadersInit {
  const token = localStorage.getItem('recoverai_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${BASE_URL}${endpoint}`;
  const config = {
    ...options,
    headers: {
      ...getHeaders(),
      ...(options.headers || {}),
    },
  };

  const response = await fetch(url, config);
  
  if (!response.ok) {
    let errorDetail = 'An error occurred';
    try {
      const errJson = await response.json();
      errorDetail = errJson.detail || errJson.message || JSON.stringify(errJson);
    } catch {
      errorDetail = response.statusText;
    }
    throw new Error(errorDetail);
  }

  return response.json();
}

export const api = {
  // Authentication
  login: (email: string, password: string) =>
    request<any>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  demoLogin: (role: string = 'ADMIN') =>
    request<any>(`/auth/demo-login?role=${role}`, {
      method: 'POST',
    }),

  getMe: () => request<any>('/auth/me'),

  // Dashboard
  getDashboardOverview: () => request<any>('/dashboard/overview'),

  // Recovery Cases
  getRecoveryCases: (params?: {
    status?: string;
    risk_priority?: string;
    search?: string;
    page?: number;
    page_size?: number;
  }) => {
    const query = new URLSearchParams();
    if (params?.status) query.append('status', params.status);
    if (params?.risk_priority) query.append('risk_priority', params.risk_priority);
    if (params?.search) query.append('search', params.search);
    if (params?.page) query.append('page', params.page.toString());
    if (params?.page_size) query.append('page_size', params.page_size.toString());
    return request<any>(`/recovery/cases?${query.toString()}`);
  },

  getRecoveryCaseDetail: (caseId: string) =>
    request<any>(`/recovery/cases/${caseId}`),

  analyzeCase: (caseId: string) =>
    request<any>(`/recovery/cases/${caseId}/analyze`, { method: 'POST' }),

  approveCase: (caseId: string, notes?: string, modifiedAction?: string) =>
    request<any>(`/recovery/cases/${caseId}/approve`, {
      method: 'POST',
      body: JSON.stringify({ action: 'APPROVE', notes, modified_action: modifiedAction }),
    }),

  rejectCase: (caseId: string, notes?: string) =>
    request<any>(`/recovery/cases/${caseId}/reject`, {
      method: 'POST',
      body: JSON.stringify({ action: 'REJECT', notes }),
    }),

  // Agent
  getAgentStatus: () => request<any>('/agent/status'),

  runAgentCycle: (caseId?: string) =>
    request<any>('/agent/run', {
      method: 'POST',
      body: JSON.stringify({ case_id: caseId }),
    }),

  getAgentActions: (params?: { case_id?: string; action_type?: string; page?: number; page_size?: number }) => {
    const query = new URLSearchParams();
    if (params?.case_id) query.append('case_id', params.case_id);
    if (params?.action_type) query.append('action_type', params.action_type);
    if (params?.page) query.append('page', params.page.toString());
    if (params?.page_size) query.append('page_size', params.page_size.toString());
    return request<any>(`/agent/actions?${query.toString()}`);
  },

  // Customers
  getCustomers: (params?: { segment?: string; search?: string; page?: number; page_size?: number }) => {
    const query = new URLSearchParams();
    if (params?.segment) query.append('segment', params.segment);
    if (params?.search) query.append('search', params.search);
    if (params?.page) query.append('page', params.page.toString());
    if (params?.page_size) query.append('page_size', params.page_size.toString());
    return request<any>(`/customers?${query.toString()}`);
  },

  getCustomerDetail: (customerId: string) =>
    request<any>(`/customers/${customerId}`),

  // Transactions & Payments
  getTransactions: (params?: { status?: string; method?: string; search?: string; page?: number; page_size?: number }) => {
    const query = new URLSearchParams();
    if (params?.status) query.append('status', params.status);
    if (params?.method) query.append('method', params.method);
    if (params?.search) query.append('search', params.search);
    if (params?.page) query.append('page', params.page.toString());
    if (params?.page_size) query.append('page_size', params.page_size.toString());
    return request<any>(`/transactions?${query.toString()}`);
  },

  getOrders: () => request<any>('/transactions/orders'),

  // Payment Links
  getPaymentLinks: (params?: { status?: string; page?: number; page_size?: number }) => {
    const query = new URLSearchParams();
    if (params?.status) query.append('status', params.status);
    if (params?.page) query.append('page', params.page.toString());
    if (params?.page_size) query.append('page_size', params.page_size.toString());
    return request<any>(`/payment-links?${query.toString()}`);
  },

  createPaymentLink: (data: { customer_id: string; amount: number; description?: string; expire_in_days?: number }) =>
    request<any>('/payment-links', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Webhooks
  getWebhookLogs: (page: number = 1, page_size: number = 5) =>
    request<any>(`/webhooks/logs?page=${page}&page_size=${page_size}`),

  replayWebhook: (eventId: string) =>
    request<any>(`/webhooks/replay/${eventId}`, { method: 'POST' }),

  // Simulation Engine
  triggerSimulation: (scenario: string) =>
    request<any>('/simulation/trigger', {
      method: 'POST',
      body: JSON.stringify({ scenario }),
    }),

  resetDemoData: () =>
    request<any>('/simulation/reset-data', { method: 'POST' }),

  // ML & Risk
  predictML: (payload: any) =>
    request<any>('/ml/predict', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getMLMetrics: () => request<any>('/ml/metrics'),
  getMLEvaluation: () => request<any>('/ml/evaluation'),

  // Audit Logs
  getAuditLogs: (params?: { action?: string; page?: number; page_size?: number }) => {
    const query = new URLSearchParams();
    if (params?.action) query.append('action', params.action);
    if (params?.page) query.append('page', params.page.toString());
    if (params?.page_size) query.append('page_size', params.page_size.toString());
    return request<any>(`/audit-logs?${query.toString()}`);
  },

  // Settings
  getSettings: () => request<any>('/settings'),
  updateSettings: (data: any) =>
    request<any>('/settings', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};
