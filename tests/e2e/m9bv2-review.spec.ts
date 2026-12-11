import { captureVisual } from "./artifacts";
import {expect,test} from '@playwright/test';
test('V2 seated and authored expressions preserve selection',async({page},info)=>{
 await page.goto('/character-playground');
 await page.locator('.rig-controls select').first().selectOption('bear');
 const section=page.getByRole('region',{name:'ภาพท่า M9B'});
 await section.getByLabel('ท่า M9B').selectOption('sit_chairfree');
 for(const outfit of ['casual','formal','gown','handsome','glam']) {
  await page.getByRole('combobox',{name:/^ชุด/}).selectOption(outfit);
  await page.getByLabel('สีขน').selectOption('cream');
  await expect(section.locator('.prepared-stage svg').first()).toHaveAttribute('data-prepared-outfit',outfit);
  await captureVisual(section, {path:`screenshots/m9bv2-review-20261205-${info.project.name}-${outfit}-seated.png`});
 }
 await page.getByRole('combobox',{name:/^ชุด/}).selectOption('casual');
 await section.getByLabel('ท่า M9B').selectOption('stand');
 for(const expression of ['blank','smile','fun']) {
  await page.getByLabel('สีหน้า').selectOption(expression);
  await expect(section.locator('.prepared-stage svg').first()).toBeVisible();
  await captureVisual(section, {path:`screenshots/m9bv2-review-20261205-${info.project.name}-${expression}.png`});
 }
 await section.getByLabel('ท่า M9B').selectOption('sit_chairfree');
 await expect(section.getByRole('status')).toContainText('ยังคงเดิม');
 await expect(page.getByLabel('สีหน้า')).toHaveValue('fun');
});
