-- Run only on a disposable, verified isolated test database. Rolls back all fixtures.
BEGIN;
INSERT INTO "QuestionnaireVersion" (id, "contentHash") VALUES ('test-v1', 'synthetic-hash');
INSERT INTO "Participant" (id,name,major,"updatedAt") VALUES
 ('00000000-0000-4000-8000-000000000001','Test','Test',now()),
 ('00000000-0000-4000-8000-000000000002','Test','Test',now());
INSERT INTO "DrawEntry" ("participantId",digits) VALUES
 ('00000000-0000-4000-8000-000000000001','0042'),
 ('00000000-0000-4000-8000-000000000002','0042');
INSERT INTO "Playthrough" (id,"participantId","questionnaireVersionId",seed,avatar,state,"updatedAt") VALUES
 ('10000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000001','test-v1',1,'{}','{}',now()),
 ('10000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000001','test-v1',2,'{}','{}',now());
UPDATE "Playthrough" SET status='completed',score='{}',"scoreInput"='{}',"scoringVersion"='test',"submittedAt"=now() WHERE id='10000000-0000-4000-8000-000000000001';
INSERT INTO "AcceptedResponse" ("participantId","playthroughId","updatedAt") VALUES ('00000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001',now());
DO $$ BEGIN
 IF (SELECT digits FROM "DrawEntry" WHERE "participantId"='00000000-0000-4000-8000-000000000001') <> '0042' THEN RAISE EXCEPTION 'lost leading zero'; END IF;
 BEGIN
  INSERT INTO "AcceptedResponse" ("participantId","playthroughId","updatedAt") VALUES ('00000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000002',now());
  RAISE EXCEPTION 'cross-participant reference accepted';
 EXCEPTION WHEN foreign_key_violation OR check_violation THEN NULL; END;
 BEGIN
  INSERT INTO "DrawEntry" ("participantId",digits) VALUES ('00000000-0000-4000-8000-000000000001','abcd');
  RAISE EXCEPTION 'invalid digits accepted';
 EXCEPTION WHEN check_violation THEN NULL; END;
END $$;
ROLLBACK;
