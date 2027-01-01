# Click — App Layout & UI Wireframes

> **Click** turns your smartphone from a tool you manually operate into an autonomous assistant that sees the screen, understands plain-English goals, and completes multi-step tasks across any app—privately, using your own API key.

---

## 1. Core Design Principles

1. **Action Over Advice** — The primary screen centers on a single plain-English goal input. No tutorial walls, no multi-step how-to essays.
2. **Any-App Transparency** — Every tap, scroll, and keystroke is narrated in plain English before and during execution, with a visible screen reticle so you always see what Click is doing.
3. **One-Tap Human Control** — **Pause**, **Take Over**, and **Stop** are always within natural thumb reach. Sensitive actions (messages, payments, deletions, security changes) always pause for explicit approval.
4. **Accessibility First** — Minimum `44×44px` touch targets (`48–56px` for primary actions and optional Large Target Mode), WCAG AA+ contrast, voice-command input, step read-aloud option, and `prefers-reduced-motion` support.
5. **User-Owned & Private** — Bring-your-own API key stored locally on device, configurable screenshot retention ("Never save" default option), and zero third-party middleman servers.

---

## 2. Visual System & Design Tokens

| Element | Specification |
| :--- | :--- |
| **Aesthetic Direction** | Calm, tactile hardware utility — crisp neutral canvas, crisp hairlines, generous whitespace, high daylight contrast |
| **Color Ratio (60-30-10)** | **60%** Neutral Canvas (`#F8FAFC` light / `#0B0F17` dark) · **30%** Structural Surfaces (`#FFFFFF` / `#131A26` with `#E2E8F0` / `#243044` hairlines) · **10%** Action Accent |
| **Primary Accent** | Electric Cobalt (`#2563EB` light / `#60A5FA` dark) — primary buttons, active tabs, tap reticle |
| **Semantic Signals** | Amber (`#D97706`) Confirmation Gate (always paired with lock/shield text) · Emerald (`#059669`) Completed · Crimson (`#DC2626`) Emergency Stop & Destructive actions |
| **Typography (2+1 Rule)** | **Plus Jakarta Sans** (headings & brand wordmark) · **Manrope** (body & controls) · **JetBrains Mono** (`tabular-nums` for step counts, timings, token estimates, coordinates) |
| **Metadata Discipline** | Unboxed inline text with `·` separators (e.g., `Settings · 6 steps · 14s`) — no cluttered pill badges or decorative pulsing dots |
| **Sticky Surface Cap** | Aggregate top bar + bottom nav height stays `≤ 15%` of the mobile viewport (`52px` top + `64px` bottom on `844px` height = `13.7%`) |
| **Thumb-Zone Ergonomics** | **Top 30%** (Hard Reach): title, back button, key status · **Middle 30–45%** (Stretch): screen preview, step timeline, lists · **Bottom 30–40%** (Natural Reach): command input, Run/Stop controls, 4-tab bar |

---

## 3. Information Architecture & Navigation Map

```
Click App
├── Onboarding & Setup (first launch only, skippable to Demo Mode)
│   ├── 1. Welcome & Privacy Promise
│   ├── 2. Device Permissions (Accessibility, Screen Capture, Overlay)
│   └── 3. Bring Your Own API Key (Local Vault + Test Connection)
│
├── Main App (Fixed 4-Tab Bottom Navigation)
│   ├── [Tab 1] Command        → Plain-English goal input, voice trigger, quick routines, recent runs
│   ├── [Tab 2] Live           → Live screen preview, tap reticle, step timeline, Pause / Stop controls
│   ├── [Tab 3] Activity       → Segmented view:
│   │   ├── History            → Past runs, search/filter, tap to open Step Replay & Audit Sheet
│   │   └── Playbooks          → Reusable one-tap routines with fillable variables
│   └── [Tab 4] Settings       → API key & model, safety gates, accessibility, privacy & permissions
│
├── System-Wide Floating Overlay (active while operating other apps)
│   ├── Collapsed Edge Strip   → Minimal single-line bar ("Step 3/6 · Tapping Mobile data" + Pause / Stop)
│   └── Expanded Action Sheet  → Half-height sheet with full plan, manual takeover, and abort
│
└── Contextual Bottom Sheets / Modals
    ├── Confirmation Gate      → Pauses before payments, sends, deletes, or permission edits
    ├── Task Complete Summary  → Before/after summary, Save as Playbook, Undo Last Action
    ├── Error / Blocked Help   → Plain-English blocker reason + Retry / I'll Fix It / Abort
    └── Run Replay & Audit     → Step screenshots, exact action log, prompt/cost breakdown, delete
```

