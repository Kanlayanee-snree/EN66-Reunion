import Image from "next/image";
import { useId } from "react";
import type { AvatarConfig } from "./config";
import { resolvePreparedPose } from "../character-playground/pose-assets";
import { PreparedCharacter } from "../character-playground/prepared-character";

export type BearPose = "stand" | "wave" | "talk" | "eat" | "drink" | "dance" | "sit" | "cheer" | "walk" | "think";

function mapBearPoseToPrepared(pose: BearPose): string {
  switch (pose) {
    case "wave": return "wave_empty";
    case "walk": return "walk";
    case "sit": return "sit_chairfree";
    case "eat": return "eat";
    case "drink": return "drink";
    case "dance": return "dance";
    case "cheer": return "mic_cheer";
    default: return "stand";
  }
}

/** Measured against bear-base.webp: canvas, shoulder line and the inner forearm contours. */
const bearTemplate = {
  viewBox: "0 0 1024 1536",
  forearms:
    "M140 820 Q225 814 315 820 C300 880 277 987 296 1054 Q303 1099 260 1115 L140 1125 Z M884 820 Q799 814 709 820 C724 880 747 987 728 1054 Q721 1099 764 1115 L884 1125 Z",
} as const;

const ink = "#231e30";

/**
 * Shared bear renderer across Dressing Room, Guest Pass, Story scenes, Cards, Posters, and Exports.
 * Prefers naturally fitted complete-pose M9B artwork wherever verified, falling back honestly to
 * legacy layered rendering only for unsupported combinations (never silently altering selections).
 */
