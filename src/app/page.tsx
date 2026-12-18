import { WaterMoonHomepage } from "@/components/home/WaterMoonHomepage";
import { getHomepagePayload } from "@/lib/templates/templateService";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const initialPayload = await getHomepagePayload();
  return <WaterMoonHomepage initialPayload={initialPayload} />;
}
