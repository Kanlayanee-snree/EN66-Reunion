/** The demo is an explicit, fail-closed runtime mode, separate from connected preview. */
export function isDemoServer(env: Record<string,string|undefined>): boolean {
  return env.EN66_DEMO_MODE === '1';
}

export function isDemoBlockedPath(input: string): boolean {
  const path = input.split('?')[0].replace(/\/$/, '') || '/';
  return ['/api', '/organizer', '/privacy', '/character-playground', '/concert-preview', '/food-preview', '/planning-preview', '/result-preview', '/theme-preview', '/travel-preview', '/treasurer-preview', '/zone-preview']
    .some(prefix => path === prefix || path.startsWith(`${prefix}/`));
}

