import {it,expect} from 'vitest';
import {serverEnvironment} from './environment';
it('fails closed for unapproved collection and unsafe origins',()=>{
 expect(serverEnvironment({})).toBeNull();
 expect(serverEnvironment({EN66_ENVIRONMENT:'production',DATABASE_URL:'postgresql://x/y',EN66_APP_ORIGIN:'https://example.com'})).toBeNull();
 expect(serverEnvironment({EN66_ENVIRONMENT:'preview',DATABASE_URL:'postgresql://x/shared',EN66_APP_ORIGIN:'https://example.com',EN66_SYNTHETIC_DATA_ONLY:'1',EN66_DATABASE_NAME:'other'})).toBeNull();
});
it('accepts only the exact isolated local database in legacy local mode',()=>{
 expect(serverEnvironment({EN66_LOCAL_PERSISTENCE:'1',EN66_LOCAL_ORIGIN:'http://127.0.0.1:3195',DATABASE_URL:'postgresql://x@127.0.0.1:55489/en66_m162_test'})).toMatchObject({mode:'test'});
});
it('supports a local HTTPS verification origin without enabling remote databases',()=>{
 expect(serverEnvironment({EN66_LOCAL_PERSISTENCE:'1',EN66_LOCAL_ORIGIN:'https://127.0.0.1:3197',DATABASE_URL:'postgresql://x@127.0.0.1:55489/en66_m162_test'})).toMatchObject({mode:'test'});
});

it('bounds server-side connection pools without changing database identity',()=>{
 const config=serverEnvironment({EN66_LOCAL_PERSISTENCE:'1',EN66_LOCAL_ORIGIN:'http://127.0.0.1:3195',DATABASE_URL:'postgresql://x@127.0.0.1:55489/en66_m162_test'});
 expect(new URL(config!.url).searchParams.get('connection_limit')).toBe('4');
 expect(serverEnvironment({EN66_LOCAL_PERSISTENCE:'1',EN66_LOCAL_ORIGIN:'http://127.0.0.1:3195',DATABASE_URL:'postgresql://x@127.0.0.1:55489/en66_m162_test?connection_limit=0'})).toBeNull();
});
it('requires explicit owner/privacy/retention approval and isolated TLS production configuration',()=>{
 const production={EN66_DATA_POLICY_VERSION:'m19.2',EN66_ENVIRONMENT:'production',EN66_APP_ORIGIN:'https://event.example.invalid',DATABASE_URL:'postgresql://en66_app_fixture:synthetic@db.example.invalid/en66_production_fixture?sslmode=require&sslaccept=strict',EN66_DATABASE_NAME:'en66_production_fixture',EN66_RUNTIME_DATABASE_USER:'en66_app_fixture',EN66_PRODUCTION_COLLECTION_APPROVED:'1',EN66_PRIVACY_NOTICE_VERSION:'en66-owner-notice-fixture-v1',EN66_PRIVACY_NOTICE_TEXT:'Synthetic configuration fixture only. This does not represent a real notice or owner approval. No real participant data is collected by this test.',EN66_PRIVACY_APPROVAL_REFERENCE:'synthetic-unit-fixture',EN66_RETENTION_POLICY_APPROVED:'1'};
 expect(serverEnvironment(production)).toMatchObject({mode:'production',noticeVersion:'en66-owner-notice-fixture-v1'});
 for(const key of ['EN66_DATA_POLICY_VERSION','EN66_PRODUCTION_COLLECTION_APPROVED','EN66_PRIVACY_NOTICE_TEXT','EN66_PRIVACY_APPROVAL_REFERENCE','EN66_RETENTION_POLICY_APPROVED'])expect(serverEnvironment({...production,[key]:''})).toBeNull();
 expect(serverEnvironment({...production,EN66_DATABASE_NAME:'en66_preview_fixture'})).toBeNull();
 expect(serverEnvironment({...production,DATABASE_URL:production.DATABASE_URL.replace('sslmode=require','sslmode=disable')})).toBeNull();
});
it('does not send preview database credentials over an unprotected remote connection',()=>{
 const preview={EN66_ENVIRONMENT:'preview',EN66_SYNTHETIC_DATA_ONLY:'1',EN66_APP_ORIGIN:'https://preview.example.invalid',EN66_DATABASE_NAME:'en66_preview_fixture',DATABASE_URL:'postgresql://synthetic:fixture@db.example.invalid/en66_preview_fixture'};
 expect(serverEnvironment(preview)).toBeNull();
 expect(serverEnvironment({...preview,DATABASE_URL:preview.DATABASE_URL+'?sslmode=require&sslaccept=strict'})).toMatchObject({mode:'preview'});
});
