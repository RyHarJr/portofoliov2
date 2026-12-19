import type { Metadata } from "next"
import { cookies } from "next/headers"
import AdminDashboard from "@/components/admin/AdminDashboard"
import {
  ADMIN_SESSION_COOKIE,
  isAdminConfigured,
  verifyAdminSessionToken,
} from "@/lib/admin-auth"
import { getSiteContentWithMeta } from "@/lib/content-store"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Admin Studio",
  robots: {
    index: false,
    follow: false,
  },
}

export default async function AdminPage() {
  const cookieStore = await cookies()
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value
  const configured = isAdminConfigured()
  const authenticated = configured && verifyAdminSessionToken(token)

  if (!authenticated) {
    return (
      <AdminDashboard
        initialConfigured={configured}
        initialAuthenticated={false}
        initialContent={null}
        initialUpdatedAt={{}}
      />
    )
  }

  const { content, updatedAt } = getSiteContentWithMeta()

  return (
    <AdminDashboard
      initialConfigured={configured}
      initialAuthenticated={true}
      initialContent={content}
      initialUpdatedAt={updatedAt}
    />
  )
}

