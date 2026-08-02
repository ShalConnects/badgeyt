import { redirect } from 'next/navigation'
import { appConfig } from '@/config/app'

export default function ThumbnailsRedirect() {
  redirect(appConfig.toolUrl)
}
