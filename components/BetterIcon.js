import { 
  CheckCircle, 
  Clock, 
  Users, 
  TrendingUp, 
  Shield, 
  Zap, 
  CreditCard, 
  Database, 
  Mail, 
  Palette,
  ChevronDown,
  ChevronUp,
  Star,
  Heart,
  ArrowRight,
  Check,
  X,
  AlertCircle,
  Info,
  ExternalLink
} from 'lucide-react'

const iconMap = {
  'check-circle': CheckCircle,
  'clock': Clock,
  'users': Users,
  'trending-up': TrendingUp,
  'shield': Shield,
  'zap': Zap,
  'credit-card': CreditCard,
  'database': Database,
  'mail': Mail,
  'palette': Palette,
  'chevron-down': ChevronDown,
  'chevron-up': ChevronUp,
  'star': Star,
  'heart': Heart,
  'arrow-right': ArrowRight,
  'check': Check,
  'x': X,
  'alert-circle': AlertCircle,
  'info': Info,
  'external-link': ExternalLink
}

export default function BetterIcon({ name, className = '', ...props }) {
  const IconComponent = iconMap[name] || CheckCircle
  
  return <IconComponent className={className} {...props} />
}
