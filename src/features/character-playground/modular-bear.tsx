import type { AvatarConfig } from "../avatar/config";

export type ModularPose = "stand" | "sit" | "wave";
const furColors = {light:"#c99f95",cream:"#e6ccbb",dark:"#795b50",gray:"#a6a0a1"} as const;

/** Experimental vector reconstruction. The original raster is not used inside this SVG. */
export function ModularBear({config,pose,debug=false}:{config:AvatarConfig;pose:ModularPose;debug?:boolean}) {
  if (config.outfit !== "casual" && config.outfit !== "formal") return <p className="modular-unsupported">ยังไม่รองรับชุดนี้ในหมีแบบแยกชิ้น</p>;
  const fur=furColors[config.fur], formal=config.outfit === "formal", cloth=formal ? "#303a5b" : "#bca9db";
  return <svg className="modular-bear" data-modular-pose={pose} data-garment={config.outfit} viewBox="0 0 300 450" role="img" aria-label="หมีแบบแยกชิ้นทดลอง">
    <g stroke="#231e30" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">
      {(["left","right"] as const).map((side)=>{const left=side === "left", x=left ? 108 : 192; return <g key={side} data-part={`thigh-${side}`} className={`modular-thigh modular-thigh-${side}`} style={{transformOrigin:`${x}px 310px`}}>
        <path d={`M${x-27} 302 Q${x} 293 ${x+27} 302 L${x+25} 358 Q${x} 370 ${x-25} 358 Z`} fill={formal ? "#303a5b" : fur} stroke="none" />
        <path d={`M${x-27} 308 L${x-25} 358 M${x+27} 308 L${x+25} 358`} fill="none"/>
        <g data-part={`lower-leg-${side}`} className={`modular-shin modular-shin-${side}`} style={{transformOrigin:`${x}px 354px`}}><path d={`M${x-24} 350 L${x+24} 350 L${x+23} 399 L${x-23} 399 Z`} fill={formal ? "#303a5b" : fur} stroke="none" />
          <path d={`M${x-24} 352 L${x-23} 399 M${x+24} 352 L${x+23} 399`} fill="none"/>
          <g data-part={`foot-${side}`}><path d={`M${x-23} 394 Q${x-33} 413 ${x-19} 418 Q${x} 423 ${x+22} 417 Q${x+31} 411 ${x+23} 394 Z`} fill={fur}/><path d={`M${x-8} 404 q-4 7 -3 13 M${x+4} 404 q-4 7 -2 13`} fill="none" /></g></g></g>;})}
      <g className="modular-upper-body">
        <g data-part="torso"><path d="M78 174 Q63 201 67 275 Q68 317 82 341 Q150 355 218 341 Q232 317 233 275 Q237 201 222 174 Z" fill={fur} />
          {formal ? <g><path d="M78 185 Q113 172 150 195 Q187 172 222 185 L218 315 Q150 329 82 315 Z" fill={cloth}/><path d="M124 187 L150 229 L176 187 L166 293 L134 293 Z" fill="#fff0d9"/><path d="M147 218 L153 218 L158 273 L150 286 L142 273 Z" fill="#f4ca83"/><path d="M120 185 L150 229 L132 260 L100 197 Z M180 185 L150 229 L168 260 L200 197 Z" fill="#49557b"/></g> : <g><path d="M78 185 Q115 173 150 193 Q185 173 222 185 L218 304 Q150 317 82 304 Z" fill={cloth}/><path d="M120 184 Q150 213 180 184" fill="none" stroke="#8f79ba" strokeWidth="6"/><path d="M174 219 h20 v18 q-10 5-20 0z" fill="#a993d0" strokeWidth="2"/></g>}
        </g>
        {(["left","right"] as const).map(side=>{const left=side === "left", x=left ? 72 : 228;return <g key={side} data-part={`upper-arm-${side}`} className={`modular-arm modular-arm-${side}`} style={{transformOrigin:`${x}px 192px`}}><path d={left ? "M75 183 Q49 192 45 235 L47 269 Q55 277 73 270 L85 204 Z" : "M225 183 Q251 192 255 235 L253 269 Q245 277 227 270 L215 204 Z"} fill={cloth} />
          <g data-part={`forearm-${side}`} className="modular-forearm" style={{transformOrigin:`${left?59:241}px 263px`}}><path d={left ? "M47 253 Q42 274 48 298 Q53 310 70 301 L73 258 Z" : "M253 253 Q258 274 252 298 Q247 310 230 301 L227 258 Z"} fill={fur} /><g data-part={`paw-${side}`}><path d={left ? "M48 291 Q44 307 53 311 Q65 315 70 301" : "M252 291 Q256 307 247 311 Q235 315 230 301"} fill={fur}/><path d={left ? "M56 302 v8 M64 301 v9" : "M244 302 v8 M236 301 v9"} fill="none" strokeWidth="2.4"/></g></g></g>;})}
        <g data-part="head"><path d="M78 88 Q63 73 70 54 Q78 35 96 38 Q117 40 119 59 Q150 49 181 59 Q183 40 204 38 Q222 35 230 54 Q237 73 222 88 Q238 120 225 174 Q218 194 211 199 Q150 214 89 199 Q82 193 75 174 Q62 120 78 88 Z" fill={fur}/><path d="M84 65 q1 13 13 8 q7-4 4-11 M216 65 q-1 13-13 8 q-7-4-4-11" fill="none" strokeWidth="4"/>
          {config.expression === "sleepy" ? <path d="M113 103 q6 5 12 0 M175 103 q6 5 12 0" fill="none"/> : <g fill="#111"><circle cx="119" cy="103" r="4.5"/><circle cx="181" cy="103" r="4.5"/></g>}
          <path d="M132 116 Q150 109 168 116 Q175 120 173 137 Q172 146 164 147 L136 147 Q128 146 127 137 Q125 120 132 116 Z" fill="#f4c6b6"/><ellipse cx="150" cy="122" rx="12" ry="5" fill="#111" stroke="none"/>
          {config.expression === "smile" && <path d="M139 137 Q150 145 161 137" fill="none" strokeWidth="2"/>}{config.expression === "fun" && <path d="M140 136 Q150 151 160 136 Z" fill="#d77278" strokeWidth="2"/>}
          {config.accessory === "glasses" && <g fill="none" stroke="#d8a85b"><circle cx="119" cy="103" r="13"/><circle cx="181" cy="103" r="13"/><path d="M132 103 H168"/></g>}
          {config.accessory === "crown" && <path d="M119 57 L114 35 L134 43 L150 24 L166 43 L186 35 L181 57 Z" fill="#f4ca83"/>}
          {config.accessory === "flower" && <g fill="#fff0d9"><circle cx="211" cy="47" r="8"/><circle cx="222" cy="47" r="8"/><circle cx="216" cy="38" r="8"/><circle cx="216" cy="52" r="8"/><circle cx="216" cy="45" r="4" fill="#f4ca83"/></g>}
        </g>
        {config.accessory === "bow" && <path d="M130 194 L150 203 L170 194 L170 216 L150 207 L130 216 Z" fill="#f4ca83"/>}
      </g>
    </g>
    {debug && <g data-debug="joints" fill="#ffed58" stroke="#4e2867" strokeWidth="1">{[[72,192],[228,192],[59,263],[241,263],[108,310],[192,310],[108,354],[192,354]].map(([x,y])=><circle key={`${x}-${y}`} cx={x} cy={y} r="5"/>)}</g>}
  </svg>;
}
