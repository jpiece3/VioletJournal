export interface JournalEntry {
  id: string;
  title: string;
  date: string;
  excerpt: string;
  content: string;
  tags: string[];
  imageUrl?: string;
}

export const MOCK_ENTRIES: JournalEntry[] = [
  {
    id: "1",
    title: "First Smile",
    date: "2024-10-15",
    excerpt: "Today, just as the sun was setting, you looked right at me and smiled. It wasn't gas this time—it was real.",
    content: "Today, just as the sun was setting, you looked right at me and smiled. It wasn't gas this time—it was real. Your eyes crinkled at the corners, and for a moment, the whole world stopped. I managed to capture a blurry photo, but the memory is etched in my mind forever.",
    tags: ["milestone", "joy"],
    imageUrl: "https://images.unsplash.com/photo-1519689680058-324335c77eba?q=80&w=2070&auto=format&fit=crop"
  },
  {
    id: "2",
    title: "Sleepy Afternoon",
    date: "2024-10-18",
    excerpt: "The house is quiet. The only sound is the rhythmic hum of the white noise machine and your soft breathing.",
    content: "The house is quiet. The only sound is the rhythmic hum of the white noise machine and your soft breathing. You're fast asleep in the bassinet, arms thrown up over your head in that surrender pose all babies do. It's these peaceful moments that I cherish the most.",
    tags: ["sleep", "peace"],
  },
  {
    id: "3",
    title: "Meeting Grandma",
    date: "2024-10-22",
    excerpt: "Grandma arrived today with a suitcase full of knitted cardigans. Her face when she held you was pure magic.",
    content: "Grandma arrived today with a suitcase full of knitted cardigans. Her face when she held you was pure magic. She whispered stories about when I was a baby, tracing your tiny fingers with her own. Generational love is a powerful thing.",
    tags: ["family", "love"],
    imageUrl: "https://images.unsplash.com/photo-1529634806980-85c3dd6d34ac?q=80&w=2076&auto=format&fit=crop"
  },
  {
    id: "4",
    title: "Tiny Toes",
    date: "2024-10-25",
    excerpt: "I spent ten minutes just counting your toes today. They are impossibly small, like little pearls.",
    content: "I spent ten minutes just counting your toes today. They are impossibly small, like little pearls. You wiggle them constantly when you're happy. I wonder where these feet will take you one day?",
    tags: ["details", "wonder"],
  },
  {
    id: "5",
    title: "The Park Walk",
    date: "2024-11-02",
    excerpt: "First outing in the stroller. The autumn leaves were crunching under the wheels.",
    content: "First outing in the stroller. The autumn leaves were crunching under the wheels. You slept through most of it, but woke up just as a gentle breeze brushed your cheek. You seemed fascinated by the swaying branches above.",
    tags: ["nature", "firsts"],
    imageUrl: "https://images.unsplash.com/photo-1504198458649-3128b932f49e?q=80&w=2574&auto=format&fit=crop"
  },
  {
    id: "6",
    title: "Bath Time Giggles",
    date: "2024-11-05",
    excerpt: "Water splashing everywhere. You've discovered that kicking makes big splashes.",
    content: "Water splashing everywhere. You've discovered that kicking makes big splashes. The bathroom floor was soaked, but your laughter was worth every towel. Wrapped you up like a little burrito afterwards.",
    tags: ["fun", "routine"],
  },
  {
    id: "7",
    title: "Favorite Toy",
    date: "2024-11-10",
    excerpt: "You've chosen the soft bunny. You won't let go of its ear.",
    content: "You've chosen the soft bunny. You won't let go of its ear. It goes everywhere with us now. It's already getting that 'loved' look.",
    tags: ["toys", "favorites"],
    imageUrl: "https://images.unsplash.com/photo-1559739429-2c355269457d?q=80&w=2574&auto=format&fit=crop"
  },
  {
    id: "8",
    title: "A Tough Night",
    date: "2024-11-12",
    excerpt: "Teething perhaps? The stars were our only company at 3 AM.",
    content: "Teething perhaps? The stars were our only company at 3 AM. We rocked back and forth in the chair for hours. It's hard, but holding you close makes the sleeplessness bearable.",
    tags: ["challenges", "night"],
  }
];
