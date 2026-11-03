declare module 'virtual:ui-locale-zh-TW' {
  const messages: Record<string, string>
  export default messages
}
declare module 'virtual:ui-locale-en' {
  const messages: Record<string, string>
  export default messages
}
declare module 'virtual:ui-locale-ja' {
  const messages: Record<string, string>
  export default messages
}
declare module 'virtual:ui-locale-de' {
  const messages: Record<string, string>
  export default messages
}
declare module 'virtual:school-english' {
  const names: Record<string, string>
  export default names
}
declare module 'virtual:destination-flags' {
  const flags: Record<string, string>
  export default flags
}
declare module 'virtual:university-branding' {
  const reference: {
    byId: Record<string, { id: string; path: string; width: number; height: number; accent: string; background: string }>
  }
  export default reference
}
declare module 'virtual:school-identities' {
  const reference: {
    byEnglish: Record<string, string>
    ambiguousNames: string[]
  }
  export default reference
}
