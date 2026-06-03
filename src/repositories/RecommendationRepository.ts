import { BaseRepository } from "./BaseRepository";

export class RecommendationRepository extends BaseRepository {
  async createRecommendation(data: {
    title: string;
    description: string;
    priority: string;
    difficulty: string;
    impact: string;
    timeline: string;
    steps: string[];
  }) {
    return this.prisma.recommendation.create({
      data: {
        ...data,
        workspaceId: this.workspaceId,
      },
    });
  }

  async getRecommendations() {
    return this.prisma.recommendation.findMany({
      where: { workspaceId: this.workspaceId },
      orderBy: { createdAt: "desc" },
    });
  }

  async clearPreviousRecommendations() {
    return this.prisma.recommendation.deleteMany({
      where: { workspaceId: this.workspaceId, status: "PENDING" }
    });
  }
}
