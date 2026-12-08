/**
 * Built-in demo content, used when EXPO_PUBLIC_API_URL is not set, so every
 * screen can be built and tried before the dashboard is online.
 * Photos are placeholders from picsum.photos.
 */
import type { Post, SocialLink, University } from "./types";

const img = (seed: string, w = 800, h = 520) => `https://picsum.photos/seed/cc-${seed}/${w}/${h}`;

export const sampleUniversities: University[] = [
  { id: "1", name: "University of Nairobi", shortName: "UoN", city: "Nairobi" },
  { id: "2", name: "Kenyatta University", shortName: "KU", city: "Nairobi" },
  { id: "3", name: "Jomo Kenyatta University of Agriculture and Technology", shortName: "JKUAT", city: "Juja" },
  { id: "4", name: "Strathmore University", shortName: "Strathmore", city: "Nairobi" },
  { id: "5", name: "Moi University", shortName: "MU", city: "Eldoret" },
  { id: "6", name: "Egerton University", shortName: "Egerton", city: "Njoro" },
  { id: "7", name: "Maseno University", shortName: "Maseno", city: "Maseno" },
  { id: "8", name: "Technical University of Kenya", shortName: "TUK", city: "Nairobi" },
  { id: "9", name: "Mount Kenya University", shortName: "MKU", city: "Thika" },
  { id: "10", name: "United States International University – Africa", shortName: "USIU-A", city: "Nairobi" },
];

const [uon, ku, jkuat, strath] = sampleUniversities;

const day = 86_400_000;
const at = (daysFromNow: number, hour = 9) => {
  const d = new Date(Date.now() + daysFromNow * day);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
};

const LOREM =
  "Students across the country came together this week for one of the biggest campus gatherings of the year. Organisers say the turnout exceeded expectations, with sessions running late into the evening.\n\nThe student council thanked volunteers and promised more activities next semester. Students who missed out can catch highlights on the Campus Connect Media page.";

