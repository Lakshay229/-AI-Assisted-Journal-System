# ARCHITECTURE.md — ArvyaX Journal

## 1. How would you scale this to 100k users?


- **Load Balancer** (e.g., Nginx/AWS ALB) in front of multiple Express instances — the API is fully stateless so any node can handle any request.
- **Redis** for session caching and (most importantly) caching LLM analysis results.
- **Message Queue** (e.g., BullMQ + Redis) for LLM analysis — rather than calling Gemini synchronously, enqueue analysis jobs and return results asynchronously. This prevents LLM latency from blocking API responses.
- **Auto-scaling** (AWS ECS / Kubernetes) to spin up more backend containers under load.


## 2. How would you reduce LLM cost?

- **Caching** — the single biggest cost reduction. Never call the LLM twice for the same or similar text.
- **Semantic deduplication** — embed journal entries and compare cosine similarity; if a new entry is >90% similar to an already-analyzed one, reuse the cached result.
- **Prompt compression** — strip stop-words, limit text to 300 tokens before sending to the LLM. Shorter prompts = lower cost.
- **Rate limiting** — prevent abuse that would spike LLM usage unexpectedly.


## 3. How would you cache repeated analysis?

**Two-layer caching strategy:**

**Layer 1 — Persistent DB Cache (already implemented):**
- After the first LLM call, `emotion`, `keywords`, and `summary` are stored on the `JournalEntry` document in MongoDB.
- On subsequent `/analyze` calls with the same `entryId`, the cached results are returned instantly without calling Gemini.

**Layer 2 — Redis In-Memory Cache:**
- Cache `MD5(text) → analysis_result` in Redis with a 7-day TTL.
- On any `/analyze` request, check Redis first; only call Gemini on a cache miss.
- Identical or near-identical journal entries (e.g., "felt calm in the forest" repeated over days) return in <1ms.

**Layer 3 — Semantic Cache:**
- Use vector embeddings (e.g., `text-embedding-004`) to find semantically similar cached entries via a vector DB (Pinecone/pgvector).
- If similarity > threshold, return the matched result instead of calling the LLM.



## 4. How would you protect sensitive journal data?

**Access Control:**
-- Every API endpoint validates that the requesting user can only access their own `email` data — using JWT authentication middleware.
- Never expose raw MongoDB `_id` fields or internal document metadata.

**API Security:**
- Rate limiting (e.g., `express-rate-limit`) on `/analyze` to prevent LLM abuse.
- Input sanitization to prevent injection attacks.
- CORS configured to only allow the known frontend origin.