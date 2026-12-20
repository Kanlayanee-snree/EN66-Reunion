import Image from "next/image";
import type { AvatarConfig } from "../avatar/config";

type DrinkKind = "water" | "coffee" | "mocktail" | "alcohol" | "unsure" | "empty";

export function beverageAppearance(value?: string): { kind: DrinkKind; color: string; label: string; src?: string } {
  switch (value) {
    case "น้ำเปล่าและน้ำอัดลม":
      return { kind: "water", color: "#9bd7eb", label: "น้ำเปล่า · โซดา", src: "/images/m12/drink-water.webp" };
    case "ชาและกาแฟ":
      return { kind: "coffee", color: "#7a4e3c", label: "ชา · กาแฟร้อน", src: "/images/m12/drink-coffee.webp" };
    case "ม็อกเทล":
      return { kind: "mocktail", color: "#eb8fa3", label: "ม็อกเทลซิกเนเจอร์", src: "/images/m12/drink-mocktail.webp" };
    case "แอลกอฮอล์จ่ายแยกเมื่อกฎหมายอนุญาต":
      return { kind: "alcohol", color: "#e8be6c", label: "เครื่องดื่มผู้ใหญ่ (จ่ายแยก)", src: "/images/m12/drink-alcohol.webp" };
    case "ไม่แน่ใจ":
      return { kind: "unsure", color: "transparent", label: "ยังไม่ระบุ" };
    default:
      return { kind: "empty", color: "transparent", label: "แก้วว่าง" };
  }
}

/** Illustrated multi-vessel beverage tray using real painted transparent ENGR66 drink artwork. */
export function BeverageCounter({ selected }: { selected: readonly string[]; avatar?: AvatarConfig }) {
  const current = selected.at(-1);
  const { kind } = beverageAppearance(current);
  const vessels = selected
    .map((item) => ({ raw: item, ...beverageAppearance(item) }))
    .filter((item): item is { raw: string; kind: Exclude<DrinkKind, "empty" | "unsure">; color: string; label: string; src: string } => Boolean(item.src));

  return (
    <section className="beverage-counter beverage-counter-painted" aria-label="เคาน์เตอร์เครื่องดื่ม" data-drink-kind={kind} data-vessel-count={vessels.length}>
      <div className="beverage-stage-deck" data-vessel-count={vessels.length}>
        <div className="beverage-tray">
          {vessels.length > 0 ? (
            vessels.map((vessel) => (
              <figure
                key={vessel.raw}
                className="beverage-vessel"
                data-vessel={vessel.kind}
                data-garnish={vessel.kind === "mocktail" ? "citrus" : undefined}
              >
                <div className="beverage-liquid beverage-vessel-art" data-liquid="true">
                  <Image
                    src={vessel.src}
                    alt={`ตัวอย่าง ${vessel.label}`}
                    width={320}
                    height={400}
                    unoptimized
                  />
                  <span className="beverage-contact-shadow" aria-hidden="true" />
                </div>
                <figcaption>{vessel.label}</figcaption>
              </figure>
            ))
          ) : (
            <div className="beverage-empty-note">
              <span aria-hidden="true">✦</span>
              <p>{kind === "unsure" ? "คุณยังไม่ระบุเครื่องดื่ม" : "เลือกเครื่องดื่มด้านล่างเพื่อจัดเสิร์ฟบนเคาน์เตอร์"}</p>
            </div>
          )}
        </div>
        <div className="beverage-counter-surface" aria-hidden="true">
          <div className="beverage-counter-edge" />
        </div>
      </div>
    </section>
  );
}
