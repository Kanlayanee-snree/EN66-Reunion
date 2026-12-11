CREATE FUNCTION en66_collection_open() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF EXISTS (SELECT 1 FROM "RetentionExecution" WHERE id = 'en66') THEN
  RAISE EXCEPTION 'Event collection closed' USING ERRCODE = '23514';
 END IF;
 RETURN NEW;
END;
$$;
CREATE TRIGGER en66_collection_open_trigger BEFORE INSERT ON "Participant" FOR EACH ROW EXECUTE FUNCTION en66_collection_open();
