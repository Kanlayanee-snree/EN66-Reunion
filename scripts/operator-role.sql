-- Separate authorized retention operator. Never grant this role to the web app.
GRANT USAGE ON SCHEMA public TO :"operator_role";
GRANT SELECT ON "EventPolicy","RetentionExecution","Participant","AcceptedResponse" TO :"operator_role";
GRANT DELETE ON "Participant","BrowserBootstrap","AnswerReview","PublicPublication","RequestLimit" TO :"operator_role";
GRANT INSERT ON "RetentionExecution" TO :"operator_role";
GRANT SELECT ON "Playthrough","AnswerReview","AnonymousSnapshot","DrawClosure" TO :"operator_role";
GRANT INSERT ON "AnonymousSnapshot","DrawClosure" TO :"operator_role";
-- Exclusive registry lock must serialize retention with withdrawal/completion.
GRANT DELETE ON "DrawEntry" TO :"operator_role";
GRANT EXECUTE ON FUNCTION en66_retention_due(timestamp,timestamptz) TO :"operator_role";
GRANT EXECUTE ON FUNCTION en66_policy_deadline(timestamp,timestamp,timestamp,boolean),en66_deadline_reached(timestamp,timestamptz) TO :"operator_role";
-- Cascades delete participant-owned records; no migration/DDL/owner permission granted.