export function AvatarRenderer({ config, pose = "stand", legacy = false }: { config: AvatarConfig; pose?: BearPose; legacy?: boolean }) {
  const armsId = useId();
  const satinId = useId();
  const crownGlowId = useId();

  if (!legacy) {
    const mapped = mapBearPoseToPrepared(pose);
    const primary = resolvePreparedPose(config, mapped);
    const resolved = primary.asset ? primary : mapped !== "stand" ? resolvePreparedPose(config, "stand") : primary;
    if (resolved.asset) {
      return (
        <div
          className={`avatar-render fur-${config.fur}`}
          data-avatar-renderer="prepared-complete-pose"
          data-avatar-template="m9b-complete-pose"
          data-pose={pose}
          aria-label="ตัวอย่างหมีแต่งตัว"
        >
          <PreparedCharacter
            asset={resolved.asset}
            config={config}
            poseName={resolved.asset.pose}
            className="avatar-prepared-svg"
          />
        </div>
      );
    }
  }

  return (
    <div
      className={`avatar-render fur-${config.fur}`}
      data-avatar-renderer="legacy-layered"
      data-avatar-template="bear-1024x1536"
      data-pose={pose}
      aria-label="ตัวอย่างหมีแต่งตัว"
    >
      <Image
        src="/images/phase2/bear-base.webp"
        alt=""
        fill
        sizes="280px"
        className="avatar-base"
      />

      {/* Layer 2: Torso, necklines, trousers, skirts & cast body shadows */}
      <svg
        className="avatar-layer"
        data-layer="garment-front"
        viewBox={bearTemplate.viewBox}
        aria-hidden="true"
      >
        {config.outfit === "casual" && (
          <g stroke={ink} strokeWidth="10" strokeLinejoin="round" strokeLinecap="round">
            {/* Soft cast shadow on fur below tee hem */}
            <path
              fill="#171329"
              stroke="none"
              opacity=".18"
              d="M276 1056 Q512 1096 748 1056 L746 1076 Q512 1114 278 1076 Z"
            />
            {/* Relaxed university tee covering full torso */}
            <path
              fill="#bca9db"
              d="M274 612 Q338 594 402 586 Q512 650 622 586 Q686 594 750 612 Q744 825 748 1054 Q512 1092 276 1054 Q280 825 274 612 Z"
            />
            {/* Ribbed crew-neck collar */}
            <path
              fill="#a38ec9"
              d="M396 588 Q512 658 628 588 Q616 616 592 632 Q512 674 432 632 Q408 616 396 588 Z"
            />
            {/* Subtle cloth shading & hem */}
            <path
              fill="#9a85bf"
              stroke="none"
              opacity=".42"
              d="M286 642 Q325 765 316 1044 L281 1046 Q285 835 286 642 Z M738 642 Q699 765 708 1044 L743 1046 Q739 835 738 642 Z"
            />
            <path
              fill="#d4c4ed"
              stroke="none"
              opacity=".45"
              d="M422 668 Q512 700 602 668 Q585 830 572 965 Q512 978 452 965 Q439 830 422 668 Z"
            />
            <path
              fill="none"
              stroke="#7e6aa4"
              strokeWidth="6"
              d="M284 1020 Q512 1056 740 1020 M342 842 Q355 884 345 928 M682 842 Q669 884 679 928"
            />
            {/* Chest pocket with tiny ENGR66 gold star */}
            <path
              fill="#ad97d0"
              strokeWidth="7"
              d="M582 726 L662 726 L662 794 Q622 818 582 794 Z"
            />
            <path
              fill="#f4ca83"
              stroke="none"
              d="M622 746 L627 758 L640 759 L630 767 L633 780 L622 772 L611 780 L614 767 L604 759 L617 758 Z"
            />
          </g>
        )}

        {config.outfit === "formal" && (
          <g stroke={ink} strokeWidth="10" strokeLinejoin="round" strokeLinecap="round">
            {/* Full-width tailored navy trousers hugging hips & legs down to ankle cuffs */}
            <path
              fill="#232b49"
              d="M236 968 Q512 1004 788 968 Q792 1140 766 1272 Q754 1344 742 1412 Q646 1428 552 1412 L512 1286 L472 1412 Q378 1428 282 1412 Q270 1344 258 1272 Q232 1140 236 968 Z"
            />
            {/* Trouser crease highlights & cuffs */}
            <path
              fill="#354067"
              stroke="none"
              opacity=".5"
              d="M322 1085 Q352 1235 356 1396 L422 1398 Q408 1235 385 1090 Z M639 1090 Q616 1235 602 1398 L668 1396 Q672 1235 702 1085 Z"
            />
            <path
              fill="none"
              stroke="#5c6891"
              strokeWidth="6"
              d="M286 1384 Q376 1398 468 1384 M556 1384 Q648 1398 738 1384"
            />
            {/* Tailored blazer torso */}
            <path
              fill="#2e385c"
              d="M270 612 Q342 586 418 576 L512 722 L606 576 Q682 586 754 612 Q748 830 746 1044 Q512 1082 278 1044 Q276 830 270 612 Z"
            />
            {/* Crisp cream dress shirt */}
            <path
              fill="#fff0d9"
              d="M418 578 Q512 638 606 578 L568 952 Q512 968 456 952 Z"
            />
            {/* Shirt collar & golden silk tie */}
            <path
              fill="#f3dfbf"
              strokeWidth="7"
              d="M424 584 L486 648 L452 676 L412 612 Z M600 584 L538 648 L572 676 L612 612 Z"
            />
            <path
              fill="#d8a85b"
              strokeWidth="7"
              d="M494 646 L530 646 L524 686 L540 832 L512 870 L484 832 L500 686 Z"
            />
            <path
              fill="#f4ca83"
              stroke="none"
              d="M500 652 L524 652 L520 682 L504 682 Z"
            />
            {/* Sculpted satin notch lapels */}
            <path
              fill="#424e7a"
              d="M418 578 L512 722 L470 835 L382 658 L406 636 L390 614 Z M606 578 L512 722 L554 835 L642 658 L618 636 L634 614 Z"
            />
            {/* Pocket square & welt pockets */}
            <path
              fill="#f4ca83"
              strokeWidth="6"
              d="M598 784 L622 752 L642 778 L664 762 L666 786 Z"
            />
            <path
              fill="none"
              stroke="#5c6891"
              strokeWidth="6"
              d="M590 788 L674 788 M332 924 L406 924 M618 924 L692 924 M304 1014 Q512 1048 720 1014"
            />
            <circle cx="512" cy="898" r="9" fill="#f4ca83" stroke={ink} strokeWidth="5" />
            <circle cx="512" cy="962" r="9" fill="#f4ca83" stroke={ink} strokeWidth="5" />
          </g>
        )}

        {config.outfit === "handsome" && (
          <g stroke={ink} strokeWidth="10" strokeLinejoin="round" strokeLinecap="round">
            {/* Full-width tailored charcoal-plum trousers */}
            <path
              fill="#2e2745"
              d="M236 968 Q512 1004 788 968 Q792 1140 766 1272 Q754 1344 742 1412 Q646 1428 552 1412 L512 1286 L472 1412 Q378 1428 282 1412 Q270 1344 258 1272 Q232 1140 236 968 Z"
            />
            <path
              fill="#453b64"
              stroke="none"
              opacity=".48"
              d="M324 1090 Q352 1235 356 1396 L420 1398 Q408 1235 385 1090 Z M639 1090 Q616 1235 602 1398 L668 1396 Q672 1235 702 1085 Z"
            />
            <path
              fill="none"
              stroke="#6c5e92"
              strokeWidth="6"
              d="M286 1384 Q376 1398 468 1384 M556 1384 Q648 1398 738 1384"
            />
            {/* Cream shirt base */}
            <path
              fill="#fff0d9"
              d="M276 612 Q342 588 418 578 Q512 638 606 578 Q682 588 748 612 L744 1020 Q512 1052 280 1020 Z"
            />
            {/* Rich plum tailored waistcoat */}
            <path
              fill="#6e5185"
              d="M312 608 Q364 590 420 582 L512 712 L604 582 Q660 590 712 608 Q736 815 734 1026 Q586 1054 512 1010 Q438 1054 290 1026 Q288 815 312 608 Z"
            />
            {/* Waistcoat lapels & subtle gold trim */}
            <path
              fill="#8a6aa3"
              d="M420 582 L512 712 L476 774 L388 654 Z M604 582 L512 712 L548 774 L636 654 Z"
            />
            <path
              fill="none"
              stroke="#f4ca83"
              strokeWidth="6"
              d="M462 722 Q512 764 562 722 M302 992 Q435 1022 512 982 Q589 1022 722 992"
            />
            <path
              fill="none"
              stroke="#a88ac2"
              strokeWidth="6"
              d="M342 848 Q356 888 348 930 M682 848 Q668 888 676 930"
            />
            <circle cx="512" cy="806" r="8" fill="#f4ca83" stroke={ink} strokeWidth="5" />
            <circle cx="512" cy="866" r="8" fill="#f4ca83" stroke={ink} strokeWidth="5" />
            <circle cx="512" cy="926" r="8" fill="#f4ca83" stroke={ink} strokeWidth="5" />
          </g>
        )}

        {config.outfit === "gown" && (
          <g stroke={ink} strokeWidth="10" strokeLinejoin="round" strokeLinecap="round">
            {/* Soft shadow cast on fur at neckline */}
            <path
              fill="#171329"
              stroke="none"
              opacity=".18"
              d="M348 614 Q512 678 676 614 L670 640 Q512 700 354 640 Z"
            />
            {/* Full-silhouette twilight satin evening gown */}
            <path
              fill="#4f4378"
              d="M332 612 Q420 658 512 642 Q604 658 692 612 Q728 738 742 872 Q776 1110 818 1408 Q512 1464 206 1408 Q248 1110 282 872 Q296 738 332 612 Z"
            />
            {/* Layered satin sheen & vertical drapery folds */}
            <path
              fill="#6c5b9e"
              stroke="none"
              opacity=".58"
              d="M366 644 Q388 765 376 882 Q334 1140 278 1392 Q332 1402 384 1408 Q428 1135 426 905 Q424 750 404 662 Z"
            />
            <path
              fill="#3b315d"
              stroke="none"
              opacity=".55"
              d="M658 644 Q686 765 698 882 Q746 1140 792 1392 Q744 1404 700 1408 Q664 1135 654 905 Q644 750 632 662 Z"
            />
            {/* Sweetheart bodice trim & champagne-gold sash */}
            <path
              fill="none"
              stroke="#e8c892"
              strokeWidth="7"
              d="M336 626 Q424 674 512 656 Q600 674 688 626"
            />
            <path
              fill="#e9c88c"
              stroke={ink}
              strokeWidth="8"
              d="M282 856 Q512 904 742 856 L746 894 Q512 942 278 894 Z"
            />
            {/* Drapery highlight curves */}
            <path
              fill="none"
              stroke="#cbb4e8"
              strokeWidth="6"
              opacity=".75"
              d="M326 930 Q304 1165 256 1384 M432 945 Q422 1175 406 1408 M598 945 Q614 1175 636 1408 M698 930 Q724 1165 768 1384"
            />
            <path
              fill="none"
              stroke="#f4ca83"
              strokeWidth="6"
              opacity=".8"
              d="M226 1382 Q512 1438 798 1382"
            />
          </g>
        )}

        {config.outfit === "glam" && (
          <g stroke={ink} strokeWidth="10" strokeLinejoin="round" strokeLinecap="round">
            <defs>
              <linearGradient id={satinId} x1="0" x2="1" y1="0" y2="1">
                <stop stopColor="#d7c6f2" />
                <stop offset=".48" stopColor="#b09ad9" />
                <stop offset="1" stopColor="#e5d7f7" />
              </linearGradient>
            </defs>
            {/* Soft cast shadow on fur below flared hem */}
            <path
              fill="#171329"
              stroke="none"
              opacity=".18"
              d="M214 1174 Q512 1244 810 1174 L802 1200 Q512 1268 222 1200 Z"
            />
            {/* Short lavender A-line satin dress covering full torso & hips */}
            <path
              fill={`url(#${satinId})`}
              d="M326 608 Q512 668 698 608 Q724 735 734 862 Q776 1020 822 1176 Q512 1252 202 1176 Q248 1020 290 862 Q300 735 326 608 Z"
            />
            {/* Satin highlight planes & pleats */}
            <path
              fill="#efe3fc"
              stroke="none"
              opacity=".58"
              d="M360 644 Q375 752 362 856 Q312 1018 262 1164 Q314 1178 368 1188 Q402 1020 408 866 Q410 742 396 656 Z"
            />
            <path
              fill="#9179bd"
              stroke="none"
              opacity=".34"
              d="M664 644 Q686 752 698 856 Q744 1018 784 1164 Q734 1180 688 1188 Q656 1020 648 866 Q642 742 634 656 Z"
            />
            {/* Neckline piping, waist seam & skirt folds */}
            <path
              fill="none"
              stroke="#f6ecfc"
              strokeWidth="7"
              d="M332 628 Q512 708 692 628 M292 864 Q512 914 732 864"
            />
            <path
              fill="none"
              stroke="#8f78ba"
              strokeWidth="6"
              opacity=".75"
              d="M332 918 Q304 1044 268 1152 M426 932 Q410 1058 394 1174 M598 932 Q614 1058 630 1174 M692 918 Q720 1044 756 1152"
            />
            <path
              fill="none"
              stroke="#f4ca83"
              strokeWidth="6"
              opacity=".85"
              d="M218 1154 Q512 1228 806 1154"
            />
            {/* Dimensional ribbon waist bow with tails */}
            <path
              fill="#edd6f9"
              stroke={ink}
              strokeWidth="8"
              d="M460 854 L512 884 L564 854 L564 914 L512 888 L460 914 Z M496 894 L468 972 L494 962 L512 902 L530 962 L556 972 L528 894 Z"
            />
            <circle cx="512" cy="884" r="14" fill="#f4ca83" stroke={ink} strokeWidth="7" />
          </g>
        )}
      </svg>

      {/* Layer 3: Clipped bear forearms with fur color matching */}
      <svg
        className="avatar-layer avatar-fur-patch avatar-arm-occlusion"
        data-layer="forearms"
        viewBox={bearTemplate.viewBox}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={armsId} data-mask="forearm-contours">
            <path d={bearTemplate.forearms} />
          </clipPath>
        </defs>
        <image
          href="/images/phase2/bear-base.webp"
          width="1024"
          height="1536"
          clipPath={`url(#${armsId})`}
        />
      </svg>

      {/* Layer 4: Tailored sleeves & off-shoulder straps wrapping OVER the arms */}
      <svg
        className="avatar-layer"
        data-layer="garment-sleeves"
        viewBox={bearTemplate.viewBox}
        aria-hidden="true"
      >
        {config.outfit === "casual" && (
          <g stroke={ink} strokeWidth="10" strokeLinejoin="round" strokeLinecap="round">
            {/* Soft sleeve cast shadows onto bare forearms */}
            <path
              fill="#171329"
              stroke="none"
              opacity=".18"
              d="M174 824 Q238 844 300 818 L296 842 Q236 864 176 844 Z M850 824 Q786 844 724 818 L728 842 Q788 864 848 844 Z"
            />
            {/* Short sleeves hugging bear shoulders & upper arms */}
            <path
              fill="#bca9db"
              d="M276 610 Q218 656 184 748 Q174 786 172 820 Q238 844 302 816 Q312 752 320 688 Z M748 610 Q806 656 840 748 Q850 786 852 820 Q786 844 722 816 Q712 752 704 688 Z"
            />
            <path
              fill="none"
              stroke="#7e6aa4"
              strokeWidth="6"
              d="M180 796 Q240 818 298 794 M844 796 Q784 818 726 794"
            />
          </g>
        )}

        {config.outfit === "formal" && (
          <g stroke={ink} strokeWidth="10" strokeLinejoin="round" strokeLinecap="round">
            {/* Full-length navy blazer sleeves down to wrist cuffs */}
            <path
              fill="#2e385c"
              d="M274 610 Q212 666 178 784 Q156 894 158 1004 Q224 1022 288 1004 Q282 900 298 796 Q308 730 322 676 Z M750 610 Q812 666 846 784 Q868 894 866 1004 Q800 1022 736 1004 Q742 900 726 796 Q716 730 702 676 Z"
            />
            {/* Peeking crisp cream shirt cuffs */}
            <path
              fill="#fff0d9"
              strokeWidth="8"
              d="M162 1004 Q224 1020 286 1004 L286 1030 Q224 1044 164 1030 Z M862 1004 Q800 1020 738 1004 L738 1030 Q800 1044 860 1030 Z"
            />
            <path
              fill="none"
              stroke="#5c6891"
              strokeWidth="6"
              d="M174 980 Q224 994 276 980 M850 980 Q800 994 748 980"
            />
          </g>
        )}

        {config.outfit === "handsome" && (
          <g stroke={ink} strokeWidth="10" strokeLinejoin="round" strokeLinecap="round">
            {/* Cast shadow below rolled 3/4 shirt cuffs */}
            <path
              fill="#171329"
              stroke="none"
              opacity=".18"
              d="M168 864 Q232 884 294 858 L292 882 Q232 904 170 884 Z M856 864 Q792 884 730 858 L732 882 Q792 904 854 884 Z"
            />
            {/* Crisp rolled-up cream shirt sleeves */}
            <path
              fill="#fff0d9"
              d="M278 612 Q216 666 184 770 Q170 822 168 862 Q232 882 294 856 Q304 776 318 684 Z M746 612 Q808 666 840 770 Q854 822 856 862 Q792 882 730 856 Q720 776 706 684 Z"
            />
            {/* Rolled cuff bands */}
            <path
              fill="#ebd7b8"
              strokeWidth="7"
              d="M170 832 Q232 850 294 828 L294 858 Q232 880 168 862 Z M854 832 Q792 850 730 828 L730 858 Q792 880 856 862 Z"
            />
          </g>
        )}

        {config.outfit === "gown" && (
          <g stroke={ink} strokeWidth="10" strokeLinejoin="round" strokeLinecap="round">
            {/* Draped off-shoulder satin straps */}
            <path
              fill="#5d4e8c"
              d="M332 612 Q264 622 222 678 Q210 706 218 730 Q268 712 316 700 L338 648 Z M692 612 Q760 622 802 678 Q814 706 806 730 Q756 712 708 700 L686 648 Z"
            />
            <path
              fill="none"
              stroke="#e8c892"
              strokeWidth="6"
              d="M228 688 Q272 672 316 668 M796 688 Q752 672 708 668"
            />
          </g>
        )}

        {config.outfit === "glam" && (
          <g stroke={ink} strokeWidth="10" strokeLinejoin="round" strokeLinecap="round">
            {/* Soft shadow under puffed sleeve cuffs */}
            <path
              fill="#171329"
              stroke="none"
              opacity=".16"
              d="M192 786 Q248 806 306 782 L302 804 Q246 824 194 806 Z M832 786 Q776 806 718 782 L722 804 Q778 824 830 806 Z"
            />
            {/* Tailored puffed lavender satin sleeves hugging upper arms */}
            <path
              fill="#c5b1e8"
              d="M326 608 Q254 606 212 664 Q180 718 190 784 Q248 804 308 780 Q320 712 336 654 Z M698 608 Q770 606 812 664 Q844 718 834 784 Q776 804 716 780 Q704 712 688 654 Z"
            />
            <path
              fill="#efe3fc"
              stroke="none"
              opacity=".55"
              d="M236 646 Q210 692 212 748 Q232 752 248 738 Q248 686 266 646 Z M788 646 Q814 692 812 748 Q792 752 776 738 Q776 686 758 646 Z"
            />
            <path
              fill="none"
              stroke="#f6ecfc"
              strokeWidth="6"
              d="M198 764 Q248 782 302 762 M826 764 Q776 782 722 762"
            />
          </g>
        )}
      </svg>

      {/* Layer 5: Expressions & dimensional accessories */}
      {config.expression === "sleepy" && (
        <svg
          className="avatar-layer avatar-fur-patch"
          viewBox={bearTemplate.viewBox}
          aria-hidden="true"
        >
          <circle cx="439" cy="325" r="24" fill="#c9a397" />
          <circle cx="674" cy="325" r="24" fill="#c9a397" />
        </svg>
      )}
      <svg
        className="avatar-layer"
        data-layer="face-accessories"
        viewBox={bearTemplate.viewBox}
        aria-hidden="true"
      >
        {config.expression !== "blank" && (
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {config.expression === "sleepy" ? (
              <>
                <path
                  stroke={ink}
                  strokeWidth="11"
                  d="M417 325 Q439 342 461 325 M652 325 Q674 342 696 325"
                />
                <path stroke={ink} strokeWidth="10" d="M525 462 Q565 474 605 462" />
              </>
            ) : (
              <>
                <ellipse cx="428" cy="396" rx="28" ry="15" fill="#f09a9b" opacity=".42" />
                <ellipse cx="702" cy="396" rx="28" ry="15" fill="#f09a9b" opacity=".42" />
                {config.expression === "smile" ? (
                  <path stroke={ink} strokeWidth="11" d="M522 460 Q565 496 608 460" />
                ) : (
                  <>
                    <path
                      fill="#e27d88"
                      stroke={ink}
                      strokeWidth="10"
                      d="M514 452 Q565 524 616 452 Q565 466 514 452 Z"
                    />
                    <path
                      fill="#f4ca83"
                      d="M362 270 L368 284 L382 290 L368 296 L362 310 L356 296 L342 290 L356 284 Z"
                    />
                  </>
                )}
              </>
            )}
          </g>
        )}

        {config.accessory === "glasses" && (
          <g strokeLinecap="round">
            <circle cx="439" cy="325" r="56" fill="#fff0d9" fillOpacity=".14" stroke="#d8a85b" strokeWidth="12" />
            <circle cx="674" cy="325" r="56" fill="#fff0d9" fillOpacity=".14" stroke="#d8a85b" strokeWidth="12" />
            <circle cx="439" cy="325" r="56" fill="none" stroke={ink} strokeWidth="4" />
            <circle cx="674" cy="325" r="56" fill="none" stroke={ink} strokeWidth="4" />
            <path d="M495 325 Q556 310 618 325" fill="none" stroke={ink} strokeWidth="9" />
            <path d="M412 295 Q428 286 445 292 M647 295 Q663 286 680 292" fill="none" stroke="#fff0d9" strokeWidth="5" opacity=".75" />
          </g>
        )}

        {config.accessory === "bow" && (
          <g stroke={ink} strokeWidth="9" strokeLinejoin="round">
            <path
              fill="#f4ca83"
              d="M446 604 L512 638 L578 604 L578 686 L512 652 L446 686 Z"
            />
            <circle cx="512" cy="645" r="16" fill="#fff0d9" />
          </g>
        )}

        {config.accessory === "flower" && (
          <g stroke={ink} strokeWidth="7" strokeLinejoin="round">
            <path fill="#7ca47e" d="M684 218 Q710 242 742 232 Q718 206 684 218 Z" />
            <circle cx="718" cy="178" r="26" fill="#fff0d9" />
            <circle cx="760" cy="178" r="26" fill="#e6d4f7" />
            <circle cx="739" cy="148" r="26" fill="#fff0d9" />
            <circle cx="739" cy="206" r="26" fill="#e6d4f7" />
            <circle cx="739" cy="178" r="14" fill="#f4ca83" />
          </g>
        )}

        {config.accessory === "crown" && (
          <g stroke={ink} strokeWidth="9" strokeLinejoin="round">
            <defs>
              <radialGradient id={crownGlowId} cx="50%" cy="40%" r="60%">
                <stop offset="0%" stopColor="#fff4cf" />
                <stop offset="100%" stopColor="#e5b462" />
              </radialGradient>
            </defs>
            <path
              fill={`url(#${crownGlowId})`}
              d="M394 176 L378 96 L450 138 L512 64 L574 138 L646 96 L630 176 Z"
            />
            <circle cx="512" cy="138" r="11" fill="#8272b3" strokeWidth="5" />
            <circle cx="442" cy="148" r="8" fill="#fff0d9" strokeWidth="4" />
            <circle cx="582" cy="148" r="8" fill="#fff0d9" strokeWidth="4" />
          </g>
        )}
      </svg>

      {pose !== "stand" && (
        <svg className="avatar-layer avatar-pose-props" data-layer="pose-props" viewBox={bearTemplate.viewBox} aria-hidden="true">
          {pose === "sit" && (
            <g data-pose-prop="sit" stroke={ink} strokeWidth="7" strokeLinejoin="round">
              <ellipse cx="512" cy="1408" rx="286" ry="52" fill="#4f4378" />
              <ellipse cx="512" cy="1394" rx="254" ry="34" fill="#6b5ca5" stroke="none" opacity=".7" />
              <path d="M268 1404 Q512 1456 756 1404" fill="none" stroke="#f4ca83" strokeWidth="6" />
              <circle cx="246" cy="1402" r="11" fill="#f4ca83" />
              <circle cx="778" cy="1402" r="11" fill="#f4ca83" />
            </g>
          )}
          {pose === "walk" && (
            <g data-pose-prop="walk" stroke={ink} strokeWidth="6" strokeLinecap="round">
              <path d="M180 1425 Q235 1405 270 1428 M760 1428 Q815 1405 856 1425" fill="none" stroke="#f4ca83" strokeWidth="7" opacity=".75" />
              <ellipse cx="225" cy="1442" rx="34" ry="12" fill="#e9daf6" stroke="none" opacity=".45" />
              <ellipse cx="798" cy="1442" rx="34" ry="12" fill="#e9daf6" stroke="none" opacity=".45" />
            </g>
          )}
          {pose === "wave" && (
            <g data-pose-prop="wave" className="pose-arm-wave" fill="none" stroke="#f4ca83" strokeWidth="9" strokeLinecap="round">
              <path d="M876 835 Q916 872 892 918" />
              <path d="M910 818 Q954 872 924 932" opacity=".72" />
              <polygon points="878,765 885,782 904,784 890,796 894,815 878,805 862,815 866,796 852,784 871,782" fill="#f4ca83" stroke={ink} strokeWidth="5" />
            </g>
          )}
          {pose === "talk" && (
            <g data-pose-prop="talk" stroke={ink} strokeWidth="6" strokeLinecap="round">
              <path d="M775 435 Q816 408 854 432" fill="none" stroke="#f4ca83" strokeWidth="8" />
              <path d="M788 470 Q824 456 852 476" fill="none" stroke="#fff0d9" strokeWidth="7" />
              <circle cx="880" cy="442" r="9" fill="#f4ca83" />
            </g>
          )}
          {pose === "eat" && (
            <g data-pose-prop="eat" className="pose-hand-prop" stroke={ink} strokeWidth="7" strokeLinejoin="round">
              <ellipse cx="812" cy="1058" rx="80" ry="28" fill="#fff0d9" />
              <ellipse cx="812" cy="1054" rx="58" ry="18" fill="#f7e3c4" strokeWidth="4" />
              <path d="M780 1048 L812 992 L844 1048 Z" fill="#f4ca83" />
              <circle cx="812" cy="990" r="11" fill="#e27d88" />
              <path d="M785 955 Q778 932 790 912 M832 952 Q825 930 838 910" fill="none" stroke="#fff0d9" strokeWidth="5" opacity=".75" />
            </g>
          )}
          {pose === "drink" && (
            <g data-pose-prop="drink" className="pose-hand-prop" stroke={ink} strokeWidth="7" strokeLinejoin="round">
              <path d="M774 964 H846 L832 1068 H788 Z" fill="#bca9db" fillOpacity=".92" />
              <path d="M782 1000 H838 L830 1062 H790 Z" fill="#f4ca83" stroke="none" opacity=".82" />
              <path d="M814 964 L838 914 H860" fill="none" stroke="#fff0d9" strokeWidth="7" strokeLinecap="round" />
              <circle cx="806" cy="988" r="6" fill="#fff0d9" stroke="none" />
              <circle cx="824" cy="974" r="4" fill="#fff0d9" stroke="none" />
            </g>
          )}
          {pose === "cheer" && (
            <g data-pose-prop="cheer" className="pose-hand-prop" stroke={ink} strokeWidth="7" strokeLinejoin="round">
              <rect x="756" y="964" width="116" height="72" rx="12" fill="#f4ca83" transform="rotate(-14 814 1000)" />
              <polygon points="814,978 820,992 835,993 824,1002 827,1017 814,1009 801,1017 804,1002 793,993 808,992" fill="#292543" stroke="none" />
              <polygon points="186,845 191,858 205,860 194,869 197,882 186,874 175,882 178,869 167,860 181,858" fill="#f4ca83" stroke={ink} strokeWidth="4" />
            </g>
          )}
          {pose === "dance" && (
            <g data-pose-prop="dance" fill="#f4ca83" stroke={ink} strokeWidth="6" strokeLinejoin="round">
              <path d="M210 265 V195 L268 180 V250" fill="none" stroke="#f4ca83" strokeWidth="10" strokeLinecap="round" />
              <circle cx="198" cy="270" r="17" />
              <circle cx="256" cy="255" r="17" />
              <polygon points="824,185 831,202 850,204 835,216 840,234 824,224 808,234 813,216 798,204 817,202" />
              <polygon points="175,795 180,808 194,810 183,818 186,831 175,823 164,831 167,818 156,810 170,808" />
            </g>
          )}
          {pose === "think" && (
            <g data-pose-prop="think" fill="#fff0d9" stroke={ink} strokeWidth="6">
              <circle cx="792" cy="238" r="11" />
              <circle cx="826" cy="202" r="16" />
              <ellipse cx="872" cy="152" rx="42" ry="28" />
              <circle cx="872" cy="152" r="11" fill="none" stroke="#8272b3" strokeWidth="5" />
            </g>
          )}
        </svg>
      )}
    </div>
  );
}
