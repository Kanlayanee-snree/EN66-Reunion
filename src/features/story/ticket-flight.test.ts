import {describe,it,expect} from "vitest";
import {ticketFlight} from "./ticket-flight";
describe("ticket flight coordinates",()=>{
 it("moves from inventory to station and reverses the same endpoints",()=>{
  const wallet={left:10,top:20,width:40,height:20};
  const station={left:110,top:80,width:60,height:40};
  expect(ticketFlight(wallet,station)).toEqual({left:30,top:30,dx:110,dy:70});
  expect(ticketFlight(station,wallet)).toEqual({left:140,top:100,dx:-110,dy:-70});
 });
});