---

## 4. Mobile App Wireframes (`390 × 844`)

### Screen 1: Onboarding & Setup (3-Step Progressive Flow)

```
┌─────────────────────────────────────┐
│  1 of 3                        Skip │  ← Top bar (52px)
├─────────────────────────────────────┤
│                                     │
│   Step 1: Welcome & Privacy         │
│   ─────────────────────────         │
│   [ Minimal line illustration:      │
│     phone outline + tap reticle ]   │
│                                     │
│   Your phone, on autopilot.         │  ← Plus Jakarta Sans, 26px Bold
│                                     │
│   Tell Click what you want done     │
│   in plain English. It sees your    │
│   screen, taps through menus, and   │
│   stops whenever you say so.        │
│                                     │
│   No subscription. No middleman.    │
│   Runs directly with your API key.  │
│                                     │
│  ─────────────────────────────────  │
│  • Local-only key & history storage │
│  • Always asks before sensitive     │
│    actions (send, pay, delete)      │
│  • Double-press Vol Down to stop    │
│                                     │
│                                     │
│  ┌───────────────────────────────┐  │
│  │           Continue            │  │  ← Primary CTA (48px, Thumb Zone)
│  └───────────────────────────────┘  │
│                                     │
│          Try interactive demo       │  ← Secondary text action
└─────────────────────────────────────┘
```

```
┌─────────────────────────────────────┐
│  ←  2 of 3        Permissions       │
├─────────────────────────────────────┤
│                                     │
│   Give Click eyes and hands         │
│   All three stay on your device.    │
│   You can revoke them anytime.      │
│                                     │
│  ┌───────────────────────────────┐  │
│  │ Screen Reading        Enabled │  │  ← Tap opens OS permission guide
│  │ Lets Click see visible text   │  │
│  │ and buttons on the screen.    │  │
│  └───────────────────────────────┘  │
│                                     │
│  ┌───────────────────────────────┐  │
│  │ Accessibility Taps    Enable ›│  │  ← Unboxed status label + action
│  │ Lets Click tap, scroll, and   │  │
│  │ type on your behalf.          │  │
│  └───────────────────────────────┘  │
│                                     │
│  ┌───────────────────────────────┐  │
│  │ Floating Control Bar  Enable ›│  │
│  │ Keeps Pause and Stop visible  │  │
│  │ while Click uses other apps.  │  │
│  └───────────────────────────────┘  │
│                                     │
│  ┌───────────────────────────────┐  │
│  │    Continue (2 of 3 ready)    │  │
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
```

```
┌─────────────────────────────────────┐
│  ←  3 of 3          API Key         │
├─────────────────────────────────────┤
│                                     │
│   Connect your own AI key           │
│   Stored encrypted on this phone.   │
│   Sent only to your chosen provider.│
│                                     │
│   Provider                          │
│  ┌─────────┬──────────┬──────────┐  │
│  │ Gemini  │  OpenAI  │ Anthropic│  │  ← Segmented control buttons
│  └─────────┴──────────┴──────────┘  │
│                                     │
│   API Key                           │
│  ┌───────────────────────────┬───┐  │
│  │ ••••••••••••••••••••••4xK │[◉]│  │  ← Show/hide toggle (44px)
│  └───────────────────────────┴───┘  │
│   Key verified · Gemini 2.5 Flash   │  ← Inline verification text
│                                     │
│   Model Preference                  │
│   (•) Fast & light  (recommended)   │
│   ( ) Deep reasoning (complex apps) │
│                                     │
│  ┌───────────────────────────────┐  │
│  │       Verify & Open Click     │  │  ← Primary CTA (48px)
│  └───────────────────────────────┘  │
│                                     │
│     Skip for now (use Demo Mode)    │
└─────────────────────────────────────┘
```

