import { describe, expect, it } from "vitest";
import { validateWriteRequest, safeLocalDatabaseUrl } from "./http-boundary";

describe("player API boundary",()=>{
 it("requires exact same origin and JSON for writes",()=>{
  expect(validateWriteRequest(new Request("http://localhost:3191/api/player",{method:"POST",headers:{origin:"http://evil.example","content-type":"application/json"}}))).toBe(false);
  expect(validateWriteRequest(new Request("http://localhost:3191/api/player",{method:"POST",headers:{origin:"http://localhost:3191","content-type":"text/plain"}}))).toBe(false);
  expect(validateWriteRequest(new Request("http://localhost:3191/api/player",{method:"POST",headers:{origin:"http://localhost:3191","content-type":"application/json"}}))).toBe(true);
 });
 it("rejects remote and unexpected databases for local-only collection",()=>{
  expect(safeLocalDatabaseUrl("postgresql://user@127.0.0.1:55489/en66_m162_test")).toBe(true);
  expect(safeLocalDatabaseUrl("postgresql://user@remote.example:55489/en66_m162_test")).toBe(false);
  expect(safeLocalDatabaseUrl("postgresql://user@127.0.0.1:5432/postgres")).toBe(false);
 });
});
