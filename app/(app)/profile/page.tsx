import { Suspense } from "react";
import { ProfileScreen } from "@/components/profile-screen";

export const metadata = { title: "Profile · Delcal" };

export default function ProfilePage() {
  return (
    <Suspense>
      <ProfileScreen />
    </Suspense>
  );
}