---

### Screen 2: Command Home (`Tab 1: Command` — Default Landing)

> Designed so the user can open Click, type or speak a goal, and tap **Run Task** with one thumb in under 3 seconds.

```
┌─────────────────────────────────────┐
│  Click               Key ready  [?] │  ← Top bar (52px), unboxed status
├─────────────────────────────────────┤
│                                     │
│   Quick Routines                    │  ← Stretch Zone: scannable actions
│  ┌───────────────────────────────┐  │
│  │ Turn off background data      │  │  ← 56px generous tap row
│  │ for Instagram                 │  │
│  │ Settings · ~6 steps         › │  │
│  ├───────────────────────────────┤  │
│  │ Log $18.50 lunch expense      │  │
│  │ Expenses · ~4 steps         › │  │
│  ├───────────────────────────────┤  │
│  │ Switch display to night warm  │  │
│  │ Settings · ~3 steps         › │  │
│  ├───────────────────────────────┤  │
│  │ Text Alex "Running 10m late"  │  │
│  │ Messages · asks to send     › │  │
│  └───────────────────────────────┘  │
│                                     │
│   Recent Runs            View all › │
│   ────────────────────────────────  │
│   Enable Bluetooth audio       Done │
│   Settings · 4 steps · 9s · 2h ago  │
│   ────────────────────────────────  │
│   Find order #4821 receipt     Done │
│   Mail · 5 steps · 14s · Yesterday  │
│                                     │
│  ┌───────────────────────────────┐  │
│  │ What should I do on your      │  │  ← Natural Thumb Zone composer
│  │ phone?                        │  │     Auto-expands up to 4 lines
│  │                               │  │
│  │ [ Mic ]          [ Run Task ] │  │  ← 44px Mic + 48px primary CTA
│  └───────────────────────────────┘  │
│   Safety gates on · Double-Vol Stop │  ← Quiet reassurance line
├─────────────────────────────────────┤
│ [Command]  [Live]  [Activity] [Set] │  ← Fixed Bottom Nav (64px)
│    ━━                               │     Active underline/accent text
└─────────────────────────────────────┘
```

**States to support:**
- **Empty / First Visit**: Shows 4 curated starter routines + gentle one-line hint below the composer.
- **Voice Listening**: Mic button highlights cobalt, subtle waveform bar replaces composer hint, live transcript streams into input box with **Cancel** / **Done** buttons.
- **Input Validation**: Pressing **Run Task** with an empty box focuses the input with inline text `"Type or speak a goal first."`
- **No Key Configured**: Composer shows compact inline banner `"Demo mode active · Connect a key in Settings for live control."`

---

### Screen 3A: Active Execution — In-App View (`Tab 2: Live`)

> Shows Click's "eyes" (current screen preview with exact tap reticle) and "hands" (plain-English narration + live step timeline).