export const samplePosts: Post[] = [
  // ── News ──
  { id: "n1", type: "news", title: "UoN students win national hackathon with farm-tech app", summary: "A team of 4 computer science students beat 60 teams.", body: LOREM, imageUrl: img("n1"), category: "tech", university: uon, authorName: "Campus Connect", featured: true, publishedAt: at(-1) },
  { id: "n2", type: "news", title: "KU Lions storm into inter-university rugby final", summary: "A late try sealed a 21–17 win over JKUAT.", body: LOREM, imageUrl: img("n2"), category: "sports", university: ku, authorName: "Sports Desk", featured: true, publishedAt: at(-2) },
  { id: "n3", type: "news", title: "HELB opens second-semester loan applications", summary: "Apply before the end of the month to avoid delays.", body: LOREM, imageUrl: img("n3"), category: "education", university: null, authorName: "Campus Connect", featured: true, publishedAt: at(-2) },
  { id: "n4", type: "news", title: "Student council elections set for next month", summary: "Nominations open on Monday.", body: LOREM, imageUrl: img("n4"), category: "politics", university: jkuat, authorName: "JKUAT News", publishedAt: at(-3) },
  { id: "n5", type: "news", title: "New 24-hour library wing opens at Strathmore", summary: "Extra study space ahead of exams.", body: LOREM, imageUrl: img("n5"), category: "campus", university: strath, authorName: "Strathmore Press", publishedAt: at(-4) },
  { id: "n6", type: "news", title: "Campus comedy night sells out in two hours", summary: "Organisers promise a second show.", body: LOREM, imageUrl: img("n6"), category: "entertainment", university: uon, authorName: "Campus Connect", publishedAt: at(-5) },

  // ── Events ──
  { id: "e1", type: "events", title: "Innovation & Technology Summit", summary: "Talks, demos and a startup pitch competition.", body: LOREM, imageUrl: img("e1"), category: "technology", university: uon, venue: "University of Nairobi, Taifa Hall", startsAt: at(2, 9), endsAt: at(2, 17), registerUrl: "https://example.com", featured: true },
  { id: "e2", type: "events", title: "Inter-University Football Tournament", summary: "16 universities, one trophy.", body: LOREM, imageUrl: img("e2"), category: "sports", university: ku, venue: "Kenyatta University Grounds", startsAt: at(4, 14), endsAt: at(4, 18) },
  { id: "e3", type: "events", title: "Annual Cultural Festival", summary: "Food, music and dance from across Kenya.", body: LOREM, imageUrl: img("e3"), category: "culture", university: jkuat, venue: "JKUAT Main Campus", startsAt: at(8, 10), endsAt: at(8, 18) },
  { id: "e4", type: "events", title: "Career Fair 2026", summary: "Meet 40+ employers hiring graduates and interns.", body: LOREM, imageUrl: img("e4"), category: "career", university: null, venue: "KICC, Nairobi", startsAt: at(12, 9), endsAt: at(12, 16) },
  { id: "e5", type: "events", title: "Research Week Poster Session", summary: "Final-year projects on show.", body: LOREM, imageUrl: img("e5"), category: "academic", university: strath, venue: "Strathmore Auditorium", startsAt: at(15, 11) },

  // ── Opportunities ──
  { id: "o1", type: "opportunities", title: "Equity Leaders Program Scholarship", summary: "Full university scholarship plus mentorship.", body: LOREM, kind: "scholarship", organisation: "Equity Group Foundation", deadline: at(20), amount: "Fully funded", winners: 50, location: "Kenya", applyUrl: "https://example.com", featured: true, imageUrl: img("o1"), publishedAt: at(-2) },
  { id: "o2", type: "opportunities", title: "Software Engineering Internship", summary: "3-month paid internship for 3rd and 4th years.", body: LOREM, kind: "internship", organisation: "Safaricom PLC", deadline: at(10), amount: "KSh 25,000 / month", location: "Nairobi", applyUrl: "https://example.com", featured: true, imageUrl: img("o2"), publishedAt: at(-1) },
  { id: "o3", type: "opportunities", title: "Graduate Trainee – Finance", summary: "12-month rotation across finance teams.", body: LOREM, kind: "job", organisation: "KCB Group", deadline: at(25), location: "Nairobi", applyUrl: "https://example.com", imageUrl: img("o3"), publishedAt: at(-3) },
  { id: "o4", type: "opportunities", title: "Mastercard Foundation Scholars Program", summary: "Undergraduate and master's scholarships.", body: LOREM, kind: "scholarship", organisation: "Mastercard Foundation", deadline: at(40), amount: "Fully funded", winners: 100, location: "Africa", applyUrl: "https://example.com", imageUrl: img("o4"), publishedAt: at(-4) },
  { id: "o5", type: "opportunities", title: "Campus Brand Ambassador", summary: "Part-time role for outgoing students.", body: LOREM, kind: "job", organisation: "Campus Connect", deadline: at(14), amount: "KSh 8,000 / month", location: "Any campus", applyUrl: "https://example.com", imageUrl: img("o5"), university: ku, publishedAt: at(-5) },

  // ── Articles ──
  { id: "a1", type: "articles", title: "How I balance a side hustle with a full course load", summary: "Lessons from two years of selling smocha on campus.", body: LOREM, imageUrl: img("a1"), category: "lifestyle", university: ku, authorName: "Wanjiru Kamau", authorYear: "3rd year, Commerce", publishedAt: at(-1) },
  { id: "a2", type: "articles", title: "Why every student should learn basic coding", summary: "It's not just for computer science majors.", body: LOREM, imageUrl: img("a2"), category: "opinion", university: uon, authorName: "Brian Otieno", authorYear: "4th year, Computer Science", publishedAt: at(-2) },
  { id: "a3", type: "articles", title: "Inside the campus band scene", summary: "Meet the students making Nairobi's next big sound.", body: LOREM, imageUrl: img("a3"), category: "arts", university: strath, authorName: "Aisha Mohamed", authorYear: "2nd year, Journalism", publishedAt: at(-3) },
  { id: "a4", type: "articles", title: "What the new research funding means for you", summary: "A plain-language guide.", body: LOREM, imageUrl: img("a4"), category: "science", university: jkuat, authorName: "Kevin Mwangi", authorYear: "Masters, Biotechnology", publishedAt: at(-6) },

  // ── Marketplace ──
  { id: "l1", type: "listings", title: "Graphic Design Services", summary: "Posters, logos and CVs. Fast turnaround.", body: "Message me on WhatsApp with what you need.", imageUrl: img("l1", 600, 600), kind: "service", price: 300, priceFrom: true, location: "Nairobi", contactPhone: "+254700000001", whatsapp: true, university: uon, authorName: "Mercy A." },
  { id: "l2", type: "listings", title: "Philips Portable Radio", summary: "Barely used, works perfectly.", body: "Pick up at KU main gate.", imageUrl: img("l2", 600, 600), kind: "product", price: 800, location: "Nairobi", contactPhone: "+254700000002", whatsapp: true, university: ku, authorName: "James K." },
  { id: "l3", type: "listings", title: "Calculus & Linear Algebra Textbooks", summary: "Two books, good condition.", imageUrl: img("l3", 600, 600), kind: "product", price: 1200, location: "Juja", contactPhone: "+254700000003", whatsapp: true, university: jkuat, authorName: "Peter N." },
  { id: "l4", type: "listings", title: "Mama Ken's Kitchen", summary: "Affordable lunch delivered to hostels.", imageUrl: img("l4", 600, 600), kind: "business", price: 150, priceFrom: true, location: "Juja", contactPhone: "+254700000004", whatsapp: true, university: jkuat, authorName: "Mama Ken" },
  { id: "l5", type: "listings", title: "Laptop Repairs", summary: "Screens, batteries, software.", imageUrl: img("l5", 600, 600), kind: "service", price: 500, priceFrom: true, location: "Nairobi", contactPhone: "+254700000005", whatsapp: false, university: strath, authorName: "TechFix" },
  { id: "l6", type: "listings", title: "Single room near campus", summary: "Available from next month. Water included.", imageUrl: img("l6", 600, 600), kind: "product", price: 6500, location: "Kahawa", contactPhone: "+254700000006", whatsapp: true, university: ku, authorName: "Landlord" },

  // ── Media ──
  { id: "m1", type: "media-items", title: "Life at Campus: Student Voices", summary: "Students share what campus life is really like.", kind: "video", platform: "youtube", url: "https://www.youtube.com/", duration: "12:45", imageUrl: img("m1"), featured: true, publishedAt: at(-1) },
  { id: "m2", type: "media-items", title: "The Campus Conversation", summary: "Career tips, job opportunities and student success stories.", kind: "podcast", platform: "spotify", url: "https://open.spotify.com/", duration: "32 min", imageUrl: img("m2"), publishedAt: at(-2) },
  { id: "m3", type: "media-items", title: "Tech Talk: AI and the Future", summary: "How AI is shaping our world and careers.", kind: "podcast", platform: "spotify", url: "https://open.spotify.com/", duration: "28 min", imageUrl: img("m3"), publishedAt: at(-3) },
  { id: "m4", type: "media-items", title: "Making Friends at University", kind: "video", platform: "tiktok", url: "https://www.tiktok.com/", duration: "0:58", imageUrl: img("m4"), publishedAt: at(-3) },
  { id: "m5", type: "media-items", title: "Entrepreneurship Among Students", kind: "video", platform: "youtube", url: "https://www.youtube.com/", duration: "15:30", imageUrl: img("m5"), publishedAt: at(-4) },
  { id: "m6", type: "media-items", title: "From Hostel to Startup: Amina's Story", summary: "How a 3rd-year student built a delivery business.", kind: "story", platform: "youtube", url: "https://www.youtube.com/", duration: "8:10", imageUrl: img("m6"), publishedAt: at(-5) },
];

export const sampleSocialLinks: SocialLink[] = [
  { platform: "youtube", handle: "@campusconnectke", url: "https://www.youtube.com/" },
  { platform: "tiktok", handle: "@campusconnectke", url: "https://www.tiktok.com/" },
  { platform: "instagram", handle: "@campusconnectke", url: "https://www.instagram.com/" },
  { platform: "x", handle: "@CampusConnectKe", url: "https://x.com/" },
];
