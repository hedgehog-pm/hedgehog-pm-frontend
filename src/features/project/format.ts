import dayjs from 'dayjs'
import 'dayjs/locale/ru'

export function formatDate(value?:string|null, withTime=false) {
  if (!value) return '—'
  const date=dayjs(value).locale('ru')
  const pattern=date.year()===dayjs().year() ? 'D MMM' : 'D MMM YYYY'
  return date.isValid() ? date.format(pattern + (withTime?' · HH:mm':'')) : '—'
}
export function duration(seconds:number) {
  const h=Math.floor(seconds/3600), m=Math.floor(seconds%3600/60), s=seconds%60
  return [h && h+' ч',m && m+' мин',s && s+' с'].filter(Boolean).join(' ') || '0 мин'
}
export function dateTimeInput(value?:string) {
  return dayjs(value).format('YYYY-MM-DDTHH:mm:ss')
}