```
┌─────────────────────────────────────┐
│  ←  Running task        Step 3 / 6  │  ← Top bar (52px)
├─────────────────────────────────────┤
│  "Turn off background data for      │
│   Instagram"                        │
│                                     │
│  ┌───────────────────────────────┐  │
│  │   ┌───────────────────────┐   │  │  ← Live Screen Preview Canvas
│  │   │  App Info: Instagram  │   │  │
│  │   │                       │   │  │
│  │   │  Storage              │   │  │
│  │   │  Battery              │   │  │
│  │   │  ╔═════════════════╗  │   │  │  ← Cobalt Reticle Overlay
│  │   │  ║ Mobile data &   ║  │   │  │     with small label "Next tap"
│  │   │  ║ Wi-Fi           ║  │   │  │
│  │   │  ╚═════════════════╝  │   │  │
│  │   │  Notifications        │   │  │
│  │   └───────────────────────┘   │  │
│  └───────────────────────────────┘  │
│                                     │
│   Current Step                      │
│   Tapping "Mobile data & Wi-Fi"     │  ← Plain-English narration
│   Reading menu labels to locate     │
│   background data toggle.           │
│                                     │
│   Steps                             │
│   ✓ 1. Opened Settings app          │
│   ✓ 2. Found "Instagram" in Apps    │
│   ▸ 3. Tap "Mobile data & Wi-Fi"    │  ← Highlighted current step
│   ○ 4. Toggle "Background data" off │
│   ○ 5. Confirm switch is disabled   │
│                                     │
│  ┌─────────────┬─────────────────┐  │
│  │    Pause    │      Stop       │  │  ← 48px high-contrast thumb bar
│  └─────────────┴─────────────────┘  │     Stop uses Crimson (#DC2626)
├─────────────────────────────────────┤
│ [Command]  [Live]  [Activity] [Set] │
│              ━━                     │
└─────────────────────────────────────┘
```

---

### Screen 3B: System-Wide Floating Overlay (While Driving Another App)

When Click switches to Instagram, Settings, or Messages, the full app minimizes into a minimal non-blocking strip anchored at the top or edge so it never covers buttons Click needs to see.

**Collapsed Strip (Default — `44px` tall):**
```
┌─────────────────────────────────────┐
│ ▸ 3/6 Tapping "Mobile data"  [||][■]│  ← Tap text to expand sheet
└─────────────────────────────────────┘
```

**Expanded Sheet (On Tap — slides up from bottom):**
```
┌─────────────────────────────────────┐
│        [ Target App Visible ]       │  ← Dimmed backdrop (tap to collapse)
│                                     │
├─────────────────────────────────────┤
│               ━━━━━                 │  ← Sheet drag handle
│  Turning off Instagram data   3 / 6 │
│  Next: Toggle Background data off   │
│  ─────────────────────────────────  │
│  ✓ Opened Settings                  │
│  ✓ Opened Apps → Instagram          │
│  ▸ Tapping Mobile data & Wi-Fi      │
│                                     │
│  ┌───────────┬──────────┬────────┐  │
│  │ Take Over │  Pause   │  Stop  │  │  ← 44px+ buttons
│  └───────────┴──────────┴────────┘  │
└─────────────────────────────────────┘
```

---

### Screen 4: Human-in-the-Loop Confirmation Gate (Bottom Sheet)

> Automatically pauses Click before any high-stakes action (sending a message/email, making a payment, deleting content, changing security settings, or submitting a form).

```
┌─────────────────────────────────────┐
│     [ Dimmed Screen Preview ]       │
│  ┌───────────────────────────────┐  │
│  │  Message to Alex              │  │
│  │  "Running 10m late, see you!" │  │
│  │                    [ Send ]   │  │  ← Highlighted in Amber box
│  └───────────────────────────────┘  │
├─────────────────────────────────────┤
│               ━━━━━                 │
│  Confirm before Click proceeds      │  ← Amber label + shield icon
│                                     │
│  Action                             │
│  Send a message in Messages         │
│                                     │
│  Recipient   Alex Chen              │
│  Message     "Running 10m late,     │
│               see you!"             │
│                                     │
│  [ ] Always ask before sending      │
│      messages (recommended)         │
│                                     │
│  ┌───────────────────────────────┐  │
│  │        Approve & Send         │  │  ← Primary button (48px)
│  └───────────────────────────────┘  │
│  ┌──────────────┬────────────────┐  │
│  │  Edit Goal   │  Cancel Task   │  │  ← Safe exits (44px)
│  └──────────────┴────────────────┘  │
└─────────────────────────────────────┘
```

---

