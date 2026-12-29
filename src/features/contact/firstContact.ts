import { COMPANY } from '../../lib/constants'
import { BUSINESSES } from '../vitrine/vitrineModels'

/** O número que a Inftec atende pessoalmente. */
export const WHATSAPP = { display: '(21) 99923-2887', number: '5521999232887' } as const

/** `?assunto=` marca a opção de quem chega de outra página do site. */
export const SUBJECT_PARAM = 'assunto'

export const SUBJECTS = [
  { id: 'vitrine', label: 'Um site com os meus produtos (Vitrine)' },
  { id: 'salefast', label: 'Atender clientes com IA (SaleFast)' },
  { id: 'seo', label: 'Ser encontrado no Google (SEO)' },
  { id: 'ajuda', label: 'Ainda não sei, quero ajuda' },
] as const

export type SubjectId = (typeof SUBJECTS)[number]['id']

export const contactPath = (subject?: SubjectId) => (subject ? `/contato?${SUBJECT_PARAM}=${subject}` : '/contato')

export const readSubject = (params: URLSearchParams): SubjectId =>
  SUBJECTS.find(({ id }) => id === params.get(SUBJECT_PARAM))?.id ?? 'ajuda'

export const BUSINESS_OPTIONS = [...BUSINESSES.map(({ nome }) => nome), 'Outro negócio']

export type FirstContact = { name: string; business: string; subject: SubjectId; note: string }

export const whatsAppUrl = (text: string) => `https://wa.me/${WHATSAPP.number}?text=${encodeURIComponent(text)}`

/** O programa de e-mail abre com destinatário, assunto e texto preenchidos: nunca um e-mail vazio. */
export const firstContactEmailUrl = (contact: FirstContact) =>
  `mailto:${COMPANY.email}?subject=${encodeURIComponent(`Contato pelo site: ${contact.name.trim()}, ${contact.business}`)}&body=${encodeURIComponent(firstContactMessage(contact).replace(/\r?\n/g, '\r\n'))}`

/** A mensagem já diz quem é, o que vende e o que procura: quem responde não precisa perguntar de novo. */
export function firstContactMessage({ name, business, subject, note }: FirstContact): string {
  return [
    `Olá! Meu nome é ${name.trim()} e vim pelo site da Inftec.`,
    '',
    `Meu negócio: ${business}`,
    `O que eu procuro: ${SUBJECTS.find(({ id }) => id === subject)?.label}`,
    ...(note.trim() ? ['', note.trim()] : []),
  ].join('\n')
}
