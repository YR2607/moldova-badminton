export function confirmDelete(what: string) {
  return window.confirm(`Удалить «${what}»? Отменить это будет нельзя.`)
}
