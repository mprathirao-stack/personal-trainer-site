// Everything the site says lives here: the trainer, her four disciplines, every class and its price,
// the class packs, the mixed packages and the FAQ. Pages, Markdown copies, llms.txt, JSON-LD and
// pricing.json are all built from this one file, so a price can never disagree between them.
//
// The trainer is fictional and every price is a sample.

export const site = {
  url: "https://trainer.mprathi.com",
  name: "Move with Ada",
  trainer: "Ada",
  city: "Chicago, IL",
  currency: "USD",
  description:
    "Ada is a personal trainer in Chicago who teaches dance, weight lifting, swimming and Pilates, in group classes, small groups and one-to-one sessions.",
  demoNote:
    "This is a demo site. Ada is a fictional trainer, and every price, class and schedule here is a sample.",
  updated: "2026-12-12",
} as const;

export type DisciplineId = "dance" | "strength" | "swim" | "pilates";

export type Discipline = {
  id: DisciplineId;
  /** Page path, e.g. /dance */
  path: string;
  name: string;
  /** One sentence for cards and meta descriptions. */
  summary: string;
  /** Two or three short paragraphs for the discipline's own page. */
  body: string[];
  goodFor: string[];
  bring: string[];
  /** Tailwind colour name defined in styles.css (@theme). */
  color: "dance" | "strength" | "swim" | "pilates";
};

export const disciplines: Discipline[] = [
  {
    id: "dance",
    path: "/dance",
    name: "Dance",
    summary: "High-energy dance cardio and choreography classes. No dance experience needed.",
    body: [
      "Dance Cardio is a 50-minute workout set to pop, Afrobeats and Bollywood tracks. Ada breaks each routine into short sections and repeats them, so you learn the moves while your heart rate stays up.",
      "Choreography Lab is slower and more technical. Each month the class learns one full routine and films it in the last session.",
      "Private lessons suit wedding first dances, auditions, or anyone who wants to learn faster one-to-one.",
    ],
    goodFor: ["Cardio fitness", "Coordination and rhythm", "People who find the gym boring"],
    bring: ["Trainers with a smooth sole", "Water", "Clothes you can move in"],
    color: "dance",
  },
  {
    id: "strength",
    path: "/weight-lifting",
    name: "Weight lifting",
    summary: "Barbell and dumbbell training in small groups or one-to-one, with your form checked on every lift.",
    body: [
      "Barbell Basics teaches the squat, deadlift, bench press and overhead press to groups of four, so Ada can watch every rep. Most people move on to heavier weights after six to eight sessions.",
      "Strength Circuit is a 45-minute dumbbell and kettlebell class for up to ten people, with a different plan each week.",
      "One-to-one personal training starts with a movement assessment and builds a programme around your goal, whether that is a first pull-up, a stronger back or a powerlifting meet.",
    ],
    goodFor: ["Building strength and muscle", "Bone density", "Learning to lift safely"],
    bring: ["Flat shoes", "Water", "A notebook or app to log your lifts"],
    color: "strength",
  },
  {
    id: "swim",
    path: "/swimming",
    name: "Swimming",
    summary: "Adult learn-to-swim lessons, stroke clinics and swim conditioning at a partner pool.",
    body: [
      "Adult learn-to-swim lessons are one-to-one and start in the shallow end. Ada has taught nervous swimmers of every age to float, breathe and swim their first length.",
      "Stroke clinics take four swimmers at a time and work on one stroke per session, with video so you can see your own technique.",
      "Swim Conditioning is a coached lane workout for people who can already swim 100 metres without stopping.",
    ],
    goodFor: ["Adults who never learned to swim", "Triathletes", "Low-impact cardio"],
    bring: ["Swimsuit and towel", "Goggles", "A swim cap if your hair is long"],
    color: "swim",
  },
  {
    id: "pilates",
    path: "/pilates",
    name: "Pilates",
    summary: "Mat Pilates classes and reformer sessions for core strength, posture and mobility.",
    body: [
      "Mat Pilates is a 50-minute class that works the deep core muscles, hips and back with slow, controlled movement. Every exercise has an easier and a harder version.",
      "Reformer Trio sessions use the reformer machine with three people at a time. The springs add resistance, so the same exercise can be gentle or very hard.",
      "Private reformer sessions are a good start after an injury or pregnancy, or if you want a programme built around you.",
    ],
    goodFor: ["Core strength and posture", "Recovering from injury", "Balancing out lifting or dance"],
    bring: ["Grip socks for the reformer", "Water", "Fitted clothes"],
    color: "pilates",
  },
];

