import type { LucideIcon } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

interface KpiCardProps {
  title: string
  value: string | number
  description?: string
  icon: LucideIcon
  badgeText?: string
  badgeVariant?: 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning'
  isLoading?: boolean
  className?: string
}

export function KpiCard({
  title,
  value,
  description,
  icon: Icon,
  badgeText,
  badgeVariant = 'secondary',
  isLoading = false,
  className,
}: KpiCardProps) {
  return (
    <Card className={cn('gap-3 py-5', className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1">
        <CardTitle className="text-muted-foreground text-sm font-medium">
          {title}
        </CardTitle>
        <div className="bg-muted flex size-8 items-center justify-center rounded-lg">
          <Icon className="text-foreground size-4" />
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-4 w-36" />
          </div>
        ) : (
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <div className="text-2xl font-bold tracking-tight">{value}</div>
              {badgeText ? (
                <Badge variant={badgeVariant}>{badgeText}</Badge>
              ) : null}
            </div>
            {description ? (
              <p className="text-muted-foreground text-xs">{description}</p>
            ) : null}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
