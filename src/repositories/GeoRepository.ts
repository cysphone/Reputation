import { BaseRepository } from "./BaseRepository";

export class GeoRepository extends BaseRepository {
  async createMetrics(data: {
    geoScore: number;
    aeoScore: number;
    citationReadinessScore: number;
    aiRetrievalScore: number;
  }) {
    return this.prisma.geoMetrics.create({
      data: {
        ...data,
        workspaceId: this.workspaceId,
      },
    });
  }

  async getLatestMetrics() {
    return this.prisma.geoMetrics.findFirst({
      where: { workspaceId: this.workspaceId },
      orderBy: { createdAt: "desc" },
    });
  }

  async getMetricsHistory(limit: number = 6) {
    return this.prisma.geoMetrics.findMany({
      where: { workspaceId: this.workspaceId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  }
}
