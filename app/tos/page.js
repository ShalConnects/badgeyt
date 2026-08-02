import LegalPage from '@/components/LegalPage'
import { legal } from '@/config/legal'

export const metadata = {
  title: 'Terms of Service',
}

export default function TermsOfServicePage() {
  return <LegalPage doc={legal.terms} />
}
