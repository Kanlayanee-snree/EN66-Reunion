import { afterEach, describe, expect, it, vi } from 'vitest';
import { serverEnvironment } from './environment';
import { isDemoBlockedPath, isDemoServer } from './demo-mode';

describe('database-free demo boundary', () => {
  afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals();vi.resetModules();});
  it('rejects inherited database credentials even with a valid connected environment', () => {
    const connected = { EN66_LOCAL_PERSISTENCE:'1', EN66_LOCAL_ORIGIN:'http://127.0.0.1:3195', DATABASE_URL:'postgresql://fixture:secret@127.0.0.1:55489/en66_m162_test' };
    expect(serverEnvironment(connected)).not.toBeNull();
    expect(serverEnvironment({...connected, EN66_DEMO_MODE:'1'})).toBeNull();
    expect(isDemoServer({...connected, EN66_DEMO_MODE:'1'})).toBe(true);
  });
  it('blocks direct API, organizer, privacy and QA paths, including descendants', () => {
    for (const path of ['/api/player/session','/api/player/runs/a/finalize','/api/organizer/login','/api/health?check=ready','/organizer','/organizer/anything','/privacy','/character-playground','/result-preview','/zone-preview']) {
      expect(isDemoBlockedPath(path)).toBe(true);
    }
    for (const path of ['/','/preview','/start','/not-found']) expect(isDemoBlockedPath(path)).toBe(false);
  });
  it('the browser adapter never fetches or writes in the demo build', async () => {
    vi.stubEnv('NEXT_PUBLIC_EN66_DEMO_MODE','1');
    vi.resetModules();
    const fetch = vi.fn();vi.stubGlobal('fetch',fetch);
    const {localPlayer} = await import('../registration/player-api');
    expect(await localPlayer.session()).toBeNull();
    await expect(localPlayer.register({name:'สมมติ',major:'วิศวกรรมคอมพิวเตอร์',luckyDraw:false,digits:''},'fixture')).rejects.toMatchObject({code:'demo_api_disabled'});
    expect(fetch).not.toHaveBeenCalled();
  });
});
