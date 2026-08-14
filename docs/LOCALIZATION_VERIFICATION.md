# Localization verification notes

The profile route rendered its unauthenticated state in English at `/profile?lang=en`, including the navigation labels and the sign-in prompt. The chat route rendered the unavailable-chat state in Chinese at `/chat/1?lang=zh`, including the navigation, explanatory error, and return action. The language query parameter is evaluated before the saved browser preference so that test links can exercise each locale deterministically.

The application sends the selected locale as `x-safematch-language` with tRPC requests. Server-side validation, KYC preconditions, matching permissions, blocked messaging, self-targeting, and malformed inputs therefore return localized messages in Thai, English, or Chinese. Unit tests cover the default Thai fallback plus English and Chinese error text; the KYC webhook tests cover accepted and rejected callback signatures.

The profile unauthenticated state was also inspected in Thai at `/profile?lang=th`, and the unavailable-chat state was inspected in English at `/chat/1?lang=en`. In both routes, the navigation, calls to action, headings, explanatory text, and escape links matched the selected language.