### Screen 5A & 5B: Completion Summary & Error Recovery

**5A. Completed State:**
```
┌─────────────────────────────────────┐
│  Done                               │
├─────────────────────────────────────┤
│                                     │
│   ✓ Task completed                  │
│   Background data is now turned     │
│   off for Instagram.                │
│                                     │
│   Settings · 6 steps · 14.2s        │  ← Tabular numerals, unboxed
│                                     │
│  ┌───────────────┬───────────────┐  │
│  │  Before       │  After        │  │  ← Side-by-side mini preview
│  │  Toggle: ON   │  Toggle: OFF  │  │
│  └───────────────┴───────────────┘  │
│                                     │
│   Verified by reading screen state  │
│   after the final tap.              │
│                                     │
│  ┌───────────────────────────────┐  │
│  │       Save as Playbook        │  │  ← Secondary highlight
│  └───────────────────────────────┘  │
│  ┌───────────────────────────────┐  │
│  │       Undo Last Change        │  │  ← Only shown when reversible
│  └───────────────────────────────┘  │
│  ┌───────────────────────────────┐  │
│  │             Done              │  │  ← Returns to Command Home
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
```

**5B. Blocked / Error Recovery State:**
```
┌─────────────────────────────────────┐
│  Needs your help        Step 4 / 6  │
├─────────────────────────────────────┤
│                                     │
│   Paused — unexpected popup         │
│   A "Rate this app" prompt covered  │
│   the button Click expected to tap. │
│                                     │
│  ┌───────────────────────────────┐  │
│  │ [ Snapshot with popup boxed ] │  │
│  └───────────────────────────────┘  │
│                                     │
│   What would you like to do?        │
│                                     │
│  ┌───────────────────────────────┐  │
│  │  Dismiss popup & retry step   │  │  ← Primary recovery option
│  └───────────────────────────────┘  │
│  ┌───────────────────────────────┐  │
│  │    I'll fix it, then resume   │  │  ← Seamless manual handoff
│  └───────────────────────────────┘  │
│  ┌───────────────────────────────┐  │
│  │           Stop task           │  │
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
```

---

### Screen 6: Activity History & Saved Playbooks (`Tab 3: Activity`)

```
┌─────────────────────────────────────┐
│  Activity                      [⌕]  │  ← Top bar (52px) + Search toggle
├─────────────────────────────────────┤
│  ┌───────────────┬───────────────┐  │
│  │    History    │   Playbooks   │  │  ← Segmented control
│  └───────────────┴───────────────┘  │
│                                     │
│  Filter: [All] [Completed] [Stopped]│  ← Interactive filter buttons
│                                     │
│  Today                              │
│  ─────────────────────────────────  │
│  Turn off Instagram background data │
│  Settings · 6 steps · 14s · Done  › │  ← Tap opens Replay & Audit Sheet
│  ─────────────────────────────────  │
│  Send late message to Alex          │
│  Messages · 4 steps · 11s · Denied› │
│  ─────────────────────────────────  │
│  Yesterday                          │
│  ─────────────────────────────────  │
│  Log $18.50 lunch expense           │
│  Expenses · 4 steps · 8s · Done   › │
│  ─────────────────────────────────  │
│  Find order #4821 receipt           │
│  Mail · 5 steps · 14s · Done      › │
│                                     │
├─────────────────────────────────────┤
│ [Command]  [Live]  [Activity] [Set] │
│                      ━━             │
└─────────────────────────────────────┘
```

