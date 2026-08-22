# รายงานวิจัย: ควรสร้างอะไรในแอปหาคู่ยุคปัจจุบัน และ SafeMatch ควรใช้เทคโนโลยีใด

**ขอบเขต:** เว็บแอปเริ่มต้นในประเทศไทย รองรับไทย อังกฤษ และจีน พร้อมแผนต่อยอด iOS/Android และให้ความปลอดภัยเป็นแกนกลาง

> **บทสรุป:** แอปหาคู่ที่ควรสร้างในปี 2026 ไม่ควรแข่งขันด้วยการ Swipe อย่างเดียว แต่ควรแข่งขันด้วย **ความน่าเชื่อถือที่พิสูจน์ได้ การควบคุมความเป็นส่วนตัวของผู้ใช้ และการป้องกันอันตรายก่อนเกิดเหตุ**. การยืนยันตัวตนเป็นเพียง “สัญญาณ” ไม่ใช่การรับประกันความปลอดภัย ดังนั้นผลิตภัณฑ์ที่แข็งแรงต้องเป็นระบบหลายชั้น: ยืนยันตัวตน + จำกัดความเสี่ยง + ตรวจจับพฤติกรรม + ลดแรงกดดันก่อนส่งข้อความ + รายงาน/บล็อกที่ใช้งานง่าย + ผู้ดูแลมนุษย์.

## 1. หลักคิดผลิตภัณฑ์ที่แนะนำ

SafeMatch ควรวางตำแหน่งเป็น **relationship-intent matching with safety by design** ไม่ใช่เพียง “Tinder ที่มีป้ายยืนยันตัวตน” บทบาท **Chooser** และ **Chosen** สามารถเป็นกลไกการนำเสนอคู่ที่ชัดเจน แต่ไม่ควรแทนที่การตั้งค่าเพศ อัตลักษณ์ ช่วงอายุ ระยะทาง เจตนาความสัมพันธ์ และขอบเขตการติดต่อของสมาชิก

FTC ระบุรูปแบบ romance scam ที่พบสม่ำเสมอ ได้แก่ การสร้างตัวตนปลอม การสร้างความไว้วางใจอย่างรวดเร็ว การอ้างว่าเจอไม่ได้ และการขอเงินผ่านช่องทางที่ติดตามคืนได้ยาก เช่น gift card, wire transfer, payment app หรือคริปโทเคอร์เรนซี [1]. เพราะฉะนั้น “กลไกความปลอดภัย” ต้องอยู่ในลำดับการใช้งานจริง—ก่อนแมตช์ ระหว่างแชต และก่อนนัดพบ—ไม่ใช่ซ่อนอยู่ในหน้า Policy เท่านั้น

| หลักการ | ความหมายเชิงผลิตภัณฑ์ | สิ่งที่ไม่ควรทำ |
|---|---|---|
| **Safety by default** | บล็อก, รายงาน, จำกัดการมองเห็นตำแหน่ง, เตือนลิงก์/เงิน และการแสดงสถานะยืนยันควรมีตั้งแต่วันแรก | ให้ผู้ใช้ค้นหาเมนูความปลอดภัยเอง หรือรอให้เกิดเหตุแล้วจึงเพิ่มฟีเจอร์ |
| **Progressive trust** | ปลดล็อกสิทธิ์ตามสัญญาณหลายชั้น เช่น ยืนยันอีเมล/โทรศัพท์, video selfie, ID, พฤติกรรมปกติ | ใช้ “คะแนนความน่าเชื่อถือ” ตัวเดียวเป็นคำตัดสินทั้งหมด |
| **Privacy by design** | เก็บข้อมูลเท่าที่จำเป็น แยกข้อมูล KYC ออกจากข้อมูล dating และตั้ง retention/deletion ที่ชัดเจน | เก็บบัตรประชาชน เซลฟี่ หรือ biometric template ในฐานข้อมูลแอปโดยตรง |
| **Human-in-the-loop** | AI จัดลำดับ/เตือน/ส่งเคสเข้า queue ส่วนการระงับถาวรและอุทธรณ์มีผู้ดูแล | ให้ LLM แบนผู้ใช้ทันทีหรืออนุมัติ KYC โดยไม่มีหลักฐาน/ทบทวน |
| **Explainable friction** | เมื่อเตือน ให้บอกเหตุผลและทางเลือก เช่น “ข้อความนี้มีการขอเงิน—ต้องการแก้ไขหรือส่งต่อ?” | ปิดแชตแบบเงียบ ๆ หรือบอกเพียงว่า “AI พบความเสี่ยง” |

