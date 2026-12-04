import { getJobs } from "@/lib/jobs";

// Same 30-minute refresh as the page. Returns the filtered niche jobs as JSON.
export const revalidate = 1800;

export async function GET() {
  const data = await getJobs();
  return Response.json(data, {
    headers: { "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600" },
  });
}