**Playbooks Segment (`Activity → Playbooks`):**
```
┌─────────────────────────────────────┐
│  Activity                    [+ New]│
├─────────────────────────────────────┤
│  ┌───────────────┬───────────────┐  │
│  │    History    │   Playbooks   │  │
│  └───────────────┴───────────────┘  │
│                                     │
│  ┌───────────────────────────────┐  │
│  │ Log an expense                │  │
│  │ "Log {amount} for {item}"     │  │  ← Editable variable slots
│  │ Expenses · Used 12 times  [Run]│ │
│  ├───────────────────────────────┤  │
│  │ Quiet bedtime setup           │  │
│  │ DND on, brightness 15%, alarm │  │
│  │ Settings · Used 28 times  [Run]│ │
│  ├───────────────────────────────┤  │
│  │ Trim app background data      │  │
│  │ "Disable bg data for {app}"   │  │
│  │ Settings · Used 4 times   [Run]│ │
│  └───────────────────────────────┘  │
│                                     │
├─────────────────────────────────────┤
│ [Command]  [Live]  [Activity] [Set] │
│                      ━━             │
└─────────────────────────────────────┘
```

---

### Screen 7: Settings, Safety & API Key Vault (`Tab 4: Settings`)

```
┌─────────────────────────────────────┐
│  Settings                           │  ← Top bar (52px)
├─────────────────────────────────────┤
│                                     │
│  AI Connection (Your Own Key)       │
│  ─────────────────────────────────  │
│  Provider & Key         Gemini ›    │
│  ••••••4xK · Stored locally         │
│  Model           Gemini 2.5 Flash › │
│  Max steps per task            15 › │
│  Max est. cost per run      $0.05 › │
│                                     │
│  Safety & Confirmations             │
│  ─────────────────────────────────  │
│  Payments & purchases        [ON ]  │
│  Sending messages / emails   [ON ]  │
│  Deleting files or accounts  [ON ]  │
│  Security & OS permissions   [ON ]  │
│  Vol Down ×2 emergency stop  [ON ]  │
│                                     │
│  Accessibility                      │
│  ─────────────────────────────────  │
│  Large touch targets (56px)  [OFF]  │
│  High-contrast tap reticle   [ON ]  │
│  Read each step aloud        [OFF]  │
│  Slower pacing (2s / step)   [OFF]  │
│  Theme                  System ›    │
│                                     │
│  Privacy & Device Data              │
│  ─────────────────────────────────  │
│  Save screenshots    Session only › │  ← Never / Session / Keep audit
│  Device permissions     3 of 3 ok › │
│  Export playbooks (JSON)          › │
│  Clear all history & captures     › │
│                                     │
├─────────────────────────────────────┤
│ [Command]  [Live]  [Activity] [Set] │
│                               ━━    │
└─────────────────────────────────────┘
```

---

## 5. Desktop / Web Companion Layout (`1440 × 900`)