## 2. ฟีเจอร์ที่ควรมี: เรียงตามความสำคัญ

### P0 — ต้องมีในรุ่นเปิดใช้งานจริง

| กลุ่ม | ฟีเจอร์ | รายละเอียดที่ควรมี | เหตุผล/เกณฑ์รับงาน |
|---|---|---|---|
| บัญชี | อายุขั้นต่ำ, email/โทรศัพท์ยืนยัน, session/device management, rate limiting | ยืนยันช่องทางติดต่อ, แจ้งเข้าสู่ระบบจากอุปกรณ์ใหม่, ปิด session อื่นได้, จำกัดสมัคร/ส่งข้อความผิดปกติ | ลดบัญชีปั่น, account takeover และ spam ก่อนถึงขั้น KYC |
| บัญชี | **Passkeys เป็นทางเลือก login หลักหลัง onboarding** | WebAuthn/passkey + recovery flow ที่ต้อง re-authentication | Passkeys ถูกออกแบบให้ต้าน phishing และ credential stuffing [4] |
| โปรไฟล์ | ข้อมูลเจตนาความสัมพันธ์, บทบาท Chooser/Chosen, ช่วงอายุ, ภาษา, ความสนใจ, ระยะทางแบบหยาบ | แยก “สิ่งที่แสดงต่อสาธารณะ” จาก “ใช้เพื่อแนะนำภายใน” และให้ preview ความเป็นส่วนตัว | ทำให้การจับคู่มีเจตนาชัดเจน โดยไม่เปิดเผยข้อมูลมากเกินจำเป็น |
| โปรไฟล์ | รูปโปรไฟล์, consent สำหรับใช้ AI ตรวจความเสี่ยง, สิทธิ์แก้ไข/ลบ | จำกัดจำนวนภาพ, ตรวจชนิดไฟล์/มัลแวร์, photo change audit | ทุกการเปลี่ยนภาพต้อง trigger re-check หากเคยยืนยันรูป |
| การจับคู่ | **Two-sided match**, Like/Pass, undo จำกัด, discovery ที่มี hard filters | hard filter: อายุ, role, intent, ภาษา, block list, สถานะบัญชี; soft score: ความสนใจ/กิจกรรม/ความใหม่ | หลีกเลี่ยงการแมตช์ที่ผิดเงื่อนไขชัดเจน และทำความเข้าใจได้ |
| แชต | แชตเฉพาะคู่ที่ match, ส่งรูปแบบจำกัด, reply/report จากข้อความ, read state ที่เลือกปิดได้ | ห้าม DM ก่อน match, ปิด link preview ที่เสี่ยง, จำกัดข้อความจำนวนมาก, controls block/report ใน 1–2 tap | ลด spam และเพิ่มหลักฐานเมื่อรายงาน |
| Trust & Safety | Block, unmatch, report, category, evidence reference, case status | ปุ่มต้องเห็นได้เสมอ; report ต้องไม่แจ้งผู้ถูกรายงานว่าใครรายงาน | Bumble ใช้ block/report/unmatch เป็น control หลักร่วมกับ verification และ pre-send nudge [5] |
| Trust & Safety | Pre-send scam interruption | ตรวจ pattern ขอเงิน/crypto/gift card/OTP/ย้ายออกนอกแอป/เร่งรีบ; แสดงคำเตือนก่อนส่งและให้ยกเลิกได้ | สอดคล้องกับรูปแบบ scam ที่ FTC อธิบาย [1] |
| Trust & Safety | Safety Center และนัดพบอย่างปลอดภัย | checklist นัดพบที่สาธารณะ, ไม่ส่งเงิน, แชร์รายละเอียดให้คนไว้ใจ, ช่องทางช่วยเหลือฉุกเฉินในประเทศ | เปลี่ยนความรู้เป็น action ภายใน flow |
| ผู้ดูแล | Moderation queue และ audit log | case priority, evidence pointer, action history, reason code, appeal status, role-based access | จำเป็นก่อนเปิดรับรายงานจริงในปริมาณมาก |
| หลายภาษา | ไทย อังกฤษ จีน แบบ end-to-end | UI, validation, safety copy, error messages, report taxonomy และ moderation guidelines | หลีกเลี่ยงการแปลเฉพาะ marketing แต่ปล่อย warning สำคัญเป็นภาษาเดียว |

