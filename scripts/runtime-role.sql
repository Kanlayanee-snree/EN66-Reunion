-- Apply only after provisioning an explicit restricted login, using psql -v runtime_role=NAME.
-- No password, CREATE ROLE, production connection, schema ownership or migrations here.
GRANT USAGE ON SCHEMA public TO :"runtime_role";
GRANT SELECT ON "Participant","DrawEntry","BrowserSession","BrowserBootstrap","QuestionnaireVersion","Playthrough","AcceptedResponse","FinalizationOperation","EventPolicy","Organizer","OrganizerSession","RequestLimit","OrganizerAudit","AnswerReview","PublicPublication","RetentionExecution" TO :"runtime_role";
GRANT INSERT ON "Participant","DrawEntry","BrowserSession","BrowserBootstrap","QuestionnaireVersion","Playthrough","AcceptedResponse","FinalizationOperation","OrganizerSession","RequestLimit","OrganizerAudit","AnswerReview","PublicPublication","EventPolicy" TO :"runtime_role";
GRANT UPDATE ON "Participant","BrowserSession","Playthrough","AcceptedResponse","OrganizerSession","RequestLimit","AnswerReview","EventPolicy" TO :"runtime_role";
GRANT DELETE ON "BrowserBootstrap" TO :"runtime_role";
GRANT SELECT ON "AnonymousSnapshot","DrawClosure" TO :"runtime_role";
GRANT INSERT ON "DrawClosure" TO :"runtime_role";
GRANT DELETE ON "DrawEntry" TO :"runtime_role";
GRANT EXECUTE ON FUNCTION en66_retention_due(timestamp,timestamptz) TO :"runtime_role";
GRANT EXECUTE ON FUNCTION en66_policy_deadline(timestamp,timestamp,timestamp,boolean),en66_deadline_reached(timestamp,timestamptz) TO :"runtime_role";
-- Participant/history deletion and retention marker creation are operator-only.
-- The application role does not own tables and receives no DDL or password-change privilege.
