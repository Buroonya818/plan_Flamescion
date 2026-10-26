// Main publication is now approved; test and Deploy Preview remain blocked.
if (process.env.BRANCH !== 'main' || process.env.CONTEXT !== 'production') {
  console.error('Deployment blocked: only the approved main branch in the production context may publish. Local npm run build is unaffected.')
  process.exitCode = 1
}
