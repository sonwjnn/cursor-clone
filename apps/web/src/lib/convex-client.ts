import { env } from "@cursor-clone/env/web";
import { ConvexHttpClient } from "convex/browser";

export const convex = new ConvexHttpClient(env.VITE_CONVEX_URL!);
