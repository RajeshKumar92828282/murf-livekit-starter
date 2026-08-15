# CareConnect

CareConnect is an AI Health Access Voice Assistant designed to help users navigate healthcare services through natural voice conversations. Built for the **Health Access track** of the **"10 Days of Voice Agents - VoiceForBharat Edition"**, CareConnect provides real-time voice interactions, preliminary symptom triage based on National Health Mission (NHM) guidelines, facility navigation, government scheme assistance, persistent user memory, outbound health reminders, consent-based human escalation, call analytics, and specialist agent handoff.

> [!IMPORTANT]
> **CareConnect is NOT a doctor and does NOT provide medical diagnosis or prescriptions.** It is a voice navigation and preliminary triage assistant designed to improve healthcare access.

---

## Overview

### What CareConnect Is
CareConnect is an accessible voice assistant powered by LiveKit Agents, Murf Falcon TTS, Deepgram STT, and Google Gemini LLM. It bridges the gap between community health services and patients by offering instant, spoken assistance in natural languages.

### Health Access Track
Developed as part of the 10 Days of Voice Agents challenge (VoiceForBharat Edition), CareConnect focuses on rural and semi-urban Health Access, supporting both individual patients and frontline health workers (such as ASHA and ANM workers).

### Target Audience
- **Patients & Community Members**: Seeking preliminary symptom guidance, local Primary Health Centre (PHC) locations, emergency helplines, or government health scheme information.
- **Frontline Health Workers (ASHA / ANM Workers)**: Managing home visit logs, maternal health tracking, immunization schedules, and clinical triage rules in the field.

### Why Voice for Healthcare Access
- **Low Literacy Barrier**: Enables users to speak and listen in their native spoken dialect without requiring complex app navigation or text reading.
- **Hands-Free Operation**: Allows health workers to log visits and query protocols while working in the field.
- **Immediate Emergency Guidance**: Delivers instant voice instructions during red-flag medical situations without delay.

### Safety-First Approach
CareConnect operates under strict safety guardrails. It never pretends to be a licensed doctor, explicitly refuses medical diagnosis requests, and mandates user consent before recording human escalation requests.

---

## Features

- **AI Voice Conversations**: Real-time, low-latency natural voice conversations using Murf Falcon TTS and Deepgram STT.
- **Multilingual Support**: Spoken communication in English, Hindi, and Hinglish with dynamic language detection and mirroring.
- **Healthcare Safety Guardrails**: Mandatory preliminary disclaimers, refusal to diagnose diseases, and automatic red-flag emergency detection.
- **Emergency Escalation**: Automatic identification of life-threatening symptoms with immediate instructions to dial 108/102.
- **Persistent User Memory**: SQLite-backed memory store that remembers user language preferences and non-sensitive interaction context across sessions.
- **Symptom Triage Tool**: Clinical symptom classification into RED FLAG (Emergency), YELLOW FLAG (Urgent PHC visit), and GREEN FLAG (Routine home care) based on NHM protocols.
- **Facility Information Lookup**: Directory lookup for local PHCs, CHCs, 24x7 ambulance services (108/102/104), and Tele-MANAS mental health helplines with low-bandwidth fallback handling.
- **Government Healthcare Scheme Information**: Comprehensive guidance on Ayushman Bharat (AB-PMJAY), Ayushman Vaya Vandana, Janani Suraksha Yojana (JSY), PMMVY, and Nikshay Poshan Yojana.
- **Medication & Vaccination Reminders**: Daily medication tracking (Iron Folic Acid, Calcium, TB DOTS) and immunization adherence recording.
- **Human Escalation with Consent**: Structured escalation workflow that generates a reference ID (e.g. `CC-1001`) only after obtaining explicit user permission.
- **Outbound Telephony Calling**: SIP trunk integration (Linphone/LiveKit) with mandatory 2-sentence opening transparency greetings and instant opt-out functionality.
- **Call Analytics Dashboard**: Real-time dashboard (`/analytics`) backed by SQLite call records tracking total, successful, and failed voice sessions.
- **Clinic & Appointment Specialist Agent**: Dedicated sub-agent specializing in appointment booking process, cancellations, rescheduling, and hospital department guidance.
- **Specialist Agent Handoff**: Multi-agent handoff mechanism with mandatory spoken announcements and seamless context preservation so users never repeat information.
- **Custom CareConnect Frontend**: Next.js 15 web interface featuring visual agent state management (Ready, Connecting, Listening, Speaking, Call ended), live transcripts, audio visualizers, theme toggling, and microphone permission error handling.

---

## Architecture

