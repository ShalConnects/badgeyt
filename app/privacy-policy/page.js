import LegalPage from '@/components/LegalPage'
import { legal } from '@/config/legal'

export const metadata = {
  title: 'Privacy Policy',
}

export default function PrivacyPolicyPage() {
  return <LegalPage doc={legal.privacy} />
}
