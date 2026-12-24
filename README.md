# Plan_Flamescion · University Application Planner

**English summary** · [Full English guide](README.en.md) · [简体中文](README.zh-CN.md) | [Open the app](https://kiana-planflamescion-applymaster.netlify.app/) and select **Try it** to explore the shared demo.

## Executive Summary

**90+ active users** track university applications from building a shortlist to choosing where to enroll.

- Compare up to five of **258 universities** side by side.
- See which applications still need a transcript, a recommendation letter, or a fee payment.
- Share a read-only link while keeping test scores, fees, and notes private.

| Technology | How it helps applicants |
| --- | --- |
| [**React 19 + TypeScript**](src/App.tsx) | One calendar shows deadlines across programs in **five languages**. |
| [**Three.js + WebGL2**](src/components/SailingGlobe.tsx) | A 3D globe maps routes from home to campus without external map services. |
| [**ETag-CAS**](server/netlifyRepository.ts "ETag-based compare-and-swap") | **Strong consistency** and conditional writes stop stale tabs from overwriting newer edits. |
| [**PBKDF2-SHA256**](server/handler.ts) | Salted hashes protect passwords. **Role epochs** invalidate old viewer sessions when sharing settings change. |

**418 unit tests** passed in [v2.8.0](https://github.com/Buroonya818/plan_Flamescion/blob/b0bf3c5f80ccfd473a622ab28dc1d5d73b32d302/ACCEPTANCE.md?plain=1#L5). **198 Playwright E2E tests** passed in the full [v2.6.0 run](https://github.com/Buroonya818/plan_Flamescion/blob/b0bf3c5f80ccfd473a622ab28dc1d5d73b32d302/ACCEPTANCE.md?plain=1#L69).
