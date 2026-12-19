import { describe, expect, it } from "vitest";
import { questions, activeQuestions, dressCodeSuggestions, initialDream, answerQuestion, nextQuestion, planningSnapshot, toggleEnergy, eligible, canAutoContinue } from "./dream";

describe('M13.7/M13.8 catalog',()=>{
 it('retires four IDs and uncertainty choices while keeping four food categories separate from banquet catering',()=>{
  expect(questions).toHaveLength(27);
  expect(activeQuestions).toHaveLength(23);
  expect(activeQuestions.map(q=>q.id)).not.toContain('partner');
  expect(activeQuestions.map(q=>q.id)).not.toContain('extras');
  expect(activeQuestions.map(q=>q.id)).not.toContain('priorities');
  expect(questions.map(q=>q.id)).not.toContain('diet');
  expect(questions.map(q=>q.id)).not.toContain('facilities');
  expect(questions.map(q=>q.id)).not.toContain('atmosphere');
  for(const q of questions) for(const option of q.options ?? []) expect(option).not.toMatch(/ไม่แน่ใจ|unsure/);
  expect(questions.find(q=>q.id==='budget_comfort')?.options).toContain('decline');
  expect(questions.find(q=>q.id==='genres')?.options).toContain('ไม่เจาะจง');
  const foodQ = questions.find(q=>q.id==='food');
  expect(foodQ?.options).toEqual(['อาหารไทย','อาหารนานาชาติ','ของหวาน','อาหารว่าง']);
  expect(foodQ?.max).toBe(4);
  expect(questions.find(q=>q.id==='catering')?.options).toEqual(['บุฟเฟต์','โต๊ะจีน','ค็อกเทล','ซุ้มอาหาร']);
  expect(questions.find(q=>q.id==='dress')?.type).toBe('text');
  expect(dressCodeSuggestions).toEqual(['กาลา','สมาร์ตแคชชวล','ย้อนยุค','แฟนซี','ตามสบาย']);
  expect(dressCodeSuggestions).not.toContain('เสื้อช็อป');
 });
 it('excludes retired and legacy values from the active projection without silently translating them',()=>{
  const state={...initialDream(),planning:{diet:['ฮาลาล'],facilities:['ที่นั่งพัก'],atmosphere:['คึกคัก'],food:['อาหารมังสวิรัติ','อาหารจีน'],dress:['เสื้อช็อป'],period:['ยังไม่แน่ใจ']}};
  expect(planningSnapshot(state)).toEqual({});
 });
 it('routes stale-session quarantined legacy answers back to the active question and permits clean re-answering',()=>{
  const staleState={...initialDream(),planning:{period:['ยังไม่แน่ใจ'],food:['อาหารจีน'],budget_comfort:['unsure']}};
  expect(nextQuestion(0,staleState,new Set())?.id).toBe('period');
  expect(nextQuestion(3,staleState,new Set())?.id).toBe('food');
  expect(nextQuestion(7,staleState,new Set())?.id).toBe('budget_comfort');
  const foodQ=questions.find(q=>q.id==='food')!;
  const updated=answerQuestion(staleState,foodQ,['อาหารไทย','ของหวาน']);
  expect(updated?.planning.food).toEqual(['อาหารไทย','ของหวาน']);
  expect(nextQuestion(3,updated!,new Set())?.id).toBe('drinks');
 });
 it('keeps decline and budget ordering and conditional artists distinct',()=>{
  const comfort=questions.find(q=>q.id==='budget_comfort')!;
  const state=answerQuestion(initialDream(),comfort,['decline'])!;
  expect(planningSnapshot(state).budget_comfort).toMatchObject({kind:'declined'});
  expect(eligible(questions.find(q=>q.id==='artist_premium')!,state)).toBe(false);
 });
 it('keeps ticket allocation reversible and the next scene gated',()=>{
  expect(toggleEnergy(['ภาพหมู่','เต้น'],'เต้น')).toEqual(['ภาพหมู่']);
  expect(toggleEnergy(['ภาพหมู่','เต้น','คาราโอเกะ'],'เกมข้ามสาขา')).toHaveLength(3);
  expect(canAutoContinue({intro:false,encounterPending:false,questionPending:true,finished:false})).toBe(false);
 });
});
it('retains legacy uncertainty semantics separately from active aggregation',async()=>{
 const {legacyAnswerState}=await import('./dream');
 expect(legacyAnswerState('unsure')).toBe('uncertain-or-declined');
 expect(legacyAnswerState('ยังไม่แน่ใจ')).toBe('uncertain');
 expect(legacyAnswerState('ไม่สะดวกตอบ')).toBe('declined');
 expect(legacyAnswerState('อาหารมังสวิรัติ')).toBeNull();
});
