// Seed data for Campus Life. Everything else is stored in the browser (localStorage),
// so the app works on Vercel with zero backend setup.

export const UNIVERSITIES = [
  { id: "gu", name: "Galgotias University", short: "GU", district: "Gautam Buddh Nagar", state: "Uttar Pradesh", students: 420, aura: 18400, color: "#7C5CFF" },
  { id: "su", name: "Sharda University", short: "SU", district: "Gautam Buddh Nagar", state: "Uttar Pradesh", students: 380, aura: 17100, color: "#FF5C8A" },
  { id: "bu", name: "Bennett University", short: "BU", district: "Gautam Buddh Nagar", state: "Uttar Pradesh", students: 260, aura: 13900, color: "#22C3A6" },
  { id: "aup", name: "Amity University Noida", short: "AUN", district: "Gautam Buddh Nagar", state: "Uttar Pradesh", students: 510, aura: 21200, color: "#FFB020" },
  { id: "akg", name: "AKGEC Ghaziabad", short: "AKG", district: "Ghaziabad", state: "Uttar Pradesh", students: 210, aura: 8800, color: "#4DA3FF" },
  { id: "kiet", name: "KIET Group of Institutions", short: "KIET", district: "Ghaziabad", state: "Uttar Pradesh", students: 240, aura: 10400, color: "#FF7A45" },
  { id: "luk", name: "University of Lucknow", short: "LU", district: "Lucknow", state: "Uttar Pradesh", students: 300, aura: 11800, color: "#A3E635" },
  { id: "dtu", name: "Delhi Technological University", short: "DTU", district: "North West Delhi", state: "Delhi", students: 350, aura: 19900, color: "#F43F5E" },
  { id: "ipu", name: "GGSIPU", short: "IPU", district: "South West Delhi", state: "Delhi", students: 330, aura: 14100, color: "#06B6D4" },
  { id: "jmi", name: "Jamia Millia Islamia", short: "JMI", district: "South East Delhi", state: "Delhi", students: 290, aura: 13300, color: "#10B981" },
  { id: "manipal", name: "Manipal University Jaipur", short: "MUJ", district: "Jaipur", state: "Rajasthan", students: 310, aura: 14800, color: "#E879F9" },
  { id: "vit", name: "VIT Vellore", short: "VIT", district: "Vellore", state: "Tamil Nadu", students: 600, aura: 27600, color: "#F59E0B" },
  { id: "srm", name: "SRM Chennai", short: "SRM", district: "Chengalpattu", state: "Tamil Nadu", students: 560, aura: 23900, color: "#3B82F6" },
  { id: "lpu", name: "Lovely Professional University", short: "LPU", district: "Kapurthala", state: "Punjab", students: 640, aura: 25200, color: "#FB7185" },
];

export const uniById = (id) => UNIVERSITIES.find((u) => u.id === id);

export const SEED_USERS = [
  { id: "u1", name: "Devansh Ojha", username: "ojha", uni: "gu", course: "B.Tech", year: "3rd", aura: 340 },
  { id: "u2", name: "Rudra Sharma", username: "rudra001", uni: "gu", course: "B.Tech", year: "2nd", aura: 210 },
  { id: "u3", name: "Asmit Patel", username: "asmit", uni: "gu", course: "B.Tech", year: "3rd", aura: 150 },
  { id: "u4", name: "Priya Verma", username: "priyav", uni: "su", course: "BBA", year: "2nd", aura: 390 },
  { id: "u5", name: "Kabir Mehta", username: "kabir.codes", uni: "bu", course: "B.Tech", year: "4th", aura: 520 },
  { id: "u6", name: "Ananya Rao", username: "ananya", uni: "aup", course: "B.Des", year: "3rd", aura: 460 },
  { id: "u7", name: "Ishaan Gupta", username: "ishaan", uni: "dtu", course: "B.Tech", year: "3rd", aura: 610 },
  { id: "u8", name: "Sana Khan", username: "sana.k", uni: "jmi", course: "BA", year: "2nd", aura: 280 },
  { id: "u9", name: "Arjun Nair", username: "arjun", uni: "vit", course: "B.Tech", year: "4th", aura: 700 },
  { id: "u10", name: "Meera Joshi", username: "meera", uni: "gu", course: "BCA", year: "1st", aura: 120 },
];

const h = 3600 * 1000;
export const SEED_POSTS = [
  { id: "p1", author: "u7", text: "DTU just took the #CodeClash round 2 lead 🔥 Galgotias, you're next.", tags: ["CodeClash"], time: Date.now() - 2 * h, likes: ["u9", "u5"], comments: [{ by: "u1", text: "See you in the finals 😤" }] },
  { id: "p2", author: "u1", text: "Spent 6 months building this. Let's see where it lands 🙏 #dreamBig", tags: ["dreamBig"], time: Date.now() - 5 * h, likes: ["u2", "u3", "u10"], comments: [] },
  { id: "p3", author: "u4", text: "Sharda fest lineup is out! Inter-uni dance battle registrations open now 💃", tags: ["fest", "dance"], time: Date.now() - 9 * h, likes: ["u6"], comments: [] },
  { id: "p4", author: "u9", text: "VIT is #1 in India this season. Who's coming for the crown? 👑", tags: ["season3"], time: Date.now() - 20 * h, likes: ["u7", "u5", "u6", "u4"], comments: [{ by: "u7", text: "DTU says hi" }] },
  { id: "p5", author: "u5", text: "Looking for 2 teammates from any campus for the Smart India Hackathon. DM me!", tags: ["hackathon", "teamup"], time: Date.now() - 26 * h, likes: ["u1"], comments: [] },
];

export const CHALLENGES = [
  { id: "c1", title: "CodeClash: Inter-University DSA Battle", type: "Coding", level: "State", reward: 50, prize: "₹25,000 + internships", sponsor: "TechCorp", ends: Date.now() + 3 * 24 * h, teams: 42 },
  { id: "c2", title: "Campus Lens: Best Campus Photo", type: "Photography", level: "National", reward: 30, prize: "Sony camera", sponsor: "LensHub", ends: Date.now() + 6 * 24 * h, teams: 318 },
  { id: "c3", title: "Debate Dangal", type: "Debate", level: "District", reward: 40, prize: "Trophy + ₹10,000", sponsor: "Campus Life", ends: Date.now() + 2 * 24 * h, teams: 16 },
  { id: "c4", title: "BGMI Campus Cup", type: "Esports", level: "State", reward: 35, prize: "₹50,000 pool", sponsor: "GameOn", ends: Date.now() + 9 * 24 * h, teams: 128 },
  { id: "c5", title: "Startup Pitch Arena", type: "Business", level: "National", reward: 60, prize: "₹1,00,000 seed grant", sponsor: "VentureX", ends: Date.now() + 14 * 24 * h, teams: 74 },
];

export const AURA_RULES = [
  ["Post something", 2],
  ["Get a like from another campus", 2],
  ["Get a like from your campus", 1],
  ["Join a challenge", 5],
  ["Verified challenge win", "+ reward"],
  ["Add a verified achievement", 15],
];

export const levelFromAura = (a) => Math.floor(a / 100) + 1;
