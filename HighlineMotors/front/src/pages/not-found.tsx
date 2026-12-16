import { Link } from 'react-router-dom'
import { PixelCar } from '@/components/pixel/cars'
import { PageHeader } from '@/components/retro/page-header'
import { buttonVariants } from '@/components/ui/button'

export default function NotFoundPage() {
  return (
    <div>
      <PageHeader title="Wrong turn" subtitle="That page isn't on the lot." />
      <div className="flex max-w-xl flex-col items-start gap-6 bg-paper p-6 text-ink shadow-pixel">
        <PixelCar body="Sedan" color="Red" className="h-16 w-auto" />
        <p className="font-mono text-sm">The link may be old, or the record was removed.</p>
        <Link to="/dashboard" className={buttonVariants()}>
          Back to dashboard &gt;
        </Link>
      </div>
    </div>
  )
}
