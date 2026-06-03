import { BaseRepository } from "./BaseRepository";

export class CompetitorRepository extends BaseRepository {
  async createCompetitor(name: string, websiteUrl: string) {
    return this.prisma.competitor.create({
      data: {
        name,
        websiteUrl,
        workspaceId: this.workspaceId,
      },
    });
  }

  async createMetrics(competitorId: string, data: {
    seoAuthority: number;
    aiVisibility: number;
    geoScore: number;
    domainStrength: number;
    serpOwnership: number;
    backlinkStrength: number;
    contentAuthority: number;
  }) {
    return this.prisma.competitorMetrics.create({
      data: {
        ...data,
        competitorId,
      },
    });
  }

  async getCompetitorsWithLatestMetrics() {
    return this.prisma.competitor.findMany({
      where: { workspaceId: this.workspaceId },
      include: {
        metrics: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });
  }
}
