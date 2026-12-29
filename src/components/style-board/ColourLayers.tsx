import { Button } from "@/components/ui/Button";
import { palette, type BrandColour } from "@/data/palette";

/** Height follows how much of the site each colour should cover. */
const layers: Record<BrandColour["id"], { box: string; name: string; button: boolean }> = {
  pink: { box: "bg-pink text-chocolate lg:min-h-[25rem]", name: "text-berry", button: true },
  vanilla: { box: "bg-vanilla text-chocolate lg:min-h-[17rem]", name: "text-berry", button: true },
  berry: { box: "bg-berry text-cream lg:min-h-[17rem]", name: "", button: true },
  chocolate: { box: "bg-chocolate text-cream lg:min-h-[17rem]", name: "text-pink", button: true },
  cream: { box: "bg-cream text-chocolate lg:min-h-[11rem]", name: "text-berry", button: true },
  wafer: { box: "bg-wafer text-chocolate lg:min-h-[7rem]", name: "", button: false },
};

/** The palette stacked like the layers in a dessert glass. */
export function ColourLayers() {
  return (
    <ul>
      {palette.map((colour) => {
        const layer = layers[colour.id];
        return (
          <li
            key={colour.id}
            data-ground={colour.id}
            className={`gutter grid items-center gap-x-10 gap-y-5 py-10 lg:grid-cols-[5fr_4fr_21.5rem] lg:py-6 ${layer.box}`}
          >
            <h3 className={`headline [--size:clamp(2rem,9.2vw,4rem)] lg:[--size:clamp(2.4rem,4.2vw,4.6rem)] ${layer.name}`}>
              {colour.name}
            </h3>
            <p className="max-w-[34ch] text-xl leading-snug">
              {colour.use}
              <span className="mt-1 block font-bold uppercase">{colour.hex}</span>
            </p>
            {layer.button && (
              <div className="flex flex-wrap gap-3 lg:flex-col lg:items-stretch">
                <Button>See the menu</Button>
                <Button kind="quiet">Order on WhatsApp</Button>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
