import Image from "next/image";
import { useId } from "react";
import type { AvatarConfig } from "./config";

/** Measured against bear-base.png: canvas, shoulder line and the inner forearm contours. */
const bearTemplate = {
  viewBox:"0 0 1024 1536",
  forearms:"M140 820 Q225 814 315 820 C300 880 277 987 296 1054 Q303 1099 260 1115 L140 1125 Z M884 820 Q799 814 709 820 C724 880 747 987 728 1054 Q721 1099 764 1115 L884 1125 Z",
} as const;
/** Composable aligned layers share the master bear's 1024 × 1536 coordinate system. */
export function AvatarRenderer({ config }: { config: AvatarConfig }) {
  const armsId = useId();
  const satinId = useId();
  return <div className={`avatar-render fur-${config.fur}`} data-avatar-template="bear-1024x1536" aria-label="ตัวอย่างหมีแต่งตัว">
    <Image src="/images/phase2/bear-base.png" alt="" fill sizes="280px" className="avatar-base" />
    <svg className="avatar-layer" data-layer="garment-front" viewBox={bearTemplate.viewBox} aria-hidden="true">
      {config.outfit === "casual" && <g stroke="#292543" strokeWidth="10" strokeLinejoin="round"><path fill="#bca9db" d="M300 630 Q345 605 408 592 Q512 654 616 592 Q680 605 724 630 Q750 700 764 802 Q745 821 710 823 Q704 920 711 1017 Q512 1047 313 1017 Q320 920 314 823 Q279 821 260 802 Q274 700 300 630 Z"/><path fill="none" d="M408 592 Q512 704 616 592 M317 984 Q512 1011 707 984"/><path fill="none" stroke="#8f7db3" strokeWidth="7" d="M330 792 Q350 820 340 870 M680 793 Q665 824 678 867 M390 970 Q460 985 500 978"/></g>}
      {config.outfit === "formal" && <g stroke="#292543" strokeWidth="10" strokeLinejoin="round" strokeLinecap="round">
        <path fill="#252c4b" d="M333 955 Q512 990 691 955 L690 1385 Q620 1402 551 1385 L512 1265 L473 1385 Q404 1402 334 1385 Z"/>
        <path fill="#303958" d="M300 615 Q350 591 422 581 L512 714 L602 581 Q674 591 724 615 Q751 698 767 806 Q744 824 713 825 Q699 892 704 1005 Q512 1040 320 1005 Q325 892 311 825 Q280 824 257 806 Q273 698 300 615 Z"/>
        <path fill="#fff0d9" d="M423 585 Q512 646 601 585 L573 932 Q512 944 451 932 Z"/>
        <path fill="#404c70" d="M422 583 L512 714 L475 802 L390 653 Z M602 583 L512 714 L549 802 L634 653 Z"/>
        <path fill="#b9925f" d="M501 674 L523 674 L536 803 L512 833 L488 803 Z"/>
        <path fill="none" stroke="#657092" strokeWidth="6" d="M328 963 Q512 997 696 963 M355 841 Q365 874 359 914 M669 841 Q659 874 665 914 M350 1340 Q397 1350 454 1340 M570 1340 Q627 1350 674 1340"/>
        <circle cx="512" cy="887" r="7" fill="#f4ca83" stroke="none"/><circle cx="512" cy="940" r="7" fill="#f4ca83" stroke="none"/>
      </g>}
      {config.outfit === "handsome" && <g stroke="#292543" strokeWidth="10" strokeLinejoin="round" strokeLinecap="round">
        <path fill="#302b47" d="M333 970 Q512 1001 691 970 L690 1385 Q620 1400 551 1385 L512 1260 L473 1385 Q404 1400 334 1385 Z"/>
        <path fill="#725785" d="M300 615 Q350 591 422 583 L512 689 L602 583 Q674 591 724 615 Q752 701 767 806 Q744 824 713 825 Q699 907 706 1006 Q512 1038 318 1006 Q325 907 311 825 Q280 824 257 806 Q272 701 300 615 Z"/>
        <path fill="#fff0d9" d="M422 583 Q512 632 602 583 L566 748 Q512 781 458 748 Z"/>
        <path fill="#9276a4" d="M422 583 L512 689 L468 738 L391 642 Z M602 583 L512 689 L556 738 L633 642 Z"/>
        <path fill="none" stroke="#f4ca83" strokeWidth="7" d="M465 735 Q512 779 559 735 M472 964 Q512 972 552 964"/>
        <path fill="none" stroke="#a98bb5" strokeWidth="6" d="M329 967 Q512 997 695 967 M351 850 Q368 876 358 914 M673 850 Q656 876 666 914"/>
        <circle cx="512" cy="813" r="7" fill="#f4ca83" stroke="none"/><circle cx="512" cy="865" r="7" fill="#f4ca83" stroke="none"/>
      </g>}
      {config.outfit === "gown" && <g stroke="#292543" strokeWidth="10" strokeLinejoin="round" strokeLinecap="round">
        <path fill="#514678" d="M391 610 Q512 664 633 610 Q645 730 665 852 Q705 1050 793 1345 Q512 1410 231 1345 Q319 1050 359 852 Q379 730 391 610 Z"/>
        <path fill="#6a5b91" stroke="none" d="M407 638 Q430 741 415 850 Q388 1100 326 1325 Q365 1334 405 1339 Q453 1085 454 899 Q452 730 437 661 Z" opacity=".55"/>
        <path fill="none" stroke="#d6bbec" strokeWidth="7" d="M392 630 Q512 720 632 630 M365 865 Q512 911 660 865 M325 1320 Q385 1100 438 930 M699 1320 Q639 1100 586 930"/>
        <path fill="none" stroke="#8c79ae" strokeWidth="6" d="M260 1316 Q512 1380 764 1316"/>
      </g>}
      {config.outfit === "glam" && <g stroke="#292543" strokeWidth="10" strokeLinejoin="round" strokeLinecap="round"><defs><linearGradient id={satinId} x1="0" x2="1" y1="0" y2="1"><stop stopColor="#c9b8e9"/><stop offset=".5" stopColor="#a893d1"/><stop offset="1" stopColor="#d8c6ed"/></linearGradient></defs>
        <path fill="#bba6db" d="M392 610 Q350 608 331 645 Q315 685 321 725 Q346 742 374 730 L405 657 Z M632 610 Q674 608 693 645 Q709 685 703 725 Q678 742 650 730 L619 657 Z"/>
        <path fill={`url(#${satinId})`} d="M392 610 Q512 663 632 610 Q642 735 652 855 Q686 980 748 1108 Q512 1184 276 1108 Q338 980 372 855 Q382 735 392 610 Z"/>
        <path fill="none" stroke="#e9daf6" strokeWidth="7" d="M393 630 Q512 710 631 630 M376 859 Q512 902 648 859 M350 1070 Q392 990 417 925 M672 1070 Q632 990 607 925"/>
        <path fill="none" stroke="#f5e9fb" strokeWidth="5" opacity=".7" d="M407 685 Q405 760 397 815 M447 941 Q422 1020 407 1083"/>
        <path fill="#e1c7ef" d="M475 855 L515 880 L550 855 L550 910 L515 890 L475 910 Z"/>
      </g>}
    </svg>
    <svg className="avatar-layer avatar-fur-patch avatar-arm-occlusion" data-layer="forearms" viewBox={bearTemplate.viewBox} aria-hidden="true"><defs><clipPath id={armsId} data-mask="forearm-contours"><path d={bearTemplate.forearms} /></clipPath></defs><image href="/images/phase2/bear-base.png" width="1024" height="1536" clipPath={`url(#${armsId})`} /></svg>
    {config.expression === "sleepy" && <svg className="avatar-layer avatar-fur-patch" viewBox="0 0 1024 1536" aria-hidden="true"><circle cx="439" cy="325" r="23" fill="#c9a397"/><circle cx="674" cy="325" r="23" fill="#c9a397"/></svg>}
    <svg className="avatar-layer" viewBox="0 0 1024 1536" aria-hidden="true">
      {config.expression !== "blank" && <g stroke="#211c28" strokeWidth="12" strokeLinecap="round" fill="none">{config.expression === "sleepy" ? <><path d="M420 325 q19 12 38 0 M655 325 q19 12 38 0"/><path d="M515 460 q30 10 60 0"/></> : <path d={config.expression === "smile" ? "M515 460 Q565 495 615 460" : "M515 455 Q565 515 615 455"}/>}</g>}
      {config.accessory === "glasses" && <g fill="none" stroke="#292543" strokeWidth="12"><circle cx="440" cy="325" r="55"/><circle cx="675" cy="325" r="55"/><path d="M495 325 H620"/></g>}
      {config.accessory === "bow" && <path fill="#f4ca83" stroke="#292543" strokeWidth="10" d="M450 620 L510 650 L570 620 L570 700 L510 670 L450 700 Z"/>}
      {config.accessory === "flower" && <g fill="#fff0d9" stroke="#292543" strokeWidth="8"><circle cx="720" cy="180" r="28"/><circle cx="760" cy="180" r="28"/><circle cx="740" cy="150" r="28"/><circle cx="740" cy="205" r="28"/><circle cx="740" cy="180" r="13" fill="#f4ca83"/></g>}
      {config.accessory === "crown" && <path fill="#f4ca83" stroke="#292543" strokeWidth="10" d="M390 170 L375 90 L450 135 L510 65 L570 135 L645 90 L630 170 Z"/>}
    </svg>
  </div>;
}
