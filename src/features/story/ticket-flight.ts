type Rect = {left:number;top:number;width:number;height:number};
/** Viewport coordinates for a visual-only transfer; game state is updated immediately. */
export function ticketFlight(from:Rect,to:Rect) {
 const left=from.left+from.width/2, top=from.top+from.height/2;
 return {left,top,dx:to.left+to.width/2-left,dy:to.top+to.height/2-top};
}
