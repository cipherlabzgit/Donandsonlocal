import { LoginLandingExperience } from "@/components/auth/LoginLandingExperience";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default function HomePage() {
  return <LoginLandingExperience />;
}
