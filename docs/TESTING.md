# Testing

| Layer | Command | What it covers |
|---|---|---|
| Unit | `npm run test:unit` | Marking, simulations, block interpreter, unlocking, prices, permissions, settings, payment adapter formats, admin forms |
| Integration | `npm run test:integration` | The real API with a real temporary MongoDB |
| Browser | `npm run test:e2e` | The real website on desktop and on a 320-pixel phone |
| Lessons | `npm run curriculum:validate` | All 100 lessons |

Nothing leaves your computer: payments are pretend, email stays in the database, and the payment companies' replies are imitated.

## Browser tests

- **Family:** register, confirm email, pay, sign permission, hand over, finish a lesson and quiz by clicking, and see the result as a parent. Certificate issued and checked by a visitor. Refresh and offline recovery. Storybook PDF.
- **Activities:** each of the 15 simulations, and every other kind of question, solved through its own controls.
- **Code:** Python input, errors, endless loops and escape attempts. Blocks dragged, run, saved and reopened.
- **Access:** visitors, parents, children and staff kept apart. Other sites refused. Security headers.
- **Admin:** every section opens. Lesson editing and publishing rules, prices, coupons, refunds.
- **Accessibility:** automatic WCAG 2.2 AA checks on public, parent, learner and staff pages.
- **Phone:** no page wider than the screen, the menu, and dragging blocks by touch.

Run them against the production build, which is faster and closer to the real thing:

```bash
API_INTERNAL_URL=http://127.0.0.1:4210 npm run build -w @aen/web
WEB_MODE=start npm run test:e2e
```

Tests clear the sign-up limits in their own temporary database, because they all share one address. The limits have their own integration tests.

## Not covered by automatic tests

- Real payments, emails and storage (no accounts were available)
- Safari and Firefox, real low-cost Android phones, and real slow networks
- Screen readers. Blockly's own drawing area is left out of the accessibility check; its palette has a labelling fault inside the library
- Many users at once
- Whether children enjoy and understand the lessons
