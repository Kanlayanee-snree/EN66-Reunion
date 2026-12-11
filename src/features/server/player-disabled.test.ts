import {it,expect} from 'vitest';
import {NextRequest} from 'next/server';
import {GET} from '../../app/api/player/[...path]/route';
it('reports intentional memory-only mode without a network error or issuing a credential',async()=>{
 const oldLocal=process.env.EN66_LOCAL_PERSISTENCE,oldMode=process.env.EN66_ENVIRONMENT;
 delete process.env.EN66_LOCAL_PERSISTENCE;delete process.env.EN66_ENVIRONMENT;
 try{const response=await GET(new NextRequest('http://127.0.0.1:3196/api/player/session'),{params:Promise.resolve({path:['session']})});expect(response.status).toBe(200);expect(await response.json()).toEqual({mode:'memory-only'});expect(response.headers.get('set-cookie')).toBeNull();}
 finally{if(oldLocal===undefined)delete process.env.EN66_LOCAL_PERSISTENCE;else process.env.EN66_LOCAL_PERSISTENCE=oldLocal;if(oldMode===undefined)delete process.env.EN66_ENVIRONMENT;else process.env.EN66_ENVIRONMENT=oldMode;}
});
