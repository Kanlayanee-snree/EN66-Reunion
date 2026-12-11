import {describe,it,expect} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {BudgetDesk} from './budget-desk';
describe('budget desk',()=>{
 it('only reveals confirmed valid planning preferences',()=>{
  const invalid=renderToStaticMarkup(<BudgetDesk comfortable="700" maximum="300" labels={{}}/>);
  expect(invalid).not.toContain('data-confirmed-receipt');
  const pending=renderToStaticMarkup(<BudgetDesk comfortable="700" draft="1000" labels={{}}/>);
  expect(pending).not.toContain('data-confirmed-receipt');
  const valid=renderToStaticMarkup(<BudgetDesk comfortable="700" maximum="1000" labels={{}}/>);
  expect(valid).toContain('data-confirmed-receipt');expect(valid).toContain('ไม่ใช่คำขอชำระเงิน');
  expect(valid).toContain('data-budget-ledger="true"');
  expect(valid).not.toContain('class="budget-calculator"');
 });
});
