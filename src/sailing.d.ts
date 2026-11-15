declare module 'virtual:sailing-place-index' {
  export const regions: Readonly<Record<string, string>>
  export const cityCountries: Readonly<Record<string, string>>
  export const loaders: Readonly<Record<string, () => Promise<{ default: [string, string, string, number, number, string][] }>>>
}