### P1 — ควรทำทันทีหลัง P0 มีผู้ใช้จริง

| กลุ่ม | ฟีเจอร์ | คำแนะนำเชิงเทคนิค/ความปลอดภัย |
|---|---|---|
| ยืนยันตัวตน | **ID + selfie liveness + face match ผ่าน KYC provider** | ใช้ provider ที่ประมวลผลเอกสารใน flow ของตนเอง ส่งกลับเพียง opaque reference, outcome, timestamp และ signed callback. NIST อธิบายว่าการพิสูจน์ตัวตนจากระยะไกลต้องเชื่อม evidence กับบุคคลจริง และควรมี liveness เพื่อลด spoof/presentation attack [3]. |
| ยืนยันตัวตน | Verification tiers และ re-verification | แสดง badge ที่บอกขอบเขต เช่น “รูปยืนยันแล้ว” vs “ID + liveness ยืนยันแล้ว”; ให้ re-check เมื่อเปลี่ยนรูป/พฤติกรรมความเสี่ยง. Tinder ระบุชัดว่า photo verification เป็นเพียง signal ไม่ใช่ guarantee และอาจต้องตรวจซ้ำเมื่อภาพเปลี่ยน [2]. |
| สื่อ | ตรวจภาพโป๊/ไม่พึงประสงค์ก่อนแสดง | opt-in reveal/blur, consent per conversation, report จากภาพ และ hash-based abuse material detection ผ่านผู้ให้บริการที่เหมาะสม; อย่าใช้ vision model เป็นตัวตัดสินเพียงตัวเดียว |
| การสื่อสาร | In-app voice/video calls ที่ปกปิดเบอร์โทรศัพท์ | ใช้ managed WebRTC/video provider; มี abuse controls, consent ก่อนเริ่ม และ report ระหว่าง call. แนวทางนี้สอดคล้องกับ feature set ของ Bumble [5]. |
| นัดพบ | Share Date / trusted contact | แชร์เวลา/สถานที่นัดพบที่ผู้ใช้เลือกกับ contact ที่ไว้ใจ, ตั้ง check-in และ quick safety action; **ไม่** share GPS ต่อเนื่องเป็นค่าเริ่มต้น |
| ตรวจจับความเสี่ยง | Account graph + behavioural signals | สัญญาณ: account อายุสั้น, ส่งข้อความซ้ำ, conversion ไปช่องทางอื่นเร็ว, หลาย report, device/session overlap, KYC mismatch; แยก score ภายในออกจาก status ที่ผู้ใช้เห็น |
| ความเป็นส่วนตัว | Export/delete account, retention jobs, consent ledger | มี data map, access request workflow, deletion/tombstone, retention สำหรับ evidence, key rotation และผู้ดูแลมีสิทธิ์เท่าที่จำเป็น |
| คุณภาพ matching | Intent feedback และ explainable recommendations | ให้เลือก “เหตุผลที่แนะนำ” จากสัญญาณที่ปลอดภัย เช่น ภาษา/ความสนใจ/เจตนา; อย่าบอกข้อมูลละเอียดที่เปิดช่องให้ reverse-engineer ผู้ใช้คนอื่น |

### P2 — ลงทุนเมื่อมี product-market fit และทีมดูแลความปลอดภัย

