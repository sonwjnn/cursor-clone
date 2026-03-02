import { env } from "@cursor-clone/env/web";
import Firecrawl from "@mendable/firecrawl-js";

let _firecrawl: Firecrawl | null = null;

export function getFirecrawl(): Firecrawl {
  if (!_firecrawl) {
    if (!env.FIRECRAWL_API_KEY) {
      throw new Error(
        "FIRECRAWL_API_KEY is not set. Please set it in your environment variables."
      );
    }
    _firecrawl = new Firecrawl({ apiKey: env.FIRECRAWL_API_KEY });
  }
  return _firecrawl;
}
