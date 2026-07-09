from fastapi import FastAPI
from pydantic import BaseModel


app = FastAPI(title="Support Ticket AI Service")


class ClassificationRequest(BaseModel):
    text: str


class ClassificationResponse(BaseModel):
    category: str
    priority: str
    sentiment: str
    assignedTeam: str
    suggestedReply: str


class ChatRequest(BaseModel):
    question: str


class ChatResponse(BaseModel):
    answer: str


CATEGORY_RULES = [
    ("Payment Issue", "Billing Team", ["payment", "failed", "refund", "invoice", "card", "transaction", "billing"]),
    ("Network", "Network Operations", ["internet", "network", "wifi", "broadband", "connection", "outage", "slow speed"]),
    ("Account Access", "Identity Support", ["password", "login", "account", "locked", "reset", "otp", "authentication"]),
    ("Software", "Product Support", ["bug", "error", "crash", "software", "feature", "application", "app"]),
]

NEGATIVE_WORDS = ["angry", "terrible", "worst", "frustrated", "urgent", "unhappy", "bad", "failed", "down"]
POSITIVE_WORDS = ["thanks", "great", "good", "resolved", "helpful", "excellent"]
HIGH_PRIORITY_WORDS = ["failed", "urgent", "down", "blocked", "security", "fraud", "money", "payment"]
MEDIUM_PRIORITY_WORDS = ["internet", "network", "login", "password", "error", "slow", "bug"]


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "UP"}


@app.post("/classify", response_model=ClassificationResponse)
def classify(payload: ClassificationRequest) -> ClassificationResponse:
    text = payload.text.lower()
    category, team = classify_category(text)
    sentiment = classify_sentiment(text)
    priority = classify_priority(text, sentiment)

    return ClassificationResponse(
        category=category,
        priority=priority,
        sentiment=sentiment,
        assignedTeam=team,
        suggestedReply=build_reply(category, team),
    )


@app.post("/chat", response_model=ChatResponse)
def chat(payload: ChatRequest) -> ChatResponse:
    question = payload.question.lower()

    if "reset" in question and "password" in question:
        answer = (
            "Open the login page, select Forgot Password, enter your registered email, "
            "verify the OTP, and create a new password."
        )
    elif "ticket" in question and ("status" in question or "track" in question):
        answer = "Go to My Tickets and open the ticket to view its latest status, priority, SLA due date, and assigned team."
    elif "payment" in question:
        answer = "Check whether the amount was deducted. If yes, share the transaction reference so billing support can verify it."
    else:
        answer = "Please describe your issue in one or two sentences and our support assistant will route it to the right team."

    return ChatResponse(answer=answer)


def classify_category(text: str) -> tuple[str, str]:
    for category, team, keywords in CATEGORY_RULES:
        if any(keyword in text for keyword in keywords):
            return category, team
    return "General", "General Support"


def classify_sentiment(text: str) -> str:
    if any(word in text for word in NEGATIVE_WORDS):
        return "NEGATIVE"
    if any(word in text for word in POSITIVE_WORDS):
        return "POSITIVE"
    return "NEUTRAL"


def classify_priority(text: str, sentiment: str) -> str:
    if sentiment == "NEGATIVE" or any(word in text for word in HIGH_PRIORITY_WORDS):
        return "HIGH"
    if any(word in text for word in MEDIUM_PRIORITY_WORDS):
        return "MEDIUM"
    return "LOW"


def build_reply(category: str, team: str) -> str:
    return f"Your issue has been categorized as {category} and routed to {team}. A support agent will respond based on SLA priority."
