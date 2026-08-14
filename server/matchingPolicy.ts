export type MemberRole = "chooser" | "chosen";

export type MatchParticipant = {
  firstUserId: number;
  secondUserId: number;
};

type RecommendationProfile = {
  userId: number;
  memberRole: MemberRole | null;
  interests: string[] | null;
  languages: string[] | null;
  identityStatus: "unverified" | "pending" | "verified" | "limited";
  updatedAt: Date;
};

export function hasComplementaryRoles(first: MemberRole | null | undefined, second: MemberRole | null | undefined) {
  return Boolean(first && second && first !== second);
}

export function targetRoleFor(role: MemberRole): MemberRole {
  return role === "chooser" ? "chosen" : "chooser";
}

export function canAccessMatch(match: MatchParticipant | undefined, userId: number) {
  return Boolean(match && (match.firstUserId === userId || match.secondUserId === userId));
}

function overlapCount(left: string[] | null, right: string[] | null) {
  if (!left?.length || !right?.length) return 0;
  const rightSet = new Set(right.map(item => item.toLocaleLowerCase()));
  return left.filter(item => rightSet.has(item.toLocaleLowerCase())).length;
}

/**
 * Uses role eligibility first, then transparent profile signals. This is not a
 * prediction of relationship success; it only makes the recommendation order explainable.
 */
export function rankRoleBasedSuggestions<T extends RecommendationProfile>(
  viewer: Pick<RecommendationProfile, "memberRole" | "interests" | "languages">,
  candidates: T[],
  viewerUserId: number,
  limit: number
) {
  if (!viewer.memberRole) return [] as T[];
  const requiredRole = targetRoleFor(viewer.memberRole);
  return candidates
    .filter(candidate => candidate.userId !== viewerUserId && candidate.memberRole === requiredRole && candidate.identityStatus === "verified")
    .map(candidate => ({
      candidate,
      score: 100 + overlapCount(viewer.interests, candidate.interests) * 12 + overlapCount(viewer.languages, candidate.languages) * 4,
    }))
    .sort((left, right) => right.score - left.score || right.candidate.updatedAt.getTime() - left.candidate.updatedAt.getTime())
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}
