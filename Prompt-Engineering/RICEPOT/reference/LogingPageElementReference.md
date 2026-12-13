Wingify Login Page: Element Reference
1. Page Details
Item	Value
Application	Wingify (VWO)
URL	https://app.wingify.com/#/login
Routing	Hash-based SPA
UI language	Text is translated via vwo-html-translate, so text-based locators are language-dependent


2. Locator Inventory
LOGO: 
<img alt="Wingify" id="vow-login-logo" width="279" height="43" src="assets/images/wingify.svg" data-qa="cemaxumuwu">

UserName:
<input type="email" class="text-input W(100%)" name="username" vwo-html-translate-attr="placeholder" vwo-html-translate-placeholder="login:enterEmailID" id="login-username" data-qa="hocewoqisi" placeholder="Enter email ID">

Password:
<input type="password" class="text-input W(100%) Pend(36px)" vwo-html-translate-attr="placeholder" vwo-html-translate-placeholder="login:enterPassword" name="password" id="login-password" data-qa="jobodapuxe" placeholder="Enter password">

Signin Button:
<button type="submit" id="js-login-btn" class="btn btn--primary btn--inverted W(100%) Mb(24px) Mb(0):lc" onclick="login.login(event)" data-qa="sibequkica"> <span class="icon loader D(n)" data-qa="zuyezasugu"></span> <span data-qa="ezazsuguuy" vwo-html-translate="login:signIn">Sign in</span> </button>