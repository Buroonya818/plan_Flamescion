// This test-only branch contains user-provided pet assets, not a production release.
console.error('Deployment blocked: the pet experiment is authorized for the test branch only. Keep production on main / 1.3.2; do not deploy this experimental build.')
process.exitCode = 1
