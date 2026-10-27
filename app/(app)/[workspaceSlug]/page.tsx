import { redirect } from "next/navigation"

export default function WorkspaceIndexPage({ params }: { params: { workspaceSlug: string } }) {
  redirect(`/${params.workspaceSlug}/dashboard`)
}