```
User
 ↓
Microphone / Voice
 ↓
Deepgram STT (Nova-3)
 ↓
LiveKit Agents (Python Framework)
 ↓
Gemini LLM (Gemini 3.5 Flash Lite)
 ↓
CareConnect Agent
 ├── Health Tools (Triage, Facility, Schemes, Meds)
 ├── SQLite Memory (users, escalations, calls)
 ├── Human Escalation (Consent-based)
 ├── Call Analytics (Dashboard & API)
 └── Clinic & Appointment Specialist
 ↓
Murf Falcon TTS (Anisha Voice)
 ↓
User
```

---

## Tech Stack

### Backend
- **Language**: Python 3.10+
- **Package Manager**: `uv`
- **Voice AI Framework**: LiveKit Agents SDK (`livekit-agents ~1.4`)
- **Text-to-Speech (TTS)**: Murf Falcon (`livekit-murf` >= 0.1.1, voice "Anisha")
- **Speech-to-Text (STT)**: Deepgram Nova-3 (`deepgram.STT(model="nova-3", language="multi")`)
- **Language Model (LLM)**: Google Gemini (`gemini-3.5-flash-lite` via `google.LLM`)
- **Voice Activity & Turn Detection**: Silero VAD + Multilingual Turn Detector
- **Database / Storage**: SQLite (`health_memory.db`)
- **Outbound Telephony**: LiveKit SIP Trunking / Linphone SIP (`backend/src/outbound.py`)

### Frontend
- **Framework**: Next.js 15 (React 19, TypeScript)
- **Styling**: Tailwind CSS & Radix UI
- **Voice UI**: LiveKit Components React (`@livekit/components-react`) & Agents UI
- **Icons**: Lucide React & Phosphor Icons
- **Package Manager**: `pnpm`

---

## Healthcare Safety

CareConnect adheres strictly to healthcare safety guidelines:

- **Does NOT Diagnose Diseases**: If a user asks for a medical diagnosis ("What disease do I have?"), CareConnect clearly states its limitation and offers human healthcare escalation.
- **Does NOT Prescribe Medication**: CareConnect provides general medication instructions (e.g. taking Iron Folic Acid with water) but never prescribes dosages or new medications.
- **Does NOT Interpret Medical Reports**: It directs users to qualified medical professionals for lab result evaluation.
- **Does NOT Pretend to Be a Doctor**: Every triage interaction includes a clear disclaimer that evaluation by a medical doctor at a PHC or hospital is required.
- **Escalates Emergency Situations**: Red-flag symptoms (chest pain, severe breathlessness, heavy bleeding, sudden paralysis, snake bites) trigger immediate instructions to call 108 or 102.
- **Uses Human Escalation**: Creates structured support tickets for complex or severe cases.
- **Requests Consent First**: CareConnect explicitly asks for user permission before saving or sharing any escalation information.

---

## Multilingual Voice Support

CareConnect supports voice conversations in **English**, **Hindi**, and **Hinglish**.

- **Language Detection**: Automatically detects the user's spoken language from Deepgram STT input.
- **Language Mirroring**: Responds in the same language or dialect spoken by the user across dialogue, triage responses, and handoff announcements.
- **Cultural Accessibility**: Uses clear, natural phrasing suitable for both rural community members and frontline workers.

---

## Persistent Memory

CareConnect uses an SQLite database (`health_memory.db`) to persist key user preferences and interaction context across calls.

- **`users` Table**: Stores `user_id`, `name`, `language_preference`, `facts` (JSON), and `last_interaction` timestamp.
- **Session Continuity**: Retains language preference and general context so recurring users do not need to re-select options.
- **Privacy First**: Only necessary operational context is saved. Sensitive personal medical data is minimized and never stored unnecessarily.

---

## Healthcare Tools

CareConnect agents use dedicated function call tools defined in `backend/src/agent.py`:

- **`triage_symptoms`**: Evaluates symptoms against National Health Mission (NHM) Clinical Triage Guidelines v4.2. Returns **RED FLAG** (Emergency - call 108), **YELLOW FLAG** (Urgent PHC visit within 24h), or **GREEN FLAG** (Routine home care). Includes explicit protocol timestamping (`August 2026`) and spoken fallback handling for unexpected errors.
- **`lookup_facility_info`**: Searches facility directories for PHCs, CHCs, district hospitals, 108/102/104 ambulance helplines, and Tele-MANAS (14477). Implements a live fetch timeout with out-loud spoken directory guidance on network failures.
- **`confirm_medication_or_vaccine`**: Logs daily adherence for scheduled medications (Iron Folic Acid, Calcium, TB DOTS) or maternal/child vaccinations.
- **`follow_up_triage_escalation`**: Conducts post-referral checkups to verify if a patient visited the PHC and whether symptoms have improved or worsened.
- **`opt_out_outbound_calls`**: Unsubscribes a caller immediately when they ask to stop receiving automated outbound health calls.
- **`create_escalation`**: Persists a human support request record in SQLite and returns a reference ID (e.g. `CC-1001`) after explicit user consent.
- **`handoff_to_clinic_specialist`**: Transfers the session to the Clinic & Appointment Specialist agent with full context.
- **Specialist Tools**: `check_appointment_guidance`, `lookup_facility_info`, and `return_to_main_agent`.

