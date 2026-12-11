import { captureVisual } from "./artifacts";
import {test,expect} from '@playwright/test';
test('reviewed pose candidates preserve outfit and expose missing customization',async({page},info)=>{
 await page.goto('/character-playground');await page.locator('.rig-controls select').first().selectOption('bear');
 const pose=page.getByLabel('ท่าภาพสมบูรณ์');
 for(const outfit of ['casual','formal','gown','handsome','glam']){
  await page.getByRole('combobox',{name:/^ชุด/}).selectOption(outfit);
  for(const name of ['standing','seated-stool','star-wand']){
   await pose.selectOption(name);const img=page.locator('.reviewed-preview img');
   await expect(img).toHaveAttribute('src',new RegExp(`${outfit}-${name}\\.png`));
   await img.evaluate(async element=>{await (element as HTMLImageElement).decode()});
  }
 }
 await page.getByLabel('สีขน').selectOption('gray');await expect(page.locator('.reviewed-preview [aria-live=polite]')).toContainText('ยังไม่มีมาสก์');
 await expect(page.getByLabel('สีขน')).toHaveValue('gray');
 await page.getByLabel('สีขน').selectOption('light');await page.getByLabel('เครื่องประดับ').selectOption('bow');await expect(page.locator('.reviewed-preview [aria-live=polite]')).toBeVisible();
 await page.getByLabel('เครื่องประดับ').selectOption('none');await pose.selectOption('standing');
 await captureVisual(page, {path:`screenshots/m9a-${info.project.name}-playground.png`,fullPage:true});
 await page.locator('.reviewed-poses summary').click();await expect(page.locator('.reviewed-grid figure')).toHaveCount(21);
 for(const img of await page.locator('.reviewed-grid img').all()) await img.evaluate(async element=>{await (element as HTMLImageElement).decode();});
 await captureVisual(page, {path:`screenshots/m9a-${info.project.name}-contact.png`,fullPage:true});
 await page.locator('.rig-controls select').first().selectOption('npc');
 for(const id of ['pim','khao','note','ton','mek','prae']){
  await page.getByRole('combobox',{name:/^เพื่อน/}).selectOption(id);
  await expect(page.locator('.reviewed-preview img')).toHaveAttribute('src',new RegExp(`${id}\\.png`));
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