| ฟีเจอร์ | คุณค่า | เงื่อนไขก่อนทำ |
|---|---|---|
| Learning-to-rank แบบมี fairness monitoring | เพิ่มคุณภาพ discovery จาก feedback จริง | มีข้อมูลเพียงพอ, นิยาม outcome ที่ไม่ทำให้เกิด engagement trap, มี experiment guardrails |
| Semantic matching/embeddings | ค้นหาความเข้ากันจาก bio และความสนใจที่หลากหลาย | consent ชัดเจน, หลีกเลี่ยงการ infer sensitive attributes, มี opt-out และอธิบายการใช้ข้อมูล |
| Voice safety/translation ช่วยสนทนา | ลดอุปสรรคภาษาไทย–จีน–อังกฤษ | อธิบายว่า AI แปลอาจผิดพลาด, ไม่บันทึกเสียงเกินจำเป็น, ยืนยัน consent ทั้งสองฝ่าย |
| Content provenance inspection | ตรวจ metadata/Content Credentials ของไฟล์เป็นสัญญาณเสริม | C2PA ให้ข้อมูล origin/edit history ไม่ได้พิสูจน์ว่าบุคคลหรือเนื้อหา “จริง” [7]; ต้องไม่ใช้เป็นเกณฑ์แบนหรือยืนยันลำพัง |
| Risk operations dashboard | case load, SLA, repeat offender, appeal, model quality | มี policy owner, moderation team, incident playbook และการทบทวน metric รายเดือน |

## 3. ระบบ Matching ที่ควรเริ่มต้น: ไม่ต้องใช้ AI หนักเกินไป

สำหรับ SafeMatch รุ่นแรก ควรเริ่มด้วย **rule-based retrieval + transparent scoring** แทนการให้ LLM/embedding เป็นตัวตัดสินคู่ชีวิต เพราะแก้ไขง่าย อธิบายได้ และตรวจ fairness ได้

| ขั้น | กลไก | ตัวอย่าง |
|---:|---|---|
| 1. Eligibility | ตัดคนที่ไม่เข้าเงื่อนไขเด็ดขาด | role ไม่ตรง, อายุ/intent ไม่ตรง, อยู่ใน block list, account จำกัดสิทธิ์, ไม่มีการยืนยันตามระดับที่กำหนด |
| 2. Candidate retrieval | ดึง candidate ที่อยู่ในกลุ่มที่มีโอกาส match | เมือง/ระยะทางแบบ coarse, ภาษา, เวลา active ล่าสุด, privacy settings |
| 3. Ranking | คะแนนจากสัญญาณที่ผู้ใช้ควบคุมและอธิบายได้ | ความสนใจร่วม, ภาษา, compatibility prompts, mutual preference, verification tier; **ไม่**ให้จำนวน swipe หรือความนิยมเป็นแกนหลัก |
| 4. Diversity and safety | ป้องกัน feed ซ้ำและลดการเปิดเผย | cap การเห็นโปรไฟล์เดียวซ้ำ, throttle new/risky accounts, random exploration เล็กน้อย |
| 5. Learning later | ปรับน้ำหนักจาก explicit feedback | ใช้ matched conversation quality/feedback ไม่ใช่เวลาในแอปเพียงอย่างเดียว; วิเคราะห์ fairness และ opt-out |

## 4. สถาปัตยกรรมเทคโนโลยีที่แนะนำ

### 4.1 โครงสร้างระบบ

