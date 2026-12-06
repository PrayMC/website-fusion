'use client';

import { itemTexture } from '@/lib/images';
import { cn } from '@/lib/utils';

// no texture for it (the server already tried the block's): the slot stays empty rather than showing a broken image
const hide = (img: HTMLImageElement) => { img.style.visibility = 'hidden'; };

// the game draws a potion's liquid as a grey overlay tinted with its color, under the bottle
const OVERLAY: Record<string, string> = {
  potion: 'potion_overlay', splash_potion: 'potion_overlay', lingering_potion: 'potion_overlay', tipped_arrow: 'tipped_arrow_head',
};

/**
 * The liquid of a kit's icon when it's a potion: a kit type's icon is a material alone, and a potion-icon kit (NoDebuff)
 * is a healing one. Instant Health's color, as the plugin gives it for an inventory's potions; no effect on other icons.
 */
export const KIT_POTION = 0xf82423;

/**
 * A material's 1.21 texture (the item's, else the block's: app/img/[...path]/route.ts), else nothing. color: a potion's
 * RGB, as the plugin gives it, which tints its liquid.
 */
export default function ItemIcon({ id, color, className }: { id: string; color?: number; className?: string }) {
  const overlay = color === undefined ? undefined : OVERLAY[id];
  const image = (
    <img
      // a new element per material, so one item's hidden image doesn't carry over to the next in the same slot
      key={id}
      className={cn('pixelated', overlay ? 'absolute inset-0 size-full' : cn('size-5', className))}
      src={itemTexture(id)}
      alt=""
      // an image that failed before the page woke up never fires onError, so check it once on mount
      ref={img => { if (img?.complete && !img.naturalWidth) hide(img); }}
      onError={e => hide(e.currentTarget)}
    />
  );
  if (!overlay) return image;

  const texture = `url(${itemTexture(overlay)})`;
  return (
    <span className={cn('relative inline-block size-5', className)}>
      {/* the overlay times the color, cut to the overlay's shape */}
      <span
        className="pixelated absolute inset-0 bg-size-[100%_100%] bg-blend-multiply"
        style={{ backgroundImage: texture, backgroundColor: `#${color!.toString(16).padStart(6, '0')}`, mask: `${texture} center / 100% 100%` }}
      />
      {image}
    </span>
  );
}
