import type { RouteLocationNormalizedLoaded } from 'vue-router'

// Адрес для возврата после входа (?redirect=/cart).
// Разрешены только адреса внутри сайта: «/cart» — да, «https://…» и «//…» — нет
export function getRedirectPath(route: RouteLocationNormalizedLoaded): string {
  const redirect = route.query.redirect
  if (typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')) {
    return redirect
  }
  return '/'
}
