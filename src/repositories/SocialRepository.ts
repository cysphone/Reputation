import { BaseRepository } from "./BaseRepository";
import { Prisma } from "@prisma/client";

export class SocialRepository extends BaseRepository {
  async getProfiles() {
    return this.prisma.socialProfile.findMany({
      where: { workspaceId: this.workspaceId },
      include: {
        snapshots: {
          orderBy: { capturedAt: 'desc' },
          take: 1
        }
      }
    });
  }

  async getProfileByPlatform(platform: string) {
    return this.prisma.socialProfile.findFirst({
      where: { workspaceId: this.workspaceId, platform },
    });
  }

  async upsertProfile(platform: string, url: string, handle: string | null = null, isVerified: boolean = false) {
    const existing = await this.getProfileByPlatform(platform);
    if (existing) {
      return this.prisma.socialProfile.update({
        where: { id: existing.id },
        data: { url, handle, isVerified }
      });
    }
    return this.prisma.socialProfile.create({
      data: {
        workspaceId: this.workspaceId,
        platform,
        url,
        handle,
        isVerified
      }
    });
  }

  async createSnapshot(profileId: string, data: { followers?: number, following?: number, posts?: number, engagementRate?: number, platformData?: any }) {
    return this.prisma.socialSnapshot.create({
      data: {
        profileId,
        followers: data.followers || 0,
        following: data.following || 0,
        posts: data.posts || 0,
        engagementRate: data.engagementRate || 0,
        platformData: data.platformData ? data.platformData : undefined
      }
    });
  }

  async saveMetric(data: {
    overallScore: number;
    engagementScore: number;
    sentimentScore: number;
    authorityScore: number;
    consistencyScore: number;
    growthScore: number;
    postingScore: number;
    competitiveScore: number;
  }) {
    return this.prisma.socialMetric.create({
      data: {
        workspaceId: this.workspaceId,
        ...data
      }
    });
  }

  async getLatestMetric() {
    return this.prisma.socialMetric.findFirst({
      where: { workspaceId: this.workspaceId },
      orderBy: { calculatedAt: 'desc' }
    });
  }

  async saveRecommendations(recommendations: Array<{
    title: string;
    description: string;
    impactScore: number;
    priority: string;
    difficulty: string;
    timeline: string;
  }>) {
    // Optionally delete old pending recommendations first
    await this.prisma.socialRecommendation.deleteMany({
      where: { workspaceId: this.workspaceId, status: 'PENDING' }
    });

    return this.prisma.socialRecommendation.createMany({
      data: recommendations.map(r => ({
        workspaceId: this.workspaceId,
        ...r
      }))
    });
  }

  async getRecommendations() {
    return this.prisma.socialRecommendation.findMany({
      where: { workspaceId: this.workspaceId },
      orderBy: { impactScore: 'desc' },
      take: 10
    });
  }
}
