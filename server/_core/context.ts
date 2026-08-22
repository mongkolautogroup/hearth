import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import { getUser as getNetlifyIdentityUser } from "@netlify/identity";
import type { User } from "../../drizzle/schema";
import * as db from "../db";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;

  try {
    const identityUser = await getNetlifyIdentityUser();
    if (identityUser?.id) {
      await db.upsertUser({
        openId: identityUser.id,
        name: identityUser.name ?? null,
        email: identityUser.email ?? null,
        loginMethod: identityUser.provider ?? "email",
        lastSignedIn: new Date(),
      });
      user = (await db.getUserByOpenId(identityUser.id)) ?? null;
    }
  } catch (error) {
    // Authentication is optional for public procedures.
    user = null;
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
  };
}