export type Format = "Group class" | "Small group" | "One-to-one";

export type ClassType = {
  id: string;
  discipline: DisciplineId;
  name: string;
  format: Format;
  minutes: number;
  /** Most people in one session. */
  maxPeople: number;
  /** Drop-in price for one session, in whole dollars. */
  price: number;
  description: string;
};

export const classes: ClassType[] = [
  {
    id: "dance-cardio",
    discipline: "dance",
    name: "Dance Cardio",
    format: "Group class",
    minutes: 50,
    maxPeople: 16,
    price: 22,
    description: "A full-body cardio workout built from easy-to-follow dance routines.",
  },
  {
    id: "choreo-lab",
    discipline: "dance",
    name: "Choreography Lab",
    format: "Group class",
    minutes: 75,
    maxPeople: 12,
    price: 28,
    description: "Learn one complete routine a month, then film it together.",
  },
  {
    id: "dance-private",
    discipline: "dance",
    name: "Private dance lesson",
    format: "One-to-one",
    minutes: 60,
    maxPeople: 1,
    price: 85,
    description: "First dances, auditions, or learning at your own pace.",
  },
  {
    id: "barbell-basics",
    discipline: "strength",
    name: "Barbell Basics",
    format: "Small group",
    minutes: 60,
    maxPeople: 4,
    price: 35,
    description: "Learn the four main barbell lifts with your form checked on every set.",
  },
  {
    id: "strength-circuit",
    discipline: "strength",
    name: "Strength Circuit",
    format: "Group class",
    minutes: 45,
    maxPeople: 10,
    price: 24,
    description: "Dumbbell and kettlebell circuits, with a new plan every week.",
  },
  {
    id: "personal-training",
    discipline: "strength",
    name: "Personal training",
    format: "One-to-one",
    minutes: 60,
    maxPeople: 1,
    price: 95,
    description: "A programme built around your goal, starting with a movement assessment.",
  },
  {
    id: "learn-to-swim",
    discipline: "swim",
    name: "Adult learn-to-swim",
    format: "One-to-one",
    minutes: 45,
    maxPeople: 1,
    price: 80,
    description: "From the shallow end to your first full length, at your own pace.",
  },
  {
    id: "stroke-clinic",
    discipline: "swim",
    name: "Stroke clinic",
    format: "Small group",
    minutes: 60,
    maxPeople: 4,
    price: 40,
    description: "One stroke per session, with video of your technique.",
  },
  {
    id: "swim-conditioning",
    discipline: "swim",
    name: "Swim Conditioning",
    format: "Group class",
    minutes: 45,
    maxPeople: 8,
    price: 26,
    description: "A coached lane workout for swimmers who can do 100 metres non-stop.",
  },
  {
    id: "mat-pilates",
    discipline: "pilates",
    name: "Mat Pilates",
    format: "Group class",
    minutes: 50,
    maxPeople: 14,
    price: 24,
    description: "Core, hips and back, with an easier and harder version of every move.",
  },
  {
    id: "reformer-trio",
    discipline: "pilates",
    name: "Reformer Trio",
    format: "Small group",
    minutes: 55,
    maxPeople: 3,
    price: 45,
    description: "Reformer machine sessions for three people at a time.",
  },
  {
    id: "reformer-private",
    discipline: "pilates",
    name: "Private reformer",
    format: "One-to-one",
    minutes: 55,
    maxPeople: 1,
    price: 90,
    description: "A reformer programme built around you, good after injury or pregnancy.",
  },
];

/** A bundle of sessions sold for one price. Its value and saving are worked out in pricing.ts. */
export type Bundle = {
  id: string;
  name: string;
  price: number;
  /** How long the sessions stay valid, e.g. "3 months" or "per month". */
  valid: string;
  items: { classId: string; count: number }[];
  /** Who it suits, one sentence. */
  forWho: string;
  badge?: string;
};

