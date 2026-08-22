# Dating-app research notes

## 2026-08-22: Safety and verification baseline

| Source | Key finding | Product implication |
|---|---|---|
| FTC, *What To Know About Romance Scams* — https://consumer.ftc.gov/articles/what-know-about-romance-scams | Romance scammers use fake profiles, build trust, then ask for money. The FTC highlights refusal/inability to meet, requests for money, urgency, gift-card/wire/payment-app/crypto instructions, and recommends stopping contact plus reporting both to the platform and the FTC. | Detect money/crypto/verification-code requests and urgency in conversation; use a pre-send interruption; create an in-app report/block flow and preserve evidence metadata for trusted-safety review. |
| Tinder, *Photo Verification* — https://www.help.tinder.com/hc/en-us/articles/360034941812-Photo-Verification | Tinder compares a short video selfie to profile photographs using facial-recognition technology. It describes the badge as a signal, not a guarantee, and may require re-verification after profile-photo changes. | Prefer liveness/video-selfie verification through a specialised provider; maintain verification status as a scoped and revocable signal; trigger re-checks when a profile photo changes; never represent a badge as a safety guarantee. |

These findings support a defence-in-depth design: use identity verification, behavioural detection, clear user-facing warnings, reporting/blocking, evidence handling, and a human-review path rather than relying on a single verification badge or an automated model decision.

## 2026-08-22: Identity and account security

| Source | Key finding | Product implication |
|---|---|---|
| NIST SP 800-63A, *Identity Verification* — https://pages.nist.gov/800-63-3-Implementation-Resources/63A/verification/ | Remote proofing needs a link between validated identity evidence and the live person. NIST identifies the role of face-to-evidence comparison and liveness detection to mitigate presentation/spoofing attacks; human review can be part of the process. | Use a KYC provider with document validation, live selfie/liveness, face match, signed callbacks, and manual-review/appeal outcomes. Store provider reference and outcome rather than document images or biometric templates in the dating application. |
| FIDO Alliance, *Passkeys* — https://fidoalliance.org/passkeys/ | Passkeys are designed to resist phishing and credential stuffing because there is no reusable password or sign-in secret to steal. | Make passkeys the preferred return-login method after an account is established; keep a recovery route with high-risk reauthentication, device/session management, rate limits, and notifications. |

## 2026-08-22: Product safety pattern and AI governance

| Source | Key finding | Product implication |
|---|---|---|
| Bumble, *Safety Centre* — https://safety.bumble.com/en_US | The public safety feature set includes photo and ID verification, pre-send nudges, automatic blurring of explicit images, AI scam/fake-account detection, in-app voice/video calls, date-plan sharing, and block/report/unmatch. | Treat report/block, pre-send friction, sensitive-image consent, masked communication, date-plan sharing, and safety education as core product capabilities rather than optional add-ons. Prioritise features that prevent disclosure of phone number and intercept risky actions before harm occurs. |
| NIST, *AI Risk Management Framework* — https://www.nist.gov/itl/ai-risk-management-framework | AI RMF is a voluntary framework for incorporating trustworthiness into AI design, development, use, and evaluation; it emphasizes transparency and responsible oversight. | For safety models, log model version and decision factors; set calibrated thresholds; evaluate false positives/negatives by language and user segment; provide human review, user notice, appeal, and monitoring. Do not automatically ban or deny a user based only on an LLM output. |

## 2026-08-22: Emerging media and LLM controls

| Source | Key finding | Product implication |
|---|---|---|
| C2PA, *Verifying Media Content Sources* — https://c2pa.org/ | Content Credentials is an open provenance standard that exposes the origin and edit history of digital content. It is a transparency signal, not a judgment that content is truthful or that a person is authentic. | Add optional metadata inspection as a future fraud signal for uploaded media, but do not reject or verify a profile based solely on missing/present provenance. Keep liveness, evidence validation, behavioural signals, and human review as the trust controls. |
| OWASP, *LLM01:2025 Prompt Injection* — https://genai.owasp.org/llmrisk/llm01-prompt-injection/ | User-controlled prompts can alter an LLM application's behavior, including bypassing safeguards; OWASP identifies related risks such as excessive agency and sensitive-information disclosure. | Treat chat text and uploaded content as untrusted data. Use structured outputs with schema validation, isolate prompts from application permissions, do not give the model direct database/admin/write access, and require deterministic policy checks plus human approval for account actions. |