| Layer | ทางเลือกเริ่มต้น | สิ่งที่ต้องเพิ่มเมื่อโต | หมายเหตุ |
|---|---|---|---|
| Web client | React + TypeScript + responsive PWA | SSR/SEO สำหรับ landing pages; accessibility audit | SafeMatch ปัจจุบันใช้แนวนี้แล้ว |
| iOS/Android | Expo + React Native + Expo Router | native modules เฉพาะ KYC/push/analytics เมื่อจำเป็น | แชร์ domain model, API contract และ translation keys กับเว็บได้ แต่ UI ต้องเขียนเป็น React Native ไม่ใช่ copy JSX ทั้งหมด |
| API | Typed server API (tRPC/TypeScript) แยก bounded context: identity, profile, discovery, messaging, safety, moderation | API gateway/rate limits, idempotency, versioning | แยก safety authorization จาก product endpoints |
| Database | Relational DB สำหรับ users, profiles, matches, reports, actions, consents | read replicas/analytics warehouse ตามปริมาณ | เก็บ timestamps UTC; audit log append-only; ทำ migration review |
| File storage | Private object storage + signed URL + malware/type scan | key management, lifecycle rules, quarantine bucket | ไม่เก็บ binary file ใน relational database |
| Real-time chat | Managed realtime provider หรือ WebSocket service ที่ scale แยก | presence, delivery receipts, offline sync, fan-out controls | หลีกเลี่ยงพึ่ง in-process Socket.IO ใน autoscale runtime ที่ scale-to-zero |
| Calls | Managed WebRTC/video SDK | abuse monitoring, call quality analytics | ต้องมี server-issued room/token และ consent flow |
| Search/matching | SQL filters + indexed fields + transparent score | OpenSearch/vector store only after PMF | Vector DB ไม่ใช่ P0 |
| AI safety | Rules first + server-side LLM classification with JSON schema | multimodal model, offline evaluation pipeline, red-team corpus | output ของ model ต้องผ่าน schema + deterministic policy layer |
| Identity | Adapter layer → KYC/liveness provider | provider failover, manual review console | SafeMatch มี provider-neutral contract อยู่แล้ว |
| Observability | structured logs, metrics, alerting, audit trails | SIEM/data warehouse/incident workflow | ห้าม log PII หรือแชตเต็มข้อความโดยไม่จำเป็น |

### 4.2 เทคโนโลยีใหม่: อะไร “ควรใช้”, “ควรทดลอง”, และ “ยังไม่ต้องใช้”

| เทคโนโลยี | สถานะ | เหตุผล |
|---|---|---|
| Passkeys/WebAuthn | **ควรใช้ P0/P1** | ลด password phishing และ credential stuffing [4] |
| Video selfie + liveness + document face match | **ควรใช้ P1** | เป็นมาตรการที่เหมาะกว่าการให้ผู้ใช้อัปโหลดรูปบัตรเอง; ใช้ provider และ signed callback [3] |
| LLM แบบ structured classification สำหรับข้อความเสี่ยง | **ควรใช้แบบมี guardrails** | มีประโยชน์กับบริบทและหลายภาษา แต่ต้อง rules, thresholds, human review, evaluation, appeal [6] |
| Vision moderation | **ควรใช้ P1** | ช่วยคัดกรองภาพโป๊/หลอกลวง แต่ต้อง consent, review และ false-positive handling |
| Managed realtime + push | **ควรใช้เมื่อเปิดแชตจริง** | ความคาดหวังของผู้ใช้สูง แต่ไม่ควร implement ด้วย worker ใน process เดียวของ autoscale |
| WebRTC managed calls | **ควรใช้ P1** | ช่วยยืนยันตัวตนแบบไม่แลกเบอร์ แต่ต้องพึ่ง provider/SDK ที่ดูแล TURN, scale และ abuse controls |
| Device intelligence / anti-abuse vendor | **ควรทดลองหลังมีการปั่นบัญชี** | มีประโยชน์เมื่อมี fraud volume; ต้องประเมิน privacy และ false positives |
| C2PA/Content Credentials | **ทดลอง P2** | เป็น provenance signal ไม่ใช่ identity verification หรือ deepfake detector [7] |
| Blockchain / token / crypto dating economy | **ยังไม่แนะนำ** | ไม่ตอบโจทย์หลักด้าน safety และเพิ่มความเสี่ยง/ภาระ compliance โดยไม่จำเป็น |
| “AI matchmaker” แบบ autonomous agent | **ยังไม่แนะนำเป็น P0** | เป็นความเสี่ยงด้าน privacy, bias, manipulation และ explainability; เริ่มจาก recommendation ที่ผู้ใช้ควบคุมได้ดีกว่า |

## 5. วิธีใช้ AI อย่างปลอดภัย

