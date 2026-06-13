from playwright.sync_api import sync_playwright
import time

def test_otp_login_flow(page):
    print("--- Running test_otp_login_flow ---")
    
    # 1. Mock request-otp
    def handle_request_otp(route, request):
        if request.method == "POST":
            route.fulfill(status=200, json={"message": "OTP sent to email"})
        else:
            route.continue_()
    page.route("**/api/auth/request-otp", handle_request_otp)

    # 2. Mock verify-otp
    def handle_verify_otp(route, request):
        if request.method == "POST":
            route.fulfill(status=200, json={"access_token": "mock_token_123", "token_type": "bearer"})
        else:
            route.continue_()
    page.route("**/api/auth/verify-otp", handle_verify_otp)
    
    # 3. Mock chat ask
    def handle_chat_ask(route, request):
        if request.method == "POST":
            route.fulfill(status=200, json={"answer": "Mocked AI answer", "questions_remaining": 2})
        else:
            route.continue_()
    page.route("**/api/chat/ask", handle_chat_ask)

    # Go to the frontend app
    page.goto('http://localhost:5179')
    page.wait_for_load_state('networkidle')

    # Locate the email input and button
    page.wait_for_selector('input[type="email"]')
    page.fill('input[type="email"]', 'success@example.com')
    page.locator('button', has_text="Send OTP").click()

    # Wait for the OTP input to appear and enter code
    page.wait_for_selector('input[placeholder="6-digit code"]')
    page.fill('input[placeholder="6-digit code"]', '123456')
    page.locator('button', has_text="Verify").click()

    # Wait for chat input to be enabled to verify successful auth
    chat_input_selector = 'input[placeholder="Ask me anything about Jomar\'s resume..."]'
    page.wait_for_selector(chat_input_selector)
    print("test_otp_login_flow passed!\n")

def test_invalid_otp_flow(page):
    print("--- Running test_invalid_otp_flow ---")
    
    def handle_request_otp(route, request):
        if request.method == "POST":
            route.fulfill(status=200, json={"message": "OTP sent to email"})
        else:
            route.continue_()
    page.route("**/api/auth/request-otp", handle_request_otp)

    def handle_verify_otp(route, request):
        if request.method == "POST":
            route.fulfill(status=400, json={"detail": "Invalid OTP"})
        else:
            route.continue_()
    page.route("**/api/auth/verify-otp", handle_verify_otp)

    page.goto('http://localhost:5179')
    page.wait_for_load_state('networkidle')

    page.wait_for_selector('input[type="email"]')
    page.fill('input[type="email"]', 'wrong@example.com')
    page.locator('button', has_text="Send OTP").click()

    page.wait_for_selector('input[placeholder="6-digit code"]')
    page.fill('input[placeholder="6-digit code"]', '000000')
    page.locator('button', has_text="Verify").click()

    # Wait for toast message showing Invalid OTP
    page.wait_for_selector('text=Invalid OTP')
    print("test_invalid_otp_flow passed!\n")

def test_rate_limit_flow(page):
    print("--- Running test_rate_limit_flow ---")
    
    def handle_request_otp(route, request):
        if request.method == "POST":
            route.fulfill(status=429, json={"detail": "Too Many Requests"})
        else:
            route.continue_()
    page.route("**/api/auth/request-otp", handle_request_otp)

    page.goto('http://localhost:5179')
    page.wait_for_load_state('networkidle')

    page.wait_for_selector('input[type="email"]')
    page.fill('input[type="email"]', 'ratelimit@example.com')
    page.locator('button', has_text="Send OTP").click()

    # Wait for toast message showing Too Many Requests
    page.wait_for_selector('text=Too Many Requests')
    print("test_rate_limit_flow passed!\n")

def run_all_tests():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        
        context = browser.new_context()
        page = context.new_page()
        test_otp_login_flow(page)
        context.close()

        context = browser.new_context()
        page = context.new_page()
        test_invalid_otp_flow(page)
        context.close()

        context = browser.new_context()
        page = context.new_page()
        test_rate_limit_flow(page)
        context.close()

        browser.close()
        print("All tests passed successfully!")

if __name__ == "__main__":
    run_all_tests()