---

## Human Escalation

CareConnect implements a structured human escalation workflow:

1. **Trigger Criteria**: Triggered when a user reports severe red-flag symptoms or explicitly requests a medical diagnosis.
2. **Explicit Consent**: CareConnect prompts the user for explicit permission before escalating:
   > *"Main aapki request healthcare professional ke liye escalate kar sakta hoon... Kya aap is information ko share karne ki permission dete hain?"*
3. **Record Creation**: Upon consent, `create_escalation` stores a record in SQLite (`escalations` table) containing issue details, urgency level, detected language, and preferred follow-up method.
4. **Reference ID**: A unique reference ID (e.g. `CC-1001`) is generated and communicated to the user.
5. **Honest Expectations**: CareConnect clearly informs the user that a human will follow up, while reiterating emergency ambulance advice (108) for critical cases.

---

## Call Analytics

CareConnect tracks voice session performance via SQLite database logging:

- **Metrics Tracked**: Total calls, successful calls, and failed calls.
- **`calls` Table**: Records `call_id`, `user_id`, `channel` (web or outbound), `language`, `outcome` (`success` or `failed`), `started_at`, and `ended_at`.
- **API Endpoint**: Next.js route `/api/analytics` queries `health_memory.db` to deliver real-time call statistics.
- **Dedicated Dashboard**: Accessible at `/analytics` on the frontend, rendering `<AnalyticsDashboard />` with live SQLite metric cards and recent call tables.

---

## Specialist Agent

CareConnect features a multi-agent architecture with a dedicated **Clinic & Appointment Specialist Agent** (`ClinicAppointmentSpecialist`).

```
Main CareConnect Agent
        ↓ (Handoff via tool)
Clinic & Appointment Specialist Agent
```

- **Domain Scope**: Focuses strictly on appointment requests, cancellations, rescheduling, clinic department guidance, and hospital operating hours.
- **Spoken Handoff Announcement**: Before handoff, the main agent announces the transfer in the user's language (*"I'll connect you with our Clinic and Appointment Specialist."* / *"Main aapko hamare Clinic and Appointment Specialist se connect karta hoon."*).
- **Context Preservation**: Key parameters (`intent`, `requested_specialty`, `original_request`, `language`, `preferred_hospital`, `preferred_city`, `preferred_date`, `preferred_time`) are passed directly during handoff so the user never repeats their request.
- **Return Path**: The specialist can transfer back to the main agent (`return_to_main_agent`) if the user switches back to general health queries.

---

## Frontend

The custom Next.js frontend (`frontend/`) provides a clean, responsive web dashboard:

- **Visual Agent States**: Displays distinct UI visual states:
  - **Ready**: Initial state before connecting.
  - **Connecting**: Establishing connection with LiveKit server.
  - **Listening**: Microphone active and waiting for user speech.
  - **Speaking**: CareConnect agent actively speaking via Murf Falcon TTS.
  - **Call Ended**: Session closed.
- **Microphone Error Handling**: Displays clear UI alert cards if microphone permission is denied or device input is unavailable.
- **Interactive Features**: Real-time audio visualizers, live scrolling chat transcript, side panel, light/dark theme switcher, healthcare disclaimer footer, and navigation link to `/analytics`.

---

## Getting Started

### Prerequisites

- **Python**: 3.10+
- **`uv`**: Fast Python package manager
  ```bash
  # Windows (PowerShell)
  powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
  # macOS/Linux
  curl -LsSf https://astral.sh/uv/install.sh | sh
  ```
- **Node.js**: 18+
- **`pnpm`**: Node package manager
  ```bash
  npm install -g pnpm
  ```
- **LiveKit Server**: Local binary (`livekit-server.exe`) or LiveKit Cloud project.

### Step 1: Clone Repository

```bash
git clone https://github.com/RajeshKumar92828282/murf-livekit-starter.git
cd murf-livekit-starter
```

### Step 2: Configure Environment Variables

