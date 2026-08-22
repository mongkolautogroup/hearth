export type DemoProfile = {
  id: number;
  name: string;
  age: number;
  city: string;
  role: "Chooser" | "Chosen";
  intent: "Long-term" | "Meaningful dating" | "New connection";
  occupation: string;
  about: string;
  interests: string[];
  portrait: "coffee" | "city" | "atelier" | "courier";
};

export const demoPortraits = {
  coffee: "/manus-storage/source-05-coffee_ef5a04a2.webp",
  city: "/manus-storage/source-06-city_ff236e27.webp",
  atelier: "/manus-storage/source-01_d613d9d5.jpg",
  courier: "/manus-storage/source-08-courier_c5295035.png",
} as const;

// ทุกเรคคอร์ดคือ persona สมมติสำหรับการสาธิตผลิตภัณฑ์ ไม่ใช่สมาชิกจริง
export const demoProfiles: DemoProfile[] = [
  { id: 1, name: "พิมพ์ลภัส", age: 38, city: "Bangkok", role: "Chooser", intent: "Long-term", occupation: "Creative director", about: "ชอบบทสนทนาที่มีน้ำหนักและเช้าวันอาทิตย์ที่ไม่เร่งรีบ", interests: ["Design", "Coffee", "Museum"], portrait: "coffee" },
  { id: 2, name: "ธนา", age: 42, city: "Bangkok", role: "Chosen", intent: "Long-term", occupation: "Urban planner", about: "มองหาคนที่ชอบวางแผนทริปเล็ก ๆ และรับฟังกันจริง ๆ", interests: ["Architecture", "Cycling", "Jazz"], portrait: "courier" },
  { id: 3, name: "ลลิตา", age: 35, city: "Chiang Mai", role: "Chosen", intent: "Meaningful dating", occupation: "Brand strategist", about: "สนใจคนที่อ่อนโยนกับตัวเองและตั้งใจใช้ชีวิต", interests: ["Books", "Ceramics", "Food"], portrait: "city" },
  { id: 4, name: "กฤติน", age: 40, city: "Bangkok", role: "Chooser", intent: "Long-term", occupation: "Finance lead", about: "ทำงานจริงจัง แต่เชื่อว่าความสัมพันธ์ต้องมีพื้นที่ให้หัวเราะ", interests: ["Piano", "Travel", "Cooking"], portrait: "courier" },
  { id: 5, name: "ณิชา", age: 37, city: "Khon Kaen", role: "Chosen", intent: "New connection", occupation: "Physician", about: "ชอบมื้อเย็นที่คุยกันได้นานกว่าที่คิด", interests: ["Gardening", "Piano", "Wellness"], portrait: "atelier" },
  { id: 6, name: "อธิพัทธ์", age: 44, city: "Bangkok", role: "Chosen", intent: "Long-term", occupation: "Publishing editor", about: "วันดี ๆ สำหรับผมคือหนังสือดี อาหารดี และคนคุยดี", interests: ["Literature", "Film", "Home cooking"], portrait: "courier" },
  { id: 7, name: "เมษา", age: 33, city: "Phuket", role: "Chooser", intent: "Meaningful dating", occupation: "Hotel consultant", about: "รักทะเล ชอบเรียนรู้วัฒนธรรมใหม่ และสื่อสารอย่างตรงไปตรงมา", interests: ["Sea", "Languages", "Yoga"], portrait: "city" },
  { id: 8, name: "วรวิทย์", age: 39, city: "Bangkok", role: "Chosen", intent: "New connection", occupation: "Product manager", about: "ยินดีทำความรู้จักแบบค่อยเป็นค่อยไป โดยเคารพจังหวะกัน", interests: ["Tech", "Running", "Coffee"], portrait: "courier" },
  { id: 9, name: "อารยา", age: 41, city: "Chiang Rai", role: "Chooser", intent: "Long-term", occupation: "Landscape designer", about: "ชอบพื้นที่สีเขียว ความชัดเจน และคนที่รักษาคำพูด", interests: ["Nature", "Art", "Tea"], portrait: "atelier" },
  { id: 10, name: "ภาคิน", age: 36, city: "Pattaya", role: "Chosen", intent: "Meaningful dating", occupation: "Restaurant owner", about: "อยากเจอคนที่เปลี่ยนมื้อธรรมดาให้มีเรื่องเล่า", interests: ["Food", "Swimming", "Travel"], portrait: "courier" },
  { id: 11, name: "ชลธิชา", age: 45, city: "Bangkok", role: "Chosen", intent: "Long-term", occupation: "Legal counsel", about: "ชอบชีวิตที่มีระเบียบ แต่ไม่เคร่งจนลืมสนุก", interests: ["Classical music", "Walks", "Art"], portrait: "coffee" },
  { id: 12, name: "ภูมิ", age: 34, city: "Chiang Mai", role: "Chooser", intent: "New connection", occupation: "Documentary maker", about: "กำลังเก็บเรื่องราวดี ๆ ผ่านการเดินทางและการฟัง", interests: ["Film", "Photography", "Hiking"], portrait: "courier" },
  { id: 13, name: "กานต์พิชชา", age: 39, city: "Bangkok", role: "Chosen", intent: "Meaningful dating", occupation: "Sustainability consultant", about: "เชื่อในความสัมพันธ์ที่ทำให้เราเป็นตัวเองได้มากขึ้น", interests: ["Sustainability", "Plants", "Ceramics"], portrait: "city" },
  { id: 14, name: "นรินทร์", age: 43, city: "Nonthaburi", role: "Chooser", intent: "Long-term", occupation: "Architect", about: "มีความสุขกับบ้านที่อบอุ่นและการออกแบบชีวิตร่วมกัน", interests: ["Architecture", "Vinyl", "Cooking"], portrait: "courier" },
  { id: 15, name: "ศิริน", age: 32, city: "Bangkok", role: "Chosen", intent: "New connection", occupation: "Data analyst", about: "ชอบคนที่เล่าเรื่องสิ่งที่ตัวเองหลงใหลได้เป็นชั่วโมง", interests: ["Data", "Cafés", "Kayak"], portrait: "coffee" },
  { id: 16, name: "เจตน์", age: 38, city: "Ayutthaya", role: "Chooser", intent: "Meaningful dating", occupation: "Civil engineer", about: "ชอบความสัมพันธ์ที่ไม่ต้องรีบ แต่ไม่ปล่อยให้คลุมเครือ", interests: ["History", "Cycling", "Coffee"], portrait: "courier" },
  { id: 17, name: "ขวัญ", age: 40, city: "Bangkok", role: "Chosen", intent: "Long-term", occupation: "Interior designer", about: "ความสบายใจและการคุยกันอย่างให้เกียรติคือเรื่องสำคัญ", interests: ["Interiors", "Yoga", "Antiques"], portrait: "atelier" },
  { id: 18, name: "วิน", age: 35, city: "Chonburi", role: "Chooser", intent: "New connection", occupation: "Marketing director", about: "ชอบการออกแบบ เดินเล่น และร้านอาหารที่แสงสวย", interests: ["Design", "Food", "Running"], portrait: "courier" },
  { id: 19, name: "กมลวรรณ", age: 44, city: "Udon Thani", role: "Chooser", intent: "Long-term", occupation: "University lecturer", about: "รักการเรียนรู้และคนที่คุยเรื่องเล็ก ๆ ให้ลึกได้", interests: ["Lectures", "Books", "Travel"], portrait: "coffee" },
  { id: 20, name: "ธนกฤต", age: 31, city: "Bangkok", role: "Chosen", intent: "Meaningful dating", occupation: "UX researcher", about: "สนใจความคิดของคนมากกว่าคำตอบที่ดูดี", interests: ["UX", "Street food", "Road trips"], portrait: "courier" },
  { id: 21, name: "มินตรา", age: 36, city: "Phuket", role: "Chooser", intent: "New connection", occupation: "Marine biologist", about: "ชอบคนที่รักษาความอยากรู้อยากเห็นของตัวเองไว้", interests: ["Ocean", "Diving", "Books"], portrait: "city" },
  { id: 22, name: "รวิ", age: 45, city: "Bangkok", role: "Chosen", intent: "Long-term", occupation: "Gallery curator", about: "ชอบความนิ่งที่ไม่เงียบ และอารมณ์ขันที่ไม่ฝืน", interests: ["Art", "Wine-free dining", "Jazz"], portrait: "courier" },
  { id: 23, name: "ฟ้าใส", age: 34, city: "Chiang Mai", role: "Chosen", intent: "Meaningful dating", occupation: "Social-impact lead", about: "ใช้ชีวิตเรียบง่าย แต่ตั้งใจกับคนและสิ่งที่เลือก", interests: ["Community", "Gardening", "Documentary"], portrait: "atelier" },
  { id: 24, name: "นที", age: 41, city: "Bangkok", role: "Chooser", intent: "Long-term", occupation: "Airline manager", about: "ถึงทำงานเรื่องเวลา แต่ให้เวลากับคนสำคัญเสมอ", interests: ["Travel", "Guitar", "Photography"], portrait: "courier" },
  { id: 25, name: "Yuki", age: 38, city: "Bangkok", role: "Chosen", intent: "Meaningful dating", occupation: "Urban designer", about: "Appreciates clear communication, slow mornings, and good ramen.", interests: ["Cities", "Vinyl", "Cooking"], portrait: "coffee" },
  { id: 26, name: "Min-jun", age: 42, city: "Bangkok", role: "Chooser", intent: "Long-term", occupation: "Operations director", about: "Looking for a grounded person who values kindness and consistency.", interests: ["Hiking", "Coffee", "Cinema"], portrait: "courier" },
  { id: 27, name: "Anya", age: 37, city: "Bangkok", role: "Chooser", intent: "Long-term", occupation: "Cultural producer", about: "Enjoys thoughtful plans, live music, and taking care of people around her.", interests: ["Culture", "Music", "Travel"], portrait: "city" },
  { id: 28, name: "Ethan", age: 40, city: "Bangkok", role: "Chosen", intent: "Meaningful dating", occupation: "Education consultant", about: "A calm listener with a soft spot for local markets and long walks.", interests: ["Education", "Markets", "Walking"], portrait: "courier" },
  { id: 29, name: "Mali", age: 43, city: "Bangkok", role: "Chosen", intent: "Long-term", occupation: "Healthcare strategist", about: "Values emotional maturity, warm meals, and an honest conversation.", interests: ["Wellness", "Cooking", "Piano"], portrait: "atelier" },
  { id: 30, name: "Omar", age: 36, city: "Bangkok", role: "Chooser", intent: "New connection", occupation: "Design researcher", about: "Curious, intentional, and always happy to trade book recommendations.", interests: ["Research", "Books", "Design"], portrait: "courier" },
  { id: 31, name: "สุพิชญา", age: 31, city: "Bangkok", role: "Chooser", intent: "Meaningful dating", occupation: "Event producer", about: "ชอบเวลาที่คนสองคนตั้งใจฟังกันจริง ๆ", interests: ["Events", "Music", "Cafés"], portrait: "coffee" },
  { id: 32, name: "ปัญญา", age: 44, city: "Chiang Mai", role: "Chosen", intent: "Long-term", occupation: "Chef", about: "คิดว่าการทำอาหารให้กันคือภาษาหนึ่งของความใส่ใจ", interests: ["Cooking", "Markets", "Travel"], portrait: "courier" },
  { id: 33, name: "อิงฟ้า", age: 39, city: "Hua Hin", role: "Chosen", intent: "New connection", occupation: "HR leader", about: "ชอบความชัดเจน ความอบอุ่น และการใช้เวลาร่วมกันแบบไม่เร่ง", interests: ["Wellness", "Beach", "Books"], portrait: "city" },
  { id: 34, name: "ปาล์ม", age: 33, city: "Bangkok", role: "Chooser", intent: "Meaningful dating", occupation: "Software architect", about: "ชีวิตประจำวันมีโค้ดเยอะแล้ว จึงอยากคุยเรื่องอื่นที่มีความหมาย", interests: ["Tech", "Coffee", "Cycling"], portrait: "courier" },
  { id: 35, name: "เฌอแตม", age: 42, city: "Bangkok", role: "Chooser", intent: "Long-term", occupation: "Art therapist", about: "ชอบความอ่อนโยนที่มาพร้อมความรับผิดชอบ", interests: ["Art", "Mental wellness", "Nature"], portrait: "atelier" },
  { id: 36, name: "Arun", age: 39, city: "Bangkok", role: "Chosen", intent: "Long-term", occupation: "Investment analyst", about: "Steady, open-minded, and happiest around a table with good conversation.", interests: ["Finance", "Food", "Jazz"], portrait: "courier" },
  { id: 37, name: "ไอรดา", age: 45, city: "Nakhon Ratchasima", role: "Chosen", intent: "Meaningful dating", occupation: "Business owner", about: "พร้อมเริ่มต้นใหม่อย่างมีสติ และเชื่อในความสัมพันธ์ที่ปลอดภัย", interests: ["Business", "Gardening", "Travel"], portrait: "coffee" },
  { id: 38, name: "เดช", age: 37, city: "Bangkok", role: "Chooser", intent: "New connection", occupation: "Photographer", about: "สนใจคนที่มองเห็นรายละเอียดดี ๆ รอบตัวเหมือนกัน", interests: ["Photography", "Film", "Walks"], portrait: "courier" },
  { id: 39, name: "Faye", age: 35, city: "Bangkok", role: "Chooser", intent: "Long-term", occupation: "Communications lead", about: "Believes the best connection starts with being clear and being kind.", interests: ["Writing", "Culture", "Coffee"], portrait: "city" },
  { id: 40, name: "Daniel", age: 45, city: "Bangkok", role: "Chosen", intent: "Meaningful dating", occupation: "Hospitality advisor", about: "Enjoys a well-planned trip, a quiet home, and a sincere partner.", interests: ["Travel", "Food", "Architecture"], portrait: "courier" },
  { id: 41, name: "พราว", age: 32, city: "Chiang Mai", role: "Chosen", intent: "New connection", occupation: "Florist", about: "มองหาคนที่ใช้ชีวิตอย่างละเมียดและจริงใจกับความรู้สึก", interests: ["Flowers", "Baking", "Art"], portrait: "atelier" },
  { id: 42, name: "นนท์", age: 40, city: "Bangkok", role: "Chooser", intent: "Long-term", occupation: "Policy adviser", about: "ชอบเดินพิพิธภัณฑ์และคุยเรื่องอนาคตแบบมีความหวัง", interests: ["Policy", "Museums", "Running"], portrait: "courier" },
  { id: 43, name: "Linh", age: 36, city: "Bangkok", role: "Chooser", intent: "Meaningful dating", occupation: "Fashion buyer", about: "Drawn to people with a calm presence and a playful sense of humour.", interests: ["Fashion", "Markets", "Travel"], portrait: "coffee" },
  { id: 44, name: "Kofi", age: 41, city: "Bangkok", role: "Chosen", intent: "Long-term", occupation: "Supply-chain leader", about: "Values reliability, curiosity, and sharing everyday wins with someone special.", interests: ["Logistics", "Cooking", "Music"], portrait: "courier" },
  { id: 45, name: "ดาริน", age: 38, city: "Phuket", role: "Chosen", intent: "Meaningful dating", occupation: "Ocean conservationist", about: "มีความสุขกับความสัมพันธ์ที่มีเป้าหมายร่วมและพื้นที่ส่วนตัว", interests: ["Ocean", "Diving", "Reading"], portrait: "city" },
  { id: 46, name: "ปุณณ์", age: 34, city: "Bangkok", role: "Chooser", intent: "New connection", occupation: "Music producer", about: "ชอบมองหาดนตรีใหม่ ๆ และคนที่กล้าเป็นตัวเอง", interests: ["Music", "Vinyl", "Coffee"], portrait: "courier" },
  { id: 47, name: "วริน", age: 43, city: "Bangkok", role: "Chooser", intent: "Long-term", occupation: "CFO", about: "ให้ค่ากับการสื่อสารชัดเจน ความสม่ำเสมอ และวันหยุดที่ไม่ต้องแข่งกับเวลา", interests: ["Business", "Cooking", "Walks"], portrait: "atelier" },
  { id: 48, name: "Sora", age: 30, city: "Bangkok", role: "Chosen", intent: "Meaningful dating", occupation: "Language teacher", about: "Enjoys discovering a city slowly and connecting through everyday stories.", interests: ["Languages", "Books", "Cafés"], portrait: "coffee" },
  { id: 49, name: "พีระ", age: 45, city: "Chiang Mai", role: "Chosen", intent: "Long-term", occupation: "Museum director", about: "ชอบชีวิตเรียบง่าย มีรสนิยม และความสัมพันธ์ที่เติบโตไปด้วยกัน", interests: ["History", "Art", "Tea"], portrait: "courier" },
  { id: 50, name: "Maya", age: 37, city: "Bangkok", role: "Chooser", intent: "Long-term", occupation: "Leadership coach", about: "Looking for warmth, self-awareness, and a relationship built with care.", interests: ["Wellness", "Travel", "Design"], portrait: "city" },
];
