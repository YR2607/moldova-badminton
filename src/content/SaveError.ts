export class SaveError extends Error {
  status: number
  constructor(status: number) {
    super('save failed')
    this.status = status
  }
}
