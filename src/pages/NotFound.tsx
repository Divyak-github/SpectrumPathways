import { SITE } from '../config'
import Seo from '../components/Seo'

export default function NotFound() {
  return (
    <>
      <Seo title={`Page not found | ${SITE.name}`} description={`The page you requested could not be found on ${SITE.name}.`} path="/404" />
      <h1 className="font-display text-2xl">Page not found</h1>
    </>
  )
}