Create `.env.local` files in both `backend/` and `frontend/` directories (see [Environment Variables](#environment-variables) section below).

### Step 3: Install Backend Dependencies

```bash
cd backend
uv sync
uv run python src/agent.py download-files
cd ..
```

### Step 4: Install Frontend Dependencies

```bash
cd frontend
pnpm install
cd ..
```

### Step 5: Run Application

**Option A — Automated Launcher Script (Root Directory):**

```bash
# Windows (PowerShell)
.\start_app.ps1

# macOS/Linux
chmod +x start_app.sh
./start_app.sh
```

**Option B — Separate Terminals:**

```bash
# Terminal 1: LiveKit Server (if running locally)
livekit-server --dev

# Terminal 2: Backend Agent
cd backend
uv run python src/agent.py dev

# Terminal 3: Frontend Web UI
cd frontend
pnpm dev
```

Open **http://localhost:3000** in your browser and click **Start talking** to connect.

---

## Environment Variables

Copy `.env.example` to `.env.local` in both `backend/` and `frontend/`.

### `backend/.env.local` Example

```env
LIVEKIT_URL=your_livekit_url
LIVEKIT_API_KEY=your_livekit_api_key
LIVEKIT_API_SECRET=your_livekit_api_secret
MURF_API_KEY=your_murf_api_key
DEEPGRAM_API_KEY=your_deepgram_api_key
GOOGLE_API_KEY=your_google_api_key

# Optional Outbound Telephony Settings
LINPHONE_SIP_URI=sip:your_user@sip.linphone.org
SIP_OUTBOUND_HOST=sip.linphone.org
LIVEKIT_SIP_TRUNK_ID=your_trunk_id
OUTBOUND_CALL_TARGET_SIP_URI=sip:your_user@sip.linphone.org
```

### `frontend/.env.local` Example

```env
LIVEKIT_URL=your_livekit_url
LIVEKIT_API_KEY=your_livekit_api_key
LIVEKIT_API_SECRET=your_livekit_api_secret
AGENT_NAME=my-agent
```

> [!WARNING]
> **Never commit API keys, secrets, tokens, phone numbers, or private caller information to GitHub.**

---

## 10 Days of Voice Agents Journey

- **Day 1**: Voice agent foundation with LiveKit Agents SDK & Murf Falcon TTS integration.
- **Day 2**: Agent personality, healthcare safety guardrails, and Hindi/Hinglish multilingual behavior.
- **Day 3**: Custom CareConnect frontend development and reactive agent state management.
- **Day 4**: Persistent user memory implementation using SQLite (`users` table).
- **Day 5**: Healthcare domain tools, NHM clinical triage protocols, and local facility directories.
- **Day 6**: Outbound SIP telephony integration (Linphone), mandatory opening rules, and opt-out support.
- **Day 7**: Human escalation workflow with explicit user consent and reference ID generation.
- **Day 8**: Call analytics engine, SQLite database call tracking, and `/analytics` dashboard page.
- **Day 9**: Multi-agent architecture, Clinic & Appointment Specialist Agent, and context-preserving handoffs.
- **Day 10**: Project documentation, technical architecture review, lessons learned, and public sharing.

---

## Challenges and Lessons Learned

- **SDK & Async Event Loop Compatibility**: Handling LiveKit Agent session events cleanly across Windows and POSIX environments required configuring policy loop settings and event handling.
- **Multilingual Voice Handling**: Ensuring prompt steering and STT configurations maintained accurate language mirroring across English, Hindi, and Hinglish without mid-sentence context drops.
- **Outbound Telephony Handshake**: Resolving SIP audio channel establishment delays required adding controlled audio buffers before delivering mandatory opening transparency greetings.
- **SQLite Concurrency in Next.js**: Connecting Next.js server routes with the backend SQLite database file required robust path resolution and fallback mechanisms for multi-process safety.
- **Seamless Agent Handoff**: Passing session context across LiveKit agent instances required structuring explicit context blocks to eliminate user repetition.

---

## Future Improvements

- **Integration with Real Hospital EHR/HIS APIs**: Connecting appointment workflows to live hospital management systems.
- **Expanded Regional Language Support**: Adding regional voice models for Marathi, Bengali, Tamil, Telugu, and Kannada.
- **Production Database Migration**: Upgrading from local SQLite to managed PostgreSQL / Supabase for distributed scalability.
- **Additional Specialist Agents**: Developing dedicated Maternal & Child Health and Chronic Disease Management specialist agents.
- **WhatsApp & SMS Notifications**: Sending automated appointment reference receipts and medication reminders via WhatsApp/SMS.
- **Low-Bandwidth Audio Optimization**: Further tuning codec settings for low-bandwidth 2G/3G rural networks.

---

## Project Links

- **GitHub Repository**: [https://github.com/RajeshKumar92828282/murf-livekit-starter](https://github.com/RajeshKumar92828282/murf-livekit-starter)
- **Live Demo**: [Add demo link]
- **Day 1-9 Demo Videos**: [Add demo link]
- **Day 10 Blog Post**: [Add blog link]

---

## Demo

Screenshots and demo videos will be added here.

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
