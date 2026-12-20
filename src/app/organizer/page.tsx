import {serverEnvironment} from '../../features/server/environment';
import OrganizerDashboard from './dashboard';
export const dynamic='force-dynamic';
export const metadata={title:'ENGR66 · ผู้จัดงาน',robots:{index:false,follow:false}};
export default function OrganizerPage(){return <OrganizerDashboard mode={serverEnvironment(process.env)?.mode??"memory"}/>;}
