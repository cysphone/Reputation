import { BaseRepository } from "./BaseRepository";
import { Prisma } from "@prisma/client";

export class SeoRepository extends BaseRepository {
  
  async getLatestMetrics() {
    return this.prisma.seoMetrics.findFirst({
      where: { workspaceId: this.workspaceId },
      orderBy: { createdAt: 'desc' }
    });
  }

  async getMetricsHistory(limit: number = 6) {
    return this.prisma.seoMetrics.findMany({
      where: { workspaceId: this.workspaceId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  async createMetrics(data: Omit<Prisma.SeoMetricsCreateInput, 'workspace'>) {
    return this.prisma.seoMetrics.create({
      data: {
        ...data,
        workspace: { connect: { id: this.workspaceId } }
      }
    });
  }
}
