# Plan_Flamescion · University Application Planner

[English summary](README.md) · **Full English guide** · [简体中文](README.zh-CN.md) | [Open the app](https://kiana-planflamescion-applymaster.netlify.app/)

Plan_Flamescion helps **90+ active users** compare universities, track deadlines and recommendation letters, budget for fees, and decide between offers. It supports five interface languages, cloud accounts with read-only sharing, and a separate offline copy. Applicants record their own progress. The planner does not submit applications or generate admission results.

**Start here:** [Getting started](#getting-started) · [Access and data protection](#access-and-data-protection) · [Core features](#core-features) · [Release history](#release-history) · [Technology stack](#technology-stack) · [Development and documentation](#development-and-documentation)

<p align="center">
  <a href="https://app.netlify.com/projects/kiana-planflamescion-applymaster/deploys"><img alt="Netlify deploy status" src="https://api.netlify.com/api/v1/badges/b4ce07ff-8563-4765-8e88-077edea2cff1/deploy-status"></a>
  <a href="https://react.dev"><img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black"></a>
  <a href="https://www.typescriptlang.org"><img alt="TypeScript 7" src="https://img.shields.io/badge/TypeScript-7.0-3178C6?logo=typescript&logoColor=white"></a>
  <a href="https://vite.dev"><img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white"></a>
  <a href="https://nodejs.org"><img alt="Node.js 24" src="https://img.shields.io/badge/Node.js-24-339933?logo=node.js&logoColor=white"></a>
  <a href="https://www.netlify.com/platform/"><img alt="Netlify Functions, Scheduled Functions and Blobs" src="https://img.shields.io/badge/Netlify-Functions%20%2B%20Schedules%20%2B%20Blobs-00C7B7?logo=netlify&logoColor=white"></a>
  <a href="https://vitest.dev"><img alt="Vitest 5" src="https://img.shields.io/badge/Vitest-5-6E9F18?logo=vitest&logoColor=white"></a>
  <a href="https://playwright.dev"><img alt="Playwright end-to-end tests" src="https://img.shields.io/badge/Playwright-E2E-2EAD33?logo=playwright&logoColor=white"></a>
  <a href="https://www.npmjs.com"><img alt="npm with package-lock" src="https://img.shields.io/badge/npm-package--lock-CB3837?logo=npm&logoColor=white"></a>
  <a href="https://threejs.org"><img alt="Three.js optional WebGL2 globe" src="https://img.shields.io/badge/Three.js-WebGL2-000000?logo=threedotjs&logoColor=white"></a>
  <a href="#access-and-data-protection"><img alt="Five interface languages" src="https://img.shields.io/badge/i18n-5_languages-7C3AED"></a>
  <a href="#getting-started"><img alt="Windows launcher" src="https://img.shields.io/badge/Windows-launcher-0078D4"></a>
  <a href="ACCEPTANCE.md"><img alt="Read-only sharing with access control" src="https://img.shields.io/badge/Sharing-read--only_%2B_access_control-0891B2"></a>
</p>

> *When stubborn darkness fills the long night, perhaps it is waiting for a shooting star to tear through it.*
>
> — Kiana Kaslana

## Getting started

### Explore the live site

1. Open the [live planner](https://kiana-planflamescion-applymaster.netlify.app/). Choose **Try it** to explore without registering. This opens a shared account. **Do not enter personal information.** Editing still requires the account password.
2. To keep your own records, choose **Register directly** or **Register with activation code**. Set up three different security questions. Your new workspace starts empty.
3. Enter **Administrator mode** with your sign-in password. Set a separate viewer password, or review the disclosure warning before turning protection off. Open **Manage universities, tags and levels** to add schools and programs, then select **Save settings**.
4. Use the **Program task planner** to record dates, materials, and progress. The **Application overview** and **Task calendar** show what remains. The in-app **Manual** is available in every mode; the **Administrator guide** covers editing and settings.

### Run locally

Use **Node.js 22.12 or later** (24 recommended) and npm. On Windows, you can double-click `启动留学申请网站.cmd` instead. The launcher reuses an existing service and does not stop unrelated processes.

```powershell
npm install
npm run dev
```

Open **http://127.0.0.1:5173**. For offline records, return to the same browser, hostname, and port. `localhost` and `127.0.0.1` have separate storage, as do different ports. `npm run build` creates the production build; `npm run preview` serves it on port 4173.

For an **isolated account environment**, run `npm run dev:accounts` and open **http://127.0.0.1:5175**. It uses a separate local store and does not proxy production. See [account maintenance](docs/ACCOUNT_MAINTENANCE.md) for owner initialization and password procedures.

> **Testing boundary:** The ordinary cloud option in the local app connects to the live store. Never use it for tests. Do not clear `localStorage`, delete Blobs, or repeat initialization to troubleshoot a missing archive.

## Access and data protection

The interface supports Simplified Chinese, Traditional Chinese, English, Japanese, and German. Switching languages leaves school names, program names, notes, and custom text as entered.

| Mode | What you can do |
| --- | --- |
| **Administrator mode** | Edit the application archive and configure sharing. In the account system, verify your current sign-in password again to enter this mode. |
| **Detailed view** | Read progress without an additional mode password. If protection is on, unlock selected sensitive fields with the independent viewer password. Unlocking does not grant editing rights. |
| **Admission view** | See only the permitted offer information, not the full application record. |

- **Account limits.** Direct registration allows up to **5 universities and 15 programs in total**, not 15 per school. Activation-code registration has no such limit. Existing accounts keep their original allowance. You can expand a limited account for free with a valid activation code. A backup does not transfer account limits or eligibility.
- **Sign-in and sharing.** Signing in, viewing sensitive details, and editing are separate permissions. A read-only link such as `?view=username` does not require the recipient to sign in. It only offers Detailed view and Admission view. Before verification, the server or local data layer removes the selected private fields from the shared record. The viewer password unlocks full read-only detail and backup access, not write access.
- **Before sending a link**, check the protection switch, hidden fields, free text, and any confirmed final offer. Notes remain intact in the source archive. Preparation records and exam results can be hidden together. The final-choice card has a [specific disclosure rule](#final-choice-and-waiting-times).
- **Cloud saves.** A save is complete only when the server confirms it. If a save fails or another device has changed the record, keep or export the draft, then explicitly load the latest version. The client does not silently overwrite the newer record. Authorization is checked independently of button visibility.
- **Backups.** Export JSON regularly. It includes pre-application preparation and all exam sittings. An import replaces the entire archive only after validation and confirmation. Clearing progress for the seven stages and six global tasks does not delete your program configuration, preparation records, or scores. Edit or delete those separately.
- **Compatibility.** Complete v1 archives with 20 or 22 records remain readable. The v2 format allows a variable list. Unknown or corrupt backups cannot overwrite current data. Application JSON excludes passwords, sessions, and user feedback.
- **Offline copies** stay in the original browser and do not merge automatically with cloud records. Keep a separate backup of any work you do offline.

## Release history

**2.8.0 is live.** The release passed **418 unit tests**, eight local and four isolated account browser scenarios, plus build and function checks. The live version, manuals, and sign-in page were verified without signing in to a production account. See the [changelog](CHANGELOG.md) and [verification and deployment records](ACCEPTANCE.md).

The entries below describe the behavior and checks **at each release**. Later changes take precedence. For example, the ranking board no longer requires a long press, and scrolling alone no longer zooms it. Test counts refer to individual runs, not a cumulative total.

| Version | Main changes and verification |
| --- | --- |
| **2.8.0** | Multi-point curves, password recovery, default waiting dates, and completed follow-ups. [Release checks](ACCEPTANCE.md) passed. |
| **2.7.1** | Editable link paths and colors, plus details for all six overview cards. 400 unit tests, release browser checks, and anonymous live checks passed. |
| **2.6.5** | Full-screen ranking, board zoom, direct dragging, links, and frame grouping. 395 unit tests, release browser checks, and anonymous live checks passed. |
| **2.6.4** | Private ranking lists, pyramids, and mind maps. Waiting cards stay still while editing; refresh uses a temporary notice. 391 unit tests and release checks passed. Live assets matched the build. |
| **2.6.3** | Multi-region university filters and side-by-side comparisons of up to five schools. Isolated tests and read-only live checks passed. |
| **2.6.2** | Drop-down filters, restored waiting days, and an equal-height overview and calendar. |
| **2.6.1** | Admission follow-ups, interview reminders, and account-specific map origins. Isolated tests and read-only live checks passed. |
| **2.6.0** · 2026-11-16 | Nine updates across the app, all five languages, and both manuals. **371 unit tests and 198 Playwright E2E tests** passed, along with isolated preview and restart checks. Commit `f1a6f8b` went from `test` to `main`; production deployment `6af9fbf9243c385250faef3c` was published and ready. |
| **2.5.1** · 2026-11-04 | A0 Lottery, four waiting orders, a reversible public final card, and revised loading text. 369 unit tests, 199 browser tests, and all isolated checks passed. Commit `838a4cb` went from `test` to `main`; deployment `6aeb3f5e8b23e4e6baf4f187` was ready. |
| **2.5.0** · 2026-11-04 | Commit `741b6d9`, deployment `6aead3d618e8ceb5b2e89462`. 359 unit tests, 194 browser tests, four preview checks, and restart checks passed. |
| **2.4.1** · 2026-11-03 | 215 school marks, verified sharing between specific campuses, 60 × 40 knowledge-base marks, and 1:50m map data. Commit `f395355`, deployment `6ae9e817e3971eaec8366b1d`. 347 unit tests, 188 browser tests, four previews, and restart checks passed. |
| **2.4.0-pre1** · 2026-11-03 | Distinct palettes for 258 institutions, 191 reviewed marks, and a locally rendered Departure map. Commit `60c46f9`, deployment `6ae997a4350d9af90342bd99`. 345 unit tests, 184 browser tests, four previews, and restart checks passed. |
| **2.3.1** | Commit `a399e9a`, deployment `6ae8c6abb87ac50e3bf84983`. |

**Deployment notes.** For 2.6.0, the hashes of 29 JavaScript/CSS files, 221 school marks, and the shared terrain asset matched the accepted build. Anonymous checks confirmed account protection, version information, manuals, and removal of the stage. For 2.5.1, all 22 JavaScript/CSS files matched, and checks covered public endpoints, account protection, the release notice, manuals, and the two models then available. Network timeouts prevented a complete remote check of every school mark in that run. Neither verification wrote production test data. See [evidence and performance limitations](ACCEPTANCE.md).

**Separate petition project.** Its entry point, API, and dependencies were removed from this repository. At the time of separation, the new project was local only, with no published URL. Its separate cloud records and keys were retained, not transferred or deleted. The production baseline immediately before 2.6.0 was 2.5.1 after that removal: commit `e922dbb07820e85467a2324b8c1006c4fd460643`, deployment `6aef5383303b82711a6836e7`. See [project status](STATE.md).

### 2.8.0 · Curved links, account recovery, and follow-ups

- **Reshape a link.** In the mind map, turn on **Edit mode** and drag the part of a dashed line you want to change. Drag another segment to adjust it independently. The curve passes smoothly through the adjusted points. Choose **Save list** to keep it.
- **Waiting records.** A new timer defaults to the date under **Application fee**. Existing timers keep their original starting points.
- **Admission follow-ups.** Check **Complete** on a follow-up and save. Only that reminder leaves the pending list, calendar, and overview. The record, its dates, and the main admission status remain. Uncheck and save to restore the reminder.
- **Security questions.** New accounts must set three different questions and answers. Existing password accounts complete setup after signing in. Mix the suggested prompts with questions of your own. The prompts are visible during recovery, so never include the answers or private information in them.
- **Recover a password.** Select **Recover password** on the sign-in page, enter the username, choose one registered question, and answer it correctly. Set a new password and sign in again. This method is unavailable until questions have been registered.
- **Passwords and permissions.** Your account password also opens Administrator mode. After a change or reset, use the new password for both. The **viewer password remains separate** and grants read-only access. If an older account used its viewer password for sign-in, verify the original archive administrator password during setup and choose a different sign-in password. Demo visitors cannot register questions on behalf of the shared account. Offline locks are unchanged.

Both in-app guides were updated. Curve editing uses SVG and Pointer Events. Recovery uses Node.js cryptography and the existing Netlify Functions and Blobs. No new dependencies or technology badges were needed.

### 2.7.1 · Overview details and editable links

Every card in **Application overview** opens a detail view. The count on a card and the list behind it sometimes answer different questions.

| Select | What opens |
| --- | --- |
| **Materials ready** or **Applications submitted** | Programs **still missing materials** or **not yet submitted**, rather than completed ones. When all applications are submitted, the moving bar turns from blue to green. With reduced motion it stays still. |
| **All references submitted** | The Recommender board. The count is by program, not by letter. Editing permissions, email dates, and privacy settings match the main board. |
| **Offers received** | A read-only list of actual offers, earliest first, including programs without a waiting timer. |
| **Pending tasks** | The same unfinished tasks as the calendar. Selecting one opens the relevant progress entry. |
| **Results received** | The count is offers plus rejections, but the list shows programs **still awaiting a result**, longest wait first. Unknown durations come last. |

Open **Ranking studio → Ranking quick guide** for a four-step introduction. In Edit mode, drag a dashed link around cards. Click it to choose red, orange, yellow, green, cyan, blue, or purple. The endpoints stay attached to the same programs. Focus the link and use the arrow keys to nudge it or Enter to open the color palette. **Restore automatic route** resets only its shape. Scroll to browse, use **Ctrl + wheel** to zoom, or tap **− / +** on a phone.

**Offer received, not attending** is pale mint, **Rejected** is dark gray, and **Offer ruled out** is light gray. **Save list** appears only after a change. A green **List saved.** message confirms success. Link shapes, colors, and labels stay in the private list and never change actual applications. Both manuals and all five languages were updated using the existing React, SVG, CSS, and Pointer Events stack.

### 2.6.5 · Full-screen ranking and mind-map links

Open **Good things are on their way… → Ranking studio** and choose a list. Lists open in browse mode. Turn on **Edit mode** to drag cards immediately with a mouse or use a grip on a phone. A dashed slot previews the destination in the list and pyramid as neighbors move aside. Release to drop or press Esc to cancel the drag. You can also select a card and use the move buttons or arrow keys.

- **Full screen and zoom.** Choose **Full-screen board**. If native full screen is unavailable, the board fills the page. Use **− / +** to zoom the board from 50% to 200% and select the percentage to return to 100%. Phones support swiping. In 2.6.5 the wheel alone zoomed the board; since 2.7.1 use **Ctrl + wheel**. Leaving full screen, zooming, or switching modes neither saves nor discards your draft.
- **Links.** Right-click a program in the mind map, select **Link**, then select another program. A dashed line connects them without changing the hierarchy. Use **Frame actions** to unlink them. Deleting a frame requires confirmation and removes it only from this list. Its children and the real application remain.
- **Merge and split.** Hold Shift and select two or more sibling frames, including top-level frames, then right-click and choose **Merge**. Programs sit side by side, keeping their own marks, simulated labels, and links. Branches attach to the leftmost program. **Split** preserves branches and links. On a phone use **Select sibling frames → Frame actions**. On a keyboard use Shift + F10.
- **Save explicitly.** Only **Save list** persists the changes. Existing lists need no migration. Groups and links remain in the private archive and its administrator backup. The five translations and both manuals were updated without new dependencies.

### 2.6.4 · Multiple private rankings

In Administrator mode, open **Ranking studio** next to **Celebrate** in the waiting panel. Select **New ranking list** in the upper left and name it. For example, create separate lists for “Best fit” and “Lowest cost.” The same program can have a different position and label in each. Open a card to view its list, use the pencil at the lower right to rename it, or select the trash icon and confirm deletion.

| View | How to arrange programs |
| --- | --- |
| **List** | Drag from the program drawer or add a program by selecting it. Put your favorite first. The original long press was replaced by direct dragging in 2.6.5. |
| **Pyramid** | Uses the list's order, with one card in the first row, two in the second, three in the third, and so on. |
| **Mind map** | Keeps a separate hierarchy. Select a program and a reference card to add a branch below it or a peer to its right. Moving a parent moves its branch. Returning a node to the drawer keeps its children. |

- On a phone, open the waiting panel first. Expand the drawer as needed, tap to add or reorder, or assign branches and peers without precise dragging. Wide diagrams scroll inside the board, not across the whole page.
- Cards use school colors and available marks. Simulated offers use warm colors. Rejections and ruled-out offers use distinct text and grayscale. **Save list** does not change real results, the final decision, application timestamps, or waiting order. Administrator backups include the lists; read-only views and shares do not.
- **Edit project order** no longer makes waiting cards wiggle. **Refresh status** shows a temporary confirmation that you can dismiss. Shorter explanations in the waiting, stage summary, recommender, and cost panels did not change calculations or the data they read.
- Both manuals and all five languages were updated. The feature uses React, TypeScript, CSS, Pointer Events, and the existing archive store.

### 2.6.3 · Compare universities across regions

1. Open **University knowledge base → Filter destinations** and select one or more regions. Choosing the US and the UK includes schools in either country. Search and ranking sorts still work. Clear all selections to return to the full catalog.
2. On each university card, check **Add to comparison**. Select **Compare universities** at the bottom. Choose up to **five** institutions from any region. Filtering, searching, or paging keeps the selection. Remove one school or clear the list. On a phone, swipe the table horizontally.
3. Compare the catalog snapshots for QS, THE, U.S. News Global, ARWU, CSRankings, and, where applicable, U.S. News National Universities. Ties and ranges are preserved. `NA` means no independent rank, not zero. The US national ranking does not apply outside the US. Parent and partner rankings never substitute for the school's own.

The selection lasts only while the knowledge base is open. It is not saved to the application archive. Both guides and all five languages were updated using existing React, TypeScript, and CSS.

### 2.6.2 · Drop-down filters and waiting days

- **Program task planner.** Select a Difficulty or Priority tag directly to edit it, then save. The pencil icons were removed. University, Priority, and Difficulty now have single- or multi-select drop-downs. A program can match any chosen value within one group but must match every active group. Filtering does not change overall totals, the calendar, or costs.
- **Waiting cards** show days since the selected start, not interview times. An interview without a waiting record does not create a card. Existing school marks, frozen results, sorting, and refresh behavior remain. Interviews and follow-ups still appear in the calendar.
- **Settings.** The tab became **Recommendation options and currency settings**. Recommender choices, all 20 settlement currencies, manual rates, and shared Save/Cancel controls remain.
- **Layout.** Application overview and Task calendar match heights when expanded side by side. They collapse separately and stack at natural heights on narrow screens. Both guides and all five languages were updated without a new dependency.

### 2.6.1 · Language, follow-ups, and settlement

- **Language and sign-in.** A first visit follows the browser's preferred language for Simplified Chinese, Traditional Chinese, English, Japanese, or German, with English as fallback. A manual choice stays in that browser. Sign-in and the three entry buttons share the same outer edges.
- **Latest developments.** Authors and reviewers can select several languages. The list and unread indicator follow the interface language, with both Chinese variants sharing posts. Older untagged posts appear in Chinese. The app does not translate submitted text.
- **Departure map.** The browser remembers a separate origin for each account. After the update, signed-in users choose again. Shared read-only visitors can choose a temporary origin without reading or changing a signed-in user's preference. Origins stay out of backups and cloud application records.
- **Tasks and recommenders.** Select a Difficulty or Priority label to edit it. University, Priority, and Difficulty filters support multiple values. When every program has **All submitted** for recommendations, the board shows a congratulatory message.
- **Admissions and interviews.** The main status is Waiting, WL, Offer, or Rejected. Additional materials, written tests, interviews, and custom follow-ups keep independent dates. Interviews can include a time. Version 2.6.1 highlighted interviews in both waiting cards and the calendar; 2.6.2 kept calendar reminders and restored waiting days. **Refresh status** to the right of Celebrate reads the latest archive without writing to it.
- **Expense settlement.** Under **Manage universities, tags and levels → Recommendation options and currency settings → Expense settlement**, choose any of the 20 supported currencies. The original tab was named **Recommendation items**. CNY is the default. Same-currency payments count directly. For other payments, divide the recorded CNY equivalent by the entered CNY-per-unit settlement rate. Missing rates are flagged and excluded. Original payments do not change.

Both guides, the five interface languages, and release notes were updated without additional dependencies or badges.

### 2.6.0 · Sign-up, interface performance, and the Departure map

- **A lighter interface.** The app uses system fonts, brief feedback, visible keyboard focus, and reduced-motion alternatives. It loads the manuals and full history on demand, reuses unchanged results from cloud polling, and keeps the task table mounted when tools open. Scrolling labels pause offscreen and in background tabs. These changes reduce initial work and idle drawing without long transitions, full-screen blur, or weaker validation. Local measurements are not guarantees for other devices or networks.
- **Waiting records and school marks.** Only programs without an existing card appear under **New waiting record**. Adjust the start on an existing card, or confirm timer deletion to make that program eligible again. The task planner reserves space to the right of the school and program name for a faint mark, including on phones. It never covers text, intercepts taps, or reveals a hidden institution.
- **221 verified school identities.** Khalifa, Wollongong, McMaster, LSHTM, Milan, and Rutgers New Brunswick brought coverage from 215 to 221 of 258 institutions. The remaining 37 use their full names. Logos are preferred where appropriate. A sports team, university system, or parent institution is not a substitute for a particular campus. The Auckland candidate was withheld because the license chain for derivative work was unresolved. The 25 supplied assets and their originals were retained. See [branding policy and sources](docs/UNIVERSITY_BRANDING.md) and [per-image credits](public/university-logos/ATTRIBUTION.md) for authors, licenses, normalization, and hashes.
- **Three entry points.** From left to right: **Register directly** creates an empty archive without a code, limited to five universities and 15 programs overall. Empty universities count. **Register with activation code** creates an account without these limits. **Try it** opens the existing shared `test` account without a password. It is not private, does not bypass viewer protection, and still requires the administrator password for editing. Demo sessions cannot change the sign-in password, delete the account, submit feedback, or contribute news. Existing accounts and credentials were not changed.
- **Free expansion.** Under **Feedback and donations → Official contacts**, contact the official account or group for a free code. Select **Expand for free** in the account bar. Standard activation-code expiry, usage, and revocation rules apply. A successful redemption consumes one use and removes the limits. There is no separate type of code and **no donation is required**. The server checks limits on settings saves, backup imports, and authorized edits on behalf of a user. A failed operation leaves the archive intact. Importing JSON cannot upgrade an account.
- **Map redesign.** The default route overview shows all destinations, a numbered list, search, and the selected route. Load the **3D globe** only when you want it. It supports smooth focus, inertia, pinch zoom, and keyboard controls. Route animation is off by default, plays once if enabled, and stops drawing when idle. The app uses a locally generated Natural Earth 1:50m texture and 27,063 cities split into 13 country or region bundles. It makes no external map, location, or geocoding requests. It never guesses coordinates for hidden or unknown institutions. Origin preferences are not part of an application backup. See [map behavior and data boundaries](docs/SAILING_MAP.md).
- **Stage retirement and privacy.** The Little Stage entry, runtime code, public models, and stage-only parsing dependencies were removed. Three.js remains for the optional globe. Original user assets were retained, both manuals keep historical credits, and an old preference cannot re-enable the stage. Hiding notes also excludes recommender and material choices and older missing-item details from restricted views. Original text and privacy choices stay intact. Both manuals, all five languages, and release notes were updated without adding a new runtime technology or badge.

### 2.5.1 · Waiting order and final-card visibility

- **A0 Lottery** appears before A1 and uses deep midnight blue (`#26365F`). Older configurations gain the option without replacing custom labels, colors, or programs.
- **Waiting order.** The default is **Custom order**. Other options are **By number**, **Waiting days (longest first)**, and **Offer received (earliest first)**. The two time-based orders put offers first. Ties use priority, then original number. For offer-date ordering, non-offers also use priority and number. Rejections stay at the bottom. Missing or future dates are not guessed, and hidden priority cannot leak through sorting. Automatic orders leave the custom order intact. The owner’s choice is stored per account. Switching views as a reader makes no write. No application timestamps change.
- **Final-card exception.** After a final choice is confirmed, its large card shows the institution, program, and available verified mark in Detailed view and read-only shares **without unlocking**. Normal rows still honor privacy settings. Only the minimum identity fields are shared, not fees, notes, the private catalog, or write access. Undoing the choice or invalidating the offer restores the original protection.
- The extra end-date explanation was removed from rejection cards. The loading message became “Archive saved, loading...”. Both manuals, translations, and version metadata were updated. No dependencies were added. The isolated run passed 369 unit and 199 browser tests, a build, both function checks, four previews, and restart checks. The release went from `test` to `main` on the existing site. See [verification limits](ACCEPTANCE.md).

### 2.5.0 · Policy scope and final decisions

- **Policy scope.** Submissions and moderator reviews distinguish a country or region policy from a policy covering specific schools. Choose one or more institutions in the selected regions, or enter missing ones by region, up to 50. Names and bodies are plain text. Switching regions removes inapplicable institutions. Private review, public-field restrictions, conditional writes, and role checks still apply. Two historical posts were corrected by exact ID to identify the University of Washington in Seattle and a UK national policy, respectively. Their text was unchanged. A submission is not a verified official policy.
- **Final decision.** Between **New waiting record** and **Celebrate**, **Final decision** lists all actual offers, even without timers. Each entry has a number, school colors, and an available mark. Reorder with a mouse, touch, or keyboard, then save or cancel. Marking an offer as declined moves it to the bottom in gray without altering the admission result. Undo the mark to reconsider it. Select **Make my final choice** to highlight eligible programs in gold. Choose a program and confirm again before it is saved.
- **After selection.** A large red-and-gold card highlights the chosen program in the waiting area and Admission view. The overview shows its school, program, mark, and the total number of offers. The account workspace uses a celebratory theme with a short, silent fireworks display or a static greeting for reduced motion. A confirmed undo action at the bottom of the page restores every waiting card and the ordinary theme while keeping offers and decision preferences.
- **Waiting results.** Cards without an explicit color use the matching school theme or fall back to blue. Existing color choices remain. A gray starting card may still show an available mark. A rejection now retains its timer and appears at the bottom in dark gray with encouragement, a monochrome mark, and a frozen duration. The app records the day the rejection is marked, without inventing a receipt date or missing history for older records.
- **Storage and sharing.** The choice, order, and decline marks belong to the account archive. Backup and server validation, private ID remapping, and read-only restrictions apply. The public offer response adds only the final selection ID and the identity needed for that offer's mark. It excludes private directories and preferences. Only choosing or undoing a final selection changes the application timestamp; styling, decision order, and decline preferences do not. The release reused React, CSS, Pointer Events, the existing fireworks, and Netlify. Both manuals and five languages were updated without new dependencies or badges.

### 2.4.1 · Campus marks and finer map detail

- **School marks.** Additions and replacements from the supplied `Schools/` materials brought coverage to 215 of 258 schools; 43 retained text only. Explicitly shared marks cover Nottingham, Nottingham Ningbo, and Nottingham Malaysia; CUHK and CUHK Shenzhen; HKUST and HKUST Guangzhou; and CityU and CityU Dongguan. Supplied files are recorded as “license not independently verified,” not as Commons or openly licensed assets. No mark is borrowed from a parent, club, or similarly named school. See [sources, sharing, and licenses](docs/UNIVERSITY_BRANDING.md).
- **Consistent placement.** The University knowledge base, Departure map, and waiting cards use the same verified file. The knowledge base gives the mark a separate 60 × 40 area without raising the title row or covering text. Waiting cards use a faint mark and the map uses the corresponding marker.
- **Terrain.** Natural Earth 1:50m land data has 1,421 polygons, up from 127 at 1:110m. The globe uses a local 3072 × 1536 texture and 128 × 96 sphere segments. No online map, location permission, or third-party request carrying application data was added. Routes, city preferences, privacy, and handling of unknown locations were preserved. See [map data and boundaries](docs/SAILING_MAP.md).
- **Verification.** 347 unit tests and 188 browser tests (147 local, 15 cloud, 26 account) passed, along with four previews, restart tests, type checking, the build, both function checks, 13 launcher tests, and checks against 22 Excel records. The production dependency audit reported zero vulnerabilities at that release. Both manuals, README, version history, and five languages were updated without new runtime dependencies or badges.

### 2.4.0-pre1 · School colors and the first Departure map

- **Institution-specific colors.** The experimental school theme retains the `university` value, eight standard colors, and explicit saving. Each of 258 institutions has a sourced representative color and a soft background, whether or not it has a logo. Colors are not simply extracted from an image. The five text colors on the left meet a contrast ratio of at least 4.5:1. Shared colors are not randomized for variety. Hiding a school also hides its identifying colors. Gray starts, offer celebrations, frozen timers, and application timestamps are unaffected. See [sources for each institution](public/university-themes/SOURCES.md).
- **Logo coverage and layout.** Fifteen additional reviewed assets brought coverage to 191 of 258, leaving 67 text-only entries. The self-hosted PNG files are at most 192 px and totaled about 3.36 MB. The knowledge base reserves space to the right of a single-line school name. On waiting cards, the faded mark sits below the scrolling title without intercepting clicks. Unreliable licenses or similar-looking institutions are not substitutes. See [coverage and licensing](docs/UNIVERSITY_BRANDING.md).
- **Origins and destinations.** Select country or region, state/province or region, and city. Only an explicit departure selection stores the preference in this browser. The 13 origin regions are mainland China, Hong Kong, Macao, Taiwan, Singapore, Malaysia, the US, the UK, Germany, France, Spain, Indonesia, and India. Taiwan uses the Chinese Taipei Olympic flag. The origin list does not restrict destinations. Green routes show actual offers; blue routes show all plans. Routes run from the chosen city to campuses, with directional arrows and available school marks. Each school appears once. Unknown locations are listed rather than given a parent campus's coordinates.
- **Local rendering and recovery.** Three.js loads local Natural Earth, GeoNames, and school reference points as needed. No map tiles, location permission, or external geocoding are required. Cities, schools, and admission results are not sent to a map service. Mouse, touch, keyboard, zoom, focus, animation controls, reduced motion, and offscreen pausing are supported. If WebGL fails, use the list or retry. The city preference stays out of backups, shares, and account records, and does not change application timestamps. See [map sources](docs/SAILING_MAP.md).
- **Verification.** All 345 unit tests and 184 browser tests (143 local, 15 cloud, 26 account) passed. Coverage included five languages at 320 px, both manuals, release notices, maps, palettes, and a city preference retained across a persistent-browser restart. The final build, separate packaging of both functions, four previews (standard, pets, account restart, and cloud proxy), launcher, Excel, production audit, and static checks passed. Remote hashes matched all 21 JavaScript/CSS files, 191 marks, and the source data for 258 themes. See [acceptance records](ACCEPTANCE.md). No new runtime dependency was needed.

### 2.3.1 · Recommender status, news, and school marks

- **Recommender board.** Orange means **Not yet contacted**, purple **Submission discussed**, and yellow **Not yet submitted**. Text remains visible alongside color. On desktop, the board matches the height of Actual cost summary. On phones, the panels stack without clipping.
- **Latest developments.** Locally hosted flags precede three-letter region codes. Only this feed shortens CHN to mainland China; the university catalog retains its joint-institution inclusion rules. Select the blue **Submit to the administrator** button to the left of refresh to expand the form. Collapsing it keeps the draft. Successful submission clears and collapses it. The review remains private.
- **Compatibility.** This release started with 176 marks. Version 2.4.0-pre1 reached 191 marks and 258 palettes, followed by 215 marks in 2.4.1. The 2.5.0 candidate used school themes for cards with no explicit color without rewriting old values. Saving the theme uses the strictly checked `waiting.color='university'` value. Existing colors remain valid. No account migration or password reset is required.
- **Asset boundaries.** There are no arbitrary image URLs, uploads, or external image searches. Application records, school and ranking data, costs, read-only boundaries, and password protection remain intact. The build normalizes line endings for bundled flags to LF for consistent hashes across platforms. Original SVGs and licenses are unchanged. Both manuals, README, and translations were updated.

### 2.3.0 · Recommenders, daily CPT updates, and recent developments

- **Recommender board.** On desktop it sits to the left of Actual cost summary and on phones above it. It groups programs not yet marked **Submitted** by exact recommender name and displays each status. Enter email dates manually per person and program. The app does not infer missing history. Program filters do not affect this board. **Submission discussed** is independent; **Not yet submitted** and **Submitted** immediately clear one another. Note, school, and program privacy settings apply.
- **Applications and celebrations.** **Form partly filled** follows **Not started** and works with legacy levels, sorting, colors, and the fee-payment rule. **Celebrate** moved to the right of New waiting record at this release. Starlight replaced confetti. Fireworks are short and silent and respect reduced motion. The color dialog was simplified, preserving the eight pale colors, gray starts, and warm offer styling.
- **US Curricular Practical Training (CPT).** A server job reads only the [cptmap.com](https://cptmap.com/) public interface every 24 hours at 00:00 UTC. The knowledge base reads the shared cache on demand. Failures keep the last successful result with its timestamp and stale status. Offline mode uses a bundled snapshot. There are 66 explicit institution matches and nine uncovered schools. The job does not crawl university sites, send application data upstream, or expose the upstream anonymous configuration to the browser. Top-level reports in the latest 1,000-entry window use a seven-day half-life. Ties favor the more restrictive status. Replies, likes, and AI summaries do not count as votes. **These are student reports, not official policy. Verify procedures on each university's website. The planner accepts no responsibility for outcomes.** See [sources and maintenance](docs/UNIVERSITY_DATA.md).
- **Latest developments.** Next to the knowledge base, open the feed for plain-text updates tagged with one or more regions and a favorable, neutral, or unfavorable assessment. Signed-in users can submit posts for private review. Moderators can edit, publish, reject, or confirm deletion. Public responses exclude authors and unpublished material. New or edited items show a red dot; the last read version stays in this browser. The map placeholder became a working map in 2.4.0-pre1.
- **Loading on demand.** The university catalog, configuration tools, platform UI, and active language dictionary load as needed. The build inlines 25 small flags and keeps larger flags as separate assets with the MIT license. If switching languages fails, the prior language remains. Password, authorization, and backup checks were not weakened. The candidate reduced initial gzipped JavaScript by about 60% and flag requests from 26 to one. Timings under local CPU throttling varied substantially; these figures are not promises for every device or network. See the [final measurements](ACCEPTANCE.md).
- **Release notices.** Only the newest release opens automatically. Editing delays the notice. Acknowledgment is local to this browser and the next release supersedes the previous reminder. Full history and independent site announcements remain available. Changes to both manuals, README, and all five languages did not alter account credentials or application records.

## Core features

[Schools and rankings](#schools-and-rankings) · [Preparation and exams](#preparation-and-exams) · [Applications and recommendations](#applications-and-recommendations) · [Fees](#fees-and-settlement) · [Waiting and decisions](#final-choice-and-waiting-times) · [Calendar and layout](#calendar-layout-and-accessibility) · [Privacy](#privacy-controls) · [Accounts and announcements](#accounts-feedback-and-announcements)

### Schools and rankings

- **Catalog coverage.** The University knowledge base contains 258 institutions. Additions included Chulalongkorn University, Xiamen University Malaysia, the Malaysia campuses of Nottingham, Southampton, and Monash, TUM Asia, the University of Birmingham Dubai, Georgetown University in Qatar, Carnegie Mellon University in Qatar, and Northwestern University in Qatar. The original inclusion criteria still apply.
- **What the ranks mean.** In the catalog snapshot, Chulalongkorn's ranks are 212, 501–550, =491, 601–700, and 615 for QS, THE, U.S. News Global, ARWU, and CSRankings respectively. Monash Malaysia has its own CSRankings position of 521. Missing independent results stay `NA`. These are snapshots, not a live ranking feed.
- **Related institutions.** The 11 mainland Chinese joint institutions and nine additional overseas campuses list parent or partner results separately across five rankings. NYU Abu Dhabi keeps its own CSRankings position of 214, not NYU's rank. Xiamen, Technion, and Kean can appear as references without extending the selectable mainland catalog to ordinary parent schools. Kean was absent from all five full snapshots and stays `NA`. Systems and campuses have separate identities. See [university data, sources, and limits](docs/UNIVERSITY_DATA.md).
- **Browsing.** The destination picker overlays rather than displaces the page. Dragging its scrollbar does not close it. Common destinations appear first in the catalog and editor; others are sorted by three-letter code. There is no EU flag in this picker. The knowledge base keeps its height even for short result lists. Mobile suggestions support touch, and toolbar buttons use consistent sizes. The English waiting panel and task planner use a saved English school name or an exact local match without modifying the archive.
- **26 destinations and 20 currencies.** Qatar (`QAT`) is in the other-destinations group. The Qatari riyal (`QAR`) sorts by code like the other currencies. Local SVG flags work without Windows emoji support. New programs suggest a planned currency based on the campus location. You can change it manually without rewriting historical amounts or currencies.
- **CPT coverage.** The daily cptmap cache is the current reference, with a dated built-in snapshot as the offline fallback. The 2.1.1 document is retained for historical review only. The original DOCX is not uploaded. An uncovered school does not mean “unchanged.” A campus or system never inherits a similarly named institution's status.

### Preparation and exams

Open **Stage summary → Before applying** for one checklist shared across the account. It covers passports, transcripts, WES evaluations, a CV, work and internship experience, awards, publications, proof of study or graduation, translations and notarization, referees, portfolios, research proposals, and funding. Record a status, planned date, and notes for each. **Do not upload original identity documents.** On a phone, the checklist opens in a separately scrolling dialog.

- **Multiple sittings.** Record IELTS, both TOEFL formats, DET, PTE, JLPT, TestDaF, DELF/DALF, DELE, TOPIK, GRE, the earlier GMAT, and GMAT Focus. Choose the version or level, then enter the test date, total, and section results. Scores may be left blank. Cancel discards the current edit; a failed save retains the draft.
- **Scores and percentiles.** The preparation panel shows each sitting's recorded totals, sections, TDN levels, and percentiles. The 1.10.1 changes also removed two redundant post-application checklist instructions. Both GMAT formats accept manually entered total and section percentiles from 0% to 100%, with at most two decimal places. Short labels such as Total %, Q %, V %, and DI % do not change the allowed values.
- **GRE and TestDaF.** GRE shows the Verbal plus Quantitative sum as a reference, with writing separate. A manually entered V+Q percentile is unofficial: ETS does not provide a combined percentile, and the planner never calculates one from the two section percentiles. Paper-based TestDaF uses TDN levels.
- **Validity.** Two-year and five-year periods and permanent certificates follow their own rules. TOPIK starts on the **result publication date**. Warnings for expired results and those expiring within 90 days do not remove history, convert scores, or determine admission eligibility. Each institution's requirements take precedence. See [exam rules and official references](docs/EXAM_RULES.md).
- **Privacy.** Scores and percentiles are part of **Preparation and exam results**. Restricted local and server responses omit them before verification, preserving older records and existing privacy choices.

### Applications and recommendations

Each program has seven stages: **Material progress**, **Online application**, **Application fee**, **Recommendations**, **Admission status**, **Offer decision**, and **Deposit**. Keep dates and notes for each stage. Housing, flights, proof of funds, medical exams, Unconditional/Firm status, and visas are tracked separately as six global tasks.

- **Edit schools and programs.** Under **Manage universities, tags and levels**, add schools and programs separately. A school can be saved without programs. Edit a school's full and short names once to update its programs. Since 1.7.0, the form opens and takes focus just below the selected row. Settings group programs by school, ordering schools by their lowest original number and programs within each school by number. This does not change the main table's order. The adjacent University knowledge base is read-only.
- **Drafts and saving.** Clicking outside the settings or event dialog does not dismiss it. Changes take effect only on save. Cancel or close deliberately discards that edit. Success and error notices appear in the viewport; failed saves keep the draft.
- **Materials.** The former personal-statement stage now has three levels: **Materials not prepared**, **Materials missing**, and **All materials ready**. When items are missing, select any combination of CV, personal statement, internship certificate, proof of assets, white-background photo, or ID/passport scan. The table lists outstanding items. Marking all materials ready ends that stage's calendar task.
- **Material options.** Open **Manage universities, tags and levels → Material items** to add, rename, or remove choices. The tabs share one draft and Save/Cancel actions. Renaming updates existing selections. Removing an item requires confirmation and clears its references. Each account keeps its own settings, including in backups. The three legacy PS levels map in order, retaining dates, notes, colors, and timestamps without guessing what was missing.
- **Recommendations.** **Planning recommenders**, partial submission, and **All submitted** share one **Recommender information** form. Add or choose a person in place. Record contact, submission status, and email date for each. **Submission discussed** is independent; marking **Submitted** clears **Not yet submitted**, and vice versa. Legacy missing items remain unconfirmed rather than being inferred. The Recommender board groups outstanding programs by exact name, so check spelling before creating a duplicate.
- **Shared options.** In **Manage universities, tags and levels → Recommendation options and currency settings**, maintain common recommender choices and the reporting currency. Tabs share the draft and **Save settings** action. Renames update references, confirmed deletion removes them, and cancel leaves records unchanged.
- **Fee-linked progress.** When you mark the application fee **Fee paid**, an online application at Not set, Not started, Form partly filled, or Form completed advances to **Submitted**. Admission status changes to the purple **Waiting** label only if previously unset. Offers, interviews, later states, dates, and notes are preserved. Undoing a payment does not reverse progress. Opening or importing a record does not manufacture history.
- **Older labels.** “Submission planned” now displays as “Form completed,” retaining dates, notes, sort position, colors, and modification time. Legacy difficulty D maps to D1, with D2 and D3 representing increasingly conservative choices. The original spreadsheet is unchanged.

### Fees and settlement

- **Multiple charges per program.** Under materials, add TOEFL, GRE, and GMAT score-report fees and other costs. Each charge has a planned amount, actual amount, currency, manual exchange rate, and paid status. Only paid, actual amounts enter the materials subtotal, overall cost, and date breakdown. Planned or unpaid amounts are excluded.
- **Actual cost summary** sits below the Program task planner. It shows paid material costs, application fees, deposits, and the total in the selected settlement currency. Each amount is rounded to the currency's smallest unit before totaling. Currency choices are ordered by code, with code and symbol first. There is no online exchange-rate lookup.
- **Date filters use planned dates, not payment dates.** Material charges use the planned material date. Undated items appear separately. Missing amounts, missing conversion rates, and overflow are flagged. The summary covers all programs regardless of list filters.
- **Cost privacy.** If Cost amounts is hidden, the data layer removes planned and actual amounts, currencies, rates, and totals rather than covering them with CSS. Hiding notes also removes recommender names and statuses from restricted responses without deleting the originals. Restricted viewers cannot export the full backup. Check custom labels for sensitive text yourself.

### Final choice and waiting times

**Good things are on their way…** appears below the overview and calendar. Create one waiting record per program with **New waiting record**. The app does not generate sample offers. With no offers, Admission view shows “Awaiting good news...” in the selected language.

1. **Choose a start.** Use the saved Online application, Application fee, or Recommendations date. New timers default to Application fee. Starting and ending on the same calendar day counts as zero days. Missing dates and future starts are flagged.
2. **Record a result.** An offer freezes the elapsed time at the actual admission date if entered. If a new offer has no actual date, the day it was recorded is used (UTC in the cloud), not presented as the real admission date. Older offers with no known date are not backfilled. Rejections keep the elapsed time on a dark gray card at the bottom; missing historical end dates are not guessed. Saving the start again or changing the actual admission date recalculates the duration. Admission view exposes the duration, not the underlying start record.
3. **Sort or remove a timer.** Choose **Edit project order** first. Drag the grip with a mouse or touch, or use the arrow keys, Home, and End. Save or cancel explicitly. Custom order is saved with the account and JSON backup, separately from the program table, without changing application timestamps. Beside **Adjust waiting start**, the red **Delete project timer** action requires confirmation. It removes only the timer and frozen values, never the program, progress, or admission date.
4. **Choose an offer.** Use **Final decision** for actual offers and **Ranking studio** for private simulations. Confirming a real final choice makes the **school, program, and available mark on the large final card visible without unlocking**, including in read-only shares. This exception does not reveal private notes, costs, the rest of the school list, or editing rights. Undo the choice to restore ordinary visibility rules.

### Calendar, layout, and accessibility

- **Calendar urgency.** Only days with unfinished tasks receive a gradient, from red for overdue tasks and today to green for dates 14 or more days away. Counts and completion rules remain unchanged. Opening a task expands the relevant panel automatically.
- **Filtering.** University, Priority, and Difficulty sit to the left of **Display order**. The labels sit above equally sized controls; the order control is pale purple. The filters combine but affect only the program list. A hidden field is never a filter. On phones, the controls use two columns.
- **Screens up to 600 px wide.** A button opens waiting cards in a separate scrolling dialog. The task planner shows compact program buttons and each program's furthest stage. Select one to inspect all seven stages and, if authorized, edit them. Detailed view stays read-only. Desktop retains the table.
- **Motion and input.** Main panels can be expanded or collapsed with a keyboard without losing their contents. Reduced motion disables transitions. During reordering, the lifted card follows the pointer, a placeholder marks the slot, and neighbors move aside. The grip adds emphasis until release. The older staggered wiggle was removed in 2.6.4. Reduced motion uses static color or border emphasis. Warm offer colors are paired with text.
- **Long names.** Visible school and program names scroll left in a single line at about 36 px/s. Hover or keyboard focus pauses them. With reduced motion, scroll manually. The compact table also allows opening details. Since 2.6.0, scrolling pauses offscreen and in background tabs without triggering page-wide re-renders.

### Privacy controls

- **Seven independent fields.** With **Require a password for sensitive details** on, choose whether to hide School, Program, Difficulty, Priority, Cost amounts, Notes, and Preparation and exam results. The 1.10.0 one-time migration selected all seven while preserving the existing protection switch and viewer password. It did not re-enable protection if previously turned off. Users can deselect fields afterward. Earlier viewer sessions need re-verification; administrator rights did not change.
- **What stays visible.** Account isolation is unchanged. A share recipient can read unhidden content without an account. With protection off, this may include original notes and preparation records. Check custom names, notes, and material descriptions before sharing. The app does not automatically erase private text. Restricted responses also remove related abbreviations, English names, links, indicators, and amounts as applicable.
- **Hide again.** In a fully unlocked Detailed view, choose **Hide sensitive information** where the unlock control appeared and confirm. The selected fields are removed again. This works for account, shared, and local views, even when global password protection is off. The preference is tab-specific. In the cloud, it also revokes the viewer session shared by that browser. Viewing again follows the current protection rules.
- **Limits of hiding.** Hiding a field does not delete it or recall a copy someone already downloaded. Sharing settings are separate from application backups. Hiding details does not change the global configuration, the underlying application data, or its modification time.

### Accounts, feedback, and announcements

- **First sign-in.** You are the administrator of your own archive, and your password is already set. Choose **Continue with existing password** to verify it, then set a separate viewer password or explicitly confirm turning protection off. The prompt returns after a refresh or sign-in until setup is complete. Existing passwords are not reset.
- **Private feedback.** After signing in, use **Feedback and donations → Feedback message**. The maintainer sees your username, submission time, and message and can mark it resolved or permanently delete it after confirmation. Feedback is excluded from shares and application backups. Never send passwords.
- **Account deletion.** Export a backup first. Choose **Delete account** in the account bar. Check the displayed identity, verify your sign-in password, and confirm. You no longer need to retype the username or check redundant boxes. The server binds the request to your identity and a one-time, expiring token. Deletion permanently removes your archive and invalidates sessions and shares. The platform `admin` account cannot be deleted this way. Previously submitted feedback remains.
- **Site announcements.** Only the platform maintainer can use **Announcements** to preview and publish public plain text, confirm deletion, or select **Remind again**. Ordinary archive administrators cannot broadcast messages. Sign-in, workspace, and shared pages check about every 30 seconds while online and again on focus. Announcements wait for open editing dialogs to close. Returning cloud users receive them on their next visit. A purely offline copy makes no announcement requests.
- **Announcement limits.** Up to 50 messages, each 1–4,000 characters. Never include personal data or passwords. Closing, acknowledging, or pressing Esc remembers the reminder version for the current identity in this browser only. A new reminder can show it again. Deletion takes effect at the next online check and cannot recall saved copies. Announcements use a separate Blobs document with conditional writes. They do not affect application records, passwords, timestamps, or JSON backups.
- **Manuals.** After sign-in, **Manual** is next to **Read-only sharing**. Elsewhere it is at the top. Start with the one-minute introduction, then open the relevant chapters. Editing requires administrator authorization. The user manual and Administrator guide cover materials, score validity, privacy, and collapsible panels. The manual opens with the Kiana quotation and ends with terms, additional links, and the CarlosJoe credit rather than repeating a site-wide footer. The retired stage has no current controls.

## Technology stack

| Layer | Implementation |
| --- | --- |
| Front end | React 19, TypeScript 7, Vite 8, native CSS and `dialog`, SVG icons |
| Maps | Lightweight SVG overview, on-demand Three.js WebGL2 globe, local Natural Earth texture, GeoNames data split by country or region |
| Server and storage | Node.js, Netlify Functions and Scheduled Functions, site-level Netlify Blobs with strong consistency and ETag-based compare-and-swap (CAS), offline `localStorage` |
| Security | PBKDF2-SHA256 with random salts, HttpOnly and Secure session cookies, separate session epochs by role, same-origin JSON requests, rate limits, and writes disabled in previews |
| Internationalization | On-demand dictionaries for Simplified Chinese, Traditional Chinese, English, Japanese, and German, `Intl`, and build-time `opencc-js`. User text stays as entered. |
| Verification | Vitest 5, Playwright with Edge or Chrome, Node's test runner, esbuild, and `uv` with the Python standard library for Excel checks |
| Tooling | npm, [package lock](package-lock.json) for exact versions, and a Windows launcher |

**How concurrent saving works.** The [Blobs repository](server/netlifyRepository.ts) requests strongly consistent reads. A new document can be created only if absent. An update must match the ETag of the version the user loaded. If another tab saves first, the [request handler](server/handler.ts) rejects the stale update rather than replacing newer data. Role-specific session epochs allow the server to invalidate old viewer sessions when protection changes without granting access to edit the archive.

**Assets and external services.** The map reuses Three.js. Natural Earth (public domain), GeoNames (CC BY 4.0), and campus reference points have separate sources. The daily CPT job uses the existing Netlify infrastructure, not another application database or a Supabase SDK. Only the scheduled server job retrieves the public REST data. Browsers read the site's cache; upstream configuration is not stored or sent to clients. The planner does not call online mapping, translation, ranking, or exchange-rate APIs or send application records to those third parties.

Light backgrounds, fireworks, starlight, and progress indicators use React and CSS. The original flag-icons v7.5.0 SVGs and [MIT license](public/flags/LICENSE) are retained. The Chinese Taipei Olympic flag has separate credits and rights information. Names reference Wikidata (CC0). **Never commit personal JSON archives, secrets, browser profiles, or build artifacts.**

### Privacy, copyright, and acknowledgments

The manuals cite only principles of the *Qiaokaluo Rules* (《喬喀羅法則》) relevant to privacy and authorized sharing. The original DOCX and private appendices are not published. These private rules do not replace applicable law.

Thanks to **OpenAI, DeepSeek, OpenCode, Netlify**, and the open-source projects above. These are technical acknowledgments, not sponsorship, certification, partnership, or endorsement. The running app does not automatically send application archives to AI platforms. Cloud hosting and development assistance are separate services.

- **Data and design.** [cptmap.com](https://cptmap.com/), developed by **下辈子再也不抽签**, supplies the community CPT information. Parts of the task-planning design were inspired by [Shenmo AI · Open-source university selection data](https://www.shenmoai.com/).
- **Artwork and historical credits.** The background belongs to **miHoYo's Honkai Impact 3rd team**. Focalors and the original model belong to HoYoverse; model editing is credited to **给你柠檬椰果养乐多你会跟我玩吗**. Kiana and some assets belong to miHoYo. The stylized face model is credited to INTERNET Co., Ltd. and 拉米 (Poka Poka P), with model modifications by 神帝宇.
- **Retired assets.** Since 2.6.0, the site neither displays nor distributes Little Stage models. See both manuals and the [retirement record](docs/PET_EXPERIMENT.md). Historical attribution does not imply a current feature or a license to redistribute, sell, commercially exploit, or freely modify existing copies. The free project and voluntary donations do not expand anyone's rights.
- **Further links:** [US university CPT tracker](https://cptmap.com/) · [Shenmo AI](https://www.shenmoai.com/) · [miHoYo](https://www.mihoyo.com/) · [HoYoverse](https://www.hoyoverse.com/).

## Development and documentation

### Verification commands

| When | Command and scope |
| --- | --- |
| Working on a specific feature | `npm test -- <test-file>` or `npm run test:e2e -- <test-file>`. Run the relevant tests rather than every suite for every edit. |
| Preparing an application release | `npm run test:release` runs the build, including type checking, unit tests, function packaging checks, and the `@release` local and isolated account browser flows. It is not the full browser suite. |
| Full browser regression | `npm run test:e2e` for local behavior, `npm run test:cloud` for simulated cloud behavior, and `npm run test:accounts` for isolated accounts. Edge is the default. Isolated checks do not connect to production. |
| Changes affecting persistence, proxies, the launcher, map performance, or Excel | Run the relevant preview, restart, performance, or spreadsheet checks. Available scripts include `npm run test:preview`, `npm run test:accounts-preview`, `npm run test:cloud-proxy`, and `npm run test:launcher`. See [package scripts](package.json). |
| After deployment | `node scripts/verify-live.mjs --match-dist` checks the release, entry assets, access controls, and language-filtered developments anonymously. Do not sign in or create production test records. |

Tests specific to the retired stage were removed. The two manuals, authentication, authorization, older archives, and filtering of sensitive fields remain covered.

### Repository map

| Location | Purpose |
| --- | --- |
| [src/](src/) | Front end, localized text, and application logic |
| [server/](server/) | Authentication, accounts, storage, and server-side access checks |
| [netlify/functions/](netlify/functions/) | Production function entry points |
| [e2e/](e2e/), [e2e-cloud/](e2e-cloud/), [e2e-accounts/](e2e-accounts/) | Browser tests for the local, cloud, and account environments |
| [scripts/](scripts/) | Launch, build, and verification tools |

The [current specification](PLAN.md), [project status](STATE.md), [acceptance records](ACCEPTANCE.md), [cloud deployment guide](CLOUD_DEPLOY.md), and [maintenance and archive index](docs/README.md) are maintained in Chinese. Historical instructions document earlier work and do not authorize new changes. The repository's contributor rules are in [AGENTS.md](AGENTS.md), [AGENT.md](AGENT.md), and [AGENT_LIMITS.md](AGENT_LIMITS.md).

[Back to the English summary](README.md) · [查看完整中文说明](README.zh-CN.md)