AI ใน SafeMatch ควรมีบทบาทเป็น **decision support** ไม่ใช่ autonomous judge. NIST AI RMF เน้น trustworthiness, transparency และ responsible oversight [6]. OWASP เตือนว่า user-controlled content อาจทำ prompt injection หรือพยายามเปลี่ยนพฤติกรรมของ LLM ได้ [8].

| Use case | รูปแบบที่ควรใช้ | Guardrails ที่บังคับใช้ |
|---|---|---|
| ตรวจข้อความ scam/harassment | rules + LLM JSON classification (`risk`, `signals`, `guidance`, `confidence`) | schema validation, localized copy, confidence threshold, pre-send nudge, no automatic permanent ban |
| ตรวจภาพเสี่ยง | specialist moderation/vision service | blur-before-reveal, human escalation, appeal, age-appropriate controls |
| ช่วย moderation | สรุป case จาก evidence ที่อนุญาต | redaction, role-based access, audit, human makes final decision |
| แนะนำคู่ | rule-based score; LLM ใช้ได้เฉพาะสร้าง explanation ที่ไม่เปิดข้อมูลลับ | do not infer protected/sensitive traits; opt-out; outcome/fairness monitoring |
| แปลแชต | machine translation ที่ผู้ใช้เลือกเปิด | ไม่ใช้เป็นหลักฐานสุดท้ายในการลงโทษ, แจ้งว่าอาจผิดพลาด |

> **ข้อห้ามเชิงสถาปัตยกรรม:** ห้ามส่ง system prompt, secrets, full user database หรือสิทธิ์แบน/คืนเงิน/แก้ KYC เข้าไปให้โมเดลตัดสินใจโดยตรง. LLM รับข้อความจากสมาชิกเป็นข้อมูลที่ไม่น่าเชื่อถือเสมอ [8].

## 6. ความเป็นส่วนตัวและความปลอดภัยสำหรับประเทศไทย

ข้อมูลในแอปหาคู่มีความอ่อนไหวสูงกว่าการทำ social profile ทั่วไป เพราะประกอบด้วยภาพใบหน้า ตำแหน่ง ความชอบ ความสัมพันธ์ และอาจรวมถึงเอกสารยืนยันตัวตน. ก่อนเปิดใช้งานจริงในประเทศไทย ควรให้ผู้เชี่ยวชาญกฎหมาย/PDPA ตรวจฐานกฎหมายการประมวลผล, privacy notice, consent, data processing agreement กับผู้ให้บริการ, cross-border transfer, retention และกระบวนการรับคำขอลบ/เข้าถึงข้อมูล. นี่เป็นหัวข้อ compliance ไม่ใช่สิ่งที่ควรแก้ด้วยหน้า “ยอมรับเงื่อนไข” เพียงหน้าเดียว.

| หัวข้อ | ข้อกำหนดผลิตภัณฑ์ที่ควรเตรียม |
|---|---|
| Data minimization | เก็บ KYC outcome/reference แทน ID image; เก็บตำแหน่งเป็นระดับเมือง/area เป็นค่าเริ่มต้น |
| Consent | แยก consent สำหรับ KYC, AI scan, marketing, contact sharing และการเข้าถึงกล้อง/ไมโครโฟน |
| Access control | moderator เห็นเฉพาะ case ที่รับผิดชอบ; แยก PII จาก event analytics; audit ทุกการเปิด evidence |
| Retention | กำหนดอายุข้อมูลรายประเภท: sessions, reports, media quarantine, KYC references, deleted-account tombstones |
| Incident response | detection, escalation, pause/contain, evidence preservation, user communication และการประเมิน notification obligation |
| Child safety | age gate, age assurance ตามความเสี่ยง, explicit policy และ route ฉุกเฉินสำหรับรายงานบุคคลอายุต่ำกว่าเกณฑ์ |

## 7. Manus ทำอะไรได้บ้าง และอะไรต้องใช้บริการภายนอก

การประเมินนี้อิงกับ stack ที่ใช้ในโครงงาน SafeMatch และเทมเพลตเว็บ/มือถือของ Manus ปัจจุบัน

