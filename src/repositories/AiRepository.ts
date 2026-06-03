import { BaseRepository } from "./BaseRepository";

export class AiRepository extends BaseRepository {
  async createMetrics(data: { score: number; totalMentions: number; sentiment: string }) {
    return this.prisma.aiVisibilityMetrics.create({
      data: {
        ...data,
        workspaceId: this.workspaceId,
      },
    });
  }

  async getLatestMetrics() {
    return this.prisma.aiVisibilityMetrics.findFirst({
      where: { workspaceId: this.workspaceId },
      orderBy: { createdAt: "desc" },
    });
  }

  async getMetricsHistory(limit: number = 6) {
    return this.prisma.aiVisibilityMetrics.findMany({
      where: { workspaceId: this.workspaceId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  }
}