/** Packs of one class type. */
export const packs: Bundle[] = [
  {
    id: "dance-cardio-10",
    name: "Dance Cardio 10-pack",
    price: 189,
    valid: "3 months",
    items: [{ classId: "dance-cardio", count: 10 }],
    forWho: "You come to Dance Cardio about once a week.",
  },
  {
    id: "strength-circuit-10",
    name: "Strength Circuit 10-pack",
    price: 209,
    valid: "3 months",
    items: [{ classId: "strength-circuit", count: 10 }],
    forWho: "You like a group workout but want to lift.",
  },
  {
    id: "mat-pilates-10",
    name: "Mat Pilates 10-pack",
    price: 209,
    valid: "3 months",
    items: [{ classId: "mat-pilates", count: 10 }],
    forWho: "You want a steady weekly Pilates habit.",
  },
  {
    id: "reformer-trio-5",
    name: "Reformer Trio 5-pack",
    price: 205,
    valid: "2 months",
    items: [{ classId: "reformer-trio", count: 5 }],
    forWho: "You have tried a reformer session and want more.",
  },
  {
    id: "personal-training-5",
    name: "Personal training 5-pack",
    price: 440,
    valid: "2 months",
    items: [{ classId: "personal-training", count: 5 }],
    forWho: "You want a programme and someone to check your form.",
  },
  {
    id: "learn-to-swim-4",
    name: "Learn-to-swim 4-pack",
    price: 296,
    valid: "2 months",
    items: [{ classId: "learn-to-swim", count: 4 }],
    forWho: "You are starting from zero in the water.",
  },
];

/** Monthly packages that mix disciplines. */
export const packages: Bundle[] = [
  {
    id: "starter-month",
    name: "Starter month",
    price: 169,
    valid: "first month only",
    items: [
      { classId: "personal-training", count: 1 },
      { classId: "dance-cardio", count: 2 },
      { classId: "mat-pilates", count: 2 },
      { classId: "stroke-clinic", count: 1 },
    ],
    forWho: "You are new and want to try a bit of everything, starting with a one-to-one assessment.",
    badge: "New clients",
  },
  {
    id: "all-four",
    name: "All four",
    price: 159,
    valid: "per month",
    items: [
      { classId: "dance-cardio", count: 2 },
      { classId: "strength-circuit", count: 2 },
      { classId: "swim-conditioning", count: 2 },
      { classId: "mat-pilates", count: 2 },
    ],
    forWho: "You want variety: two group classes of each discipline every month.",
    badge: "Most popular",
  },
  {
    id: "land-and-water",
    name: "Land and water",
    price: 179,
    valid: "per month",
    items: [
      { classId: "strength-circuit", count: 4 },
      { classId: "swim-conditioning", count: 4 },
    ],
    forWho: "You are training for a triathlon or want strength plus low-impact cardio.",
  },
  {
    id: "dancers-body",
    name: "Dancer's body",
    price: 199,
    valid: "per month",
    items: [
      { classId: "dance-cardio", count: 4 },
      { classId: "mat-pilates", count: 4 },
      { classId: "barbell-basics", count: 2 },
    ],
    forWho: "You dance and want the core and leg strength to dance better.",
  },
  {
    id: "lift-and-lengthen",
    name: "Lift and lengthen",
    price: 349,
    valid: "per month",
    items: [
      { classId: "personal-training", count: 2 },
      { classId: "reformer-trio", count: 4 },
    ],
    forWho: "You want one-to-one coaching for lifting, balanced with reformer Pilates.",
  },
];

/** Unlimited group classes: every "Group class" format, not small groups or one-to-one. */
export const unlimited = {
  id: "unlimited-group",
  name: "Unlimited group classes",
  price: 229,
  valid: "per month",
  forWho: "You come three or more times a week.",
};

export const faqs: { q: string; a: string }[] = [
  {
    q: "Which option should I start with?",
    a: "If you are new, the Starter month. It begins with a one-to-one session where Ada assesses how you move, then you try dance, Pilates and a swim clinic before choosing a package.",
  },
  {
    q: "Do I need to be able to swim?",
    a: "No. Adult learn-to-swim lessons start in the shallow end. Stroke clinics and Swim Conditioning are for people who can already swim a length.",
  },
  {
    q: "Can I use a pack for a different class?",
    a: "A pack is for the class it names. Mixed packages cover several classes, and the unlimited membership covers every group class.",
  },
  {
    q: "What is the cancellation policy?",
    a: "Cancel at least 12 hours before a group class or 24 hours before a small-group or one-to-one session and the session goes back on your pack. Later cancellations use up the session.",
  },
  {
    q: "Can I pause a monthly package?",
    a: "Yes, once a year for up to a month, for travel or illness.",
  },
  {
    q: "Where are classes held?",
    a: "Dance, weight lifting and Pilates are at the studio in Chicago. Swimming is at a partner pool nearby. You get the address when you book.",
  },
];