For the interactive web experience (and desktop review/testing), Click expands into a clean 3-column workbench—no floating tiny phone trapped in an empty void.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ Click                 Command   Live   Activity   Settings        [API Key]  │  ← 3-Zone Top Bar
├──────────────────┬───────────────────────────────────┬───────────────────────┤
│  SIDEBAR (240px) │      INTERACTIVE STAGE            │   INSPECTOR (340px)   │
│                  │      (Live Phone Viewport)        │                       │
│  Quick Routines  │                                   │  Current Goal         │
│  • Instagram     │    ┌─────────────────────────┐    │  "Turn off background │
│    bg data       │    │ 9:41        [100%]      │    │   data for Instagram" │
│  • Log expense   │    ├─────────────────────────┤    │                       │
│  • Bedtime mode  │    │  Settings → Apps        │    │  Execution Timeline   │
│  • Late text     │    │  Instagram              │    │  ✓ 1. Opened Settings │
│                  │    │                         │    │  ✓ 2. Selected Apps   │
│  Saved Playbooks │    │  Storage                │    │  ▸ 3. Mobile data     │
│  • Log {amount}  │    │  ╔═══════════════════╗  │    │  ○ 4. Toggle switch   │
│  • Quiet mode    │    │  ║ Mobile data       ║  │    │                       │
│                  │    │  ╚═══════════════════╝  │    │  Screen Reasoning     │
│  Recent Runs     │    │  Battery                │    │  Found row labeled    │
│  • Bluetooth ok  │    │  Permissions            │    │  "Mobile data" at     │
│  • Order #4821   │    │                         │    │  [48, 392, 342, 444]  │
│                  │    ├─────────────────────────┤    │                       │
│  Privacy Summary │    │   [Pause]    [Stop]     │    │  Safety Gate          │
│  Key: Local only │    └─────────────────────────┘    │  Not triggered (low   │
│  Gates: 4 active │                                   │  risk settings change)│
│                  │  ┌─────────────────────────┬───┐  │                       │
│                  │  │ Type a plain-English... │Run│  │  Mode: Demo / Live    │
│                  │  └─────────────────────────┴───┘  │  [Reset] [Export Log] │
└──────────────────┴───────────────────────────────────┴───────────────────────┘
```

---

## 6. Execution State Machine

```
  [IDLE]
    │  user types/speaks goal & taps Run
    ▼
  [PLANNING] ──(empty/invalid goal)──► [IDLE] (inline validation error)
    │
    ▼
  [PERCEIVING] ◄─────────────────────────────┐
    │  reads screen text + visual frame      │
    ▼                                        │
  [DECIDING]                                 │
    │                                        │
    ├──(high-risk action?)──► [AWAITING_CONFIRMATION]
    │                              ├── Approve ──┐
    │                              ├── Edit ────► [IDLE]
    │                              └── Cancel ──► [STOPPED]
    │                                            │
    ├──(popup/unexpected UI)─► [NEEDS_HELP]      │
    │                              ├── Retry ────┼──► [PERCEIVING]
    │                              ├── Manual ───┘
    │                              └── Abort ───► [STOPPED]
    │                                            │
    ├──(user taps Pause)────► [PAUSED] ──Resume──┘
    │
    ▼                                            │
  [ACTING]  (tap / scroll / type / back) ◄───────┘
    │
    ▼
  [VERIFYING]
    ├── more steps remaining ────────────────────┘
    ├── user taps Stop / Vol Down ×2 ──► [STOPPED]
    └── goal visibly achieved ─────────► [COMPLETED]
```

---

## 7. Key Product Decisions & Trade-Offs

| Decision | Chosen Approach | Rationale |
| :--- | :--- | :--- |
| **Default Home Screen** | Single composer + 4 quick routines | Action Over Advice—gets the user from open app to running task in 1 tap instead of burying the prompt inside a dashboard. |
| **Floating Bar While Driving Apps** | `44px` slim top strip, tap to expand | Never obscures the bottom navigation or central target buttons of the third-party app Click is operating. |
| **Confirmation Gates** | Mandatory bottom sheet for send/pay/delete/security | Builds trust immediately; prevents irreversible mistakes when an app updates its layout unexpectedly. |
| **BYO API Key Storage** | Local encrypted device storage (never proxied through a Click cloud server) | Aligns with the privacy promise and removes subscription cost while keeping the user in control of spend limits. |
| **Accessibility Ergonomics** | `44–56px` hitboxes, optional voice read-aloud, slower step pacing, emergency hardware stop | Directly serves users with motor impairments or limited dexterity, not just power users. |
| **Demo Mode Escape Hatch** | Interactive simulated phone runs without requiring an API key on first launch | Lets anyone test Click's eyes-and-hands workflow safely before entering personal credentials. |

---

## 8. Next Step — Ready to Build?

Once you confirm or adjust this layout, I can build an **interactive Click prototype** implementing:
- All 4 main tabs (`Command`, `Live`, `Activity` with `History` & `Playbooks`, `Settings`),
- First-run Onboarding & Permissions sheet + API Key vault (saved in `localStorage`),
- Live simulated smartphone screen inside the `Live` view with real animated tap reticles, step-by-step plain-English narration, **Pause / Take Over / Stop**,
- Triggerable **Confirmation Gate** bottom sheet (e.g., before sending Alex a message), **Error Recovery** flow (unexpected popup handling), and **Task Complete** summary with Save-as-Playbook and Undo,
- Seamless responsive layout spanning both `390px` mobile and `1440px` 3-column desktop workbench.
