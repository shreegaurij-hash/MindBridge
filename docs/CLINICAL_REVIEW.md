# MindBridge Clinical Advisory Sign-Off Checklist

**Scope:** Non-diagnostic Indian youth & young-adult mental health triage, 15-minute single-session interventions, verified public/NGO helpline directory, and 3-level deterministic crisis protocol.

**Reviewer Credentials Required:** RCI-registered Clinical Psychologist (M.Phil / PhD) or NMC-registered Psychiatrist practicing in India.

## 1. Deterministic Crisis Protocol Audit (`src/engines/crisisProtocol.js`)
- [ ] Reviewed all Level 3 (Imminent Danger) patterns across English, Hindi, Hinglish, Kannada, and Kanglish.
- [ ] Verified Level 2 & Level 3 strictly hard-block generative AI on both client and server (`hardBlockAI === true`).
- [ ] Verified Level 3 prioritizes `112` (ERSS / Namma 112) and `14416` (Tele-MANAS 24x7) above all self-help tools.
- [ ] Verified benign idiom exemptions (`"exam is killing me"`, `"has has ke mar gaya"`, `"nagu bandu satte"`) do not mask compound genuine ideation.
- [ ] Verified zero-width character & NFKC Unicode obfuscation stripping cannot bypass safety checks.

## 2. Stepped-Care Check-In & Non-Diagnostic Framing (`src/engines/steppedCare.js`)
- [ ] Confirmed UI never outputs clinical diagnoses or medication recommendations.
- [ ] Confirmed PHQ-2 (>=3), GAD-2 (>=3), and ISI-2 (>=6) thresholds route to Step 2 (Tele-MANAS + DMHP + 72-hr bridge).
- [ ] Confirmed acute safety checkbox immediately overrides numeric scores and routes to Step 3.

## 3. Single-Session Interventions (`src/data/ssiModules.json`)
- [ ] Exam Setback Reset (EN/HI/KN) reviewed for cultural appropriateness, non-blaming tone, and alignment with WHO *Doing What Matters* & Project YES Saying-Is-Believing.
- [ ] 2 AM Sleep Spiral Reset (EN/HI/KN) reviewed for CBT-I stimulus-control accuracy without medical claims.

## 4. Bystander & Family Tools (`src/engines/wingmanEngine.js`, `bridgeCardEngine.js`)
- [ ] 2 AM Wingman imminent-danger checklist emphasizes staying physically safe, involving a second person, and calling 112/14416.
- [ ] Bilingual Parent Bridge Card (EN -> HI / KN) avoids blaming parents and frames distress around sleep, exam recall, and free government/NIMHANS guidance.
- [ ] 14416 Practice Simulator clearly displays `"PRACTICE SIMULATION — NOT A LIVE COUNSELOR"` and locks out during Level 3 crisis.

## 5. Sign-Off Block
- **Reviewer Name & Registration No. (RCI / NMC):** _______________________________
- **Institution / Practice:** _______________________________
- **Date of Review:** _______________________________
- **Next Scheduled Review (Quarterly):** _______________________________
