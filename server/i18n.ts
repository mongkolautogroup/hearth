export type ServerLanguage = "th" | "en" | "zh";

const messages = {
  profile_required: { th: "กรุณาสร้างโปรไฟล์และเลือกบทบาทก่อนเริ่มยืนยันตัวตน", en: "Complete your profile and choose a role before starting verification.", zh: "请先完善资料并选择角色，再开始身份验证。" },
  return_url: { th: "ลิงก์กลับจากการยืนยันต้องเป็นโดเมนเดียวกับแอป", en: "The verification return URL must use this application origin.", zh: "验证完成后的返回链接必须使用本应用的同一域名。" },
  own_profile: { th: "ไม่สามารถดำเนินการกับโปรไฟล์ของตนเองได้", en: "You cannot take this action on your own profile.", zh: "你无法对自己的资料执行此操作。" },
  incompatible_role: { th: "การจับคู่ต้องใช้บทบาท Chooser และ Chosen ที่ต่างกัน", en: "Matching requires complementary Chooser and Chosen roles.", zh: "配对需要互补的“选择者”和“被选择者”角色。" },
  match_forbidden: { th: "คุณไม่มีสิทธิ์เข้าถึงคู่ที่แมตช์นี้", en: "You do not have access to this match.", zh: "你无权访问此配对。" },
  match_blocked: { th: "ไม่สามารถส่งข้อความได้ เนื่องจากมีการบล็อกในคู่นี้", en: "Messaging is unavailable because this match has been blocked.", zh: "由于此配对已被屏蔽，无法发送消息。" },
  invalid_input: { th: "กรุณาตรวจสอบข้อมูลที่กรอกแล้วลองใหม่อีกครั้ง", en: "Please check the information you entered and try again.", zh: "请检查填写的信息后重试。" },
  unauthorized: { th: "กรุณาเข้าสู่ระบบเพื่อดำเนินการต่อ", en: "Please sign in to continue.", zh: "请登录后继续。" },
  admin_only: { th: "คุณไม่มีสิทธิ์เข้าถึงส่วนจัดการนี้", en: "You do not have permission to access this administrative area.", zh: "你无权访问此管理区域。" },
  internal_error: { th: "ระบบขัดข้องชั่วคราว โปรดลองอีกครั้ง", en: "Something went wrong. Please try again.", zh: "系统暂时出现问题，请重试。" },
  kyc_provider_unavailable: { th: "ยังไม่ได้ตั้งค่าผู้ให้บริการยืนยันตัวตนนี้", en: "This identity-verification provider is not configured.", zh: "尚未配置此身份验证服务商。" },
  kyc_callback_failed: { th: "ไม่สามารถตรวจสอบความถูกต้องของผลยืนยันตัวตนได้", en: "The identity-verification callback could not be authenticated.", zh: "无法验证身份验证回调的真实性。" },
  onboarding_required: { th: "กรุณาทำขั้นตอนเริ่มต้นและบันทึกการตั้งค่าความปลอดภัยก่อนใช้งานฟีเจอร์นี้", en: "Complete onboarding and save your safety settings before using this feature.", zh: "请先完成引导流程并保存安全设置，再使用此功能。" },
  message_rate_limited: { th: "ส่งข้อความเร็วเกินไป โปรดรอสักครู่แล้วลองใหม่", en: "You are sending messages too quickly. Please wait a moment and try again.", zh: "发送消息过快，请稍候再试。" },
} as const;

export function getRequestLanguage(request: { headers: Record<string, string | string[] | undefined> }): ServerLanguage {
  const value = request.headers["x-safematch-language"];
  const raw = Array.isArray(value) ? value[0] : value;
  return raw === "en" || raw === "zh" ? raw : "th";
}

export function getServerMessage(request: { headers: Record<string, string | string[] | undefined> }, key: keyof typeof messages) {
  return messages[key][getRequestLanguage(request)];
}
