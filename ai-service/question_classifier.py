
def classify_question(question):

    question = question.lower().strip()

    # Greeting questions
    greeting_keywords = [
        "hi",
        "hello",
        "hey",
        "good morning",
        "good afternoon",
        "good evening",
        "how are you",
        "how are u",
        "what's up",
        "whats up"
    ]

    if any(
        question == keyword
        or question.startswith(keyword + " ")
        or question.startswith(keyword + ",")
        or question.startswith(keyword + "!")
        or question.startswith(keyword + "?")
        for keyword in greeting_keywords
    ):
        return "greeting"

    # Ambiguous interest-rate questions
    if question in [
        "what is the interest rate?",
        "what is the interest rate",
        "tell me the interest rate"
    ]:
        return "clarification"

    # Personal loan questions
    personal_loan_keywords = [
        "personal loan",
        "borrowing money",
        "borrow money",
        "loan interest",
        "interest on loan",
        "interest rate",
        "loan repayment",
        "loan eligibility",
        "emi"
    ]

    if any(keyword in question for keyword in personal_loan_keywords):
        return "personal_loan"

    # Home loan questions
    if "home loan" in question:
        return "unsupported"

    # Security questions
    security_keywords = [
        "otp",
        "one-time password",
        "fraud",
        "stolen",
        "stole",
        "lost",
        "scam",
        "phishing",
        "password",
        "unauthorized transaction"
    ]

    if any(keyword in question for keyword in security_keywords):
        return "security"

    # Savings account questions
    savings_keywords = [
        "savings account",
        "minimum balance",
        "atm",
        "debit card",
        "account opening",
        "keep in my account",
        "maintain in my account",
        "minimum amount",
        "account balance",
        "maintain balance",
        "average monthly balance",
        "amb"
    ]

    if any(keyword in question for keyword in savings_keywords):
        return "savings"

    return "unsupported"


if __name__ == "__main__":

    test_questions = [
        "hi",
        "hello",
        "how are u",
        "good morning",
        "hi, how are you?",
        "hello smartbank",
        "My debit card was stolen",
        "What is the ATM withdrawal limit?"
    ]

    for question in test_questions:

        category = classify_question(question)

        print("Question:", question)
        print("Category:", category)
        print("-" * 50)