| ความสามารถ | Manus ทำได้หรือไม่ | แนวทางที่เหมาะสม | สิ่งที่ยังต้องใช้ภายนอก/ทีมจริง |
|---|---|---|---|
| เว็บแอป responsive, PWA, dashboard ผู้ดูแล | **ทำได้** | React, TypeScript, Tailwind, typed server API, tests | design review, accessibility review และ operation หลังเปิดบริการ |
| ฐานข้อมูล, schema migration, API, บัญชีผู้ใช้ | **ทำได้** | full-stack template มี database, auth, server API และ object storage | security review, backup/retention policy, data governance |
| iOS/Android | **ทำได้** | สร้างโปรเจกต์ Expo/React Native แยก, แชร์ API/domain schema/translations กับเว็บ | App Store/Play Console credentials, signing, store review, device QA |
| AI ตรวจข้อความ/รูปแบบความเสี่ยง | **ทำได้** | เรียก built-in multimodal LLM ฝั่ง server; ใช้ JSON schema และ model routing ตามต้นทุน | policy dataset, red-team, human moderator, evaluation/fairness monitoring |
| File storage | **ทำได้** | S3-compatible storage, private key/URL, metadata ใน DB | malware scanning, retention/lifecycle policy, DPA กับ vendor หากใช้สื่ออ่อนไหว |
| Push notifications | **ทำได้สำหรับโครงงานมือถือ** | server-side delivery ใน mobile template | permission strategy, APNS/FCM production credentials, notification abuse controls |
| KYC/ID/selfie liveness | **ทำได้ในระดับ adapter/UI/workflow** | SafeMatch มี provider-neutral contract, status, signed webhook และ audit structure | **ต้องเลือกและเชื่อม KYC provider** ที่ดูแล document validation/liveness/face match และมีสัญญาประมวลผลข้อมูล |
| SMS/OTP / email delivery | **เชื่อมได้** | สร้าง server integration ด้วย secret management | ผู้ให้บริการ SMS/email, cost, deliverability, anti-abuse, local compliance |
| Realtime chat presence/typing/large-scale delivery | **สร้าง UI/API ได้ แต่ไม่ควรพึ่ง process ในแอปเพียงตัวเดียว** | ใช้ managed realtime service หรือ messaging backend ที่ scale แยก | provider contract, delivery SLA, monitoring/cost |
| Voice/video calls | **สร้าง UI และ token backend ได้** | เชื่อม managed WebRTC/video SDK | TURN/SFU infrastructure หรือ provider, recording policy, consent, abuse response |
| Fraud/device intelligence | **เชื่อมได้** | ส่ง event ที่ minimised ไปยัง risk provider หรือสร้าง rule engine | vendor selection, privacy assessment, false-positive operations |
| 24/7 trust & safety operation | **ไม่ควรพึ่ง AI/Manus เพียงอย่างเดียว** | สร้าง queue, dashboards, evidence model, escalation playbook | คนดูแลเคส, on-call, legal/safety lead, incident procedures |

## 8. แผนพัฒนา 3 ระยะสำหรับ SafeMatch

| ระยะ | เป้าหมาย | Deliverables ที่ควรจบ | เกณฑ์ผ่านก่อนเข้าสู่ระยะถัดไป |
|---|---|---|---|
| **0–8 สัปดาห์: Safe MVP** | validate การจับคู่และ safety flow | current web MVP, role-based matching, verify-request flow, report/block, pre-send warning, moderation queue, analytics events, Thai/EN/ZH | ทุก report มี owner/response path, ไม่มีเอกสาร KYC อยู่ใน DB app, test suite และ manual abuse test ผ่าน |
| **2–4 เดือน: Trust launch** | เปิดกลุ่มจำกัดพร้อมป้องกัน fraud จริง | KYC provider, phone/passkey, rate limits, private media storage, image moderation, trusted contact/date plan, managed realtime, admin RBAC | model false-positive review, incident runbook, privacy/legal review, support SLA, delete/export tested |
| **4–9 เดือน: Mobile + learning** | เพิ่ม retention โดยไม่ลดมาตรฐานความปลอดภัย | Expo iOS/Android, push, managed voice/video, recommendation experiments, safety metrics dashboard, quality reviews | product metrics และ safety metrics ดีขึ้นร่วมกัน; no evidence of disproportionate harm by language/group |

