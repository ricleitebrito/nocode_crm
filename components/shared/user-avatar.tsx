import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn, getInitials } from "@/lib/utils"
import type { Profile } from "@/types/domain"

type UserAvatarProps = {
  user: Pick<Profile, "full_name" | "avatar_url">
  className?: string
}

/** Avatar com foto ou iniciais. Decorativo: o nome deve aparecer ao lado ou no `aria-label`. */
export function UserAvatar({ user, className }: UserAvatarProps) {
  return (
    <Avatar className={cn("size-6", className)}>
      {user.avatar_url && <AvatarImage src={user.avatar_url} alt="" />}
      <AvatarFallback className="bg-primary/15 text-[0.625rem] font-medium text-foreground">
        {getInitials(user.full_name)}
      </AvatarFallback>
    </Avatar>
  )
}
