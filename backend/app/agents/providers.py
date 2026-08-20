"""
RecoverAI - LLM Provider Abstraction
Provides pluggable support for OpenAI-compatible APIs and an intelligent MockLLMProvider
for 100% reliable local/demo execution without external API keys.
"""

from abc import ABC, abstractmethod
from typing import Dict, Any, Optional
import json
import httpx
from app.core.config import settings

class BaseLLMProvider(ABC):
    @abstractmethod
    def generate_decision(self, system_prompt: str, user_prompt: str, context: Dict[str, Any]) -> Dict[str, Any]:
        """Generates a structured recovery decision."""
        pass

class OpenAIProvider(BaseLLMProvider):
    def __init__(self, api_key: str, model: str = "gpt-4o-mini", temperature: float = 0.2):
        self.api_key = api_key
        self.model = model
        self.temperature = temperature
        self.api_url = "https://api.openai.com/v1/chat/completions"

    def generate_decision(self, system_prompt: str, user_prompt: str, context: Dict[str, Any]) -> Dict[str, Any]:
        if not self.api_key:
            # Fallback to mock if API key is not present
            mock = MockLLMProvider()
            return mock.generate_decision(system_prompt, user_prompt, context)

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }

        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": f"{user_prompt}\nContext:\n{json.dumps(context, indent=2)}"}
        ]

        payload = {
            "model": self.model,
            "messages": messages,
            "temperature": self.temperature,
            "response_format": {"type": "json_object"}
        }

        try:
            with httpx.Client(timeout=15.0) as client:
                response = client.post(self.api_url, headers=headers, json=payload)
                response.raise_for_status()
                data = response.json()
                content = data["choices"][0]["message"]["content"]
                return json.loads(content)
        except Exception as e:
            print(f"OpenAI call failed ({e}), falling back to MockLLMProvider.")
            mock = MockLLMProvider()
            return mock.generate_decision(system_prompt, user_prompt, context)

class MockLLMProvider(BaseLLMProvider):
    """
    Intelligent FinTech decision engine simulating LLM reasoning.
    Uses rule-based heuristics calibrated on real payment recovery dynamics.
    """
    def generate_decision(self, system_prompt: str, user_prompt: str, context: Dict[str, Any]) -> Dict[str, Any]:
        amount = float(context.get("transaction_amount", 5000.0))
        recovery_prob = float(context.get("recovery_probability", 0.75))
        risk_score = float(context.get("risk_score", 30.0))
        days_overdue = int(context.get("days_overdue", 2))
        retries = int(context.get("retry_count", 0))
        failure_reason = str(context.get("failure_reason", "Technical Failure"))

        # Guardrail logic: High value threshold check
        requires_human = False
        if amount > settings.HUMAN_APPROVAL_THRESHOLD or (amount >= 15000 and risk_score >= 65):
            requires_human = True

        # Strategic decision selection based on context
        if risk_score >= 80 or days_overdue >= 20:
            decision = "ESCALATE_TO_HUMAN"
            priority = "HIGH"
            reason = (
                f"Critical risk level (Score: {risk_score}/100) or extended delinquency ({days_overdue} days overdue). "
                f"Automated recovery halted to prevent bad customer experience."
            )
            suggested_tool = "escalate_case"
            requires_human = True

        elif "Insufficient Funds" in failure_reason and retries < 2 and days_overdue <= 3:
            decision = "SEND_REMINDER"
            priority = "MEDIUM"
            reason = (
                f"Payment failed due to insufficient funds {days_overdue} day(s) ago. "
                f"Sending a friendly reminder notification to prompt customer replenishment before link generation."
            )
            suggested_tool = "generate_reminder"

        elif recovery_prob >= 0.65 or (days_overdue <= 7 and retries <= 2):
            decision = "CREATE_PAYMENT_LINK"
            priority = "HIGH" if amount >= 10000 else "MEDIUM"
            reason = (
                f"High recovery likelihood ({int(recovery_prob * 100)}%) and favorable customer profile. "
                f"Issuing a direct Razorpay payment link offers the highest friction-free conversion."
            )
            suggested_tool = "create_payment_link"

        elif "Technical Failure" in failure_reason or "Timeout" in failure_reason:
            if retries < 2:
                decision = "RETRY_PAYMENT"
                priority = "MEDIUM"
                reason = "Failure attributed to transient gateway/bank timeout. Automated retry recommended."
                suggested_tool = "retry_payment"
            else:
                decision = "CREATE_PAYMENT_LINK"
                priority = "MEDIUM"
                reason = "Retry limit reached after gateway timeout. Switching to customer payment link."
                suggested_tool = "create_payment_link"

        else:
            decision = "SCHEDULE_FOLLOWUP"
            priority = "LOW"
            reason = "Standard non-urgent failure. Follow-up touchpoint scheduled in 48 hours."
            suggested_tool = "schedule_followup"

        confidence = round(min(0.98, max(0.72, recovery_prob + 0.10 if decision == "CREATE_PAYMENT_LINK" else 0.85)), 2)

        return {
            "decision": decision,
            "priority": priority,
            "reason": reason,
            "confidence": confidence,
            "requires_human_approval": requires_human,
            "suggested_tool": suggested_tool,
            "tool_parameters": {
                "amount": amount,
                "customer_id": context.get("customer_id"),
                "case_id": context.get("case_id")
            }
        }

def get_llm_provider() -> BaseLLMProvider:
    """Factory creating appropriate LLM provider based on settings."""
    if settings.LLM_PROVIDER.lower() == "openai" and settings.LLM_API_KEY:
        return OpenAIProvider(api_key=settings.LLM_API_KEY, model=settings.LLM_MODEL, temperature=settings.LLM_TEMPERATURE)
    return MockLLMProvider()