## 9. ตัวชี้วัดที่ควรวัดตั้งแต่แรก

| มิติ | Metric ที่แนะนำ | ข้อควรระวัง |
|---|---|---|
| Trust | verification completion, re-verification rate, suspicious-account removal with confirmed evidence | อย่าวัดเพียงจำนวน badge |
| Safety | reports ต่อ 1,000 conversations, time-to-triage, time-to-resolution, repeat-offender rate, appeal overturn rate | report มากขึ้นอาจสะท้อนว่าปุ่มรายงานเข้าถึงง่ายขึ้น ไม่ได้แปลว่า platform แย่ลงเสมอ |
| AI quality | precision/recall จาก human-labeled sample, false positive by language, warning dismiss/edit/send rate | ห้ามใช้ engagement เพียงตัวเดียวเป็น objective |
| Matching quality | match-to-first-message, healthy-conversation rate, explicit post-match feedback, block/report after match | หลีกเลี่ยง metric ที่จูงใจให้เพิ่ม swipe หรือเวลาหน้าจอโดยไม่คำนึงคุณภาพ |
| Privacy | deletion request completion, consent withdrawal success, unexpected access events | ต้องมี audit trail และการทบทวน access |

## 10. ข้อเสนอแนะเชิงตัดสินใจ

1. **อย่าลงทุนกับ “AI matchmaker” ก่อน trust stack.** เงินและเวลาแรกควรไปที่ KYC adapter, passkeys, phone verification, report/block, moderation queue, rate limits และ pre-send protection.
2. **เลือกระดับ verification เป็น tier ไม่ใช่ข้อบังคับเดียวสำหรับทุกคน.** เริ่ม photo/video verification เพื่อ friction ต่ำ แล้วบังคับ ID+liveness สำหรับ action หรือ risk tier ที่สูงขึ้นตามนโยบายที่ผ่านการทบทวน.
3. **ทำ matching แบบ rules + transparent score ก่อน.** ระบบนี้ควรบันทึกเหตุผลและทดสอบได้; ค่อยเพิ่ม ML หลังมีข้อมูลและทีม monitor fairness.
4. **ใช้ LLM เพื่อช่วย “เตือนและ triage” ไม่ใช่ลงโทษอัตโนมัติ.** ใช้ structured output, policy engine, thresholds, human review, appeal และ localized evaluation.
5. **แยกเว็บและแอปมือถือเป็นสอง client ที่ใช้ backend เดียวกัน.** ทำเว็บให้ validation ได้เร็ว แล้วสร้าง Expo client สำหรับ iOS/Android เมื่อ flow หลักนิ่ง.
6. **อย่าเก็บบัตรประชาชน/เซลฟี่ใน SafeMatch.** ให้ KYC provider handle capture แล้วระบบเก็บเพียง reference/outcome ที่ตรวจสอบ callback ได้.

## References

[1]: https://consumer.ftc.gov/articles/what-know-about-romance-scams "FTC — What To Know About Romance Scams"
[2]: https://www.help.tinder.com/hc/en-us/articles/360034941812-Photo-Verification "Tinder — Photo Verification"
[3]: https://pages.nist.gov/800-63-3-Implementation-Resources/63A/verification/ "NIST SP 800-63A — Identity Verification"
[4]: https://fidoalliance.org/passkeys/ "FIDO Alliance — Passkeys"
[5]: https://safety.bumble.com/en_US "Bumble — Safety Centre"
[6]: https://www.nist.gov/itl/ai-risk-management-framework "NIST — AI Risk Management Framework"
[7]: https://c2pa.org/ "C2PA — Verifying Media Content Sources"
[8]: https://genai.owasp.org/llmrisk/llm01-prompt-injection/ "OWASP — LLM01:2025 Prompt Injection"
