import prisma from "@/lib/prisma/client";

/**
 * Base Repository pattern to ensure all database calls
 * are strictly scoped to the tenant (workspaceId)
 */
export class BaseRepository {
  protected prisma = prisma;
  protected workspaceId: string;

  constructor(workspaceId: string) {
    if (!workspaceId) {
      throw new Error("Workspace ID is required to instantiate a repository.");
    }
    this.workspaceId = workspaceId;
  }
}
