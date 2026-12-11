-- Separate owner-authorized account bootstrap login. Do not use it in the application.
GRANT USAGE ON SCHEMA public TO :"bootstrap_role";
GRANT INSERT ON "Organizer" TO :"bootstrap_role";
GRANT SELECT ("id") ON "Organizer" TO :"bootstrap_role";
-- No existing account/password update, session access, participant access or DDL granted.
