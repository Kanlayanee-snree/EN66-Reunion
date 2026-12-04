import {test,expect} from '@playwright/test';
test('prepared pose preview preserves choices and plays local frames',async({page},info)=>{
 await page.goto('/character-playground');
 await page.locator('.rig-controls select').first().selectOption('bear');
 const section=page.getByRole('region',{name:'ภาพท่า M9B'});
 for(const outfit of ['casual','formal','gown','handsome','glam']) {
  await page.getByRole('combobox',{name:/^ชุด/}).selectOption(outfit);
  await expect(section.locator('.prepared-stage svg > image').first()).toHaveAttribute('href',new RegExp(`/bear/${outfit}/stand.png`));
  await section.screenshot({path:`screenshots/m9a3-${info.project.name}-${outfit}.png`});
  for(const fur of ['light','cream','dark','gray']) {
   await page.getByLabel('สีขน').selectOption(fur);
   await section.getByLabel('พื้นหลัง').selectOption(fur==='dark'?'light':'dark');
   await section.screenshot({path:`screenshots/m9a3-${info.project.name}-${outfit}-${fur}.png`});
  }
  await page.getByLabel('สีขน').selectOption('light');
 }
 await page.getByRole('combobox',{name:/^ชุด/}).selectOption('casual');
 const samples=await page.evaluate(async()=>{const image=new Image();image.src='/images/poses/m9b/masks/casual-stand-fur-mask.png';await image.decode();const c=document.createElement('canvas');c.width=image.width;c.height=image.height;const ctx=c.getContext('2d')!;ctx.drawImage(image,0,0);return [[224,310],[150,320],[126,90],[150,200]].map(([x,y])=>ctx.getImageData(x,y,1,1).data[0]);});
 expect(samples.slice(0,3)).toEqual([0,0,0]);expect(samples[3]).toBeGreaterThan(200);
 await section.getByLabel('ท่า M9B').selectOption('sit_chairfree');
 await page.getByLabel('สีขน').selectOption('gray');
 await expect(section.getByRole('status')).toContainText('ยังคงเดิม');
 await expect(page.getByLabel('สีขน')).toHaveValue('gray');
 await page.getByLabel('สีขน').selectOption('light');
 await section.getByLabel('ท่า M9B').selectOption('stand');
 await page.getByLabel('สีขน').selectOption('cream');
 await expect(section.locator('[data-layer=fur]')).toBeVisible();
 await page.getByLabel('เครื่องประดับ').selectOption('glasses');
 await expect(section.locator('[data-layer=accessory]')).toHaveAttribute('href',/glasses.svg/);
 await section.screenshot({path:`screenshots/m9a3-${info.project.name}-cream-glasses.png`});
 for(const accessory of ['crown','flower','bow']) {
  await page.getByLabel('เครื่องประดับ').selectOption(accessory);
  await section.screenshot({path:`screenshots/m9a3-${info.project.name}-${accessory}.png`});
 }
 await page.getByLabel('สีขน').selectOption('light');
 await page.getByLabel('เครื่องประดับ').selectOption('none');
 await section.getByLabel('คลิป').selectOption('wave');
 await expect(section.getByText(/เฟรม.*พร้อม/)).toBeVisible();
 await section.getByRole('button',{name:'เล่น',exact:true}).click();
 await expect(section.locator('.prepared-stage img').last()).not.toHaveAttribute('alt','เฟรม 1 ของ wave',{timeout:3000});
 await section.getByRole('button',{name:'หยุดชั่วคราว'}).click();
 const src=await section.locator('.prepared-stage img').last().getAttribute('src');
 await page.waitForTimeout(400);await expect(section.locator('.prepared-stage img').last()).toHaveAttribute('src',src!);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
