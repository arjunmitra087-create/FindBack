import { prisma } from "@/lib/prisma";

function calculateTokenOverlap(str1: string, str2: string): number {
  if (!str1 || !str2) return 0;
  
  const tokens1 = str1.toLowerCase().split(/\W+/).filter(t => t.length > 2);
  const tokens2 = str2.toLowerCase().split(/\W+/).filter(t => t.length > 2);
  
  if (tokens1.length === 0 || tokens2.length === 0) return 0;
  
  const set1 = new Set(tokens1);
  const set2 = new Set(tokens2);
  
  const intersection = new Set([...set1].filter(x => set2.has(x)));
  const minLen = Math.min(set1.size, set2.size);
  
  return minLen === 0 ? 0 : intersection.size / minLen;
}

export async function runSmartMatching(newItemId: string) {
  try {
    const newItem = await prisma.item.findUnique({ where: { id: newItemId } });
    if (!newItem) return;

    // Find candidates of the opposite type that are still OPEN
    const oppositeType = newItem.type === "LOST" ? "FOUND" : "LOST";
    const candidates = await prisma.item.findMany({
      where: {
        type: oppositeType,
        status: "OPEN",
      }
    });

    for (const candidate of candidates) {
      let score = 0;
      let reasons: string[] = [];

      // 1. Category (30%)
      if (newItem.category === candidate.category) {
        score += 30;
        reasons.push(`Same category (${newItem.category})`);
      }

      // 2. Name Similarity (30%)
      const nameOverlap = calculateTokenOverlap(newItem.name, candidate.name);
      if (nameOverlap > 0) {
        const nameScore = Math.round(nameOverlap * 30);
        score += nameScore;
        reasons.push(`Similar name (${nameScore}%)`);
      }

      // 3. Brand Match (15%)
      if (newItem.brand && candidate.brand && newItem.brand.toLowerCase() === candidate.brand.toLowerCase()) {
        score += 15;
        reasons.push(`Same brand (${newItem.brand})`);
      }

      // 4. Color Match (15%)
      if (newItem.color && candidate.color && newItem.color.toLowerCase() === candidate.color.toLowerCase()) {
        score += 15;
        reasons.push(`Same color (${newItem.color})`);
      }

      // 5. Description keywords overlap (10%)
      const descOverlap = calculateTokenOverlap(newItem.description, candidate.description);
      if (descOverlap > 0) {
        const descScore = Math.round(descOverlap * 10);
        score += descScore;
        reasons.push(`Similar descriptions`);
      }

      // If score is high enough, create a match
      if (score >= 50) {
        const lostItem = newItem.type === "LOST" ? newItem : candidate;
        const foundItem = newItem.type === "FOUND" ? newItem : candidate;

        // Check if match already exists to avoid duplicates
        const existingMatch = await prisma.match.findFirst({
          where: { lostItemId: lostItem.id, foundItemId: foundItem.id }
        });

        if (!existingMatch) {
          await prisma.match.create({
            data: {
              lostItemId: lostItem.id,
              foundItemId: foundItem.id,
              score,
              reason: reasons.join(", ")
            }
          });

          // Notify both users
          if (lostItem.userId !== foundItem.userId) { // Don't notify if user matched their own items
            await prisma.notification.createMany({
              data: [
                {
                  userId: lostItem.userId,
                  type: "MATCH_FOUND",
                  message: `Potential Match (${score}%) found for your lost item: ${lostItem.name}`,
                  link: `/item/${foundItem.id}`
                },
                {
                  userId: foundItem.userId,
                  type: "MATCH_FOUND",
                  message: `Your found item (${foundItem.name}) might belong to someone! (${score}% match)`,
                  link: `/item/${lostItem.id}`
                }
              ]
            });
          }
        }
      }
    }
  } catch (error) {
    console.error("Error running smart matching:", error);
  }
}
