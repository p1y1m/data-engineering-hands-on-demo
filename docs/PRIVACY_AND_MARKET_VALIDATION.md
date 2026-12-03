# Privacy and future market validation

## Current public demo

- Progress and simulated resources are stored only in `sessionStorage`.
- Closing the browser session clears the learning state under normal browser behavior.
- No progress, browser identifier, or response is transmitted to a server.
- No cookies, fingerprinting, analytics, tracking pixels, session recording, accounts, forms, credentials, payments, or email collection are present.
- Feedback is invited through a separately configured LinkedIn post.
- Opening and filtering locked catalog cards is stateless and does not transmit interest signals.

## Services intentionally not activated

If future validation requires a survey, analytics, a waitlist, or contact collection, move that function to hosting appropriate for data collection. Before activation:

1. Select a provider with suitable privacy and data-retention controls.
2. Define the minimum data required and a deletion schedule.
3. Publish a clear privacy notice identifying the controller, purpose, retention, and contact route.
4. Obtain consent where required.
5. Keep credentials and service keys outside public frontend code.
6. Review applicable platform terms and privacy law.
7. Obtain explicit owner approval before enabling the service.

GitHub Pages should remain the static educational demo, not the collection or commercial-transaction system.
